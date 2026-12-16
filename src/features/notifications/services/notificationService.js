import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import { sendPushNotification } from '@/lib/firebase/messaging';

const dispatchedEventKeys = new Set();

function normalizeNotificationDoc(item) {
  const data = item.data();
  return {
    id: item.id,
    ...data,
    createdAt:
      typeof data.createdAt?.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.createdAt || new Date().toISOString(),
  };
}

function buildDeterministicNotificationId(eventKey, userId) {
  const raw = `${eventKey}_${userId}`
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return `evt_${raw}`;
}

export async function fetchNotifications(userId) {
  if (!userId) return [];

  const q = query(
    collection(db, COLLECTIONS.NOTIFICATIONS),
    where('userId', '==', userId),
    limit(100)
  );
  const snap = await getDocs(q);
  if (snap.empty) return [];

  return snap.docs
    .map(normalizeNotificationDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function subscribeNotifications(userId, onData, onError) {
  if (!userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.NOTIFICATIONS),
    where('userId', '==', userId),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      const remote = snap.docs
        .map(normalizeNotificationDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(remote);
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to notifications:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

/**
 * Creates an in-app Firestore notification and dispatches a background FCM push.
 * When `eventKey` is provided, uses a deterministic document ID and session guard
 * so retrying the same workflow transition never creates duplicate notifications.
 */
export async function createNotification({
  userId,
  type = 'reservation',
  eventType = null,
  eventKey = null,
  title,
  message,
  link = null,
  listingId = null,
  reservationId = null,
}) {
  if (!userId) return null;

  const targetUserId = String(userId);
  const dedupeKey = eventKey ? buildDeterministicNotificationId(eventKey, targetUserId) : null;
  if (dedupeKey && dispatchedEventKeys.has(dedupeKey)) {
    return {
      id: dedupeKey,
      deduplicated: true,
      createdAt: new Date().toISOString(),
    };
  }

  const safeLink =
    typeof link === 'string' && /^\/[a-zA-Z0-9/_-]*$/.test(link)
      ? link
      : eventType === 'claim_requested' ||
          eventType === 'receipt_confirmed' ||
          String(title || '').toLowerCase().includes('new pickup request') ||
          String(title || '').toLowerCase().includes('new food request') ||
          String(title || '').toLowerCase().includes('claim request')
        ? '/my-listings'
        : type === 'reservation'
          ? '/my-claims'
          : '/notifications';

  const safeTitle = String(title || '').trim().slice(0, 160);
  const safeMessage = String(message || '').trim().slice(0, 1000);

  const payload = {
    userId: targetUserId,
    type,
    ...(eventType ? { eventType: String(eventType) } : {}),
    ...(eventKey ? { eventKey: String(eventKey) } : {}),
    title: safeTitle,
    message: safeMessage,
    link: safeLink,
    read: false,
    ...(listingId ? { listingId: String(listingId) } : {}),
    ...(reservationId ? { reservationId: String(reservationId) } : {}),
  };

  let createdId = null;

  if (dedupeKey) {
    const notifRef = doc(db, COLLECTIONS.NOTIFICATIONS, dedupeKey);
    try {
      await setDoc(notifRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
      createdId = dedupeKey;
      dispatchedEventKeys.add(dedupeKey);
    } catch (err) {
      // If the deterministic doc already exists, Firestore update rule rejects cross-user overwrite
      if (err?.code === 'permission-denied') {
        dispatchedEventKeys.add(dedupeKey);
        return {
          id: dedupeKey,
          ...payload,
          deduplicated: true,
          createdAt: new Date().toISOString(),
        };
      }
      throw err;
    }
  } else {
    const docRef = await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    createdId = docRef.id;
  }

  try {
    await sendPushNotification({
      targetUserId: payload.userId,
      title: payload.title,
      message: payload.message,
      link: safeLink,
      listingId: payload.listingId || null,
      reservationId: payload.reservationId || null,
      eventType: payload.eventType || null,
      eventKey: payload.eventKey || null,
    });
  } catch {
    // Non-blocking background push dispatch
  }

  return {
    id: createdId,
    ...payload,
    createdAt: new Date().toISOString(),
  };
}

export async function markNotificationRead(id) {
  if (!id) return;
  await updateDoc(doc(db, COLLECTIONS.NOTIFICATIONS, id), { read: true });
}

export async function markAllNotificationsRead(userId) {
  if (!userId) return;

  const q = query(
    collection(db, COLLECTIONS.NOTIFICATIONS),
    where('userId', '==', userId),
    where('read', '==', false),
    limit(100)
  );
  const snap = await getDocs(q);
  if (snap.empty) return;

  const batch = writeBatch(db);
  snap.docs.forEach((docSnap) => {
    batch.update(docSnap.ref, { read: true });
  });
  await batch.commit();
}
