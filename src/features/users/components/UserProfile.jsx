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
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-[24px] border border-border bg-card p-6 sm:p-8 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-brand p-[2px] shrink-0 shadow-soft">
            <div className="w-full h-full rounded-full bg-card flex items-center justify-center text-lg font-display font-bold text-foreground">
              {getInitials(profile.displayName)}
            </div>
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-foreground">
              {profile.displayName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {profile.email} · {getRoleLabel(profile.role)}
            </p>
            <VerificationBadge verified={profile.verified} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 sm:text-right border-t sm:border-t-0 pt-5 sm:pt-0 border-border/80">
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-foreground">
              {metrics.mealsShared || 0}
            </p>
            <p className="text-xs text-muted-foreground">Shared</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-foreground">
              {metrics.mealsClaimed || 0}
            </p>
            <p className="text-xs text-muted-foreground">Claimed</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#16A34A]">
              {metrics.poundsRescued || 0} lb
            </p>
            <p className="text-xs text-muted-foreground">Rescued</p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-[24px] border border-border bg-card p-6 sm:p-8 shadow-soft space-y-6"
      >
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">
            Profile Settings
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            Update how neighbors recognize you during meal pickups and donations.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name" className="text-xs font-semibold">
              Display Name
            </Label>
            <Input
              id="profile-name"
              value={formState.displayName}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, displayName: e.target.value }))
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-neighborhood" className="text-xs font-semibold">
              Primary Neighborhood
            </Label>
            <Input
              id="profile-neighborhood"
              value={formState.neighborhood}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, neighborhood: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-role" className="text-xs font-semibold">
            Community Role
          </Label>
          <select
            id="profile-role"
            value={formState.role}
            onChange={(e) => setFormState((prev) => ({ ...prev, role: e.target.value }))}
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground outline-none transition-colors hover:border-foreground/20 focus:border-brand-purple/70 focus:ring-2 focus:ring-brand-purple/20"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-bio" className="text-xs font-semibold">
            Short Community Bio
          </Label>
          <Textarea
            id="profile-bio"
            rows={3}
            value={formState.bio}
            onChange={(e) => setFormState((prev) => ({ ...prev, bio: e.target.value }))}
            className="rounded-xl border-border bg-input-background focus-visible:border-brand-purple/70 focus-visible:ring-brand-purple/20"
          />
        </div>

        <div className="flex justify-end pt-2 border-t border-border/80">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </Button>
        </div>
      </form>
    </div>
  );
}
