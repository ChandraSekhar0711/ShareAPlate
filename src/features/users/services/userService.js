import { updateProfile } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, COLLECTIONS } from '@/lib/firebase';
import { ROLES } from '@/lib/constants/roles';

const LOCAL_PROFILE_KEY = 'shareaplate_user_profile_v1';

const DEFAULT_PROFILE = {
  uid: 'local-member',
  displayName: 'Community Neighbor',
  email: 'neighbor@shareaplate.org',
  role: ROLES.DONOR,
  neighborhood: 'Downtown District',
  bio: 'Home cook sharing extra weekend meals and fresh backyard herbs.',
  verified: false,
  mealsShared: 0,
  mealsClaimed: 0,
  createdAt: '2026-01-15T12:00:00.000Z',
};

function readLocalProfile() {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(LOCAL_PROFILE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

function buildMergedBase(firebaseUser) {
  const local = readLocalProfile();
  if (!firebaseUser) return local;
  return {
    ...local,
    uid: firebaseUser.uid,
    email: firebaseUser.email || local.email,
    displayName: firebaseUser.displayName || local.displayName,
    photoURL: firebaseUser.photoURL || '',
  };
}

function mergeProfileSnapshot(mergedBase, data) {
  return {
    ...mergedBase,
    ...data,
    createdAt:
      typeof data.createdAt?.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.createdAt || mergedBase.createdAt,
  };
}

export async function getUserProfile(firebaseUser) {
  const mergedBase = buildMergedBase(firebaseUser);
  if (!firebaseUser) return mergedBase;

  try {
    const snap = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));
    if (snap.exists()) {
      return mergeProfileSnapshot(mergedBase, snap.data());
    }
  } catch {
    // Fallback to mergedBase
  }
  return mergedBase;
}

export function subscribeUserProfile(firebaseUser, onData, onError) {
  const mergedBase = buildMergedBase(firebaseUser);
  if (!firebaseUser?.uid) {
    onData(mergedBase);
    return () => {};
  }

  return onSnapshot(
    doc(db, COLLECTIONS.USERS, firebaseUser.uid),
    (snap) => {
      if (snap.exists()) {
        onData(mergeProfileSnapshot(mergedBase, snap.data()));
      } else {
        onData(mergedBase);
      }
    },
    (err) => {
      onData(mergedBase);
      if (onError) onError(err);
    }
  );
}

export async function saveUserProfile(firebaseUser, updates) {
  const next = { ...readLocalProfile(), ...updates };
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(next));
  }

  if (firebaseUser && auth.currentUser) {
    if (updates.displayName) {
      try {
        await updateProfile(auth.currentUser, { displayName: updates.displayName });
      } catch {
        // Non-blocking
      }
    }
    try {
      const userRef = doc(db, COLLECTIONS.USERS, firebaseUser.uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        await setDoc(
          userRef,
          {
            uid: firebaseUser.uid,
            displayName: next.displayName || firebaseUser.displayName || 'Community Neighbor',
            email: firebaseUser.email || next.email || '',
            neighborhood: next.neighborhood || '',
            bio: next.bio || '',
          },
          { merge: true }
        );
      } else {
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          displayName: next.displayName || firebaseUser.displayName || 'Community Neighbor',
          email: firebaseUser.email || next.email || '',
          role: next.role || ROLES.DONOR,
          neighborhood: next.neighborhood || 'Local Community',
          bio: next.bio || '',
          verified: false,
          mealsShared: Number(next.mealsShared) || 0,
          mealsClaimed: Number(next.mealsClaimed) || 0,
          createdAt: serverTimestamp(),
        });
      }
    } catch {
      // Fallback saved in localStorage
    }
  }

  return next;
}

export async function getUserClaimedMetrics(userId) {
  if (!userId) return [];
  try {
    const reservationsRef = collection(db, COLLECTIONS.RESERVATIONS);
    const q = query(
      reservationsRef,
      where('claimantId', '==', userId),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));
  } catch (error) {
    console.error('Error fetching claimed metrics:', error);
    return [];
  }
}

export async function getUserDonatedMetrics(userId) {
  if (!userId) return [];
  try {
    const listingsRef = collection(db, COLLECTIONS.FOOD_LISTINGS);
    const q = query(listingsRef, where('donorId', '==', userId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));
  } catch (error) {
    console.error('Error fetching donated metrics:', error);
    return [];
  }
}