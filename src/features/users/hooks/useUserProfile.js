'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  getUserProfile,
  saveUserProfile,
  subscribeUserProfile,
} from '../services/userService';

export function useUserProfile() {
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const userId = user?.uid || null;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getUserProfile(user);
    setProfile(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (authLoading) return undefined;

    setLoading(true);
    const unsubscribe = subscribeUserProfile(
      user,
      (data) => {
        setProfile(data);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
    // Depend on primitive userId and authLoading so listener is not re-attached unnecessarily
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, authLoading]);

  const updateUserProfile = async (updates) => {
    setSaving(true);
    try {
      const updated = await saveUserProfile(user, updates);
      setProfile(updated);
      await refreshProfile();
      return updated;
    } finally {
      setSaving(false);
    }
  };

  return {
    profile,
    loading,
    saving,
    updateUserProfile,
    refresh: load,
  };
}
