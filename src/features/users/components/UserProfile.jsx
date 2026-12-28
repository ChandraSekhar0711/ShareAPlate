'use client';

import { useEffect, useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getInitials } from '@/lib/utils';
import { getRoleLabel, ROLE_OPTIONS } from '@/lib/constants/roles';
import { formatRelativeTime } from '@/lib/utils/dateUtils';
import { Loading } from '@/components/common/Loading';
import {
  calculateAverageRating,
  subscribeRatingsReceivedByUser,
} from '@/features/reservations/services/ratingService';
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
  const [receivedRatings, setReceivedRatings] = useState([]);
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

  useEffect(() => {
    if (!userId) return undefined;
    return subscribeRatingsReceivedByUser(userId, (items) => {
      setReceivedRatings(items);
    });
  }, [userId]);

  const ratingSummary = useMemo(
    () => calculateAverageRating(receivedRatings),
    [receivedRatings]
  );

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
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <VerificationBadge verified={profile.verified} />
              {ratingSummary.count > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/40 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-200 tabular-nums">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{ratingSummary.average.toFixed(1)}</span>
                  <span className="text-amber-700/75 dark:text-amber-300/75">
                    ({ratingSummary.count})
                  </span>
                </span>
              )}
            </div>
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

      {receivedRatings.length > 0 && (
        <section className="rounded-[24px] border border-border bg-card p-6 sm:p-7 shadow-soft space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                Community Feedback
              </h3>
              <p className="text-sm text-muted-foreground">
                Ratings from neighbors after completed pickups
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="font-display text-2xl font-bold text-foreground inline-flex items-center gap-1.5">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                {ratingSummary.average.toFixed(1)}
              </p>
              <p className="text-xs text-muted-foreground">
                {ratingSummary.count} {ratingSummary.count === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {receivedRatings.slice(0, 4).map((rating) => (
              <div
                key={rating.id}
                className="rounded-2xl border border-border/80 bg-secondary/35 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < rating.score
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-muted-foreground/30'
                        }`}
                      />
                    ))}
                  </span>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {formatRelativeTime(rating.createdAt)}
                  </span>
                </div>
                {rating.note ? (
                  <p className="text-xs text-foreground leading-relaxed">
                    &ldquo;{rating.note}&rdquo;
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    Completed handoff rated {rating.score}/5.
                  </p>
                )}
                <p className="text-[11px] text-muted-foreground truncate">
                  {rating.raterName} · {rating.listingTitle}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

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
