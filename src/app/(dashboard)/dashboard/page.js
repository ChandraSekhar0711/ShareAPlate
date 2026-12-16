'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  HandHeart,
  Hourglass,
  KeyRound,
  LocateFixed,
  Lock,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/lib/constants/routes';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import { useUserLocation } from '@/features/discovery/hooks/useUserLocation';
import {
  calculateDistanceMiles,
  formatDistance,
} from '@/features/discovery/utils/distanceCalculator';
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
import { FoodDetails } from '@/features/food-listings/components/FoodDetails';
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

function getDonorPriorityRank(status) {
  if (status === LISTING_STATUS.RESERVED) return 0;
  if (isListingReadyForPickup(status)) return 1;
  if (status === LISTING_STATUS.PICKED_UP) return 2;
  if (isListingDelivered(status)) return 3;
  return 4;
}

function getClaimantPriorityRank(status) {
  if (status === RESERVATION_STATUS.PICKED_UP) return 0;
  if (isReservationAccepted(status)) return 1;
  if (isReservationPending(status)) return 2;
  if (status === RESERVATION_STATUS.COMPLETED) return 3;
  return 4;
}

export default function DashboardOverviewPage() {
  const { user, profile } = useAuth();
  const {
    listings,
    loading: listingsLoading,
    error: listingsError,
    refresh,
  } = useFoodListings();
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
  const { location, detectLocation, locating } = useUserLocation();

  const [busyId, setBusyId] = useState(null);
  const [codeInputs, setCodeInputs] = useState({});
  const [claimantTab, setClaimantTab] = useState('all');
  const [selectedListing, setSelectedListing] = useState(null);
  const [hasCustomLocation, setHasCustomLocation] = useState(false);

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

    return donorListings
      .map((listing) => {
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
          imageUrl: listing.imageUrl || '/images/food-homemade-pasta.jpg',
          servings: listing.servings,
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
      })
      .sort((a, b) => getDonorPriorityRank(a.status) - getDonorPriorityRank(b.status));
  }, [listings, donorReservations, currentUserId]);

  const resolvedClaimantReservations = useMemo(() => {
    return reservations
      .map((res) => {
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
      })
      .sort(
        (a, b) =>
          getClaimantPriorityRank(a.liveStatus) -
          getClaimantPriorityRank(b.liveStatus)
      );
  }, [reservations, listings]);

  const claimantCounts = useMemo(() => {
    const counts = {
      all: resolvedClaimantReservations.length,
      pending: 0,
      accepted: 0,
      completed: 0,
      closed: 0,
      readyToCollect: 0,
      awaitingReceipt: 0,
    };
    resolvedClaimantReservations.forEach(({ liveStatus }) => {
      if (isReservationPending(liveStatus)) {
        counts.pending += 1;
      } else if (isReservationAccepted(liveStatus)) {
        counts.accepted += 1;
        counts.readyToCollect += 1;
      } else if (liveStatus === RESERVATION_STATUS.PICKED_UP) {
        counts.accepted += 1;
        counts.awaitingReceipt += 1;
      } else if (liveStatus === RESERVATION_STATUS.COMPLETED) {
        counts.completed += 1;
      } else {
        counts.closed += 1;
      }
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

  const donorCounts = useMemo(() => {
    let pending = 0;
    let ready = 0;
    incomingDonorItems.forEach((item) => {
      if (item.status === LISTING_STATUS.RESERVED && !item.expired) pending += 1;
      else if (isListingReadyForPickup(item.status) && !item.expired) ready += 1;
    });
    return { pending, ready };
  }, [incomingDonorItems]);

  const nearbyAvailableListings = useMemo(() => {
    return listings
      .filter((item) => item.status === LISTING_STATUS.AVAILABLE)
      .map((item) => {
        const distanceMiles = calculateDistanceMiles(location, item.coordinates);
        return {
          listing: item,
          distanceMiles,
          distanceLabel:
            distanceMiles !== null ? formatDistance(distanceMiles) : null,
        };
      })
      .sort((a, b) => {
        if (a.distanceMiles !== null && b.distanceMiles !== null) {
          return a.distanceMiles - b.distanceMiles;
        }
        if (a.distanceMiles !== null) return -1;
        if (b.distanceMiles !== null) return 1;
        return 0;
      })
      .slice(0, 3);
  }, [listings, location]);

  const totalAvailableCount = useMemo(
    () => listings.filter((item) => item.status === LISTING_STATUS.AVAILABLE).length,
    [listings]
  );

  if (listingsLoading || metricsLoading) {
    return <Loading variant="dashboard" label="Loading dashboard" rows={3} />;
  }

  const attentionItems = [];
  if (donorCounts.pending > 0) {
    attentionItems.push({
      id: 'donor-pending',
      href: '#incoming-requests',
      label: `${donorCounts.pending} incoming pickup ${
        donorCounts.pending === 1 ? 'request' : 'requests'
      } awaiting your approval`,
      tone: 'amber',
    });
  }
  if (donorCounts.ready > 0) {
    attentionItems.push({
      id: 'donor-ready',
      href: '#incoming-requests',
      label: `${donorCounts.ready} ${
        donorCounts.ready === 1 ? 'donation' : 'donations'
      } ready for code verification at handover`,
      tone: 'sky',
    });
  }
  if (claimantCounts.readyToCollect > 0) {
    attentionItems.push({
      id: 'claimant-ready',
      href: '#claimed-pickups',
      label: `${claimantCounts.readyToCollect} accepted ${
        claimantCounts.readyToCollect === 1 ? 'pickup' : 'pickups'
      } ready for collection`,
      tone: 'sky',
    });
  }
  if (claimantCounts.awaitingReceipt > 0) {
    attentionItems.push({
      id: 'claimant-receipt',
      href: '#claimed-pickups',
      label: `${claimantCounts.awaitingReceipt} verified ${
        claimantCounts.awaitingReceipt === 1 ? 'pickup' : 'pickups'
      } awaiting your receipt confirmation`,
      tone: 'indigo',
    });
  }

  const handleUseLocation = async () => {
    const detected = await detectLocation();
    if (detected) {
      setHasCustomLocation(true);
      toast.success('Updated nearby listings using your current location.');
    } else {
      toast.info('Using default neighborhood coordinates for distance estimates.');
    }
  };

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
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground tracking-wide">
            Workspace / Overview
          </p>
          <h1 className="font-display text-3xl font-semibold text-foreground tracking-tight">
            Welcome back, {profile?.displayName || 'Neighbor'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {attentionItems.length > 0
              ? 'Here is a live summary of your community food-sharing impact and pickups needing attention.'
              : 'Track neighborhood food-rescue impact, coordinate self-pickups, and discover fresh surplus meals nearby.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button asChild variant="outline" size="sm" className="whitespace-nowrap">
            <Link href={ROUTES.NEARBY}>
              <MapPin className="w-4 h-4 mr-1.5 text-muted-foreground" />
              Nearby Map
            </Link>
          </Button>
          <Button asChild size="sm" className="whitespace-nowrap">
            <Link href={ROUTES.DONATE}>
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Donate Food
            </Link>
          </Button>
        </div>
      </header>

      {/* Error State Banner */}
      {listingsError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm">
            <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-foreground">
                Unable to refresh live food listings
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {listingsError}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={refresh}
            className="shrink-0 self-start sm:self-center"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Try again
          </Button>
        </div>
      )}

      {/* Priority Attention Strip (only renders when real actionable items exist) */}
      {attentionItems.length > 0 && (
        <div className="rounded-xl border border-primary/25 bg-primary/[0.04] dark:bg-primary/[0.06] px-4 py-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary shrink-0">
              Needs Your Attention
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 flex-1 md:justify-end">
              {attentionItems.map((notice) => (
                <a
                  key={notice.id}
                  href={notice.href}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-primary transition-colors"
                >
                  <span>{notice.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Impact Metrics Strip */}
      <ImpactCards totals={metrics?.totals} />

      {/* Donor Activity Section */}
      <section id="incoming-requests" className="space-y-4 scroll-mt-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-lg border border-primary/20 bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <HandHeart className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Donor Activity
                </p>
                {donorCounts.pending > 0 && (
                  <span className="text-[11px] font-medium text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-700/40 px-2 py-0.5 rounded-md tabular-nums">
                    {donorCounts.pending} pending approval
                  </span>
                )}
              </div>
              <h2 className="text-lg font-semibold text-foreground leading-snug">
                Incoming Self-Pickup Requests
              </h2>
              <p className="text-xs text-muted-foreground">
                Review requests on your donations, accept to unlock pickup directions for the claimant, and verify their code at handover.
              </p>
            </div>
          </div>
          <Link
            href={ROUTES.MY_LISTINGS}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            <span>Manage all listings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {incomingDonorItems.length === 0 ? (
          <EmptyState
            compact
            icon={PackageCheck}
            title="No incoming pickup requests yet"
            description="When a neighbor claims one of your posted food listings, it will appear here in real time for your review and handover verification."
            actionLabel="View My Listings"
            actionHref={ROUTES.MY_LISTINGS}
          />
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-card shadow-xs overflow-hidden">
            {incomingDonorItems.map((item) => {
              const busy = busyId === item.id || busyId === item.listingId;
              const isPendingAction =
                item.status === LISTING_STATUS.RESERVED && !item.expired;
              const isReadyHandover =
                isListingReadyForPickup(item.status) && !item.expired;

              return (
                <div
                  key={item.listingId}
                  className={`p-5 space-y-4 transition-colors ${
                    isPendingAction
                      ? 'bg-amber-50/45 dark:bg-amber-950/20'
                      : ''
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="w-12 h-12 rounded-lg border border-border bg-muted overflow-hidden shrink-0">
                        <ImageWithFallback
                          src={item.imageUrl}
                          alt={item.listingTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <h3 className="text-sm font-semibold text-foreground">
                              {item.listingTitle}
                            </h3>
                            {item.servings ? (
                              <span className="text-xs text-muted-foreground tabular-nums">
                                · {item.servings}{' '}
                                {Number(item.servings) === 1 ? 'serving' : 'servings'}
                              </span>
                            ) : null}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Requested by{' '}
                            <span className="text-foreground font-medium">
                              {item.claimantName}
                            </span>
                            {item.claimantNeighborhood
                              ? ` · ${item.claimantNeighborhood}`
                              : ''}
                            {item.createdAt
                              ? ` · ${formatRelativeTime(item.createdAt)}`
                              : ''}
                          </p>
                        </div>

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
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 lg:pt-0.5">
                      {isPendingAction && (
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
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          Verified · Awaiting claimant receipt
                        </span>
                      )}

                      {isListingDelivered(item.status) && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          Delivered
                        </span>
                      )}
                    </div>
                  </div>

                  {isPendingAction && (
                    <p className="text-xs text-muted-foreground pl-0 sm:pl-[62px]">
                      Review this request — accepting immediately shares your pickup address and directions with {item.claimantName}.
                    </p>
                  )}

                  {isReadyHandover && (
                    <div className="sm:ml-[62px] rounded-lg border border-border bg-muted/40 p-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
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
                          placeholder="Enter claimant code (SAP-XXXX)"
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

      {/* Claimant Activity Section */}
      <section id="claimed-pickups" className="space-y-4 scroll-mt-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-lg border border-sage-500/25 bg-sage-500/10 text-sage-700 dark:text-sage-300 flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Claimant Activity
                </p>
                {claimantCounts.readyToCollect > 0 && (
                  <span className="text-[11px] font-medium text-sky-800 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/50 border border-sky-200/80 dark:border-sky-700/40 px-2 py-0.5 rounded-md tabular-nums">
                    {claimantCounts.readyToCollect} ready for pickup
                  </span>
                )}
              </div>
              <h2 className="text-lg font-semibold text-foreground leading-snug">
                My Claimed Pickups
              </h2>
              <p className="text-xs text-muted-foreground">
                Follow your pickup progress, access unlocked directions once approved, share your handover code, and confirm receipt.
              </p>
            </div>
          </div>
          <Link
            href={ROUTES.FOOD}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            <span>Browse food</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {reservations.length > 0 && (
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/60 p-1"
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
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-card text-foreground shadow-xs border border-border/80'
                      : 'text-muted-foreground hover:text-foreground border border-transparent'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      active ? 'text-primary font-semibold' : 'text-muted-foreground/80'
                    }`}
                  >
                    {claimantCounts[tab.key] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {reservations.length === 0 ? (
          <EmptyState
            compact
            icon={ClipboardCheck}
            title="No claimed pickups yet"
            description="Claim an available meal listing to notify the donor, unlock self-pickup directions after approval, and track handover in real time."
            actionLabel="Browse Food"
            actionHref={ROUTES.FOOD}
          />
        ) : filteredClaimantReservations.length === 0 ? (
          <EmptyState
            compact
            icon={ClipboardCheck}
            title="No pickups in this category"
            description="Switch tabs above to view your other active or past pickup reservations."
            actionLabel="Show All Pickups"
            onAction={() => setClaimantTab('all')}
          />
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-card shadow-xs overflow-hidden">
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
                const listingImage =
                  matchedListing?.imageUrl ||
                  res.imageUrl ||
                  '/images/food-homemade-pasta.jpg';

                const isPending = isReservationPending(liveStatus);
                const isAccepted = isReservationAccepted(liveStatus);
                const isLegacyOnDelivery = liveStatus === RESERVATION_STATUS.ON_DELIVERY;
                const isPickedUp = liveStatus === RESERVATION_STATUS.PICKED_UP;
                const busy = busyId === res.id;

                return (
                  <div
                    key={res.id}
                    className={`p-5 space-y-4 transition-colors ${
                      isPickedUp
                        ? 'bg-indigo-50/35 dark:bg-indigo-950/15'
                        : isAccepted && !expired
                          ? 'bg-sky-50/30 dark:bg-sky-950/15'
                          : ''
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <div className="w-12 h-12 rounded-lg border border-border bg-muted overflow-hidden shrink-0">
                          <ImageWithFallback
                            src={listingImage}
                            alt={res.listingTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="space-y-0.5">
                            <h3 className="text-sm font-semibold text-foreground">
                              {res.listingTitle}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              From{' '}
                              <span className="text-foreground font-medium">
                                {res.donorName}
                              </span>
                              {neighborhoodLabel ? ` · ${neighborhoodLabel}` : ''}
                              {res.createdAt
                                ? ` · Requested ${formatRelativeTime(res.createdAt)}`
                                : ''}
                            </p>
                          </div>

                          <ReservationStatus
                            status={liveStatus}
                            pickupCode={isPending || isAccepted ? res.pickupCode : null}
                            pickupConfirmed={Boolean(res.pickupConfirmed)}
                            perspective="claimant"
                            showProgress={
                              !isReservationTerminal(liveStatus) ||
                              liveStatus === RESERVATION_STATUS.COMPLETED
                            }
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 lg:pt-0.5">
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
                            <Button asChild size="sm">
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
                                variant="secondary"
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
                      <p className="text-xs text-muted-foreground flex items-start gap-1.5 sm:pl-[62px]">
                        <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          Next step: Wait for {res.donorName} to accept. Exact pickup address, instructions, and Get Directions unlock immediately upon approval.
                        </span>
                      </p>
                    )}

                    {/* Accepted pickup details & next action panel */}
                    {isAccepted && (
                      <div className="sm:ml-[62px] rounded-lg border border-sky-200/80 dark:border-sky-800/45 bg-sky-50/60 dark:bg-sky-950/30 p-3.5 space-y-2 text-xs">
                        <p className="font-semibold text-sky-900 dark:text-sky-200">
                          Ready for Self-Pickup — Head to the pickup spot and share code{' '}
                          <span className="font-mono">{res.pickupCode}</span> with {res.donorName}
                        </p>
                        <div className="grid sm:grid-cols-2 gap-2 text-muted-foreground pt-0.5">
                          {unlockedAddress && (
                            <p className="text-foreground inline-flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                              <span>
                                <strong>Location:</strong> {unlockedAddress}
                              </span>
                            </p>
                          )}
                          {unlockedContact && (
                            <p className="inline-flex items-start gap-1.5">
                              <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted-foreground" />
                              <span>
                                <strong className="text-foreground">Donor contact:</strong>{' '}
                                {unlockedContact}
                              </span>
                            </p>
                          )}
                        </div>
                        {unlockedInstructions && unlockedInstructions !== unlockedAddress && (
                          <p className="text-muted-foreground">
                            <strong className="text-foreground">Pickup instructions:</strong>{' '}
                            {unlockedInstructions}
                          </p>
                        )}
                        {res.expiresAt && !expired && (
                          <p className="text-muted-foreground inline-flex items-center gap-1.5 tabular-nums pt-0.5">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Pickup window open until {formatPickupWindow(res.expiresAt)}
                            </span>
                          </p>
                        )}
                      </div>
                    )}

                    {/* Picked up confirmation prompt */}
                    {isPickedUp && (
                      <div className="sm:ml-[62px] rounded-lg border border-indigo-200/80 dark:border-indigo-800/45 bg-indigo-50/60 dark:bg-indigo-950/30 px-3.5 py-2.5 text-xs text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>
                          Handover verified by {res.donorName}. Click{' '}
                          <strong>Confirm Received</strong> above to complete your pickup.
                        </span>
                      </div>
                    )}

                    {/* Terminal timestamps */}
                    {liveStatus === RESERVATION_STATUS.COMPLETED && res.completedAt && (
                      <p className="text-xs text-muted-foreground sm:pl-[62px]">
                        Completed {formatRelativeTime(res.completedAt)}
                      </p>
                    )}
                    {liveStatus === RESERVATION_STATUS.REJECTED && (
                      <p className="text-xs text-muted-foreground sm:pl-[62px]">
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

      {/* Available Fresh Listings Near You */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Discover Surplus Food
                </p>
                {totalAvailableCount > 0 && (
                  <span className="text-[11px] font-medium text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-700/40 px-2 py-0.5 rounded-md tabular-nums">
                    {totalAvailableCount} available now
                  </span>
                )}
              </div>
              <h2 className="text-lg font-semibold text-foreground leading-snug">
                Fresh Listings Near You
              </h2>
              <p className="text-xs text-muted-foreground">
                {hasCustomLocation
                  ? 'Sorted by distance from your current location — click any listing for full details'
                  : 'Available for self-pickup across nearby neighborhoods — click any listing for full details'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={locating}
              onClick={handleUseLocation}
              className="h-8 text-xs whitespace-nowrap"
            >
              <LocateFixed className="w-3.5 h-3.5 mr-1.5" />
              {locating ? 'Locating...' : hasCustomLocation ? 'Update location' : 'Use my location'}
            </Button>
            <Link
              href={ROUTES.FOOD}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {nearbyAvailableListings.length === 0 ? (
          <EmptyState
            compact
            icon={UtensilsCrossed}
            title="No available listings right now"
            description="Check back soon or share surplus meals from your kitchen to help neighbors nearby."
            actionLabel="Donate Food"
            actionHref={ROUTES.DONATE}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {nearbyAvailableListings.map(({ listing, distanceLabel }) => (
              <FoodCard
                key={listing.id}
                listing={listing}
                distanceLabel={distanceLabel}
                onSelect={(item) => setSelectedListing(item)}
                onClaimed={refresh}
                donorId={listing.donorId}
              />
            ))}
          </div>
        )}
      </section>

      {/* Quick Listing Details Modal */}
      {selectedListing && (
        <FoodDetails
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onClaimed={() => {
            refresh();
            setSelectedListing(null);
          }}
        />
      )}
    </div>
  );
}
