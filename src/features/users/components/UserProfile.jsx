'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getInitials } from '@/lib/utils';
import { getRoleLabel, ROLE_OPTIONS } from '@/lib/constants/roles';
import { Loading } from '@/components/common/Loading';
import { useUserProfile } from '../hooks/useUserProfile';
import { VerificationBadge } from './VerificationBadge';
import { getUserClaimedMetrics, getUserDonatedMetrics } from '../services/userService';

export function UserProfile() {
  const { profile, loading, saving, updateUserProfile } = useUserProfile();
  const userId = profile?.uid || null;
  const [metrics, setMetrics] = useState({
    mealsClaimed: 0,
    mealsShared: 0,
    poundsRescued: 0,
  });
  const [formState, setFormState] = useState({
    displayName: '',
    neighborhood: '',
    role: 'donor',
    bio: '',
  });

  useEffect(() => {
    if (profile) {
      setFormState({
        displayName: profile.displayName || '',
        neighborhood: profile.neighborhood || '',
        role: profile.role || 'donor',
        bio: profile.bio || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!userId) return undefined;

    let cancelled = false;
    async function fetchUserMetrics() {
      const [claimed, donated] = await Promise.all([
        getUserClaimedMetrics(userId),
        getUserDonatedMetrics(userId),
      ]);
      if (cancelled) return;

      const safeClaimed = Array.isArray(claimed) ? claimed : [];
      const safeDonated = Array.isArray(donated) ? donated : [];
      const totalPounds =
        Math.round(
          safeDonated.reduce((sum, item) => sum + (Number(item.weightLbs) || 0), 0) * 10
        ) / 10;

      setMetrics((prev) => ({
        ...prev,
        mealsClaimed: safeClaimed.length,
        mealsShared: safeDonated.length,
        poundsRescued: totalPounds,
      }));
    }

    fetchUserMetrics();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (loading || !profile) {
    return <Loading label="Loading profile" rows={2} />;
  }

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmedName = formState.displayName.trim();
    if (!trimmedName) {
      toast.error('Please enter your display name.');
      return;
    }
    try {
      await updateUserProfile({
        ...formState,
        displayName: trimmedName,
        neighborhood: formState.neighborhood.trim(),
        bio: formState.bio.trim(),
      });
      toast.success('Profile preferences saved.');
    } catch (err) {
      toast.error(err?.message || 'Unable to save profile changes. Please try again.');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xl font-semibold shrink-0">
            {getInitials(profile.displayName)}
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-foreground">{profile.displayName}</h2>
            <p className="text-sm text-muted-foreground">
              {profile.email} · {getRoleLabel(profile.role)}
            </p>
            <VerificationBadge verified={profile.verified} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 sm:text-right border-t sm:border-t-0 pt-4 sm:pt-0 border-border">
          <div>
            <p className="font-mono text-xl font-medium tabular-nums text-foreground">
              {metrics.mealsShared || 0}
            </p>
            <p className="text-xs text-muted-foreground">Meals Shared</p>
          </div>
          <div>
            <p className="font-mono text-xl font-medium tabular-nums text-foreground">
              {metrics.mealsClaimed || 0}
            </p>
            <p className="text-xs text-muted-foreground">Claimed</p>
          </div>
          <div>
            <p className="font-mono text-xl font-medium tabular-nums text-foreground">
              {metrics.poundsRescued || 0} lb
            </p>
            <p className="text-xs text-muted-foreground">Food Saved</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div>
          <h3 className="text-base font-semibold text-foreground">Profile Settings</h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            Update how neighbors recognize you during meal pickups and donations.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Display Name</Label>
            <Input
              id="profile-name"
              value={formState.displayName}
              onChange={(e) => setFormState((prev) => ({ ...prev, displayName: e.target.value }))}
              className="bg-input-background"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-neighborhood">Primary Neighborhood</Label>
            <Input
              id="profile-neighborhood"
              value={formState.neighborhood}
              onChange={(e) => setFormState((prev) => ({ ...prev, neighborhood: e.target.value }))}
              className="bg-input-background"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-role">Community Role</Label>
          <select
            id="profile-role"
            value={formState.role}
            onChange={(e) => setFormState((prev) => ({ ...prev, role: e.target.value }))}
            className="w-full h-10 rounded-md border border-input bg-input-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-bio">Short Community Bio</Label>
          <Textarea
            id="profile-bio"
            rows={3}
            value={formState.bio}
            onChange={(e) => setFormState((prev) => ({ ...prev, bio: e.target.value }))}
            className="bg-input-background"
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </Button>
        </div>
      </form>
    </div>
  );
}
