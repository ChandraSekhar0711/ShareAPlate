'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardList,
  Crosshair,
  HandHeart,
  Lock,
  MapPin,
  Navigation,
  PackageCheck,
  PlusCircle,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useDonorListings } from '@/features/food-listings/hooks/useFoodListings';
import { fetchListingsByIds } from '@/features/food-listings/services/foodService';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { isReservationExpired } from '@/features/reservations/services/reservationService';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import { DEFAULT_SEARCH_RADIUS_KM } from '@/features/discovery/constants/discoveryConfig';
import { useUserLocation } from '@/features/discovery/hooks/useUserLocation';
import { useNearbyFood } from '@/features/discovery/hooks/useNearbyFood';
import { formatDistanceKm } from '@/features/discovery/utils/distanceCalculator';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import {
  getCategoryLabel,
  getListingStatusLabel,
  isListingReadyForPickup,
  isReservationAccepted,
  isReservationTerminal,
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { isListingExpired } from '@/features/food-listings/utils/listingExpiry';
import { ImpactCards } from '@/features/impact/components/ImpactCards';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { FoodDetails } from '@/features/food-listings/components/FoodDetails';
import { ReservationStatus } from '@/features/reservations/components/ReservationStatus';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';
import { formatPickupWindow, formatRelativeTime } from '@/lib/utils/dateUtils';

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

export default function DashboardOverviewPage() {
  const { user, profile } = useAuth();
  const currentUserId = user?.uid || profile?.uid || null;

  const { listings: donorListings, loading: donorLoading } =
    useDonorListings(currentUserId);
  const {
    reservations,
    donorReservations,
    loading: reservationsLoading,
  } = useReservations();
  const { metrics, loading: metricsLoading } = useImpactMetrics();
  const {
    location,
    detectLocation,
    locating,
    permissionState,
  } = useUserLocation({ autoDetect: true, autoRefresh: true });
  const {
    listings: nearbyListings,
    loading: nearbyLoading,
    refresh: refreshNearby,
    needsLocation,
  } = useNearbyFood(location, DEFAULT_SEARCH_RADIUS_KM);
  const { notifications, loading: notificationsLoading } = useNotifications();

  const [latestClaimListing, setLatestClaimListing] = useState(null);
  const [selectedFoodDetails, setSelectedFoodDetails] = useState(null);

  // B. Single latest food listing posted by user (any status)
  const latestListing = donorListings[0] || null;

  // C. Single latest claim made by user
  const latestClaim = reservations[0] || null;

  useEffect(() => {
    let cancelled = false;
    if (!latestClaim?.listingId) {
      setLatestClaimListing(null);
      return;
    }

    fetchListingsByIds([latestClaim.listingId]).then((map) => {
      if (!cancelled) {
        setLatestClaimListing(map[latestClaim.listingId] || null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [latestClaim?.listingId]);

  const latestClaimResolved = useMemo(() => {
    if (!latestClaim) return null;
    const expired = isReservationExpired(latestClaim);
    const isTerminal = isReservationTerminal(latestClaim.status);
    const effectiveStatus =
      expired && !isTerminal ? RESERVATION_STATUS.EXPIRED : latestClaim.status;
    const unlocked =
      !expired &&
      (isReservationAccepted(effectiveStatus) ||
        effectiveStatus === RESERVATION_STATUS.PICKED_UP ||
        effectiveStatus === RESERVATION_STATUS.COMPLETED);

    return {
      ...latestClaim,
      effectiveStatus,
      expired,
      unlocked,
      imageUrl:
        latestClaim.listingImageUrl ||
        latestClaimListing?.imageUrl ||
        '/images/food-homemade-pasta.jpg',
      neighborhood:
        latestClaim.neighborhood ||
        latestClaim.listingNeighborhood ||
        latestClaimListing?.neighborhood ||
        'Neighborhood',
      directionsUrl: unlocked
        ? buildDirectionsUrl(latestClaim.coordinates, latestClaim.pickupAddress)
        : null,
    };
  }, [latestClaim, latestClaimListing]);

  // E. Concise incoming requests summary on donor listings needing attention
  const incomingRequestsSummary = useMemo(() => {
    const active = donorListings.filter(
      (item) =>
        item.status === LISTING_STATUS.RESERVED ||
        isListingReadyForPickup(item.status) ||
        item.status === LISTING_STATUS.PICKED_UP
    );

    const rank = (status) => {
      if (status === LISTING_STATUS.RESERVED) return 0;
      if (isListingReadyForPickup(status)) return 1;
      return 2;
    };

    return active
      .map((listing) => {
        const matchedRes = listing.activeReservationId
          ? donorReservations.find((r) => r.id === listing.activeReservationId) || null
          : donorReservations.find(
              (r) => r.listingId === listing.id && !isReservationTerminal(r.status)
            ) || null;
        return {
          listing,
          matchedRes,
          claimantName: matchedRes?.claimantName || listing.claimedByName || 'Neighbor',
          requestedAt: matchedRes?.createdAt || listing.createdAt,
        };
      })
      .sort((a, b) => rank(a.listing.status) - rank(b.listing.status));
  }, [donorListings, donorReservations]);

  const pendingIncomingCount = useMemo(
    () =>
      incomingRequestsSummary.filter(
        ({ listing }) => listing.status === LISTING_STATUS.RESERVED
      ).length,
    [incomingRequestsSummary]
  );

  // D. Nearby food preview (top 3 within default 5 km radius)
  const nearbyPreview = useMemo(() => nearbyListings.slice(0, 3), [nearbyListings]);

  // F. Recent activity feed (compact, up to 4 important events from notifications)
  const recentActivity = useMemo(() => notifications.slice(0, 4), [notifications]);

  if (donorLoading && reservationsLoading && metricsLoading) {
    return <Loading variant="dashboard" label="Loading overview" rows={3} />;
  }

  return (
    <div className="space-y-7">
      {/* Compact Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground tracking-wide">
            Workspace / Overview
          </p>
          <h1 className="font-display text-3xl font-semibold text-foreground tracking-tight">
            Welcome back, {profile?.displayName || 'Neighbor'}
          </h1>
          <p className="text-sm text-muted-foreground">
            Your community impact, latest food share, active claim, and nearby meals at a glance.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button asChild variant="outline" size="sm" className="whitespace-nowrap">
            <Link href={ROUTES.FOOD}>
              <UtensilsCrossed className="w-4 h-4 mr-1.5 text-muted-foreground" />
              Browse Food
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

      {/* A. Impact Metrics */}
      <ImpactCards totals={metrics?.totals} />

      {/* B. Latest Food Listing & C. Latest Claim */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* B. Latest Food Listing */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg border border-primary/20 bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <ClipboardList className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-foreground leading-snug">
                  Latest Food Listing
                </h2>
                <p className="text-xs text-muted-foreground truncate">
                  Your most recently posted donation
                </p>
              </div>
            </div>
            <Link
              href={ROUTES.MY_LISTINGS}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!latestListing ? (
            <EmptyState
              compact
              icon={ClipboardList}
              title="No food listings yet"
              description="Post surplus food from your kitchen or cafe to share with neighbors."
              actionLabel="Donate Food"
              actionHref={ROUTES.DONATE}
            />
          ) : (
            <div className="rounded-lg border border-border bg-background/60 p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div className="flex items-start gap-3.5">
                <div className="w-20 h-20 rounded-lg border border-border bg-muted overflow-hidden shrink-0">
                  <ImageWithFallback
                    src={latestListing.imageUrl || '/images/food-homemade-pasta.jpg'}
                    alt={latestListing.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                    <span>{getCategoryLabel(latestListing.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{latestListing.servings} servings</span>
                    <span aria-hidden="true">·</span>
                    <span>Posted {formatRelativeTime(latestListing.createdAt)}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground line-clamp-1">
                    {latestListing.title}
                  </h3>
                  <div className="pt-0.5">
                    {latestListing.status === LISTING_STATUS.AVAILABLE &&
                    !isListingExpired(latestListing) ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        {getListingStatusLabel(latestListing.status)}
                      </span>
                    ) : (
                      <ReservationStatus
                        status={
                          isListingExpired(latestListing)
                            ? LISTING_STATUS.EXPIRED
                            : latestListing.status
                        }
                        perspective="donor"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-border/70 flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground truncate">
                  {latestListing.neighborhood || 'Neighborhood'} ·{' '}
                  {isListingExpired(latestListing) ? 'Expired' : 'Best before'}{' '}
                  {formatPickupWindow(latestListing.bestBefore)}
                </span>
                <Link
                  href={ROUTES.MY_LISTINGS}
                  className="font-medium text-primary hover:underline shrink-0"
                >
                  Manage →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* C. Latest Claim */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg border border-sage-500/25 bg-sage-500/10 text-sage-700 dark:text-sage-300 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-foreground leading-snug">
                  Latest Claim
                </h2>
                <p className="text-xs text-muted-foreground truncate">
                  Your most recent food pickup claim
                </p>
              </div>
            </div>
            <Link
              href={ROUTES.MY_CLAIMS}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!latestClaimResolved ? (
            <EmptyState
              compact
              icon={ShoppingBag}
              title="No food claims yet"
              description="Browse nearby surplus meals within 7 km and claim a pickup slot."
              actionLabel="Browse Food"
              actionHref={ROUTES.FOOD}
            />
          ) : (
            <div className="rounded-lg border border-border bg-background/60 p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div className="flex items-start gap-3.5">
                <div className="w-20 h-20 rounded-lg border border-border bg-muted overflow-hidden shrink-0">
                  <ImageWithFallback
                    src={latestClaimResolved.imageUrl}
                    alt={latestClaimResolved.listingTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                    <span>From {latestClaimResolved.donorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>Claimed {formatRelativeTime(latestClaimResolved.createdAt)}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground line-clamp-1">
                    {latestClaimResolved.listingTitle}
                  </h3>
                  <div className="pt-0.5">
                    <ReservationStatus
                      status={latestClaimResolved.effectiveStatus}
                      pickupCode={
                        !latestClaimResolved.expired &&
                        (isReservationAccepted(latestClaimResolved.effectiveStatus) ||
                          latestClaimResolved.effectiveStatus ===
                            RESERVATION_STATUS.RESERVED)
                          ? latestClaimResolved.pickupCode
                          : null
                      }
                      perspective="claimant"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                {latestClaimResolved.unlocked && latestClaimResolved.pickupAddress ? (
                  <span className="text-foreground truncate max-w-[260px]">
                    Pickup: {latestClaimResolved.pickupAddress}
                  </span>
                ) : (
                  <span className="text-muted-foreground inline-flex items-center gap-1 truncate">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>{latestClaimResolved.neighborhood}</span>
                  </span>
                )}

                <div className="flex items-center gap-3 shrink-0">
                  {latestClaimResolved.directionsUrl && (
                    <a
                      href={latestClaimResolved.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      <Navigation className="w-3 h-3" />
                      Directions
                    </a>
                  )}
                  <Link
                    href={ROUTES.MY_CLAIMS}
                    className="font-medium text-primary hover:underline"
                  >
                    View Claim →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* D. Nearby Food Preview (within default 5 km radius) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg border border-primary/20 bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-foreground leading-snug">
                Nearby Food Within {DEFAULT_SEARCH_RADIUS_KM} km
              </h2>
              <p className="text-xs text-muted-foreground">
                {location?.name
                  ? `Available meals near ${location.name}`
                  : `Enable location to preview available food within ${DEFAULT_SEARCH_RADIUS_KM} km`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => detectLocation()}
              disabled={locating}
            >
              <Crosshair className="w-3.5 h-3.5 mr-1.5" />
              {locating ? 'Locating...' : location ? 'Update Location' : 'Use Location'}
            </Button>
            <Link
              href={ROUTES.FOOD}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {locating && needsLocation ? (
          <Loading label={`Detecting nearby food within ${DEFAULT_SEARCH_RADIUS_KM} km`} rows={1} />
        ) : needsLocation ? (
          <EmptyState
            compact
            icon={MapPin}
            title={
              permissionState === 'denied'
                ? 'Location permission is blocked'
                : 'Enable location to see nearby meals'
            }
            description={`Allow browser location access or open Browse Food to check meals within ${DEFAULT_SEARCH_RADIUS_KM}–7 km.`}
            actionLabel="Open Browse Food"
            actionHref={ROUTES.FOOD}
          />
        ) : nearbyLoading ? (
          <Loading label="Loading nearby meals" rows={1} />
        ) : nearbyPreview.length === 0 ? (
          <EmptyState
            compact
            icon={UtensilsCrossed}
            title={`No available food within ${DEFAULT_SEARCH_RADIUS_KM} km right now`}
            description="Open Browse Food to expand up to 7 km or check back soon."
            actionLabel="Open Browse Food"
            actionHref={ROUTES.FOOD}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nearbyPreview.map((item) => (
              <FoodCard
                key={item.id}
                listing={item}
                distanceLabel={formatDistanceKm(item.distanceKm)}
                onOpenDetails={setSelectedFoodDetails}
                onSelect={setSelectedFoodDetails}
                onClaimed={refreshNearby}
                donorId={item.donorId}
              />
            ))}
          </div>
        )}
      </section>

      {/* E. Incoming Requests & F. Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* E. Incoming Requests Summary */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <HandHeart className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-foreground leading-snug">
                    Incoming Requests
                  </h2>
                  {pendingIncomingCount > 0 && (
                    <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-200 tabular-nums">
                      {pendingIncomingCount} pending
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  Requests on your listings needing donor action
                </p>
              </div>
            </div>
            <Link
              href={ROUTES.MY_LISTINGS}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {incomingRequestsSummary.length === 0 ? (
            <EmptyState
              compact
              icon={PackageCheck}
              title="No incoming requests needing attention"
              description="When neighbors claim your posted meals, their requests will be summarized here."
              actionLabel="View My Listings"
              actionHref={ROUTES.MY_LISTINGS}
            />
          ) : (
            <div className="divide-y divide-border rounded-lg border border-border bg-background/60 overflow-hidden">
              {incomingRequestsSummary.slice(0, 3).map(({ listing, claimantName, requestedAt }) => (
                <div
                  key={listing.id}
                  className="p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-md border border-border bg-muted overflow-hidden shrink-0">
                      <ImageWithFallback
                        src={listing.imageUrl || '/images/food-homemade-pasta.jpg'}
                        alt={listing.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {listing.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {claimantName} · {getListingStatusLabel(listing.status)} ·{' '}
                        {formatRelativeTime(requestedAt)}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={ROUTES.MY_LISTINGS}
                    className="text-xs font-medium text-primary hover:underline shrink-0"
                  >
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* F. Recent Activity */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg border border-border bg-muted text-foreground flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4 text-primary" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-foreground leading-snug">
                  Recent Activity
                </h2>
                <p className="text-xs text-muted-foreground truncate">
                  Latest reservation updates and pickup milestones
                </p>
              </div>
            </div>
            <Link
              href={ROUTES.NOTIFICATIONS}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {notificationsLoading ? (
            <Loading label="Loading recent activity" rows={2} />
          ) : recentActivity.length === 0 ? (
            <EmptyState
              compact
              icon={Bell}
              title="No recent activity yet"
              description="Notifications for new claims, accepted pickups, and completed handoffs appear here."
              actionLabel="Notifications"
              actionHref={ROUTES.NOTIFICATIONS}
            />
          ) : (
            <div className="divide-y divide-border rounded-lg border border-border bg-background/60 overflow-hidden">
              {recentActivity.map((event) => {
                const isComplete =
                  event.eventType === 'receipt_confirmed' ||
                  event.eventType === 'pickup_verified';
                const href = event.link || ROUTES.NOTIFICATIONS;

                return (
                  <Link
                    key={event.id}
                    href={href}
                    className="p-3.5 flex items-start justify-between gap-3 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="mt-0.5 shrink-0 text-primary">
                        {isComplete ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Bell className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground line-clamp-1">
                          {event.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {event.message}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">
                      {formatRelativeTime(event.createdAt)}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <FoodDetails
        listing={selectedFoodDetails}
        onClose={() => setSelectedFoodDetails(null)}
        onClaimed={refreshNearby}
      />
    </div>
  );
}
