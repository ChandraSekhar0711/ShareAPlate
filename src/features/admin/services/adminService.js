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
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';

const USERS_KEY = 'shareaplate_admin_users_v1';
const REPORTS_KEY = 'shareaplate_admin_reports_v1';

const INITIAL_USERS = [
  {
    id: 'usr-1',
    uid: 'usr-1',
    displayName: 'Elena Patel',
    email: 'elena.patel@example.org',
    role: 'donor',
    neighborhood: 'Maple Heights',
    bio: 'Home cook sharing surplus pasta and seasonal produce.',
    verified: true,
    status: 'active',
    mealsShared: 42,
    mealsClaimed: 4,
  },
  {
    id: 'usr-2',
    uid: 'usr-2',
    displayName: 'James Chen',
    email: 'james@hearthgrain.org',
    role: 'donor',
    neighborhood: 'Downtown District',
    bio: 'Local bakery partner sharing daily unsold sourdough loaves.',
    verified: true,
    status: 'active',
    mealsShared: 118,
    mealsClaimed: 2,
  },
  {
    id: 'usr-3',
    uid: 'usr-3',
    displayName: 'Aisha Morales',
    email: 'aisha.m@riversideaid.org',
    role: 'volunteer',
    neighborhood: 'Riverside',
    bio: 'Neighborhood mutual aid coordinator.',
    verified: true,
    status: 'active',
    mealsShared: 64,
    mealsClaimed: 12,
  },
  {
    id: 'usr-4',
    uid: 'usr-4',
    displayName: 'David Kim',
    email: 'david.kim@example.org',
    role: 'recipient',
    neighborhood: 'Green Valley',
    bio: 'Parent of two picking up family produce boxes.',
    verified: false,
    status: 'active',
    mealsShared: 3,
    mealsClaimed: 19,
  },
];

const INITIAL_REPORTS = [
  {
    id: 'rep-1',
    targetType: 'listing',
    targetTitle: 'Late-night Catering Sandwiches',
    reporter: 'Aisha Morales',
    reason: 'Missing allergen labeling for dairy and tree nuts',
    status: 'open',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'rep-2',
    targetType: 'user',
    targetTitle: 'Unclaimed Pickup No-Show',
    reporter: 'James Chen',
    reason: 'Reservation was not collected within the agreed 2-hour window',
    status: 'open',
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
  },
];

function readStore(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStore(key, data) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(data));
}

function normalizeAdminUserDoc(item) {
  const data = item.data();
  return {
    id: item.id,
    uid: data.uid || item.id,
    displayName: data.displayName || data.name || data.email?.split('@')[0] || 'Neighbor',
    email: data.email || '',
    role: data.role || 'donor',
    neighborhood: data.neighborhood || 'Local Community',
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
  const local = readStore(USERS_KEY, INITIAL_USERS);
  try {
    const snap = await getDocs(query(collection(db, COLLECTIONS.USERS), limit(100)));
    if (snap.empty) return local;
    const remote = snap.docs.map(normalizeAdminUserDoc);
    writeStore(USERS_KEY, remote);
    return remote;
  } catch {
    return local;
  }
}

export function subscribeAdminUsers(onData, onError) {
  const q = query(collection(db, COLLECTIONS.USERS), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(readStore(USERS_KEY, INITIAL_USERS));
        return;
      }
      const remote = snap.docs.map(normalizeAdminUserDoc);
      writeStore(USERS_KEY, remote);
      onData(remote);
    },
    (err) => {
      onData(readStore(USERS_KEY, INITIAL_USERS));
      if (onError) onError(err);
    }
  );
}

export async function toggleUserVerification(userId) {
  const current = readStore(USERS_KEY, INITIAL_USERS);
  const target = current.find((u) => u.id === userId);
  const nextVerified = target ? !target.verified : true;

  try {
    await updateDoc(doc(db, COLLECTIONS.USERS, userId), { verified: nextVerified });
  } catch {
    // Fallback to local update
  }

  const next = current.map((u) =>
    u.id === userId ? { ...u, verified: nextVerified } : u
  );
  writeStore(USERS_KEY, next);
  return next;
}

export async function toggleUserStatus(userId) {
  const current = readStore(USERS_KEY, INITIAL_USERS);
  const target = current.find((u) => u.id === userId);
  const nextStatus = target?.status === 'active' ? 'suspended' : 'active';

  try {
    await updateDoc(doc(db, COLLECTIONS.USERS, userId), { status: nextStatus });
  } catch {
    // Fallback to local update
  }

  const next = current.map((u) =>
    u.id === userId ? { ...u, status: nextStatus } : u
  );
  writeStore(USERS_KEY, next);
  return next;
}

export async function fetchAdminReports() {
  const local = readStore(REPORTS_KEY, INITIAL_REPORTS);
  try {
    const snap = await getDocs(query(collection(db, COLLECTIONS.REPORTS), limit(100)));
    if (snap.empty) return local;
    const remote = snap.docs
      .map(normalizeAdminReportDoc)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    writeStore(REPORTS_KEY, remote);
    return remote;
  } catch {
    return local;
  }
}

export function subscribeAdminReports(onData, onError) {
  const q = query(collection(db, COLLECTIONS.REPORTS), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(readStore(REPORTS_KEY, INITIAL_REPORTS));
        return;
      }
      const remote = snap.docs
        .map(normalizeAdminReportDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      writeStore(REPORTS_KEY, remote);
      onData(remote);
    },
    (err) => {
      onData(readStore(REPORTS_KEY, INITIAL_REPORTS));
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

  let createdId = `rep-${Date.now()}`;
  try {
    const docRef = await addDoc(collection(db, COLLECTIONS.REPORTS), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    createdId = docRef.id;
  } catch {
    // Local fallback
  }

  const record = {
    id: createdId,
    ...payload,
    createdAt: new Date().toISOString(),
  };
  const next = [record, ...readStore(REPORTS_KEY, INITIAL_REPORTS)];
  writeStore(REPORTS_KEY, next);
  return record;
}

export async function resolveAdminReport(reportId, resolution = 'resolved') {
  try {
    await updateDoc(doc(db, COLLECTIONS.REPORTS, reportId), { status: resolution });
  } catch {
    // Local fallback
  }

  const next = readStore(REPORTS_KEY, INITIAL_REPORTS).map((r) =>
    r.id === reportId ? { ...r, status: resolution } : r
  );
  writeStore(REPORTS_KEY, next);
  return next;
}
