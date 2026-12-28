'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Compass,
  Hourglass,
  Lock,
  MapPin,
  Navigation,
  PackageCheck,
  ShoppingBag,
  Star,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { isReservationExpired } from '@/features/reservations/services/reservationService';
import {
  buildRatingDocId,
  subscribeRatingsAuthoredByUser,
} from '@/features/reservations/services/ratingService';
import { fetchListingsByIds } from '@/features/food-listings/services/foodService';
import {
  getCategoryLabel,
  isReservationAccepted,
  isReservationPending,
  isReservationTerminal,
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { ReservationStatus } from '@/features/reservations/components/ReservationStatus';
import { PickupNotesPanel } from '@/features/reservations/components/PickupNotesPanel';
import { PickupRatingModal } from '@/features/reservations/components/PickupRatingModal';
import {
  ActivityManagementCard,
  ActivityManagementLayout,
} from '@/features/reservations/components/ActivityManagementLayout';
import { useUserLocation } from '@/features/discovery/hooks/useUserLocation';
import {
  calculateDistanceKm,
  formatDistanceKm,
} from '@/features/discovery/utils/distanceCalculator';
import { formatPickupWindow, formatRelativeTime } from '@/lib/utils/dateUtils';

const PAGE_SIZE = 8;

const FILTER_TABS = [
  { key: 'all', label: 'All Claims' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'ready_for_pickup', label: 'Ready for Pickup' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled_expired', label: 'Cancelled / Expired' },
];

function buildDirectionsUrl(coords, addressFallback) {
  if (coords && typeof coords.lat === 'number' && typeof coords.lng === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      `${coords.lat},${coords.lng}`
    )}`;
  }
  if (addressFallback) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      addressFallback
    )}`;
  }
  return null;
}

export default function MyClaimsPage() {
  const { user, loading: authLoading } = useAuth();
  const currentUserId = user?.uid || null;
  const {
    reservations,
    loading,
    cancelClaim,
    confirmReceived,
    expireReservation,
  } = useReservations();
  const { location: userLocation } = useUserLocation({ autoDetect: false });

  const [listingsMap, setListingsMap] = useState({});
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [busyId, setBusyId] = useState(null);
  const [ratingTarget, setRatingTarget] = useState(null);
  const [authoredRatingsMap, setAuthoredRatingsMap] = useState({});

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeTab, searchQuery]);

  useEffect(() => {
    if (!currentUserId) {
      setAuthoredRatingsMap({});
      return undefined;
    }
    return subscribeRatingsAuthoredByUser(currentUserId, (items) => {
      const nextMap = {};
      items.forEach((rating) => {
        nextMap[rating.id] = rating;
      });
      setAuthoredRatingsMap(nextMap);
    });
  }, [currentUserId]);

  // Enrich reservations with listing metadata (image, coordinates, category) cleanly
  useEffect(() => {
    let cancelled = false;
    const ids = reservations.map((r) => r.listingId).filter(Boolean);
    if (!ids.length) {
      setListingsMap({});
      return;
    }

    fetchListingsByIds(ids).then((map) => {
      if (!cancelled) {
        setListingsMap(map);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [reservations]);

  const enrichedClaims = useMemo(() => {
    return reservations.map((res) => {
      const matchedListing = listingsMap[res.listingId] || null;
      const expired = isReservationExpired(res);
      const isActiveForListing = Boolean(
        matchedListing &&
          !isReservationTerminal(res.status) &&
          (!matchedListing.activeReservationId ||
            matchedListing.activeReservationId === res.id)
      );
      const isCompletedForListing = Boolean(
        matchedListing && matchedListing.completedReservationId === res.id
      );

      const effectiveStatus = (() => {
        if (expired && !isReservationTerminal(res.status)) {
          return RESERVATION_STATUS.EXPIRED;
        }
        if (
          res.status === RESERVATION_STATUS.COMPLETED ||
          (isCompletedForListing && matchedListing?.status === LISTING_STATUS.DELIVERED)
        ) {
          return RESERVATION_STATUS.COMPLETED;
        }
        return res.status;
      })();

      const isReadyForPickup =
        !expired &&
        (effectiveStatus === RESERVATION_STATUS.ACCEPTED ||
          effectiveStatus === RESERVATION_STATUS.ON_DELIVERY ||
          (isActiveForListing &&
            matchedListing?.status === LISTING_STATUS.READY_FOR_PICKUP));

      const coords = res.coordinates || matchedListing?.coordinates || null;
      const distanceKm =
        userLocation && coords ? calculateDistanceKm(userLocation, coords) : null;

      return {
        ...res,
        matchedListing,
        effectiveStatus,
        expired,
        isReadyForPickup,
        distanceKm,
        imageUrl:
          res.listingImageUrl ||
          matchedListing?.imageUrl ||
          '/images/food-homemade-pasta.jpg',
        category: res.listingCategory || matchedListing?.category || 'prepared-meals',
        servings: res.listingServings || matchedListing?.servings || 1,
        bestBefore: res.listingBestBefore || matchedListing?.bestBefore || null,
        neighborhood:
          res.neighborhood ||
          res.listingNeighborhood ||
          matchedListing?.neighborhood ||
          'Neighborhood',
      };
    });
  }, [reservations, listingsMap, userLocation]);

  const tabCounts = useMemo(() => {
    const counts = {
      all: enrichedClaims.length,
      pending: 0,
      accepted: 0,
      ready_for_pickup: 0,
      picked_up: 0,
      completed: 0,
      cancelled_expired: 0,
    };

    enrichedClaims.forEach((claim) => {
      if (isReservationPending(claim.effectiveStatus)) counts.pending += 1;
      if (isReservationAccepted(claim.effectiveStatus)) counts.accepted += 1;
      if (claim.isReadyForPickup) counts.ready_for_pickup += 1;
      if (claim.effectiveStatus === RESERVATION_STATUS.PICKED_UP) counts.picked_up += 1;
      if (claim.effectiveStatus === RESERVATION_STATUS.COMPLETED) counts.completed += 1;
      if (
        claim.effectiveStatus === RESERVATION_STATUS.CANCELLED ||
        claim.effectiveStatus === RESERVATION_STATUS.REJECTED ||
        claim.effectiveStatus === RESERVATION_STATUS.EXPIRED
      ) {
        counts.cancelled_expired += 1;
      }
    });

    return counts;
  }, [enrichedClaims]);

  const filteredClaims = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedClaims.filter((claim) => {
      switch (activeTab) {
        case 'pending':
          if (!isReservationPending(claim.effectiveStatus)) return false;
          break;
        case 'accepted':
          if (!isReservationAccepted(claim.effectiveStatus)) return false;
          break;
        case 'ready_for_pickup':
          if (!claim.isReadyForPickup) return false;
          break;
        case 'picked_up':
          if (claim.effectiveStatus !== RESERVATION_STATUS.PICKED_UP) return false;
          break;
        case 'completed':
          if (claim.effectiveStatus !== RESERVATION_STATUS.COMPLETED) return false;
          break;
        case 'cancelled_expired':
          if (
            claim.effectiveStatus !== RESERVATION_STATUS.CANCELLED &&
            claim.effectiveStatus !== RESERVATION_STATUS.REJECTED &&
            claim.effectiveStatus !== RESERVATION_STATUS.EXPIRED
          ) {
            return false;
          }
          break;
        default:
          break;
      }

      if (!q) return true;
      return (
        claim.listingTitle?.toLowerCase().includes(q) ||
        claim.donorName?.toLowerCase().includes(q) ||
        claim.neighborhood?.toLowerCase().includes(q) ||
        getCategoryLabel(claim.category).toLowerCase().includes(q)
      );
    });
  }, [enrichedClaims, activeTab, searchQuery]);

  const visibleClaims = useMemo(
    () => filteredClaims.slice(0, visibleCount),
    [filteredClaims, visibleCount]
  );

  const metrics = useMemo(
    () => [
      {
        label: 'Total Claims',
        value: tabCounts.all,
        helper: 'All pickup requests made',
        icon: ShoppingBag,
      },
      {
        label: 'Pending Approval',
        value: tabCounts.pending,
        helper: 'Awaiting donor response',
        icon: Clock,
      },
      {
        label: 'Active Pickups',
        value: tabCounts.ready_for_pickup + tabCounts.picked_up,
        helper: `${tabCounts.ready_for_pickup} ready · ${tabCounts.picked_up} picked up`,
        icon: PackageCheck,
      },
      {
        label: 'Completed',
        value: tabCounts.completed,
        helper: 'Confirmed food rescues',
        icon: CheckCircle2,
      },
    ],
    [tabCounts]
  );

  const handleCancelClaim = async (claim) => {
    setBusyId(claim.id);
    try {
      await cancelClaim({
        reservationId: claim.id,
        listingId: claim.listingId,
      });
      toast.success(
        `Claim cancelled for "${claim.listingTitle}". The listing is Available again.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to cancel this claim right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmReceived = async (claim) => {
    setBusyId(claim.id);
    try {
      await confirmReceived({
        reservationId: claim.id,
        listingId: claim.listingId,
      });
      toast.success(
        `Receipt confirmed for "${claim.listingTitle}". Thank you for rescuing this meal!`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to confirm receipt right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClearExpired = async (claim) => {
    setBusyId(claim.id);
    try {
      const res = await expireReservation({
        reservationId: claim.id,
        listingId: claim.listingId,
      });
      if (res?.expired) {
        toast.success(`Expired claim cleared for "${claim.listingTitle}".`);
      } else {
        toast.info('This reservation has not reached its expiry time yet.');
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to clear expired reservation.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <ActivityManagementLayout
      eyebrow="Workspace / My Claims"
      title="My Claims"
      description="Track pickup approvals, unlock donor directions, and confirm received meals."
      primaryAction={{
        label: 'Browse Food',
        href: ROUTES.FOOD,
        icon: Compass,
      }}
      metrics={metrics}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search by meal, donor name, or neighborhood..."
      filterTabs={FILTER_TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabCounts={tabCounts}
      totalItemsCount={enrichedClaims.length}
      filteredCount={filteredClaims.length}
      loading={authLoading || loading}
      loadingLabel="Loading your claims"
      visibleCount={visibleClaims.length}
      hasMore={filteredClaims.length > visibleClaims.length}
      remainingCount={filteredClaims.length - visibleClaims.length}
      onShowMore={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
      emptyAllState={{
        icon: ShoppingBag,
        title: "You haven't claimed any food yet",
        description:
          'Browse available surplus meals within 7 km of your location to reserve your first pickup.',
        actionLabel: 'Browse Nearby Food',
        actionHref: ROUTES.FOOD,
      }}
      emptyFilteredState={{
        icon: PackageCheck,
        title: 'No matching claims',
        description:
          'Try clearing your search or switching status tabs to see your other food claims.',
        actionLabel: 'Reset Filters',
        onAction: () => {
          setActiveTab('all');
          setSearchQuery('');
        },
      }}
    >
      {visibleClaims.map((claim) => {
        const isBusy = busyId === claim.id;
        const canShowUnlockedDetails =
          !claim.expired &&
          (isReservationAccepted(claim.effectiveStatus) ||
            claim.effectiveStatus === RESERVATION_STATUS.PICKED_UP ||
            claim.effectiveStatus === RESERVATION_STATUS.COMPLETED);

        const directionsUrl = canShowUnlockedDetails
          ? buildDirectionsUrl(claim.coordinates, claim.pickupAddress)
          : null;

        const canCancel =
          !claim.expired &&
          (isReservationPending(claim.effectiveStatus) ||
            isReservationAccepted(claim.effectiveStatus));

        const canConfirmReceived =
          claim.effectiveStatus === RESERVATION_STATUS.PICKED_UP ||
          claim.effectiveStatus === RESERVATION_STATUS.ON_DELIVERY;

        const nextActionText = (() => {
          if (claim.expired && !isReservationTerminal(claim.status)) {
            return 'This reservation expired before handover. Clear it or browse new meals nearby.';
          }
          switch (claim.effectiveStatus) {
            case RESERVATION_STATUS.RESERVED:
            case RESERVATION_STATUS.CONFIRMED:
              return `Waiting for ${claim.donorName || 'the donor'} to accept. Exact address and Get Directions unlock once accepted.`;
            case RESERVATION_STATUS.ACCEPTED:
            case RESERVATION_STATUS.ON_DELIVERY:
              return `Use Get Directions to pick up your meal and share code ${claim.pickupCode} with ${claim.donorName || 'the donor'}.`;
            case RESERVATION_STATUS.PICKED_UP:
              return 'Handover verified! Tap Confirm Received below once you have the meal.';
            case RESERVATION_STATUS.COMPLETED:
              return 'Pickup complete. Thank you for helping reduce local food waste.';
            case RESERVATION_STATUS.REJECTED:
              return claim.rejectionReason
                ? `Declined by donor: ${claim.rejectionReason}`
                : 'This request was declined. Browse other available meals nearby.';
            case RESERVATION_STATUS.CANCELLED:
              return 'This claim was cancelled and the listing was reopened.';
            case RESERVATION_STATUS.EXPIRED:
              return 'This pickup window expired before handover.';
            default:
              return '';
          }
        })();

        return (
          <ActivityManagementCard
            key={claim.id}
            imageUrl={claim.imageUrl}
            title={claim.listingTitle}
            distanceBadge={
              claim.distanceKm !== null ? formatDistanceKm(claim.distanceKm) : null
            }
            metaItems={[
              getCategoryLabel(claim.category),
              `${claim.servings} ${Number(claim.servings) === 1 ? 'serving' : 'servings'}`,
              `Claimed ${formatRelativeTime(claim.createdAt)}`,
              claim.bestBefore ? `Best before ${formatPickupWindow(claim.bestBefore)}` : null,
            ]}
            locationLine={
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="text-foreground font-medium">{claim.neighborhood}</span>
                {canShowUnlockedDetails && claim.pickupAddress ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-foreground">{claim.pickupAddress}</span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>Exact pickup address unlocks after acceptance</span>
                  </span>
                )}
              </span>
            }
            counterpartyLine={
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>
                  Donor: <strong className="text-foreground">{claim.donorName}</strong>
                </span>
                {canShowUnlockedDetails && claim.donorContact && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Contact: {claim.donorContact}</span>
                  </>
                )}
              </span>
            }
            statusNode={
              <ReservationStatus
                status={claim.effectiveStatus}
                pickupCode={
                  !claim.expired &&
                  (isReservationPending(claim.effectiveStatus) ||
                    isReservationAccepted(claim.effectiveStatus))
                    ? claim.pickupCode
                    : null
                }
                pickupConfirmed={Boolean(claim.pickupConfirmed)}
                perspective="claimant"
                showProgress={!isReservationTerminal(claim.effectiveStatus)}
              />
            }
            topRightNode={
              claim.expiresAt &&
              !isReservationTerminal(claim.effectiveStatus) &&
              claim.effectiveStatus !== RESERVATION_STATUS.PICKED_UP ? (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {claim.expired
                    ? 'Window expired'
                    : `Expires ${formatPickupWindow(claim.expiresAt)}`}
                </span>
              ) : null
            }
            nextActionText={nextActionText}
          >
            {/* Unlocked Pickup Instructions + Directions when Accepted / Ready for Pickup */}
            {claim.isReadyForPickup && (
              <div className="rounded-2xl border border-blue-200/80 bg-blue-50/60 dark:border-blue-800/50 dark:bg-blue-950/30 p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-foreground">
                    Pickup Details Unlocked
                  </p>
                  {claim.pickupAddress && (
                    <p className="text-xs text-foreground">
                      Address: <strong>{claim.pickupAddress}</strong>
                    </p>
                  )}
                  {claim.pickupInstructions && (
                    <p className="text-xs text-muted-foreground">
                      Instructions: {claim.pickupInstructions}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {directionsUrl && (
                    <Button asChild size="sm">
                      <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                        <Navigation className="w-3.5 h-3.5 mr-1.5" />
                        Get Directions
                      </a>
                    </Button>
                  )}
                  {canCancel && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleCancelClaim(claim)}
                      className="bg-card"
                    >
                      <XCircle className="w-3.5 h-3.5 mr-1.5" />
                      {isBusy ? 'Cancelling...' : 'Cancel Request'}
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Pending Request Action */}
            {isReservationPending(claim.effectiveStatus) && !claim.expired && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/60 dark:border-amber-800/50 dark:bg-amber-950/30 px-4 py-3">
                <p className="text-xs text-muted-foreground">
                  Keep your pickup code <strong className="font-mono text-foreground">{claim.pickupCode}</strong> ready once accepted.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => handleCancelClaim(claim)}
                  className="bg-card"
                >
                  <XCircle className="w-3.5 h-3.5 mr-1.5" />
                  {isBusy ? 'Cancelling...' : 'Cancel Request'}
                </Button>
              </div>
            )}

            {/* Picked Up — Confirm Received Action */}
            {canConfirmReceived && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200/80 bg-violet-50/60 dark:border-violet-800/50 dark:bg-violet-950/30 px-4 py-3">
                <p className="text-xs text-foreground">
                  Donor verified your code. Confirm receipt to complete this claim.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {directionsUrl && (
                    <Button asChild size="sm" variant="outline" className="bg-card">
                      <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                        <Navigation className="w-3.5 h-3.5 mr-1.5" />
                        Get Directions
                      </a>
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="emerald"
                    disabled={isBusy}
                    onClick={() => handleConfirmReceived(claim)}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                    {isBusy ? 'Confirming...' : 'Confirm Received'}
                  </Button>
                </div>
              </div>
            )}

            {/* Overdue but not yet finalized in Firestore */}
            {claim.expired && !isReservationTerminal(claim.status) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-secondary/60 px-4 py-3">
                <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
                  <Hourglass className="w-3.5 h-3.5" />
                  Pickup window passed without handover.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => handleClearExpired(claim)}
                  className="bg-card"
                >
                  {isBusy ? 'Clearing...' : 'Clear Expired'}
                </Button>
              </div>
            )}

            {/* Quick in-app coordination notes for active claims */}
            {!claim.expired && !isReservationTerminal(claim.effectiveStatus) && (
              <PickupNotesPanel
                reservation={claim}
                currentUser={user}
                role="claimant"
              />
            )}

            {/* Quick 5-star feedback after completed pickup */}
            {claim.effectiveStatus === RESERVATION_STATUS.COMPLETED &&
              (() => {
                const ratingKey =
                  currentUserId ? buildRatingDocId(claim.id, currentUserId) : null;
                const submittedRating = ratingKey ? authoredRatingsMap[ratingKey] : null;
                return (
                  <div className="rounded-2xl border border-border/80 bg-secondary/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    {submittedRating ? (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-foreground">
                        <span className="inline-flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`w-3.5 h-3.5 ${
                                idx < submittedRating.score
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-muted-foreground/30'
                              }`}
                            />
                          ))}
                        </span>
                        <span className="font-medium">
                          You rated {claim.donorName || 'donor'} ({submittedRating.score}/5)
                        </span>
                        {submittedRating.note && (
                          <span className="text-muted-foreground truncate max-w-xs">
                            &ldquo;{submittedRating.note}&rdquo;
                          </span>
                        )}
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-muted-foreground">
                          Share a quick rating for{' '}
                          <strong className="text-foreground">
                            {claim.donorName || 'the donor'}
                          </strong>
                          .
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-card h-8 text-xs"
                          onClick={() => setRatingTarget(claim)}
                        >
                          <Star className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                          Rate Donor
                        </Button>
                      </>
                    )}
                  </div>
                );
              })()}

            {/* Terminal Cancelled / Rejected / Expired quick re-browse link */}
            {isReservationTerminal(claim.effectiveStatus) &&
              claim.effectiveStatus !== RESERVATION_STATUS.COMPLETED && (
                <div className="flex justify-end">
                  <Button asChild size="sm" variant="outline">
                    <Link href={ROUTES.FOOD}>Browse Available Food</Link>
                  </Button>
                </div>
              )}
          </ActivityManagementCard>
        );
      })}

      <PickupRatingModal
        open={Boolean(ratingTarget)}
        onOpenChange={(open) => {
          if (!open) setRatingTarget(null);
        }}
        reservation={ratingTarget}
        raterUser={user}
        raterRole="claimant"
        onSubmitted={(created) => {
          setAuthoredRatingsMap((prev) => ({ ...prev, [created.id]: created }));
        }}
      />
    </ActivityManagementLayout>
  );
}
