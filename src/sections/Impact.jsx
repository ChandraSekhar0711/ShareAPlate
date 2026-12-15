'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { ROUTES } from '@/lib/constants/routes';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';

export function Impact() {
  const { metrics } = useImpactMetrics();
  const totals = metrics?.totals || {};

  const liveMetrics = [
    {
      label: 'Estimated CO2 Prevented',
      value: `${(totals.co2AvoidedKg || 0).toLocaleString()} kg`,
      detail: 'Calculated from live rescued surplus food weight',
    },
    {
      label: 'Completed Pickups',
      value: (totals.completedListings || 0).toLocaleString(),
      detail: 'Listings marked completed across the community',
    },
    {
      label: 'Successful Handoff Rate',
      value: `${totals.handoffRate || 0}%`,
      detail: 'Completed pickups out of claimed listings',
    },
  ];

  return (
    <section id="impact" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6">
            <div className="h-full min-h-[340px] rounded-xl overflow-hidden border border-border bg-muted">
              <ImageWithFallback
                src="/images/about-community-kitchen.jpg"
                alt="Volunteers packing fresh produce crates and prepared meal containers in a sunlit community kitchen"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Measurable Local Impact</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground">
                Every rescued plate strengthens both neighbors and climate
              </h2>
              <p className="text-base text-muted-foreground leading-relaxed">
                Food waste accounts for a major share of neighborhood landfill emissions. Tracking pickups transparently helps local kitchens, volunteers, and households see the real difference they make together.
              </p>
            </div>

            <div className="divide-y divide-border border-y border-border">
              {liveMetrics.map((item) => (
                <div key={item.label} className="py-4 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.detail}</p>
                  </div>
                  <p className="font-mono text-xl font-medium tabular-nums text-foreground shrink-0">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <Button asChild variant="outline">
                <Link href={ROUTES.IMPACT}>
                  View Full Impact Dashboard
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}