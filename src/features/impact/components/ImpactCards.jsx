'use client';

import { formatNumber } from '@/lib/utils';

export function ImpactCards({ totals }) {
  if (!totals) return null;

  const cards = [
    {
      label: 'Total Meals Shared',
      value: formatNumber(totals.mealsShared),
      detail: '+14.2% vs. previous 30 days',
    },
    {
      label: 'Food Weight Rescued',
      value: `${formatNumber(totals.foodRescuedLbs)} lbs`,
      detail: 'Diverted from neighborhood landfills',
    },
    {
      label: 'CO2 Emissions Prevented',
      value: `${formatNumber(totals.co2AvoidedKg)} kg`,
      detail: 'Calculated at 1.24 kg CO2e / lb',
    },
    {
      label: 'Active Contributors',
      value: formatNumber(totals.activeNeighbors),
      detail: 'Donors, recipients & cyclists',
    },
  ];

  return (
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-border bg-card p-5 space-y-2"
        >
          <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-foreground">
            {card.value}
          </p>
          <p className="text-xs text-muted-foreground">{card.detail}</p>
        </div>
      ))}
    </div>
  );
}
