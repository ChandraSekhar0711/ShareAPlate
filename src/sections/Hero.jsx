'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { buildLoginRedirectUrl } from '@/features/auth/utils/redirectUtils';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';

export function Hero() {
  const { user } = useAuth();
  const { metrics } = useImpactMetrics();
  const totals = metrics?.totals || {};
  const donateHref = user ? ROUTES.DONATE : buildLoginRedirectUrl(ROUTES.DONATE);
  const nearbyHref = user ? ROUTES.NEARBY : buildLoginRedirectUrl(ROUTES.NEARBY);

  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-muted-foreground tracking-wide">
              Community Food Network · Zero Waste · 100% Free
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-foreground max-w-xl">
              Share fresh surplus meals with neighbors nearby.
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg">
              ShareAPlate connects home cooks, local cafes, and community volunteers so good food feeds people instead of landfills.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button asChild size="lg" className="whitespace-nowrap">
                <Link href={donateHref}>
                  Share a Meal
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="whitespace-nowrap">
                <Link href={nearbyHref}>Explore Nearby Food</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[320px] lg:min-h-[440px] rounded-xl overflow-hidden border border-border bg-muted">
              <ImageWithFallback
                src="/images/hero-community-table.jpg"
                alt="Neighbors sharing fresh homemade soup, roasted vegetables, and sourdough bread around a sunlit communal table"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-border grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-foreground">
              {(totals.mealsShared || 0).toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Meals shared</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-foreground">
              {(totals.foodRescuedLbs || 0).toLocaleString()} lbs
            </p>
            <p className="text-sm text-muted-foreground mt-1">Surplus food rescued</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-foreground">
              {(totals.activeNeighbors || 0).toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Active community donors</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-foreground">
              {(totals.activeNeighborhoods || 0).toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Active neighborhoods</p>
          </div>
        </div>
      </div>
    </section>
  );
}