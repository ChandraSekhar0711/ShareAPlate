import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';

function normalizeAdminUserDoc(item) {
  const data = item.data();
  return {
    id: item.id,
    uid: data.uid || item.id,
    displayName: data.displayName || data.name || data.email?.split('@')[0] || 'Neighbor',
    email: data.email || '',
    role: data.role || 'donor',
    neighborhood: data.neighborhood || '',
    bio: data.bio || '',
    verified: Boolean(data.verified),
    status: data.status || 'active',
    mealsShared: Number(data.mealsShared) || 0,
    mealsClaimed: Number(data.mealsClaimed) || 0,
    createdAt:
      typeof data.createdAt?.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.createdAt || '',
  };
}

function normalizeAdminReportDoc(item) {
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

export async function fetchAdminUsers() {
  const snap = await getDocs(query(collection(db, COLLECTIONS.USERS), limit(200)));
  if (snap.empty) return [];
  return snap.docs.map(normalizeAdminUserDoc);
}

export function subscribeAdminUsers(onData, onError) {
  const q = query(collection(db, COLLECTIONS.USERS), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      onData(snap.docs.map(normalizeAdminUserDoc));
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to admin users:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

export async function toggleUserVerification(userId, currentVerified) {
  const userRef = doc(db, COLLECTIONS.USERS, userId);
  let nextVerified;
  if (typeof currentVerified === 'boolean') {
    nextVerified = !currentVerified;
  } else {
    const snap = await getDoc(userRef);
    nextVerified = !(snap.exists() && Boolean(snap.data()?.verified));
  }

  await updateDoc(userRef, { verified: nextVerified });
  return nextVerified;
}

export async function toggleUserStatus(userId, currentStatus) {
  const userRef = doc(db, COLLECTIONS.USERS, userId);
  let resolvedCurrent = currentStatus;
  if (!resolvedCurrent) {
    const snap = await getDoc(userRef);
    resolvedCurrent = snap.exists() ? snap.data()?.status || 'active' : 'active';
  }
  const nextStatus = resolvedCurrent === 'active' ? 'suspended' : 'active';

  await updateDoc(userRef, { status: nextStatus });
  return nextStatus;
}

export async function fetchAdminReports() {
  const snap = await getDocs(query(collection(db, COLLECTIONS.REPORTS), limit(200)));
  if (snap.empty) return [];
  return snap.docs
    .map(normalizeAdminReportDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function subscribeAdminReports(onData, onError) {
  const q = query(collection(db, COLLECTIONS.REPORTS), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      const remote = snap.docs
        .map(normalizeAdminReportDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(remote);
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to admin reports:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

export async function createAdminReport({ targetType, targetTitle, reporter, reason }) {
  const payload = {
    targetType: targetType === 'user' ? 'user' : 'listing',
    targetTitle: String(targetTitle || '').trim(),
    reporter: String(reporter || 'Community Member').trim(),
    reason: String(reason || '').trim(),
    status: 'open',
  };

  const docRef = await addDoc(collection(db, COLLECTIONS.REPORTS), {
    ...payload,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...payload,
    createdAt: new Date().toISOString(),
  };
}

export async function resolveAdminReport(reportId, resolution = 'resolved') {
  await updateDoc(doc(db, COLLECTIONS.REPORTS, reportId), { status: resolution });
  return resolution;
}
