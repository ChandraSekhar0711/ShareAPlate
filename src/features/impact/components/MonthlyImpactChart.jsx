'use client';

import { useMemo, useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const METRIC_CONFIG = {
  meals: {
    key: 'meals',
    label: 'Meals',
    title: 'Monthly Meals Shared',
    subtitle: 'Servings shared across neighborhoods over the last 6 months',
    unit: 'meals',
    singularUnit: 'meal',
    stroke: '#8B5CF6',
    gradientStart: '#3B82F6',
    gradientMid: '#8B5CF6',
    gradientEnd: '#EC4899',
    decimals: 0,
  },
  weightKg: {
    key: 'weightKg',
    label: 'Food (kg)',
    title: 'Monthly Food Rescued',
    subtitle: 'Estimated surplus food diverted from waste (kg)',
    unit: 'kg',
    singularUnit: 'kg',
    stroke: '#EC4899',
    gradientStart: '#EC4899',
    gradientMid: '#F472B6',
    gradientEnd: '#F97316',
    decimals: 1,
  },
  co2Kg: {
    key: 'co2Kg',
    label: 'CO₂ (kg)',
    title: 'Monthly CO₂ Prevented',
    subtitle: 'Estimated emissions avoided by rescuing surplus meals (kg)',
    unit: 'kg CO₂',
    singularUnit: 'kg CO₂',
    stroke: '#3B82F6',
    gradientStart: '#3B82F6',
    gradientMid: '#0EA5E9',
    gradientEnd: '#16A34A',
    decimals: 0,
  },
};

function formatMetricValue(value, config) {
  const num = Number(value) || 0;
  if (config.decimals > 0 && !Number.isInteger(num)) {
    return num.toLocaleString(undefined, {
      minimumFractionDigits: config.decimals,
      maximumFractionDigits: config.decimals,
    });
  }
  return Math.round(num).toLocaleString();
}

function CustomTooltip({ active, payload, label, config, series }) {
  if (!active || !payload || !payload.length) return null;

  const value = Number(payload[0]?.value) || 0;
  const idx = series.findIndex((item) => item.month === label);
  const prevValue = idx > 0 ? Number(series[idx - 1]?.[config.key]) || 0 : null;
  const deltaPercent =
    prevValue !== null && prevValue > 0
      ? Math.round(((value - prevValue) / prevValue) * 100)
      : null;

  const unitLabel = value === 1 ? config.singularUnit : config.unit;

  return (
    <div className="rounded-2xl border border-border bg-popover px-3.5 py-2.5 text-popover-foreground shadow-soft-lg space-y-1 min-w-[140px]">
      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <span className="font-display text-lg font-bold text-foreground">
          {formatMetricValue(value, config)}
        </span>
        <span className="text-xs text-muted-foreground">{unitLabel}</span>
      </div>
      {deltaPercent !== null && (
        <p
          className={`text-[11px] font-medium tabular-nums ${
            deltaPercent > 0
              ? 'text-[#16A34A]'
              : deltaPercent < 0
                ? 'text-muted-foreground'
                : 'text-muted-foreground'
          }`}
        >
          {deltaPercent > 0 ? `+${deltaPercent}%` : `${deltaPercent}%`} vs{' '}
          {series[idx - 1]?.month}
        </p>
      )}
    </div>
  );
}

export function MonthlyImpactChart({
  monthlyHistory = [],
  className = '',
  heightClass = 'h-64 sm:h-72',
  emptyMessage = 'No meal activity recorded in the last 6 months yet.',
  showSummary = true,
}) {
  const [activeMetric, setActiveMetric] = useState('meals');
  const [chartType, setChartType] = useState('area');

  const config = METRIC_CONFIG[activeMetric] || METRIC_CONFIG.meals;

  const normalizedSeries = useMemo(() => {
    const safe = Array.isArray(monthlyHistory) ? monthlyHistory : [];
    return safe.map((entry) => {
      const weightLbs = Number(entry.weightLbs) || 0;
      const weightKg =
        entry.weightKg !== undefined
          ? Number(entry.weightKg) || 0
          : Math.round(weightLbs * 0.45359237 * 10) / 10;
      return {
        month: String(entry.month || ''),
        meals: Number(entry.meals) || 0,
        weightLbs,
        weightKg,
        co2Kg: Number(entry.co2Kg) || 0,
      };
    });
  }, [monthlyHistory]);

  const hasData = normalizedSeries.some((item) => (Number(item[config.key]) || 0) > 0);
  const totalValue = normalizedSeries.reduce(
    (sum, item) => sum + (Number(item[config.key]) || 0),
    0
  );
  const peakEntry = normalizedSeries.reduce(
    (best, item) =>
      (Number(item[config.key]) || 0) > (Number(best?.[config.key]) || 0) ? item : best,
    null
  );

  const strokeGradId = `impact-stroke-${config.key}`;
  const fillGradId = `impact-fill-${config.key}`;
  const barGradId = `impact-bar-${config.key}`;

  return (
    <div
      className={`rounded-[22px] border border-border bg-card p-6 sm:p-7 shadow-soft space-y-5 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-foreground tracking-tight">
            {config.title}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {config.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="tablist"
            aria-label="Select impact metric"
            className="inline-flex items-center rounded-xl border border-border bg-secondary/60 p-1 gap-0.5"
          >
            {Object.values(METRIC_CONFIG).map((item) => {
              const selected = item.key === activeMetric;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveMetric(item.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-card text-foreground shadow-2xs border border-border/80'
                      : 'text-muted-foreground hover:text-foreground border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Select chart style"
            className="inline-flex items-center rounded-xl border border-border bg-secondary/60 p-1 gap-0.5"
          >
            <button
              type="button"
              onClick={() => setChartType('area')}
              aria-label="Area chart view"
              aria-pressed={chartType === 'area'}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                chartType === 'area'
                  ? 'bg-card text-foreground shadow-2xs border border-border/80'
                  : 'text-muted-foreground hover:text-foreground border border-transparent'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              aria-label="Bar chart view"
              aria-pressed={chartType === 'bar'}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                chartType === 'bar'
                  ? 'bg-card text-foreground shadow-2xs border border-border/80'
                  : 'text-muted-foreground hover:text-foreground border border-transparent'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className={`${heightClass} w-full`}>
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart
                data={normalizedSeries}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id={strokeGradId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={config.gradientStart} />
                    <stop offset="52%" stopColor={config.gradientMid} />
                    <stop offset="100%" stopColor={config.gradientEnd} />
                  </linearGradient>
                  <linearGradient id={fillGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={config.gradientMid} stopOpacity={0.26} />
                    <stop offset="100%" stopColor={config.gradientMid} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  className="stroke-border/80"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  allowDecimals={config.decimals > 0}
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ stroke: 'var(--border)', strokeDasharray: '4 4' }}
                  content={
                    <CustomTooltip config={config} series={normalizedSeries} />
                  }
                />
                <Area
                  type="monotone"
                  dataKey={config.key}
                  stroke={`url(#${strokeGradId})`}
                  fill={`url(#${fillGradId})`}
                  strokeWidth={2.6}
                  animationDuration={750}
                  dot={{
                    r: 3.5,
                    strokeWidth: 2,
                    stroke: config.stroke,
                    fill: 'var(--card)',
                  }}
                  activeDot={{
                    r: 6,
                    strokeWidth: 2.5,
                    stroke: 'var(--card)',
                    fill: config.stroke,
                  }}
                />
              </AreaChart>
            ) : (
              <BarChart
                data={normalizedSeries}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id={barGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={config.gradientStart} stopOpacity={0.95} />
                    <stop offset="55%" stopColor={config.gradientMid} stopOpacity={0.9} />
                    <stop offset="100%" stopColor={config.gradientEnd} stopOpacity={0.78} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  className="stroke-border/80"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  allowDecimals={config.decimals > 0}
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--secondary)', opacity: 0.55 }}
                  content={
                    <CustomTooltip config={config} series={normalizedSeries} />
                  }
                />
                <Bar
                  dataKey={config.key}
                  fill={`url(#${barGradId})`}
                  radius={[8, 8, 2, 2]}
                  maxBarSize={48}
                  animationDuration={750}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/90 bg-secondary/25 text-center px-6 gap-2">
            <TrendingUp className="w-5 h-5 text-muted-foreground/70" aria-hidden="true" />
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              {emptyMessage}
            </p>
          </div>
        )}
      </div>

      {showSummary && hasData && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border/70 text-xs text-muted-foreground">
          <span>
            6-month total:{' '}
            <span className="font-semibold text-foreground tabular-nums">
              {formatMetricValue(totalValue, config)} {config.unit}
            </span>
          </span>
          {peakEntry && (Number(peakEntry[config.key]) || 0) > 0 && (
            <span>
              Peak month:{' '}
              <span className="font-semibold text-foreground">
                {peakEntry.month}
              </span>{' '}
              <span className="tabular-nums">
                ({formatMetricValue(peakEntry[config.key], config)} {config.unit})
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
