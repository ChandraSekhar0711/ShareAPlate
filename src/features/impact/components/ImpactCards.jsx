'use client';

import {
  Leaf,
  Scale,
  TrendingDown,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { StatCard } from '@/components/shared/StatCard';
import { formatNumber } from '@/lib/utils';

function DeltaNote({ deltaPercent, fallbackText }) {
  if (typeof deltaPercent === 'number' && !Number.isNaN(deltaPercent)) {
    const positive = deltaPercent >= 0;
    const Icon = positive ? TrendingUp : TrendingDown;
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
          positive
            ? 'text-[#15803D] dark:text-emerald-300'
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

  return <span className="text-xs text-muted-foreground">{fallbackText}</span>;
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
      iconClassName:
        'bg-blue-50 text-[#3B82F6] border-blue-100 dark:bg-blue-950/60 dark:border-blue-900/60',
    },
    {
      label: 'Food Weight Rescued',
      value: formatNumber(totals.foodRescuedLbs),
      unit: 'lbs',
      description: 'Edible food kept out of landfills',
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
      iconClassName:
        'bg-violet-50 text-[#8B5CF6] border-violet-100 dark:bg-violet-950/60 dark:border-violet-900/60',
    },
    {
      label: 'CO₂ Emissions Prevented',
      value: formatNumber(totals.co2AvoidedKg),
      unit: 'kg',
      description: 'Estimated footprint saved from waste',
      footer: (
        <span className="text-xs text-muted-foreground tabular-nums">
          1.24 kg CO₂e per lb rescued
        </span>
      ),
      icon: Leaf,
      iconClassName:
        'bg-emerald-50 text-[#16A34A] border-emerald-100 dark:bg-emerald-950/60 dark:border-emerald-900/60',
    },
    {
      label: 'Active Contributors',
      value: formatNumber(totals.activeNeighbors),
      unit: totals.activeNeighbors === 1 ? 'neighbor' : 'neighbors',
      description: 'Members sharing & claiming food',
      footer: (
        <span className="text-xs text-muted-foreground">
          {neighborhoodsText}
        </span>
      ),
      icon: Users,
      iconClassName:
        'bg-pink-50 text-[#EC4899] border-pink-100 dark:bg-pink-950/60 dark:border-pink-900/60',
    },
  ];

  return (
    <section aria-label="Community impact summary">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            unit={card.unit}
            description={card.description}
            footer={card.footer}
            icon={card.icon}
            iconClassName={card.iconClassName}
          />
        ))}
      </div>
    </section>
  );
}
