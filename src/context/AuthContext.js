'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { auth, db, COLLECTIONS } from '@/lib/firebase';
import {
  buildBaseProfile,
  ensureUserDocument,
} from '@/features/users/services/userService';

const AuthContext = createContext({
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
});

function normalizeUserData(fallbackProfile, data) {
  return {
    ...fallbackProfile,
    ...data,
    uid: data.uid || fallbackProfile.uid,
    displayName: String(data.displayName || '').trim() || fallbackProfile.displayName,
    email: data.email || fallbackProfile.email,
    role: data.role || fallbackProfile.role,
    neighborhood: typeof data.neighborhood === 'string' ? data.neighborhood : '',
    bio: typeof data.bio === 'string' ? data.bio : '',
    verified: Boolean(data.verified),
    mealsShared: Number(data.mealsShared) || 0,
    mealsClaimed: Number(data.mealsClaimed) || 0,
    createdAt:
      typeof data.createdAt?.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.createdAt || fallbackProfile.createdAt,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (firebaseUser) => {
    if (!firebaseUser) {
      setProfile(null);
      return;
    }

    const fallbackProfile = buildBaseProfile(firebaseUser);
    try {
      const snap = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));
      if (snap.exists()) {
        setProfile(normalizeUserData(fallbackProfile, snap.data()));
      } else {
        setProfile(fallbackProfile);
      }
    } catch {
      setProfile(fallbackProfile);
    }
  };

  useEffect(() => {
    let unsubscribeProfile = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setUser(currentUser);

      if (!currentUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const fallbackProfile = buildBaseProfile(currentUser);
      const userRef = doc(db, COLLECTIONS.USERS, currentUser.uid);
      let didEnsureDoc = false;

      unsubscribeProfile = onSnapshot(
        userRef,
        (snap) => {
          const data = snap.exists() ? snap.data() || {} : null;
          const missingFields =
            !snap.exists() ||
            !data?.uid ||
            !data?.displayName ||
            !data?.role ||
            typeof data?.verified !== 'boolean';

          if (missingFields && !didEnsureDoc) {
            didEnsureDoc = true;
            ensureUserDocument(currentUser).catch((err) => {
              console.error('Error initializing Firestore user profile:', err);
            });
          }

          if (data) {
            setProfile(normalizeUserData(fallbackProfile, data));
          } else {
            setProfile(fallbackProfile);
          }
          setLoading(false);
        },
        () => {
          setProfile(fallbackProfile);
          setLoading(false);
        }
      );
    });

    return () => {
      if (unsubscribeProfile) unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  const refreshProfile = async () => {
    if (auth.currentUser) {
      await loadProfile(auth.currentUser);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => useContext(AuthContext);
export const useAuth = () => useContext(AuthContext);
