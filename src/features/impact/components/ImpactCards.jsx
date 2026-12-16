'use client';

import {
  Leaf,
  Scale,
  TrendingDown,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { formatNumber } from '@/lib/utils';

function DeltaNote({ deltaPercent, fallbackText }) {
  if (typeof deltaPercent === 'number' && !Number.isNaN(deltaPercent)) {
    const positive = deltaPercent >= 0;
    const Icon = positive ? TrendingUp : TrendingDown;
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
          positive
            ? 'text-emerald-700 dark:text-emerald-300'
            : 'text-amber-700 dark:text-amber-300'
        }`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>
          {positive ? '+' : ''}
          {deltaPercent}% vs prior 30d
        </span>
      </span>
    );
  }

  return (
    <span className="text-xs text-muted-foreground">{fallbackText}</span>
  );
}

export function ImpactCards({ totals }) {
  if (!totals) return null;

  const neighborhoodsText =
    totals.activeNeighborhoods > 0
      ? `Across ${totals.activeNeighborhoods} ${
          totals.activeNeighborhoods === 1 ? 'neighborhood' : 'neighborhoods'
        }`
      : 'Community donors & recipients';

  const listingsContext =
    totals.totalListings > 0
      ? `${formatNumber(totals.totalListings)} ${
          totals.totalListings === 1 ? 'listing' : 'listings'
        } shared${
          totals.completedListings > 0
            ? ` · ${formatNumber(totals.completedListings)} completed`
            : ''
        }`
      : 'Servings shared across all listings';

  const cards = [
    {
      label: 'Total Meals Shared',
      value: formatNumber(totals.mealsShared),
      unit: totals.mealsShared === 1 ? 'serving' : 'servings',
      description: 'Surplus portions offered to neighbors',
      footer: (
        <DeltaNote
          deltaPercent={totals.mealsDeltaPercent}
          fallbackText={listingsContext}
        />
      ),
      icon: UtensilsCrossed,
      iconWrapClass:
        'bg-primary/10 text-primary border-primary/20',
    },
    {
      label: 'Food Weight Rescued',
      value: formatNumber(totals.foodRescuedLbs),
      unit: 'lbs',
      description: 'Edible food kept out of local landfills',
      footer: (
        <DeltaNote
          deltaPercent={totals.weightDeltaPercent}
          fallbackText={
            totals.weightLast30Days > 0
              ? `${formatNumber(totals.weightLast30Days)} lbs logged in last 30 days`
              : 'Tracked from listing weights'
          }
        />
      ),
      icon: Scale,
      iconWrapClass:
        'bg-sage-500/12 text-sage-700 dark:text-sage-300 border-sage-500/20',
    },
    {
      label: 'CO₂ Emissions Prevented',
      value: formatNumber(totals.co2AvoidedKg),
      unit: 'kg',
      description: 'Estimated footprint saved from waste',
      footer: (
        <span className="text-xs text-muted-foreground tabular-nums">
          Calculated at 1.24 kg CO₂e per lb rescued
        </span>
      ),
      icon: Leaf,
      iconWrapClass:
        'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
    },
    {
      label: 'Active Contributors',
      value: formatNumber(totals.activeNeighbors),
      unit: totals.activeNeighbors === 1 ? 'neighbor' : 'neighbors',
      description: 'Community members sharing & claiming food',
      footer: (
        <span className="text-xs text-muted-foreground">
          {neighborhoodsText}
        </span>
      ),
      icon: Users,
      iconWrapClass:
        'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20',
    },
  ];

  return (
    <section aria-label="Community impact summary">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between gap-4 transition-colors hover:border-foreground/15"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    {card.label}
                  </p>
                  <div className="flex items-baseline gap-1.5 pt-0.5">
                    <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                      {card.value}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {card.unit}
                    </span>
                  </div>
                </div>
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${card.iconWrapClass}`}
                  aria-hidden="true"
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="space-y-1 pt-3 border-t border-border/70">
                <p className="text-xs text-foreground/80">{card.description}</p>
                <div>{card.footer}</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
