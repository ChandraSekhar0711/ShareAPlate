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
  message: z.string().trim().min(1).max(1000),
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

function isAuthError(error) {
  const code = error?.code;
  const msg = String(error?.message || '');
  return (
    code === 16 ||
    code === '16' ||
    code === 7 ||
    code === '7' ||
    code === 'UNAUTHENTICATED' ||
    code === 'unauthenticated' ||
    code === 'PERMISSION_DENIED' ||
    code === 'permission-denied' ||
    msg.includes('16 UNAUTHENTICATED') ||
    msg.includes('7 PERMISSION_DENIED') ||
    msg.includes('invalid authentication credentials')
  );
}

function resolveProjectId(decoded) {
  return (
    decoded?.aud ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    process.env.FIREBASE_ADMIN_PROJECT_ID ||
    'shareaplate-bb59a'
  );
}

async function fetchFirestoreDocViaRest(projectId, collectionName, docId, idToken) {
  if (!docId || !idToken) return null;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/${encodeURIComponent(collectionName)}/${encodeURIComponent(docId)}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) {
    throw new Error(`REST doc read failed (${res.status})`);
  }
  const json = await res.json();
  const fields = json?.fields || {};
  return {
    donorId: fields.donorId?.stringValue || null,
    claimantId: fields.claimantId?.stringValue || null,
    claimedById: fields.claimedById?.stringValue || null,
  };
}

async function verifyParticipantAuthorization(
  db,
  callerUid,
  targetUserId,
  listingId,
  reservationId,
  { idToken, projectId } = {}
) {
  if (callerUid === targetUserId) {
    return true;
  }

  let sawAdminAuthError = false;

  if (reservationId) {
    try {
      const resSnap = await db.collection('reservations').doc(reservationId).get();
      if (resSnap.exists) {
        const data = resSnap.data() || {};
        const participants = new Set([data.donorId, data.claimantId].filter(Boolean));
        if (participants.has(callerUid) && participants.has(targetUserId)) {
          return true;
        }
      }
    } catch (err) {
      if (!isAuthError(err)) throw err;
      sawAdminAuthError = true;
      const restData = await fetchFirestoreDocViaRest(
        projectId,
        'reservations',
        reservationId,
        idToken
      );
      if (restData) {
        const participants = new Set([restData.donorId, restData.claimantId].filter(Boolean));
        if (participants.has(callerUid) && participants.has(targetUserId)) {
          return true;
        }
      }
    }
  }

  if (listingId) {
    try {
      const listingSnap = await db.collection('food_listings').doc(listingId).get();
      if (listingSnap.exists) {
        const data = listingSnap.data() || {};
        const participants = new Set([data.donorId, data.claimedById].filter(Boolean));
        if (participants.has(callerUid) && participants.has(targetUserId)) {
          return true;
        }
      }
    } catch (err) {
      if (!isAuthError(err)) throw err;
      sawAdminAuthError = true;
      const restData = await fetchFirestoreDocViaRest(
        projectId,
        'food_listings',
        listingId,
        idToken
      );
      if (restData) {
        const participants = new Set([restData.donorId, restData.claimedById].filter(Boolean));
        if (participants.has(callerUid) && participants.has(targetUserId)) {
          return true;
        }
      }
    }
  }

  if (sawAdminAuthError) {
    const authErr = new Error('Firebase Admin authentication unavailable.');
    authErr.code = 16;
    authErr.adminFallbackExhausted = true;
    throw authErr;
  }

  return false;
}

function resolveHttpsOrigin(request) {
  const rawHost =
    request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  const host = rawHost.split(',')[0].trim();
  const proto = (request.headers.get('x-forwarded-proto') || '').split(',')[0].trim();
  if (
    host &&
    proto === 'https' &&
    !host.startsWith('localhost') &&
    !host.startsWith('127.0.0.1')
  ) {
    return `https://${host}`;
  }
  const appUrl = (
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    ''
  ).trim();
  if (appUrl.startsWith('https://')) {
    return appUrl.replace(/\/+$/, '');
  }
  return null;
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

  const projectId = resolveProjectId(decoded);

  let authorized = false;
  try {
    authorized = await verifyParticipantAuthorization(
      db,
      decoded.uid,
      targetUserId,
      listingId || null,
      reservationId || null,
      { idToken, projectId }
    );
  } catch (error) {
    if (isAuthError(error)) {
      return NextResponse.json(
        {
          sent: false,
          configured: false,
          reason:
            'Background push delivery is temporarily unavailable while Firebase Admin credentials are refreshed.',
        },
        { status: 200 }
      );
    }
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

  // Check deduplication state when an eventKey is supplied
  const notifRef = eventKey
    ? db
        .collection('notifications')
        .doc(buildDeterministicNotificationId(eventKey, targetUserId))
    : null;
  const dedupeKey = eventKey ? `${eventKey}:${targetUserId}` : null;

  if (dedupeKey) {
    if (recentEventDispatches.has(dedupeKey)) {
      const ts = recentEventDispatches.get(dedupeKey);
      if (Date.now() - ts <= 10 * 60 * 1000) {
        return NextResponse.json({
          sent: false,
          configured: true,
          deduplicated: true,
          deliveredCount: 0,
        });
      }
      recentEventDispatches.delete(dedupeKey);
    }

    if (notifRef) {
      try {
        const snap = await notifRef.get();
        if (snap.exists && snap.data()?.pushDispatched) {
          return NextResponse.json({
            sent: false,
            configured: true,
            deduplicated: true,
            deliveredCount: 0,
          });
        }
      } catch {
        // Proceed with best-effort delivery check
      }
    }
  }

  let tokenDocs = [];
  try {
    const tokenSnap = await db
      .collection('fcm_tokens')
      .where('userId', '==', targetUserId)
      .limit(20)
      .get();

    tokenDocs = tokenSnap.docs
      .map((docSnap) => ({ ref: docSnap.ref, token: docSnap.data()?.token }))
      .filter((entry) => typeof entry.token === 'string' && entry.token.length > 0);
  } catch (error) {
    if (decoded.uid === targetUserId && isAuthError(error)) {
      try {
        const res = await fetch(
          `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents:runQuery`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              structuredQuery: {
                from: [{ collectionId: 'fcm_tokens' }],
                where: {
                  fieldFilter: {
                    field: { fieldPath: 'userId' },
                    op: 'EQUAL',
                    value: { stringValue: targetUserId },
                  },
                },
                limit: 20,
              },
            }),
          }
        );
        if (!res.ok) {
          throw new Error(`REST runQuery failed (${res.status})`);
        }
        const rows = await res.json();
        tokenDocs = (Array.isArray(rows) ? rows : [])
          .map((row) => {
            const docName = row?.document?.name;
            const tokenVal = row?.document?.fields?.token?.stringValue;
            if (!docName || !tokenVal) return null;
            return {
              token: tokenVal,
              ref: {
                delete: async () => {
                  await fetch(`https://firestore.googleapis.com/v1/${docName}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${idToken}` },
                  }).catch(() => {});
                },
              },
            };
          })
          .filter(Boolean);
      } catch (restErr) {
        console.error(
          '[Push Send] Token lookup failed:',
          restErr?.message || error?.code || 'Unknown error'
        );
        return NextResponse.json(
          { error: 'Unable to look up recipient push tokens right now.' },
          { status: 500 }
        );
      }
    } else if (isAuthError(error)) {
      return NextResponse.json(
        {
          sent: false,
          configured: false,
          reason:
            'Background push delivery is temporarily unavailable while Firebase Admin credentials are refreshed.',
        },
        { status: 200 }
      );
    } else {
      console.error(
        '[Push Send] Token lookup failed:',
        error?.code || error?.message || 'Unknown error'
      );
      return NextResponse.json(
        { error: 'Unable to look up recipient push tokens right now.' },
        { status: 500 }
      );
    }
  }

  if (tokenDocs.length === 0) {
    return NextResponse.json({
      sent: false,
      configured: true,
      deliveredCount: 0,
      reason: 'No registered push devices for recipient.',
    });
  }

  const safeLink = link || '/notifications';
  const notificationTag = `shareaplate-${eventKey || reservationId || listingId || 'update'}`;
  const httpsOrigin = resolveHttpsOrigin(request);

  const webpushConfig = {
    headers: {
      Urgency: 'high',
      TTL: '86400',
    },
    ...(httpsOrigin ? { fcmOptions: { link: `${httpsOrigin}${safeLink}` } } : {}),
  };

  let multicastResponse;
  try {
    multicastResponse = await messaging.sendEachForMulticast({
      tokens: tokenDocs.map((entry) => entry.token),
      data: {
        title: String(title).slice(0, 160),
        body: String(message).slice(0, 400),
        link: safeLink,
        tag: notificationTag,
        ...(eventType ? { eventType: String(eventType) } : {}),
        ...(eventKey ? { eventKey: String(eventKey) } : {}),
        ...(listingId ? { listingId: String(listingId) } : {}),
        ...(reservationId ? { reservationId: String(reservationId) } : {}),
      },
      webpush: webpushConfig,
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

  // Clean up any stale or unregistered device tokens and capture first failure if any
  const staleDeletes = [];
  let firstError = null;
  multicastResponse.responses.forEach((resp, idx) => {
    if (!resp.success) {
      if (!firstError) {
        firstError = resp.error || null;
      }
      if (STALE_TOKEN_ERRORS.has(resp.error?.code)) {
        staleDeletes.push(tokenDocs[idx].ref.delete());
      }
    }
  });
  if (staleDeletes.length > 0) {
    await Promise.allSettled(staleDeletes);
  }

  if (multicastResponse.successCount > 0) {
    if (dedupeKey) {
      markMemoryDispatched(dedupeKey);
    }
    if (notifRef) {
      await notifRef
        .update({
          pushDispatched: true,
          pushDispatchedAt: FieldValue.serverTimestamp(),
        })
        .catch(() => {});
    }
  } else if (firstError) {
    console.error(
      '[Push Send] All target tokens failed:',
      firstError?.code || 'unknown',
      firstError?.message || ''
    );
  }

  return NextResponse.json({
    sent: multicastResponse.successCount > 0,
    configured: true,
    deliveredCount: multicastResponse.successCount,
    failedCount: multicastResponse.failureCount,
    ...(multicastResponse.successCount === 0 && firstError
      ? {
          reason:
            staleDeletes.length > 0
              ? 'Registered push token expired and was cleared. Click Enable Push Notifications again to refresh.'
              : `Push delivery rejected (${firstError.code || 'unknown'}).`,
        }
      : {}),
  });
}
