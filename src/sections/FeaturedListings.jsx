'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, UtensilsCrossed } from 'lucide-react';
import { FoodGrid } from '@/components/shared/FoodGrid';
import { EmptyState } from '@/components/common/EmptyState';
import { Loading } from '@/components/common/Loading';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { FoodDetails } from '@/features/food-listings/components/FoodDetails';
import { GuestLocationDiscovery } from '@/features/discovery/components/GuestLocationDiscovery';
import { fetchFoodListings } from '@/features/food-listings/services/foodService';
import { LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
import { isListingExpired } from '@/features/food-listings/utils/listingExpiry';
import { ROUTES } from '@/lib/constants/routes';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';

export function FeaturedListings() {
  const { user, authLoading, requireAuth } = useAuthGate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsListing, setDetailsListing] = useState(null);

  const loadFeatured = async () => {
    if (!user) {
      setListings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const all = await fetchFoodListings();
      const active = (Array.isArray(all) ? all : []).filter(
        (item) =>
          item.status === LISTING_STATUS.AVAILABLE &&
          !item.activeReservationId &&
          !isListingExpired(item)
      );
      setListings(active.slice(0, 4));
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    loadFeatured();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, authLoading]);

  // Safely resume opening a listing detail modal when returning from sign-in via ?listing=<id>
  useEffect(() => {
    if (!user || loading || listings.length === 0 || typeof window === 'undefined') {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const listingId = params.get('listing');
    if (!listingId) return;

    const match = listings.find((item) => item.id === listingId);
    if (match) {
      setDetailsListing(match);
      params.delete('listing');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    }
  }, [user, loading, listings]);

  const isGuest = !authLoading && !user;

  const handleOpenDetails = (listing) => {
    requireAuth(
      () => setDetailsListing(listing),
      {
        redirectTo: `/?listing=${encodeURIComponent(listing.id)}`,
        reason: 'Sign in to view full listing details and request pickup.',
      }
    );
  };

  const handleViewAll = () => {
    requireAuth(
      () => {
        window.location.href = ROUTES.FOOD;
      },
      {
        redirectTo: ROUTES.FOOD,
        reason: 'Sign in to explore all available food listings.',
      }
    );
  };

  return (
    <section
      id="nearby-food"
      className="relative scroll-mt-20 border-b border-[#EAE0CE] bg-[#FCF9F4] dark:border-border/80 dark:bg-[#0D1020]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7422] dark:text-[#D9B45A]">
              Nearby Surplus Food
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#141842] dark:text-[#F4F5FB]">
              Food available{' '}
              <span className="italic font-semibold text-[#9A7422] dark:text-[#D9B45A]">
                near you.
              </span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#45485C] dark:text-slate-300">
              {isGuest
                ? 'Check publicly shared surplus meals around your location.'
                : 'Discover surplus food shared by your community.'}
            </p>
          </div>

          {user ? (
            <a
              href={ROUTES.FOOD}
              className="group inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full border border-[#B08A30]/75 bg-[#FCF9F4] hover:bg-[#F5EBD6] text-[#8E6A1C] dark:border-[#D9B45A]/60 dark:bg-transparent dark:hover:bg-[#D9B45A]/10 dark:text-[#E5C672] text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0"
            >
              <span>View All Food</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleViewAll}
              className="group inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full border border-[#B08A30]/75 bg-[#FCF9F4] hover:bg-[#F5EBD6] text-[#8E6A1C] dark:border-[#D9B45A]/60 dark:bg-transparent dark:hover:bg-[#D9B45A]/10 dark:text-[#E5C672] text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All Food</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          )}
        </div>

        {authLoading ? (
          <Loading label="Loading available food listings" rows={1} />
        ) : isGuest ? (
          <GuestLocationDiscovery onOpenDetails={handleOpenDetails} />
        ) : loading ? (
          <Loading label="Loading available food listings" rows={4} />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="No food shared right now"
            description="Have extra homemade meals, fresh produce, or pantry items? Share them with your community today."
            actionLabel="Donate Food"
            onAction={() => {
              window.location.href = ROUTES.DONATE;
            }}
          />
        ) : (
          <FoodGrid columns="4">
            {listings.map((item) => (
              <FoodCard
                key={item.id}
                listing={item}
                onOpenDetails={handleOpenDetails}
                onSelect={handleOpenDetails}
                onClaimed={loadFeatured}
                donorId={item.donorId}
              />
            ))}
          </FoodGrid>
        )}
      </div>

      {user && (
        <FoodDetails
          listing={detailsListing}
          onClose={() => setDetailsListing(null)}
          onClaimed={loadFeatured}
        />
      )}
    </section>
  );
}
