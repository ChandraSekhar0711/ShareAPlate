'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Hourglass,
  KeyRound,
  Lock,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  PlusCircle,
  ShieldCheck,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import { isReservationExpired } from '@/features/reservations/services/reservationService';
import {
  isListingDelivered,
  isListingReadyForPickup,
  isReservationAccepted,
  isReservationPending,
  isReservationTerminal,
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { buildExternalDirectionsUrl } from '@/features/discovery/utils/externalMapsUrl';
import { ImpactCards } from '@/features/impact/components/ImpactCards';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { ReservationStatus } from '@/features/reservations/components/ReservationStatus';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';
import { formatPickupWindow, formatRelativeTime } from '@/lib/utils/dateUtils';

const CLAIMANT_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending Approval' },
  { key: 'accepted', label: 'Ready / Handover' },
  { key: 'completed', label: 'Completed' },
  { key: 'closed', label: 'Closed' },
];

export default function DashboardOverviewPage() {
  const { user, profile } = useAuth();
  const { listings, loading: listingsLoading, refresh } = useFoodListings();
  const {
    reservations,
    donorReservations,
    acceptReservation,
    rejectReservation,
    verifyPickup,
    cancelClaim,
    confirmReceived,
    expireReservation,
  } = useReservations();
  const { metrics, loading: metricsLoading } = useImpactMetrics();
  const [busyId, setBusyId] = useState(null);
  const [codeInputs, setCodeInputs] = useState({});
  const [claimantTab, setClaimantTab] = useState('all');

  const currentUserId = user?.uid || profile?.uid || null;

  const incomingDonorItems = useMemo(() => {
    if (!currentUserId) return [];
    const donorListings = listings.filter(
      (item) =>
        item.donorId === currentUserId &&
        (item.status === LISTING_STATUS.RESERVED ||
          isListingReadyForPickup(item.status) ||
          item.status === LISTING_STATUS.PICKED_UP ||
          isListingDelivered(item.status))
    );

    return donorListings.map((listing) => {
      const matchedRes = listing.activeReservationId
        ? donorReservations.find((res) => res.id === listing.activeReservationId) || null
        : listing.completedReservationId
          ? donorReservations.find((res) => res.id === listing.completedReservationId) || null
          : donorReservations.find(
              (res) =>
                res.listingId === listing.id && !isReservationTerminal(res.status)
            ) || null;
      return {
        id: matchedRes?.id || listing.id,
        listingId: listing.id,
        reservationId: matchedRes?.id || listing.activeReservationId || null,
        listingTitle: listing.title,
        claimantName: matchedRes?.claimantName || listing.claimedByName || 'Neighbor',
        claimantRole: matchedRes?.claimantRole || '',
        claimantNeighborhood: matchedRes?.claimantNeighborhood || '',
        pickupCode: matchedRes?.pickupCode || listing.pickupCode || '',
        pickupConfirmed: Boolean(listing.pickupConfirmed || matchedRes?.pickupConfirmed),
        createdAt: matchedRes?.createdAt || listing.createdAt,
        expiresAt: matchedRes?.expiresAt || listing.activeReservationExpiresAt || null,
        expired: matchedRes ? isReservationExpired(matchedRes) : false,
        neighborhood: listing.neighborhood || matchedRes?.neighborhood || '',
        status: listing.status,
      };
    });
  }, [listings, donorReservations, currentUserId]);

  const resolvedClaimantReservations = useMemo(() => {
    return reservations.map((res) => {
      const matchedListing = listings.find((item) => item.id === res.listingId) || null;
      const isTerminal = isReservationTerminal(res.status);
      const isActiveForListing =
        Boolean(matchedListing) &&
        !isTerminal &&
        matchedListing.activeReservationId === res.id;

      // Terminal reservations (cancelled/rejected/expired/completed) are permanently immutable
      const liveStatus = isTerminal
        ? res.status
        : isActiveForListing && isListingDelivered(matchedListing.status)
          ? RESERVATION_STATUS.COMPLETED
          : isActiveForListing && matchedListing.status === LISTING_STATUS.PICKED_UP
            ? RESERVATION_STATUS.PICKED_UP
            : isActiveForListing && isListingReadyForPickup(matchedListing.status)
              ? matchedListing.status === LISTING_STATUS.ON_DELIVERY
                ? RESERVATION_STATUS.ON_DELIVERY
                : RESERVATION_STATUS.ACCEPTED
              : res.status;

      return {
        res,
        matchedListing,
        liveStatus,
        expired: isReservationExpired({ ...res, status: liveStatus }),
      };
    });
  }, [reservations, listings]);

  const claimantCounts = useMemo(() => {
    const counts = { all: resolvedClaimantReservations.length, pending: 0, accepted: 0, completed: 0, closed: 0 };
    resolvedClaimantReservations.forEach(({ liveStatus }) => {
      if (isReservationPending(liveStatus)) counts.pending += 1;
      else if (isReservationAccepted(liveStatus) || liveStatus === RESERVATION_STATUS.PICKED_UP) counts.accepted += 1;
      else if (liveStatus === RESERVATION_STATUS.COMPLETED) counts.completed += 1;
      else counts.closed += 1;
    });
    return counts;
  }, [resolvedClaimantReservations]);

  const filteredClaimantReservations = useMemo(() => {
    return resolvedClaimantReservations.filter(({ liveStatus }) => {
      switch (claimantTab) {
        case 'pending':
          return isReservationPending(liveStatus);
        case 'accepted':
          return (
            isReservationAccepted(liveStatus) ||
            liveStatus === RESERVATION_STATUS.PICKED_UP
          );
        case 'completed':
          return liveStatus === RESERVATION_STATUS.COMPLETED;
        case 'closed':
          return (
            liveStatus === RESERVATION_STATUS.REJECTED ||
            liveStatus === RESERVATION_STATUS.CANCELLED ||
            liveStatus === RESERVATION_STATUS.EXPIRED
          );
        default:
          return true;
      }
    });
  }, [resolvedClaimantReservations, claimantTab]);

  if (listingsLoading || metricsLoading) {
    return <Loading label="Loading dashboard" rows={3} />;
  }

  const availableListings = listings
    .filter((item) => item.status === LISTING_STATUS.AVAILABLE)
    .slice(0, 3);

  const handleDonorAccept = async (item) => {
    setBusyId(item.id);
    try {
      await acceptReservation({
        reservationId: item.reservationId,
        listingId: item.listingId,
      });
      toast.success(
        `Pickup request accepted for "${item.listingTitle}". The claimant now has your pickup address and Get Directions.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to accept pickup request right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDonorReject = async (item) => {
    setBusyId(item.id);
    try {
      await rejectReservation({
        reservationId: item.reservationId,
        listingId: item.listingId,
      });
      toast.success(
        `Pickup request rejected for "${item.listingTitle}". Listing is Available again.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to reject request right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDonorVerifyCode = async (item) => {
    const code = codeInputs[item.listingId] || '';
    if (!code.trim()) {
      toast.error('Enter the claimant’s pickup code to verify handover.');
      return;
    }
    setBusyId(item.id);
    try {
      await verifyPickup({
        reservationId: item.reservationId,
        listingId: item.listingId,
        pickupCodeInput: code,
      });
      setCodeInputs((prev) => ({ ...prev, [item.listingId]: '' }));
      toast.success(
        `Pickup verified for "${item.listingTitle}"! Awaiting claimant receipt confirmation.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to verify pickup code.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelClaim = async ({ reservationId, listingId, title, isDonor }) => {
    const key = reservationId || listingId;
    setBusyId(key);
    try {
      await cancelClaim({ reservationId, listingId });
      toast.success(
        isDonor
          ? `Cancelled pickup for "${title}". Listing is Available again.`
          : `Cancelled pickup request for "${title}". Listing is Available again.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to cancel right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClaimantConfirmReceived = async (res) => {
    setBusyId(res.id);
    try {
      await confirmReceived({
        reservationId: res.id,
        listingId: res.listingId,
      });
      toast.success(
        `Confirmed receipt of "${res.listingTitle}"! Your reservation is Completed and the donor sees Delivered.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to confirm receipt right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExpire = async ({ reservationId, listingId, title }) => {
    const key = reservationId || listingId;
    setBusyId(key);
    try {
      const result = await expireReservation({ reservationId, listingId });
      if (result?.expired) {
        toast.success(`Expired pickup request cleared for "${title}".`);
      } else {
        toast.info('This reservation has not reached its expiry window yet.');
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to expire reservation.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Workspace / Overview</p>
          <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
            Welcome back, {profile?.displayName || 'Neighbor'}
          </h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Button asChild variant="outline" size="sm" className="whitespace-nowrap">
            <Link href={ROUTES.NEARBY}>Nearby Map</Link>
          </Button>
          <Button asChild size="sm" className="whitespace-nowrap">
            <Link href={ROUTES.DONATE}>
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Donate Food
            </Link>
          </Button>
        </div>
      </header>

      <ImpactCards totals={metrics?.totals} />

      {/* Donor Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Incoming Self-Pickup Requests (Your Donations)
            </h2>
            <p className="text-xs text-muted-foreground">
              Accept requests to share pickup instructions &amp; directions with the claimant, then verify their pickup code at handover
            </p>
          </div>
          <Link
            href={ROUTES.MY_LISTINGS}
            className="text-sm font-medium text-primary hover:underline whitespace-nowrap"
          >
            Manage all listings
          </Link>
        </div>

        {incomingDonorItems.length === 0 ? (
          <EmptyState
            icon={PackageCheck}
            title="No incoming pickup requests yet"
            description="When a neighbor claims one of your posted food listings, it will appear here in real time for your review."
            actionLabel="View My Listings"
            actionHref={ROUTES.MY_LISTINGS}
          />
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
            {incomingDonorItems.map((item) => {
              const busy = busyId === item.id || busyId === item.listingId;

              return (
                <div key={item.listingId} className="p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {item.listingTitle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Requested by <span className="text-foreground font-medium">{item.claimantName}</span>
                        {item.claimantNeighborhood ? ` · ${item.claimantNeighborhood}` : ''}
                        {item.createdAt ? ` · ${formatRelativeTime(item.createdAt)}` : ''}
                      </p>
                      <ReservationStatus
                        status={item.status}
                        pickupCode={
                          item.status === LISTING_STATUS.RESERVED ||
                          isListingReadyForPickup(item.status)
                            ? item.pickupCode
                            : null
                        }
                        pickupConfirmed={item.pickupConfirmed}
                        perspective="donor"
                        showProgress
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {item.status === LISTING_STATUS.RESERVED && !item.expired && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => handleDonorReject(item)}
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1.5" />
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => handleDonorAccept(item)}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            {busy ? 'Accepting...' : 'Accept Request'}
                          </Button>
                        </>
                      )}

                      {(item.status === LISTING_STATUS.RESERVED ||
                        isListingReadyForPickup(item.status)) &&
                        item.expired && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() =>
                              handleExpire({
                                reservationId: item.reservationId,
                                listingId: item.listingId,
                                title: item.listingTitle,
                              })
                            }
                          >
                            <Hourglass className="w-3.5 h-3.5 mr-1.5" />
                            Expire &amp; Reopen
                          </Button>
                        )}

                      {item.status === LISTING_STATUS.PICKED_UP && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                          <ShieldCheck className="w-4 h-4" />
                          Pickup Verified · Awaiting receipt confirmation
                        </span>
                      )}

                      {isListingDelivered(item.status) && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          Delivered
                        </span>
                      )}
                    </div>
                  </div>

                  {isListingReadyForPickup(item.status) && !item.expired && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-border/60">
                      <div className="relative flex-1 max-w-xs">
                        <KeyRound className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                        <Input
                          value={codeInputs[item.listingId] || ''}
                          onChange={(e) =>
                            setCodeInputs((prev) => ({
                              ...prev,
                              [item.listingId]: e.target.value.toUpperCase(),
                            }))
                          }
                          placeholder="Claimant pickup code (SAP-XXXX)"
                          className="bg-background pl-8 text-xs h-8 font-mono uppercase"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          disabled={busy}
                          onClick={() => handleDonorVerifyCode(item)}
                        >
                          <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                          {busy ? 'Verifying...' : 'Verify Pickup'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          onClick={() =>
                            handleCancelClaim({
                              reservationId: item.reservationId,
                              listingId: item.listingId,
                              title: item.listingTitle,
                              isDonor: true,
                            })
                          }
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Claimant Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              My Claimed Pickups
            </h2>
            <p className="text-xs text-muted-foreground">
              Track your requests, get directions &amp; pickup instructions after donor approval, share your code at handover, and confirm receipt
            </p>
          </div>
          <Link
            href={ROUTES.FOOD}
            className="text-sm font-medium text-primary hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            Browse food
          </Link>
        </div>

        {reservations.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter your claimed pickups"
          >
            {CLAIMANT_TABS.map((tab) => {
              const active = claimantTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setClaimantTab(tab.key)}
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
                    ({claimantCounts[tab.key] || 0})
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {reservations.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No claimed pickups yet"
            description="Claim an available meal listing to notify the donor and track self-pickup in real time."
            actionLabel="Browse Food"
            actionHref={ROUTES.FOOD}
          />
        ) : filteredClaimantReservations.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No pickups in this tab"
            description="Switch tabs above to view your other active or past pickup reservations."
          />
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
            {filteredClaimantReservations.map(
              ({ res, matchedListing, liveStatus, expired }) => {
                const neighborhoodLabel =
                  res.neighborhood || matchedListing?.neighborhood || '';
                const unlockedAddress =
                  res.pickupAddress || matchedListing?.pickupAddress || '';
                const unlockedInstructions =
                  res.pickupInstructions || matchedListing?.pickupInstructions || '';
                const unlockedContact =
                  res.donorContact || matchedListing?.contactInfo || '';
                const directionsUrl = buildExternalDirectionsUrl({
                  coordinates: res.coordinates || matchedListing?.coordinates,
                  pickupAddress: unlockedAddress,
                  neighborhood: neighborhoodLabel,
                });

                const isPending = isReservationPending(liveStatus);
                const isAccepted = isReservationAccepted(liveStatus);
                const isLegacyOnDelivery = liveStatus === RESERVATION_STATUS.ON_DELIVERY;
                const isPickedUp = liveStatus === RESERVATION_STATUS.PICKED_UP;
                const busy = busyId === res.id;

                return (
                  <div key={res.id} className="p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <p className="text-sm font-semibold text-foreground">
                          {res.listingTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          From {res.donorName}
                          {neighborhoodLabel ? ` · ${neighborhoodLabel}` : ''}
                          {res.createdAt ? ` · Requested ${formatRelativeTime(res.createdAt)}` : ''}
                        </p>

                        <ReservationStatus
                          status={liveStatus}
                          pickupCode={isPending || isAccepted ? res.pickupCode : null}
                          pickupConfirmed={Boolean(res.pickupConfirmed)}
                          perspective="claimant"
                          showProgress={!isReservationTerminal(liveStatus) || liveStatus === RESERVATION_STATUS.COMPLETED}
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {isPending && !expired && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() =>
                              handleCancelClaim({
                                reservationId: res.id,
                                listingId: res.listingId,
                                title: res.listingTitle,
                                isDonor: false,
                              })
                            }
                          >
                            Cancel Request
                          </Button>
                        )}

                        {(isPending || isAccepted) && expired && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() =>
                              handleExpire({
                                reservationId: res.id,
                                listingId: res.listingId,
                                title: res.listingTitle,
                              })
                            }
                          >
                            <Hourglass className="w-3.5 h-3.5 mr-1.5" />
                            Clear Expired
                          </Button>
                        )}

                        {isAccepted && !expired && (
                          <>
                            <Button asChild size="sm" variant="secondary">
                              <a
                                href={directionsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Navigation className="w-3.5 h-3.5 mr-1.5" />
                                Get Directions
                                <ExternalLink className="w-3 h-3 ml-1" />
                              </a>
                            </Button>
                            {isLegacyOnDelivery && (
                              <Button
                                size="sm"
                                disabled={busy}
                                onClick={() => handleClaimantConfirmReceived(res)}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                                {busy ? 'Confirming...' : 'Confirm Received'}
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={busy}
                              onClick={() =>
                                handleCancelClaim({
                                  reservationId: res.id,
                                  listingId: res.listingId,
                                  title: res.listingTitle,
                                  isDonor: false,
                                })
                              }
                            >
                              Cancel
                            </Button>
                          </>
                        )}

                        {isPickedUp && (
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => handleClaimantConfirmReceived(res)}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            {busy ? 'Confirming...' : 'Confirm Received'}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Pending privacy note */}
                    {isPending && (
                      <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Exact pickup address, instructions, and Get Directions unlock once {res.donorName} accepts your request.
                        </span>
                      </p>
                    )}

                    {/* Accepted pickup instructions + location box for claimant */}
                    {isAccepted && (
                      <div className="rounded-lg border border-sky-500/25 bg-sky-500/5 p-3.5 space-y-1.5 text-xs">
                        {unlockedAddress && (
                          <p className="text-foreground inline-flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                            <span>
                              <strong>Pickup Location:</strong> {unlockedAddress}
                            </span>
                          </p>
                        )}
                        {unlockedInstructions && unlockedInstructions !== unlockedAddress && (
                          <p className="text-muted-foreground pl-5">
                            <strong className="text-foreground">Instructions:</strong>{' '}
                            {unlockedInstructions}
                          </p>
                        )}
                        {unlockedContact && (
                          <p className="text-muted-foreground inline-flex items-center gap-1.5 pl-5">
                            <Phone className="w-3 h-3 shrink-0" />
                            <span>Donor contact: {unlockedContact}</span>
                          </p>
                        )}
                        <p className="text-muted-foreground pl-5">
                          Share code <strong className="font-mono text-foreground">{res.pickupCode}</strong> with the donor when collecting your food.
                          {res.expiresAt && !expired && (
                            <>
                              {' · '}
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="w-3 h-3" />
                                Pickup window until {formatPickupWindow(res.expiresAt)}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    )}

                    {/* Picked up confirmation prompt */}
                    {isPickedUp && (
                      <p className="text-xs text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Handover verified by {res.donorName}. Click <strong>Confirm Received</strong> above once you have your food.
                        </span>
                      </p>
                    )}

                    {/* Terminal timestamps */}
                    {liveStatus === RESERVATION_STATUS.COMPLETED && res.completedAt && (
                      <p className="text-xs text-muted-foreground">
                        Completed {formatRelativeTime(res.completedAt)}
                      </p>
                    )}
                    {liveStatus === RESERVATION_STATUS.REJECTED && (
                      <p className="text-xs text-muted-foreground">
                        Declined by donor
                        {res.rejectionReason ? `: ${res.rejectionReason}` : ''}
                      </p>
                    )}
                  </div>
                );
              }
            )}
          </div>
        )}
      </section>

      {/* Available Fresh Listings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Fresh Listings Near You</h2>
            <p className="text-xs text-muted-foreground">
              Available for self-pickup across nearby neighborhoods
            </p>
          </div>
          <Link
            href={ROUTES.FOOD}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline whitespace-nowrap"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {availableListings.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="No available listings right now"
            description="Check back soon or share surplus meals from your kitchen to help neighbors nearby."
            actionLabel="Donate Food"
            actionHref={ROUTES.DONATE}
          />
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {availableListings.map((item) => (
              <FoodCard
                key={item.id}
                listing={item}
                onClaimed={refresh}
                donorId={item.donorId}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
