import { updateProfile } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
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
  verified: true,
  mealsShared: 18,
  mealsClaimed: 6,
  poundsRescued: 24.5,
  joinedAt: '2026-01-15T12:00:00.000Z',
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

export async function getUserProfile(firebaseUser) {
  const local = readLocalProfile();
  if (!firebaseUser) return local;

  const mergedBase = {
    ...local,
    uid: firebaseUser.uid,
    email: firebaseUser.email || local.email,
    displayName: firebaseUser.displayName || local.displayName,
    photoURL: firebaseUser.photoURL || '',
  };

  try {
    const snap = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));
    if (snap.exists()) {
      return { ...mergedBase, ...snap.data() };
    }
  } catch {
    // Fallback to mergedBase
  }
  return mergedBase;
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
      await setDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid), updates, { merge: true });
    } catch {
      // Fallback saved in localStorage
    }
  }

  return next;
}
