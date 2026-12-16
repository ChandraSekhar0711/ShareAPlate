'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Hourglass,
  KeyRound,
  MapPin,
  PackageCheck,
  PlusCircle,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { isReservationExpired } from '@/features/reservations/services/reservationService';
import {
  getCategoryLabel,
  isListingDelivered,
  isListingReadyForPickup,
  isReservationTerminal,
  LISTING_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { ReservationStatus } from '@/features/reservations/components/ReservationStatus';
import { formatPickupWindow, formatRelativeTime } from '@/lib/utils/dateUtils';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending Requests' },
  { key: 'accepted', label: 'Ready for Pickup' },
  { key: 'picked_up', label: 'Awaiting Confirmation' },
  { key: 'available', label: 'Available' },
  { key: 'delivered', label: 'Delivered' },
];

export default function MyListingsPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const { listings, loading, removeListing } = useFoodListings();
  const {
    donorReservations,
    acceptReservation,
    rejectReservation,
    verifyPickup,
    cancelClaim,
    expireReservation,
  } = useReservations();

  const [activeTab, setActiveTab] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [instructionInputs, setInstructionInputs] = useState({});
  const [codeInputs, setCodeInputs] = useState({});

  const currentUserId = user?.uid || profile?.uid || null;

  const myListings = useMemo(() => {
    if (!currentUserId) return [];
    return listings.filter((item) => item.donorId === currentUserId);
  }, [listings, currentUserId]);

  const findActiveReservationForListing = (listing) => {
    if (listing.activeReservationId) {
      return (
        donorReservations.find((res) => res.id === listing.activeReservationId) || null
      );
    }
    if (listing.completedReservationId) {
      return (
        donorReservations.find((res) => res.id === listing.completedReservationId) || null
      );
    }
    return (
      donorReservations.find(
        (res) =>
          res.listingId === listing.id && !isReservationTerminal(res.status)
      ) || null
    );
  };

  const tabCounts = useMemo(() => {
    const counts = {
      all: myListings.length,
      pending: 0,
      accepted: 0,
      picked_up: 0,
      available: 0,
      delivered: 0,
    };
    myListings.forEach((item) => {
      if (item.status === LISTING_STATUS.RESERVED) counts.pending += 1;
      else if (isListingReadyForPickup(item.status)) counts.accepted += 1;
      else if (item.status === LISTING_STATUS.PICKED_UP) counts.picked_up += 1;
      else if (item.status === LISTING_STATUS.AVAILABLE) counts.available += 1;
      else if (isListingDelivered(item.status)) counts.delivered += 1;
    });
    return counts;
  }, [myListings]);

  const filteredListings = useMemo(() => {
    return myListings.filter((item) => {
      switch (activeTab) {
        case 'pending':
          return item.status === LISTING_STATUS.RESERVED;
        case 'accepted':
          return isListingReadyForPickup(item.status);
        case 'picked_up':
          return item.status === LISTING_STATUS.PICKED_UP;
        case 'available':
          return item.status === LISTING_STATUS.AVAILABLE;
        case 'delivered':
          return isListingDelivered(item.status);
        default:
          return true;
      }
    });
  }, [myListings, activeTab]);

  const handleAcceptRequest = async (item, matchedRes) => {
    setBusyId(item.id);
    try {
      const customNote = instructionInputs[item.id] ?? item.pickupInstructions ?? '';
      await acceptReservation({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
        pickupInstructions: customNote,
      });
      toast.success(
        `Pickup request accepted for "${item.title}". The claimant now has your pickup location, instructions, and Get Directions.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to accept pickup request right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectRequest = async (item, matchedRes) => {
    setBusyId(item.id);
    try {
      await rejectReservation({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
      });
      toast.success(
        `Pickup request rejected. "${item.title}" is Available again for other neighbors.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to reject pickup request right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleVerifyPickupCode = async (item, matchedRes) => {
    const enteredCode = codeInputs[item.id] || '';
    if (!enteredCode.trim()) {
      toast.error('Please enter the claimant’s pickup code to verify handover.');
      return;
    }

    setBusyId(item.id);
    try {
      await verifyPickup({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
        pickupCodeInput: enteredCode,
      });
      setCodeInputs((prev) => ({ ...prev, [item.id]: '' }));
      toast.success(
        `Pickup code verified for "${item.title}"! Waiting for the claimant to confirm receipt.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to verify pickup code.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelAccepted = async (item, matchedRes) => {
    setBusyId(item.id);
    try {
      await cancelClaim({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
      });
      toast.success(
        `Pickup cancelled. "${item.title}" has been restored to Available.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to cancel this pickup right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExpireAndReopen = async (item, matchedRes) => {
    setBusyId(item.id);
    try {
      const res = await expireReservation({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
      });
      if (res?.expired) {
        toast.success(`Expired reservation cleared. "${item.title}" is Available again.`);
      } else {
        toast.info('This reservation has not reached its expiry time yet.');
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to expire reservation right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item) => {
    setBusyId(item.id);
    try {
      await removeListing(item.id);
      toast.success('Listing removed.');
    } catch (err) {
      toast.error(err?.message || 'Unable to remove listing.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Workspace / My Listings</p>
          <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
            Manage Your Food Listings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review self-pickup requests, verify handover codes, and track completed donations in real time.
          </p>
        </div>
        <Button asChild size="sm" className="whitespace-nowrap self-start sm:self-auto">
          <Link href={ROUTES.DONATE}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            New Listing
          </Link>
        </Button>
      </header>

      {myListings.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter your listings by pickup status"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.key;
            const count = tabCounts[tab.key] || 0;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    active ? 'text-primary-foreground/80' : 'text-muted-foreground'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {authLoading || loading ? (
        <Loading label="Loading your listings" rows={3} />
      ) : myListings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="You haven't posted any listings yet"
          description="Share surplus food from your kitchen or cafe to help neighbors nearby. Only listings you create appear here."
          actionLabel="Create First Listing"
          actionHref={ROUTES.DONATE}
        />
      ) : filteredListings.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="No listings in this stage"
          description="Switch filter tabs above to view your other food listings and pickup requests."
        />
      ) : (
        <div className="space-y-4">
          {filteredListings.map((item) => {
            const matchedRes = findActiveReservationForListing(item);
            const claimantName = matchedRes?.claimantName || item.claimedByName || '';
            const claimantMeta = [
              matchedRes?.claimantRole ? matchedRes.claimantRole : null,
              matchedRes?.claimantNeighborhood || null,
              matchedRes?.claimantEmail || null,
            ].filter(Boolean);
            const pickupCode = matchedRes?.pickupCode || item.pickupCode || '';
            const isBusy = busyId === item.id;
            const expired = matchedRes ? isReservationExpired(matchedRes) : false;
            const showWorkflowStatus = item.status !== LISTING_STATUS.AVAILABLE;

            return (
              <article
                key={item.id}
                className="rounded-xl border border-border bg-card p-5 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{getCategoryLabel(item.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.servings} servings</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Best before {formatPickupWindow(item.bestBefore)}
                      </span>
                    </div>

                    <h2 className="text-base font-semibold text-foreground">
                      {item.title}
                    </h2>

                    <p className="text-xs text-muted-foreground inline-flex flex-wrap items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="text-foreground font-medium">
                        {item.neighborhood || 'Neighborhood'}
                      </span>
                      {item.pickupAddress && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.pickupAddress}</span>
                        </>
                      )}
                    </p>

                    {showWorkflowStatus ? (
                      <div className="pt-1">
                        <ReservationStatus
                          status={item.status}
                          pickupCode={
                            item.status === LISTING_STATUS.RESERVED ||
                            isListingReadyForPickup(item.status)
                              ? pickupCode
                              : null
                          }
                          pickupConfirmed={Boolean(
                            item.pickupConfirmed || matchedRes?.pickupConfirmed
                          )}
                          perspective="donor"
                          showProgress
                        />
                      </div>
                    ) : (
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          Available for Pickup Requests
                        </span>
                      </div>
                    )}
                  </div>

                  {item.status === LISTING_STATUS.AVAILABLE && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={isBusy}
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                        Delete
                      </Button>
                    </div>
                  )}

                  {isListingDelivered(item.status) && (
                    <div className="flex flex-col items-start lg:items-end gap-1 shrink-0">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Delivered
                      </span>
                      {claimantName && (
                        <p className="text-xs text-muted-foreground">
                          Collected by {claimantName}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Step 2: Pending Approval Details & Accept / Reject Controls */}
                {item.status === LISTING_STATUS.RESERVED && (
                  <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-foreground inline-flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4 text-primary shrink-0" />
                          <span>
                            Requested by {claimantName || 'Neighbor'}
                            {matchedRes?.claimantVerified ? ' (Verified)' : ''}
                          </span>
                        </p>
                        {claimantMeta.length > 0 && (
                          <p className="text-xs text-muted-foreground capitalize">
                            {claimantMeta.join(' · ')}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Requested {matchedRes?.createdAt ? formatRelativeTime(matchedRes.createdAt) : 'just now'}
                          {matchedRes?.expiresAt && (
                            <>
                              {' · '}
                              {expired
                                ? 'Reservation expired'
                                : `Expires ${formatPickupWindow(matchedRes.expiresAt)}`}
                            </>
                          )}
                        </p>
                      </div>
                      {pickupCode && (
                        <span className="text-xs font-mono text-muted-foreground shrink-0">
                          Verification code: <strong className="text-foreground">{pickupCode}</strong>
                        </span>
                      )}
                    </div>

                    {!expired ? (
                      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                        <Input
                          value={
                            instructionInputs[item.id] ?? item.pickupInstructions ?? ''
                          }
                          onChange={(e) =>
                            setInstructionInputs((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional pickup instructions (e.g., Ring bell #2, porch cooler)"
                          className="bg-background text-xs h-9 flex-1"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleRejectRequest(item, matchedRes)}
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1.5" />
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleAcceptRequest(item, matchedRes)}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            {isBusy ? 'Accepting...' : 'Accept Request'}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <p className="text-xs text-destructive inline-flex items-center gap-1.5">
                          <Hourglass className="w-3.5 h-3.5" />
                          This pickup request expired before acceptance.
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => handleExpireAndReopen(item, matchedRes)}
                        >
                          Reopen as Available
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 3: Accepted / Ready for Pickup — Donor Verifies Claimant's Handover Code */}
                {isListingReadyForPickup(item.status) && (
                  <div className="rounded-lg border border-sky-500/25 bg-sky-500/5 p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-foreground">
                          Accepted for self-pickup by {claimantName || 'Neighbor'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          The claimant has your pickup location &amp; directions. When they arrive, enter their verification code below to confirm handover.
                        </p>
                      </div>
                      {matchedRes?.expiresAt && (
                        <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                          {expired
                            ? 'Pickup window expired'
                            : `Window ends ${formatPickupWindow(matchedRes.expiresAt)}`}
                        </span>
                      )}
                    </div>

                    {!expired ? (
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <div className="relative flex-1 max-w-xs">
                          <KeyRound className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                          <Input
                            value={codeInputs[item.id] || ''}
                            onChange={(e) =>
                              setCodeInputs((prev) => ({
                                ...prev,
                                [item.id]: e.target.value.toUpperCase(),
                              }))
                            }
                            placeholder="Enter claimant code (e.g., SAP-1234)"
                            className="bg-background pl-8 text-xs h-9 font-mono uppercase"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleVerifyPickupCode(item, matchedRes)}
                          >
                            <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                            {isBusy ? 'Verifying...' : 'Verify Pickup Code'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleCancelAccepted(item, matchedRes)}
                          >
                            Cancel Pickup
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-destructive inline-flex items-center gap-1.5">
                          <Hourglass className="w-3.5 h-3.5" />
                          The pickup window expired without handover.
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => handleExpireAndReopen(item, matchedRes)}
                        >
                          Expire &amp; Reopen Listing
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 4: Handover Verified — Waiting on Claimant Receipt Confirmation */}
                {item.status === LISTING_STATUS.PICKED_UP && (
                  <div className="rounded-lg border border-indigo-500/25 bg-indigo-500/5 p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-foreground inline-flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span>
                        Pickup verified for <strong>{claimantName || 'claimant'}</strong>. This listing will automatically switch to <strong>Delivered</strong> once they confirm receipt.
                      </span>
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
