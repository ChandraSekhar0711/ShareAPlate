'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Navigation, PlusCircle, UtensilsCrossed, ClipboardCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import { ImpactCards } from '@/features/impact/components/ImpactCards';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { ReservationStatus } from '@/features/reservations/components/ReservationStatus';
import { DirectionsModal } from '@/features/discovery/components/DirectionsModal';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';

export default function DashboardOverviewPage() {
  const { profile } = useAuth();
  const { listings, loading: listingsLoading, refresh } = useFoodListings();
  const { reservations, changeStatus } = useReservations();
  const { metrics, loading: metricsLoading } = useImpactMetrics();
  const [directionsTarget, setDirectionsTarget] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  if (listingsLoading || metricsLoading) {
    return <Loading label="Loading dashboard" rows={3} />;
  }

  const availableListings = listings
    .filter((item) => item.status === 'available')
    .slice(0, 3);

  const handleOpenDirections = (res) => {
    const matchedListing = listings.find((item) => item.id === res.listingId);
    setDirectionsTarget({
      title: res.listingTitle || matchedListing?.title || 'Confirmed Pickup',
      pickupCode: res.pickupCode || '',
      pickupAddress: res.pickupAddress || matchedListing?.pickupAddress || '',
      neighborhood: res.neighborhood || matchedListing?.neighborhood || '',
      coordinates: res.coordinates || matchedListing?.coordinates || null,
    });
  };

  const handleReservationUpdate = async (res, nextStatus) => {
    setUpdatingId(res.id);
    try {
      await changeStatus(res.id, nextStatus, res.listingId);
      if (nextStatus === 'picked_up') {
        toast.success(`Pickup confirmed! "${res.listingTitle}" marked as Completed.`);
      } else if (nextStatus === 'cancelled') {
        toast.success(`Reservation released. "${res.listingTitle}" is available again.`);
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to update reservation right now.');
    } finally {
      setUpdatingId(null);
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
            <h2 className="text-lg font-semibold text-foreground">Fresh Listings Near You</h2>
            <p className="text-xs text-muted-foreground">
              Available for immediate pickup across nearby neighborhoods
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

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Active Reservations</h2>
            <p className="text-xs text-muted-foreground">
              Track pickup codes, navigate to pickup locations, and confirm completed handoffs
            </p>
          </div>
          <Link
            href={ROUTES.MY_LISTINGS}
            className="text-sm font-medium text-primary hover:underline whitespace-nowrap"
          >
            Manage listings
          </Link>
        </div>

        {reservations.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No reservations yet"
            description="Claim an available meal listing to get a pickup code and turn-by-turn directions."
            actionLabel="Browse Food"
            actionHref={ROUTES.FOOD}
          />
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
            {reservations.slice(0, 6).map((res) => {
              const matchedListing = listings.find((item) => item.id === res.listingId);
              const neighborhoodLabel =
                res.neighborhood || matchedListing?.neighborhood || '';
              const busy = updatingId === res.id;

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
                    <ReservationStatus status={res.status} pickupCode={res.pickupCode} />
                  </div>

                  {res.status === 'confirmed' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenDirections(res)}
                        disabled={busy}
                      >
                        <Navigation className="w-3.5 h-3.5 mr-1.5" />
                        Get Directions
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => handleReservationUpdate(res, 'cancelled')}
                      >
                        Release
                      </Button>
                      <Button
                        size="sm"
                        disabled={busy}
                        onClick={() => handleReservationUpdate(res, 'picked_up')}
                      >
                        {busy ? 'Updating...' : 'Confirm Pickup'}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <DirectionsModal
        open={Boolean(directionsTarget)}
        onClose={() => setDirectionsTarget(null)}
        destinationInfo={directionsTarget}
      />
    </div>
  );
}
