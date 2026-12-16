'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Navigation,
  PlusCircle,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import {
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { buildExternalDirectionsUrl } from '@/features/discovery/utils/externalMapsUrl';
import { ImpactCards } from '@/features/impact/components/ImpactCards';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { ReservationStatus } from '@/features/reservations/components/ReservationStatus';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';

export default function DashboardOverviewPage() {
  const { user, profile } = useAuth();
  const { listings, loading: listingsLoading, refresh } = useFoodListings();
  const {
    reservations,
    donorReservations,
    confirmPickup,
    cancelClaim,
    completeDelivery,
  } = useReservations();
  const { metrics, loading: metricsLoading } = useImpactMetrics();
  const [busyId, setBusyId] = useState(null);

  const currentUserId = user?.uid || profile?.uid || null;

  const incomingDonorItems = useMemo(() => {
    if (!currentUserId) return [];
    const donorListings = listings.filter(
      (item) =>
        item.donorId === currentUserId &&
        (item.status === LISTING_STATUS.RESERVED ||
          item.status === LISTING_STATUS.ON_DELIVERY ||
          item.status === LISTING_STATUS.DELIVERED)
    );

    return donorListings.map((listing) => {
      const matchedRes = listing.activeReservationId
        ? donorReservations.find((res) => res.id === listing.activeReservationId) || null
        : donorReservations.find(
            (res) =>
              res.listingId === listing.id &&
              res.status !== RESERVATION_STATUS.CANCELLED
          ) || null;
      return {
        id: matchedRes?.id || listing.id,
        listingId: listing.id,
        reservationId: matchedRes?.id || listing.activeReservationId || null,
        listingTitle: listing.title,
        claimantName: matchedRes?.claimantName || listing.claimedByName || 'Neighbor',
        pickupCode: matchedRes?.pickupCode || listing.pickupCode || '',
        pickupAddress: listing.pickupAddress || matchedRes?.pickupAddress || '',
        neighborhood: listing.neighborhood || matchedRes?.neighborhood || '',
        coordinates: listing.coordinates || matchedRes?.coordinates || null,
        status: listing.status,
      };
    });
  }, [listings, donorReservations, currentUserId]);

  if (listingsLoading || metricsLoading) {
    return <Loading label="Loading dashboard" rows={3} />;
  }

  const availableListings = listings
    .filter((item) => item.status === LISTING_STATUS.AVAILABLE)
    .slice(0, 3);

  const handleDonorConfirmPickup = async (item) => {
    setBusyId(item.id);
    try {
      await confirmPickup({
        reservationId: item.reservationId,
        listingId: item.listingId,
      });
      toast.success(
        `Pickup confirmed for "${item.listingTitle}". Status is now onDelivery — the claimant has been notified and can now use Get Directions.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to confirm pickup right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelOrDecline = async ({ reservationId, listingId, title, isDonor }) => {
    const key = reservationId || listingId;
    setBusyId(key);
    try {
      await cancelClaim({ reservationId, listingId });
      toast.success(
        isDonor
          ? `Declined claim for "${title}". Listing is Available again.`
          : `Cancelled claim for "${title}". Listing is Available again.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to update claim right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClaimantComplete = async (res) => {
    setBusyId(res.id);
    try {
      await completeDelivery({
        reservationId: res.id,
        listingId: res.listingId,
      });
      toast.success(
        `Marked "${res.listingTitle}" as Completed! The donor's listing is now Delivered.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to complete delivery right now.');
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

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Incoming Pickup Requests (Your Donations)
            </h2>
            <p className="text-xs text-muted-foreground">
              Accept and confirm pickups to begin delivery and unlock pickup directions for the claimant
            </p>
          </div>
          <Link
            href={ROUTES.MY_LISTINGS}
            className="text-sm font-medium text-primary hover:underline whitespace-nowrap"
          >
            Manage listings
          </Link>
        </div>

        {incomingDonorItems.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No incoming pickup requests yet"
            description="When a neighbor claims one of your posted food listings, it will appear here for your pickup confirmation."
            actionLabel="View My Listings"
            actionHref={ROUTES.MY_LISTINGS}
          />
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
            {incomingDonorItems.map((item) => {
              const busy = busyId === item.id || busyId === item.listingId;

              return (
                <div
                  key={item.listingId}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {item.listingTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Claimed by {item.claimantName}
                      {item.neighborhood ? ` · ${item.neighborhood}` : ''}
                    </p>
                    <ReservationStatus
                      status={item.status}
                      pickupCode={item.pickupCode}
                      perspective="donor"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.status === LISTING_STATUS.RESERVED && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() =>
                            handleCancelOrDecline({
                              reservationId: item.reservationId,
                              listingId: item.listingId,
                              title: item.listingTitle,
                              isDonor: true,
                            })
                          }
                        >
                          Decline
                        </Button>
                        <Button
                          size="sm"
                          disabled={busy}
                          onClick={() => handleDonorConfirmPickup(item)}
                        >
                          {busy ? 'Confirming...' : 'Accept & Confirm Pickup'}
                        </Button>
                      </>
                    )}

                    {item.status === LISTING_STATUS.ON_DELIVERY && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400">
                        <Truck className="w-4 h-4" />
                        onDelivery · Awaiting claimant completion
                      </span>
                    )}

                    {item.status === LISTING_STATUS.DELIVERED && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Delivered
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              My Claimed Pickups
            </h2>
            <p className="text-xs text-muted-foreground">
              Track your claimed meals, use Get Directions once the donor confirms pickup, and mark Completed after delivery
            </p>
          </div>
          <Link
            href={ROUTES.FOOD}
            className="text-sm font-medium text-primary hover:underline whitespace-nowrap"
          >
            Browse food
          </Link>
        </div>

        {reservations.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No claimed pickups yet"
            description="Claim an available meal listing to notify the donor and track delivery in real time."
            actionLabel="Browse Food"
            actionHref={ROUTES.FOOD}
          />
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
            {reservations.slice(0, 8).map((res) => {
              const matchedListing = listings.find((item) => item.id === res.listingId);
              const neighborhoodLabel =
                res.neighborhood || matchedListing?.neighborhood || '';
              const isActiveRequestForListing =
                Boolean(matchedListing) &&
                res.status !== RESERVATION_STATUS.CANCELLED &&
                matchedListing.activeReservationId === res.id;

              const liveStatus =
                res.status === RESERVATION_STATUS.CANCELLED
                  ? RESERVATION_STATUS.CANCELLED
                  : res.status === RESERVATION_STATUS.COMPLETED ||
                      res.status === 'picked_up'
                    ? RESERVATION_STATUS.COMPLETED
                    : isActiveRequestForListing &&
                        matchedListing.status === LISTING_STATUS.DELIVERED
                      ? RESERVATION_STATUS.COMPLETED
                      : isActiveRequestForListing &&
                          matchedListing.status === LISTING_STATUS.ON_DELIVERY
                        ? RESERVATION_STATUS.ON_DELIVERY
                        : res.status;

              const directionsUrl = buildExternalDirectionsUrl({
                coordinates: res.coordinates || matchedListing?.coordinates,
                pickupAddress: res.pickupAddress || matchedListing?.pickupAddress,
                neighborhood: neighborhoodLabel,
              });

              const busy = busyId === res.id;

              return (
                <div
                  key={res.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {res.listingTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      From {res.donorName}
                      {neighborhoodLabel ? ` · ${neighborhoodLabel}` : ''}
                    </p>
                    <ReservationStatus
                      status={liveStatus}
                      pickupCode={res.pickupCode}
                      perspective="claimant"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {(liveStatus === RESERVATION_STATUS.RESERVED ||
                      liveStatus === 'confirmed') && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          handleCancelOrDecline({
                            reservationId: res.id,
                            listingId: res.listingId,
                            title: res.listingTitle,
                            isDonor: false,
                          })
                        }
                      >
                        Cancel Claim
                      </Button>
                    )}

                    {liveStatus === RESERVATION_STATUS.ON_DELIVERY && (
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
                        <Button
                          size="sm"
                          disabled={busy}
                          onClick={() => handleClaimantComplete(res)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                          {busy ? 'Completing...' : 'Mark as Completed'}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Fresh Listings Near You</h2>
            <p className="text-xs text-muted-foreground">
              Available for immediate claiming across nearby neighborhoods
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
