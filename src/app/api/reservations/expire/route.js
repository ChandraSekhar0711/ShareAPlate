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

const expirePayloadSchema = z.object({
  reservationId: z.string().trim().min(1).max(128),
  listingId: z.string().trim().max(128).optional().nullable(),
});

const EXPIRABLE_RESERVATION_STATUSES = new Set([
  'reserved',
  'confirmed',
  'accepted',
  'onDelivery',
]);

const REOPENABLE_LISTING_STATUSES = new Set([
  'reserved',
  'ready_for_pickup',
  'onDelivery',
]);

const STALE_TOKEN_ERRORS = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
  'messaging/mismatched-sender-id',
]);

function extractBearerToken(request) {
  const header = request.headers.get('authorization') || '';
  if (!header.toLowerCase().startsWith('bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function toTimestampMs(value) {
  if (!value) return null;
  if (typeof value?.toDate === 'function') {
    return value.toDate().getTime();
  }
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Trusted server-side endpoint to atomically expire an overdue reservation,
 * restore its listing to `available`, create in-app notifications, and dispatch
 * background FCM pushes to both participants.
 */
export async function POST(request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { expired: false, configured: false },
      { status: 200 }
    );
  }

  const adminAuth = getAdminAuth();
  const db = getAdminDb();
  const messaging = getAdminMessaging();
  if (!adminAuth || !db) {
    return NextResponse.json(
      { error: 'Reservation service is temporarily unavailable.' },
      { status: 503 }
    );
  }

  const idToken = extractBearerToken(request);
  if (!idToken) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    await adminAuth.verifyIdToken(idToken);
  } catch {
    return NextResponse.json({ error: 'Invalid authentication token.' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = expirePayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid reservation expiry payload.' }, { status: 400 });
  }

  const { reservationId, listingId } = parsed.data;
  const reservationRef = db.collection('reservations').doc(reservationId);

  let result;
  try {
    result = await db.runTransaction(async (tx) => {
      const resSnap = await tx.get(reservationRef);
      if (!resSnap.exists) {
        return { expired: false, reason: 'Reservation not found.' };
      }

      const resData = resSnap.data() || {};
      if (!EXPIRABLE_RESERVATION_STATUSES.has(resData.status)) {
        return { expired: false, reason: 'Reservation is not in an expirable status.' };
      }

      const expiresAtMs = toTimestampMs(resData.expiresAt);
      if (!expiresAtMs || expiresAtMs > Date.now()) {
        return { expired: false, reason: 'Reservation has not expired yet.' };
      }

      const resolvedListingId = listingId || resData.listingId;
      if (!resolvedListingId) {
        return { expired: false, reason: 'Listing ID missing.' };
      }

      const listingRef = db.collection('food_listings').doc(resolvedListingId);
      const listingSnap = await tx.get(listingRef);
      if (!listingSnap.exists) {
        return { expired: false, reason: 'Listing not found.' };
      }

      const listingData = listingSnap.data() || {};
      if (
        listingData.activeReservationId &&
        listingData.activeReservationId !== reservationId
      ) {
        return { expired: false, reason: 'Reservation is no longer active.' };
      }

      tx.update(reservationRef, {
        status: 'expired',
        expiredAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      if (REOPENABLE_LISTING_STATUSES.has(listingData.status)) {
        tx.update(listingRef, {
          status: 'available',
          activeReservationId: null,
          activeReservationExpiresAt: null,
          claimedById: null,
          claimedByName: null,
          pickupCode: null,
          pickupConfirmed: false,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      return {
        expired: true,
        reservationId,
        listingId: resolvedListingId,
        claimantId: resData.claimantId || null,
        donorId: listingData.donorId || resData.donorId || null,
        title: listingData.title || resData.listingTitle || 'Food Listing',
      };
    });
  } catch (error) {
    const code = error?.code;
    const msg = String(error?.message || '');
    if (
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
    ) {
      return NextResponse.json(
        { expired: false, configured: false },
        { status: 200 }
      );
    }
    console.error(
      '[Reservation Expire] Firestore transaction failed:',
      error?.code || error?.message || 'Unknown error'
    );
    return NextResponse.json(
      { error: 'Unable to process reservation expiry right now.' },
      { status: 500 }
    );
  }

  if (result.expired) {
    const targets = [result.claimantId, result.donorId].filter(Boolean);
    const eventKey = `reservation_expired:${reservationId}`;

    await Promise.allSettled(
      targets.map(async (uid) => {
        const isDonorTarget = uid === result.donorId;
        const safeLink = isDonorTarget ? '/my-listings' : '/my-claims';
        const notifTitle = `Pickup reservation expired — ${result.title}`;
        const notifMessage = isDonorTarget
          ? `The pickup window expired for "${result.title}". Your listing has been restored to Available.`
          : `Your pickup reservation for "${result.title}" expired and the listing was reopened.`;

        const docId = `evt_reservation_expired_${reservationId}_${uid}`
          .replace(/[^a-zA-Z0-9_-]/g, '_')
          .slice(0, 120);
        const notifRef = db.collection('notifications').doc(docId);

        const shouldDispatchPush = await db.runTransaction(async (tx) => {
          const existing = await tx.get(notifRef);
          if (existing.exists) return false;
          tx.set(notifRef, {
            userId: uid,
            type: 'reservation',
            eventType: 'reservation_expired',
            eventKey,
            link: safeLink,
            listingId: result.listingId,
            reservationId,
            title: notifTitle,
            message: notifMessage,
            read: false,
            pushDispatched: Boolean(messaging),
            createdAt: FieldValue.serverTimestamp(),
          });
          return true;
        });

        if (shouldDispatchPush && messaging) {
          const tokenSnap = await db
            .collection('fcm_tokens')
            .where('userId', '==', uid)
            .limit(20)
            .get();
          const tokenDocs = tokenSnap.docs
            .map((d) => ({ ref: d.ref, token: d.data()?.token }))
            .filter((entry) => typeof entry.token === 'string' && entry.token.length > 0);

          if (tokenDocs.length > 0) {
            const rawHost =
              request.headers.get('x-forwarded-host') ||
              request.headers.get('host') ||
              '';
            const host = rawHost.split(',')[0].trim();
            const proto = (request.headers.get('x-forwarded-proto') || '')
              .split(',')[0]
              .trim();
            const envAppUrl = (
              process.env.APP_URL ||
              process.env.NEXT_PUBLIC_APP_URL ||
              ''
            ).trim();
            const httpsOrigin =
              host &&
              proto === 'https' &&
              !host.startsWith('localhost') &&
              !host.startsWith('127.0.0.1')
                ? `https://${host}`
                : envAppUrl.startsWith('https://')
                  ? envAppUrl.replace(/\/+$/, '')
                  : null;

            const resp = await messaging.sendEachForMulticast({
              tokens: tokenDocs.map((e) => e.token),
              data: {
                title: notifTitle,
                body: notifMessage,
                link: safeLink,
                tag: `shareaplate-${eventKey}`,
                eventType: 'reservation_expired',
                eventKey,
                listingId: String(result.listingId),
                reservationId: String(reservationId),
              },
              webpush: {
                headers: { Urgency: 'high', TTL: '86400' },
                ...(httpsOrigin
                  ? { fcmOptions: { link: `${httpsOrigin}${safeLink}` } }
                  : {}),
              },
            });

            const staleDeletes = [];
            resp.responses.forEach((r, idx) => {
              if (!r.success && STALE_TOKEN_ERRORS.has(r.error?.code)) {
                staleDeletes.push(tokenDocs[idx].ref.delete());
              }
            });
            if (staleDeletes.length > 0) {
              await Promise.allSettled(staleDeletes);
            }
          }
        }
      })
    );
  }

  return NextResponse.json({
    ...result,
    configured: true,
  });
}
