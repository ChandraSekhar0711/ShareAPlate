'use client';

import Link from 'next/link';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import { ImpactCards } from '@/features/impact/components/ImpactCards';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { ReservationStatus } from '@/features/reservations/components/ReservationStatus';
import { Loading } from '@/components/common/Loading';

export default function DashboardOverviewPage() {
  const { profile } = useAuth();
  const { listings, loading: listingsLoading, refresh } = useFoodListings();
  const { reservations, changeStatus } = useReservations();
  const { metrics, loading: metricsLoading } = useImpactMetrics();

  if (listingsLoading || metricsLoading) {
    return <Loading label="Loading dashboard" rows={3} />;
  }

  const availableListings = listings.filter((item) => item.status === 'available').slice(0, 3);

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
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Active Reservations</h2>
            <p className="text-xs text-muted-foreground">
              Track pickup codes and confirm completed meal handoffs
            </p>
          </div>
          <Link
            href={ROUTES.MY_LISTINGS}
            className="text-sm font-medium text-primary hover:underline whitespace-nowrap"
          >
            Manage listings
          </Link>
        </div>

        <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
          {reservations.slice(0, 4).map((res) => (
            <div
              key={res.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">{res.listingTitle}</p>
                <p className="text-xs text-muted-foreground">
                  From {res.donorName} · {res.neighborhood}
                </p>
                <ReservationStatus status={res.status} pickupCode={res.pickupCode} />
              </div>

              {res.status === 'confirmed' && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => changeStatus(res.id, 'cancelled')}
                  >
                    Release
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => changeStatus(res.id, 'picked_up')}
                  >
                    Confirm Pickup
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
