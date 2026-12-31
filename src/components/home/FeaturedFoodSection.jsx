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

export function FeaturedFoodSection() {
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
    requireAuth(() => setDetailsListing(listing), {
      redirectTo: `/?listing=${encodeURIComponent(listing.id)}`,
      reason: 'Sign in to view full listing details and request pickup.',
    });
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
      aria-labelledby="nearby-food-heading"
      className="relative scroll-mt-20 border-b border-[#D5DEC9] bg-[#ECF0E8] dark:border-[#243228] dark:bg-[#131C16]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-8 sm:space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3F5E45] dark:text-[#9FC0A3]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3F5E45] dark:bg-[#9FC0A3]" aria-hidden="true" />
              Featured Food Donations
            </p>
            <h2
              id="nearby-food-heading"
              className="font-editorial text-[clamp(2rem,3.4vw,2.85rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
            >
              Fresh surplus shared{' '}
              <span className="italic text-[#A45638] dark:text-[#D98F72]">near you right now.</span>
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#465248] dark:text-[#C0CCC1]">
              {isGuest
                ? 'Explore live public food listings in your neighborhood—expired and already-claimed items are automatically hidden.'
                : 'Live food donations posted by neighbors and local kitchens ready for pickup.'}
            </p>
          </div>

          {user ? (
            <a
              href={ROUTES.FOOD}
              className="group inline-flex w-full md:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#E7E0D0] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-[#19241D] dark:hover:bg-[#223027] dark:text-[#F4F0E8] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>View All Food</span>
              <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72] transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleViewAll}
              className="group inline-flex w-full md:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#E7E0D0] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-[#19241D] dark:hover:bg-[#223027] dark:text-[#F4F0E8] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All Food</span>
              <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72] transition-transform duration-200 group-hover:translate-x-0.5" />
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
