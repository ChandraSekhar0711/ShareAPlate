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

const SELF_ASSIGNABLE_ROLES = new Set([
  ROLES.DONOR,
  ROLES.RECIPIENT,
  ROLES.VOLUNTEER,
]);

function resolveSafeRole(requestedRole, existingRole) {
  if (existingRole === ROLES.ADMIN && (!requestedRole || requestedRole === ROLES.ADMIN)) {
    return ROLES.ADMIN;
  }
  if (SELF_ASSIGNABLE_ROLES.has(requestedRole)) {
    return requestedRole;
  }
  if (SELF_ASSIGNABLE_ROLES.has(existingRole)) {
    return existingRole;
  }
  return ROLES.DONOR;
}

export function buildBaseProfile(firebaseUser) {
  if (!firebaseUser?.uid) return null;
  return {
    uid: firebaseUser.uid,
    displayName:
      firebaseUser.displayName ||
      firebaseUser.email?.split('@')[0] ||
      'Community Member',
    email: firebaseUser.email || '',
    photoURL: firebaseUser.photoURL || '',
    role: ROLES.DONOR,
    neighborhood: '',
    bio: '',
    verified: false,
    mealsShared: 0,
    mealsClaimed: 0,
    createdAt: '',
  };
}

function mergeProfileSnapshot(baseProfile, data = {}) {
  const safeDisplayName =
    String(data.displayName || '').trim() || baseProfile.displayName;
  return {
    ...baseProfile,
    ...data,
    uid: data.uid || baseProfile.uid,
    displayName: safeDisplayName,
    email: data.email || baseProfile.email,
    role: data.role || baseProfile.role,
    neighborhood: typeof data.neighborhood === 'string' ? data.neighborhood : '',
    bio: typeof data.bio === 'string' ? data.bio : '',
    verified: Boolean(data.verified),
    mealsShared: Number(data.mealsShared) || 0,
    mealsClaimed: Number(data.mealsClaimed) || 0,
    createdAt:
      typeof data.createdAt?.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.createdAt || baseProfile.createdAt,
  };
}

function buildCompleteFirestoreUserPayload(firebaseUser, existingData = {}, updates = {}) {
  const fallbackName =
    firebaseUser.displayName ||
    firebaseUser.email?.split('@')[0] ||
    'Community Member';

  const rawDisplayName =
    updates.displayName !== undefined
      ? updates.displayName
      : existingData.displayName !== undefined
        ? existingData.displayName
        : fallbackName;

  const displayName = String(rawDisplayName || '').trim() || fallbackName;
  const email = String(
    firebaseUser.email || updates.email || existingData.email || ''
  ).trim();
  const neighborhood = String(
    updates.neighborhood !== undefined
      ? updates.neighborhood
      : existingData.neighborhood || ''
  ).trim();
  const bio = String(
    updates.bio !== undefined ? updates.bio : existingData.bio || ''
  ).trim();

  const role = resolveSafeRole(updates.role, existingData.role);
  const verified =
    typeof existingData.verified === 'boolean' ? existingData.verified : false;
  const mealsShared =
    typeof existingData.mealsShared === 'number' && existingData.mealsShared >= 0
      ? existingData.mealsShared
      : 0;
  const mealsClaimed =
    typeof existingData.mealsClaimed === 'number' && existingData.mealsClaimed >= 0
      ? existingData.mealsClaimed
      : 0;

  return {
    uid: firebaseUser.uid,
    displayName,
    email,
    role,
    neighborhood,
    bio,
    verified,
    mealsShared,
    mealsClaimed,
    createdAt: existingData.createdAt || serverTimestamp(),
  };
}

export async function ensureUserDocument(firebaseUser, extraFields = {}) {
  if (!firebaseUser?.uid) return null;

  const userRef = doc(db, COLLECTIONS.USERS, firebaseUser.uid);
  const snap = await getDoc(userRef);
  const existingData = snap.exists() ? snap.data() || {} : {};

  const isMissingCoreFields =
    !snap.exists() ||
    !existingData.uid ||
    !existingData.displayName ||
    !existingData.role ||
    typeof existingData.verified !== 'boolean' ||
    typeof existingData.mealsShared !== 'number' ||
    typeof existingData.mealsClaimed !== 'number' ||
    existingData.neighborhood === undefined ||
    existingData.bio === undefined;

  if (isMissingCoreFields || Object.keys(extraFields).length > 0) {
    const payload = buildCompleteFirestoreUserPayload(
      firebaseUser,
      existingData,
      extraFields
    );
    await setDoc(userRef, payload, { merge: true });
    return mergeProfileSnapshot(buildBaseProfile(firebaseUser), {
      ...payload,
      createdAt:
        typeof existingData.createdAt?.toDate === 'function'
          ? existingData.createdAt.toDate().toISOString()
          : existingData.createdAt || new Date().toISOString(),
    });
  }

  return mergeProfileSnapshot(buildBaseProfile(firebaseUser), existingData);
}

export async function getUserProfile(firebaseUser) {
  const baseProfile = buildBaseProfile(firebaseUser);
  if (!firebaseUser?.uid || !baseProfile) return null;

  try {
    const snap = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));
    if (snap.exists()) {
      return mergeProfileSnapshot(baseProfile, snap.data());
    }
  } catch (error) {
    console.error('Error fetching user profile:', error);
  }
  return baseProfile;
}

export function subscribeUserProfile(firebaseUser, onData, onError) {
  const baseProfile = buildBaseProfile(firebaseUser);
  if (!firebaseUser?.uid || !baseProfile) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, COLLECTIONS.USERS, firebaseUser.uid),
    (snap) => {
      if (snap.exists()) {
        onData(mergeProfileSnapshot(baseProfile, snap.data()));
      } else {
        onData(baseProfile);
      }
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to user profile:', err?.message || err);
      }
      onData(baseProfile);
      if (onError) onError(err);
    }
  );
}

export async function saveUserProfile(firebaseUser, updates = {}) {
  const activeUser = firebaseUser || auth.currentUser;
  if (!activeUser?.uid) {
    throw new Error('Please sign in to save your profile.');
  }

  const userRef = doc(db, COLLECTIONS.USERS, activeUser.uid);
  const existingSnap = await getDoc(userRef);
  const existingData = existingSnap.exists() ? existingSnap.data() || {} : {};

  const payload = buildCompleteFirestoreUserPayload(
    activeUser,
    existingData,
    updates
  );

  if (auth.currentUser && payload.displayName && payload.displayName !== auth.currentUser.displayName) {
    try {
      await updateProfile(auth.currentUser, { displayName: payload.displayName });
    } catch {
      // Non-blocking Auth displayName sync
    }
  }

  await setDoc(userRef, payload, { merge: true });

  return mergeProfileSnapshot(buildBaseProfile(activeUser), {
    ...payload,
    createdAt:
      typeof existingData.createdAt?.toDate === 'function'
        ? existingData.createdAt.toDate().toISOString()
        : existingData.createdAt || new Date().toISOString(),
  });
}

export async function getUserClaimedMetrics(userId) {
  if (!userId) return [];
  try {
    const reservationsRef = collection(db, COLLECTIONS.RESERVATIONS);
    const q = query(
      reservationsRef,
      where('claimantId', '==', userId),where('status',"==","completed"),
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