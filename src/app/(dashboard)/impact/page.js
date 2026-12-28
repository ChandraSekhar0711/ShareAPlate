'use client';

import { GradientText } from '@/components/shared/GradientText';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import { ImpactCards } from '@/features/impact/components/ImpactCards';
import { ImpactCharts } from '@/features/impact/components/ImpactCharts';
import { Loading } from '@/components/common/Loading';

export default function ImpactPage() {
  const { metrics, loading } = useImpactMetrics();

  return (
    <div className="space-y-8">
      <header className="pb-6 border-b border-border/80 space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Workspace / Impact
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
          Community <GradientText variant="brand">impact</GradientText> &amp; sustainability
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Live aggregate metrics showing rescued meals, diverted landfill weight, and estimated greenhouse gas reduction across participating neighborhoods.
        </p>
      </header>

      {loading || !metrics ? (
        <Loading label="Loading impact analytics" rows={3} />
      ) : (
        <>
          <ImpactCards totals={metrics.totals} />
          <ImpactCharts
            monthlyHistory={metrics.monthlyHistory}
            categoryBreakdown={metrics.categoryBreakdown}
          />
        </>
      )}
    </div>
  );
}
