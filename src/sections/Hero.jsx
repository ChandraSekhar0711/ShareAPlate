'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Plus, UtensilsCrossed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GradientText } from '@/components/shared/GradientText';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { ROUTES } from '@/lib/constants/routes';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import {
  fetchFoodListings,
  fetchGuestHomepageData,
} from '@/features/food-listings/services/foodService';
import { LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
import { isListingExpired } from '@/features/food-listings/utils/listingExpiry';

export function Hero() {
  const { user, authLoading } = useAuthGate();
  const [availableCount, setAvailableCount] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    const loadCount = user
      ? fetchFoodListings().then((items) =>
          (Array.isArray(items) ? items : []).filter(
            (item) =>
              item.status === LISTING_STATUS.AVAILABLE &&
              !item.activeReservationId &&
              !isListingExpired(item)
          ).length
        )
      : fetchGuestHomepageData().then(
          (data) => data?.stats?.availableListings || 0
        );

    loadCount
      .then((count) => {
        if (active) setAvailableCount(count);
      })
      .catch(() => {
        if (active) setAvailableCount(0);
      });

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  return (
    <section className="relative overflow-hidden border-b border-border/80 bg-background">
      {/* Preserved faint architectural grid + subtle ambient multicolor glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 subtle-grid-bg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ambient-hero-glow"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left column: Brand tagline, concise message, primary actions */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Community Food Sharing
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.035em] leading-[1.06] text-foreground">
              Good food deserves{' '}
              <span className="block">
                <GradientText variant="cool" className="inline-block">
                  another chance.
                </GradientText>
              </span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto lg:mx-0">
              Share surplus food, reduce food waste, and help people in your community. Every meal shared makes a difference.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <Button
                asChild
                variant="emerald"
                size="lg"
                className="h-12 px-7 text-sm sm:text-[15px] shadow-soft"
              >
                <AuthGatedLink
                  href={ROUTES.DONATE}
                  reason="Sign in to share surplus food with your community."
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Donate Food
                </AuthGatedLink>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 px-7 text-sm sm:text-[15px] bg-card shadow-2xs"
              >
                <AuthGatedLink
                  href={ROUTES.FOOD}
                  reason="Sign in to search and browse available food listings."
                >
                  <UtensilsCrossed className="w-4 h-4 mr-1.5 text-muted-foreground" />
                  Explore Food
                  <ArrowRight className="w-4 h-4 ml-1.5 text-muted-foreground" />
                </AuthGatedLink>
              </Button>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground/90 pt-1">
              Connecting communities through food sharing.
            </p>
          </div>

          {/* Right column: Attractive real food photography collage */}
          <div className="lg:col-span-6 relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-brand opacity-[0.11] blur-3xl"
            />

            <div className="relative mx-auto max-w-xl lg:max-w-none pt-4 pb-8 sm:pb-10">
              <div className="rounded-[24px] overflow-hidden border border-border bg-card shadow-soft-lg aspect-[4/3] sm:aspect-[16/11] transition-transform duration-500 hover:scale-[1.01]">
                <ImageWithFallback
                  src="/images/hero-community-table.jpg"
                  alt="Neighbors sharing fresh homemade dishes and produce around a sunlit table"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="absolute -bottom-2 sm:bottom-0 left-2 sm:-left-4 w-36 sm:w-44 rounded-[18px] overflow-hidden border-2 border-background bg-card shadow-soft-lg aspect-[4/3] transition-transform duration-300 hover:-translate-y-1">
                <ImageWithFallback
                  src="/images/food-fresh-produce.jpg"
                  alt="Fresh seasonal vegetables and greens packed for neighborhood sharing"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="hidden sm:block absolute -top-2 -right-3 w-36 lg:w-40 rounded-[18px] overflow-hidden border-2 border-background bg-card shadow-soft-lg aspect-[4/3] transition-transform duration-300 hover:-translate-y-1">
                <ImageWithFallback
                  src="/images/food-homemade-pasta.jpg"
                  alt="Warm freshly prepared pasta meal ready to be shared with neighbors"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {availableCount > 0 && (
                <AuthGatedLink
                  href={ROUTES.FOOD}
                  reason="Sign in to explore all available food listings."
                  className="absolute bottom-2 right-2 sm:bottom-3 sm:right-4 inline-flex items-center gap-2 rounded-full border border-border bg-card/95 backdrop-blur-md px-4 py-2 text-xs sm:text-sm font-medium text-foreground shadow-soft-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25"
                >
                  <span className="font-semibold text-[#16A34A] tabular-nums">
                    {availableCount}
                  </span>
                  <span>
                    {availableCount === 1 ? 'meal available now' : 'meals available now'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                </AuthGatedLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export const HeroSection = Hero;