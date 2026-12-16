import { NextResponse } from 'next/server';
import { z } from 'zod';
import { FieldValue } from 'firebase-admin/firestore';
import {
  getAdminAuth,
  getAdminDb,
  getAdminMessaging,
  isFirebaseAdminConfigured,
} from '@/lib/firebase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const sendPushSchema = z.object({
  targetUserId: z.string().trim().min(1).max(128),
  title: z.string().trim().min(1).max(160),
  message: z.string().trim().min(1).max(500),
  link: z
    .string()
    .trim()
    .regex(/^\/(?!\/)[a-zA-Z0-9/_-]*$/)
    .optional(),
  listingId: z.string().trim().max(128).optional().nullable(),
  reservationId: z.string().trim().max(128).optional().nullable(),
  eventType: z.string().trim().max(64).optional().nullable(),
  eventKey: z.string().trim().max(160).optional().nullable(),
});

const STALE_TOKEN_ERRORS = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
  'messaging/mismatched-sender-id',
]);

const recentEventDispatches = new Map();

function markMemoryDispatched(key) {
  const now = Date.now();
  for (const [k, ts] of recentEventDispatches.entries()) {
    if (now - ts > 10 * 60 * 1000) {
      recentEventDispatches.delete(k);
    }
  }
  if (recentEventDispatches.has(key)) return false;
  recentEventDispatches.set(key, now);
  return true;
}

function buildDeterministicNotificationId(eventKey, userId) {
  const raw = `${eventKey}_${userId}`
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return `evt_${raw}`;
}

function extractBearerToken(request) {
  const header = request.headers.get('authorization') || '';
  if (!header.toLowerCase().startsWith('bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function verifyParticipantAuthorization(
  db,
  callerUid,
  targetUserId,
  listingId,
  reservationId
) {
  if (callerUid === targetUserId) {
    return true;
  }

  if (reservationId) {
    const resSnap = await db.collection('reservations').doc(reservationId).get();
    if (resSnap.exists) {
      const data = resSnap.data() || {};
      const participants = new Set([data.donorId, data.claimantId].filter(Boolean));
      if (participants.has(callerUid) && participants.has(targetUserId)) {
        return true;
      }
    }
  }

  if (listingId) {
    const listingSnap = await db.collection('food_listings').doc(listingId).get();
    if (listingSnap.exists) {
      const data = listingSnap.data() || {};
      const participants = new Set([data.donorId, data.claimedById].filter(Boolean));
      if (participants.has(callerUid) && participants.has(targetUserId)) {
        return true;
      }
    }
  }

  return false;
}

export async function POST(request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      {
        sent: false,
        configured: false,
        reason: 'Firebase Admin SDK credentials are not configured yet.',
      },
      { status: 200 }
    );
  }

  const adminAuth = getAdminAuth();
  const db = getAdminDb();
  const messaging = getAdminMessaging();
  if (!adminAuth || !db || !messaging) {
    return NextResponse.json(
      { error: 'Push notification service is temporarily unavailable.' },
      { status: 503 }
    );
  }

  const idToken = extractBearerToken(request);
  if (!idToken) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(idToken);
  } catch {
    return NextResponse.json({ error: 'Invalid authentication token.' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = sendPushSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid push notification payload.' },
      { status: 400 }
    );
  }

  const {
    targetUserId,
    title,
    message,
    link,
    listingId,
    reservationId,
    eventType,
    eventKey,
  } = parsed.data;

  let authorized = false;
  try {
    authorized = await verifyParticipantAuthorization(
      db,
      decoded.uid,
      targetUserId,
      listingId || null,
      reservationId || null
    );
  } catch (error) {
    console.error(
      '[Push Send] Authorization lookup failed:',
      error?.code || error?.message || 'Unknown error'
    );
    return NextResponse.json(
      { error: 'Unable to verify notification authorization right now.' },
      { status: 500 }
    );
  }

  if (!authorized) {
    return NextResponse.json(
      { error: 'You are not authorized to notify this user for the specified item.' },
      { status: 403 }
    );
  }

  // Deduplicate push dispatches when an eventKey is supplied
  if (eventKey) {
    const dedupeKey = `${eventKey}:${targetUserId}`;
    if (!markMemoryDispatched(dedupeKey)) {
      return NextResponse.json({
        sent: false,
        configured: true,
        deduplicated: true,
        deliveredCount: 0,
      });
    }

    const notifId = buildDeterministicNotificationId(eventKey, targetUserId);
    const notifRef = db.collection('notifications').doc(notifId);
    try {
      const alreadyDispatched = await db.runTransaction(async (tx) => {
        const snap = await tx.get(notifRef);
        if (snap.exists && snap.data()?.pushDispatched) {
          return true;
        }
        if (snap.exists) {
          tx.update(notifRef, {
            pushDispatched: true,
            pushDispatchedAt: FieldValue.serverTimestamp(),
          });
        }
        return false;
      });

      if (alreadyDispatched) {
        return NextResponse.json({
          sent: false,
          configured: true,
          deduplicated: true,
          deliveredCount: 0,
        });
      }
    } catch {
      // Proceed with best-effort delivery if notification doc check fails
    }
  }

  let tokenSnap;
  try {
    tokenSnap = await db
      .collection('fcm_tokens')
      .where('userId', '==', targetUserId)
      .limit(20)
      .get();
  } catch (error) {
    console.error(
      '[Push Send] Token lookup failed:',
      error?.code || error?.message || 'Unknown error'
    );
    return NextResponse.json(
      { error: 'Unable to look up recipient push tokens right now.' },
      { status: 500 }
    );
  }

  if (tokenSnap.empty) {
    return NextResponse.json({
      sent: false,
      configured: true,
      deliveredCount: 0,
      reason: 'No registered push devices for recipient.',
    });
  }

  const tokenDocs = tokenSnap.docs
    .map((docSnap) => ({ ref: docSnap.ref, token: docSnap.data()?.token }))
    .filter((entry) => typeof entry.token === 'string' && entry.token.length > 0);

  if (tokenDocs.length === 0) {
    return NextResponse.json({
      sent: false,
      configured: true,
      deliveredCount: 0,
    });
  }

  const safeLink = link || '/notifications';
  const notificationTag = `shareaplate-${eventKey || reservationId || listingId || 'update'}`;

  let multicastResponse;
  try {
    multicastResponse = await messaging.sendEachForMulticast({
      tokens: tokenDocs.map((entry) => entry.token),
      data: {
        title: String(title),
        body: String(message),
        link: safeLink,
        tag: notificationTag,
        ...(eventType ? { eventType: String(eventType) } : {}),
        ...(eventKey ? { eventKey: String(eventKey) } : {}),
        ...(listingId ? { listingId: String(listingId) } : {}),
        ...(reservationId ? { reservationId: String(reservationId) } : {}),
      },
      webpush: {
        headers: {
          Urgency: 'high',
          TTL: '86400',
        },
        fcmOptions: {
          link: safeLink,
        },
      },
    });
  } catch (error) {
    console.error(
      '[Push Send] FCM delivery failed:',
      error?.code || error?.message || 'Unknown error'
    );
    return NextResponse.json(
      { error: 'Unable to send push notification right now.' },
      { status: 502 }
    );
  }

  // Clean up any stale or unregistered device tokens
  const staleDeletes = [];
  multicastResponse.responses.forEach((resp, idx) => {
    if (!resp.success && STALE_TOKEN_ERRORS.has(resp.error?.code)) {
      staleDeletes.push(tokenDocs[idx].ref.delete());
    }
  });
  if (staleDeletes.length > 0) {
    await Promise.allSettled(staleDeletes);
  }

  return NextResponse.json({
    sent: multicastResponse.successCount > 0,
    configured: true,
    deliveredCount: multicastResponse.successCount,
    failedCount: multicastResponse.failureCount,
  });
}
