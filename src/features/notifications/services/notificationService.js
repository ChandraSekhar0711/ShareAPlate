import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import { sendPushNotification } from '@/lib/firebase/messaging';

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

export async function createNotification({
  userId,
  type = 'reservation',
  title,
  message,
  listingId = null,
  reservationId = null,
}) {
  if (!userId) return null;

  const payload = {
    userId: String(userId),
    type,
    title: String(title || '').trim(),
    message: String(message || '').trim(),
    read: false,
    ...(listingId ? { listingId: String(listingId) } : {}),
    ...(reservationId ? { reservationId: String(reservationId) } : {}),
  };

  const docRef = await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    ...payload,
    createdAt: serverTimestamp(),
  });

  const targetLink = payload.title.toLowerCase().includes('claim')
    ? '/my-listings'
    : type === 'reservation'
      ? '/dashboard'
      : '/notifications';

  sendPushNotification({
    targetUserId: payload.userId,
    title: payload.title,
    message: payload.message,
    link: targetLink,
    listingId: payload.listingId || null,
    reservationId: payload.reservationId || null,
  }).catch(() => {
    // Non-blocking background push dispatch
  });

  return {
    id: docRef.id,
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
