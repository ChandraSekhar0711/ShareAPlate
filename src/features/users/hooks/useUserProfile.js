'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getUserProfile, saveUserProfile } from '../services/userService';

export function useUserProfile() {
  const { user, refreshProfile } = useAuth();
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
    load();
  }, [load]);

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
