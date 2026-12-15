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

const STORAGE_KEY = 'shareaplate_notifications_v1';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    userId: 'local-user',
    type: 'reservation',
    title: 'Pickup confirmed for Vegetable Curry Trays',
    message: 'Community Harvest Kitchen confirmed your pickup code SAP-482 for Riverside.',
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: 'notif-2',
    userId: 'local-user',
    type: 'nearby',
    title: 'Fresh Sourdough & Produce posted 0.4 mi away',
    message: 'James Chen shared a 10-serving bakery and produce basket in Downtown District.',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: 'notif-3',
    userId: 'local-user',
    type: 'impact',
    title: 'Monthly waste-reduction milestone reached',
    message: 'Your shared meals helped prevent an estimated 38 lbs of CO2 emissions this month.',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    read: true,
  },
];

function readLocal() {
  if (typeof window === 'undefined') return INITIAL_NOTIFICATIONS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_NOTIFICATIONS;
  }
}

function writeLocal(items) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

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
  const local = readLocal();
  if (!userId) return local;

  try {
    const q = query(
      collection(db, COLLECTIONS.NOTIFICATIONS),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return local;

    const remote = snap.docs
      .map(normalizeNotificationDoc)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    writeLocal(remote);
    return remote;
  } catch {
    return local;
  }
}

export function subscribeNotifications(userId, onData, onError) {
  if (!userId) {
    onData(readLocal());
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.NOTIFICATIONS),
    where('userId', '==', userId),
    limit(50)
  );

  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(readLocal());
        return;
      }
      const remote = snap.docs
        .map(normalizeNotificationDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      writeLocal(remote);
      onData(remote);
    },
    (err) => {
      onData(readLocal());
      if (onError) onError(err);
    }
  );
}

export async function createNotification({ userId, type = 'reservation', title, message }) {
  const payload = {
    userId: String(userId || 'local-user'),
    type,
    title: String(title || '').trim(),
    message: String(message || '').trim(),
    read: false,
  };

  let createdId = `notif-${Date.now()}`;
  try {
    if (userId) {
      const docRef = await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      createdId = docRef.id;
    }
  } catch {
    // Fallback to local cache
  }

  const record = {
    id: createdId,
    ...payload,
    createdAt: new Date().toISOString(),
  };
  writeLocal([record, ...readLocal()]);
  return record;
}

export async function markNotificationRead(id) {
  try {
    await updateDoc(doc(db, COLLECTIONS.NOTIFICATIONS, id), { read: true });
  } catch {
    // Local fallback
  }
  const next = readLocal().map((item) => (item.id === id ? { ...item, read: true } : item));
  writeLocal(next);
  return next;
}

export async function markAllNotificationsRead(userId) {
  const current = readLocal();
  try {
    if (userId) {
      const q = query(
        collection(db, COLLECTIONS.NOTIFICATIONS),
        where('userId', '==', userId),
        where('read', '==', false),
        limit(50)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((docSnap) => {
          batch.update(docSnap.ref, { read: true });
        });
        await batch.commit();
      }
    }
  } catch {
    // Local fallback
  }
  const next = current.map((item) => ({ ...item, read: true }));
  writeLocal(next);
  return next;
}
