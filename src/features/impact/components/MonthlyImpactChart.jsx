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

const EDITORIAL_METRIC_OVERRIDES = {
  meals: {
    stroke: '#163026',
    gradientStart: '#163026',
    gradientMid: '#2D5A44',
    gradientEnd: '#8B6217',
  },
  weightKg: {
    stroke: '#3D5944',
    gradientStart: '#2A4431',
    gradientMid: '#557A5B',
    gradientEnd: '#95AE91',
  },
  co2Kg: {
    stroke: '#8B6217',
    gradientStart: '#6F4D10',
    gradientMid: '#B2842C',
    gradientEnd: '#D8B36A',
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

function CustomTooltip({ active, payload, label, config, series, isEditorial }) {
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
    <div
      className={`border px-3.5 py-2.5 shadow-soft-lg space-y-1 min-w-[140px] ${
        isEditorial
          ? 'rounded-sm border-[#D8CEBC] bg-[#FBF8F3] text-[#163026] dark:border-[#2C3B35] dark:bg-[#141C19] dark:text-[#F2F0EA]'
          : 'rounded-2xl border-border bg-popover text-popover-foreground'
      }`}
    >
      <p
        className={`text-[11px] font-semibold tracking-wider ${
          isEditorial
            ? 'text-[#8B6217] dark:text-[#D6A94F]'
            : 'text-muted-foreground uppercase'
        }`}
      >
        {label}
      </p>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <span className="font-editorial text-xl font-semibold">{formatMetricValue(value, config)}</span>
        <span
          className={`text-xs ${
            isEditorial ? 'text-[#556059] dark:text-[#98A69D]' : 'text-muted-foreground'
          }`}
        >
          {unitLabel}
        </span>
      </div>
      {deltaPercent !== null && (
        <p
          className={`text-[11px] font-medium tabular-nums ${
            deltaPercent > 0
              ? isEditorial
                ? 'text-[#2D5A44] dark:text-[#9FC0A3]'
                : 'text-[#16A34A]'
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
  heightClass = 'h-56 sm:h-72',
  emptyMessage = 'No meal activity recorded in the last 6 months yet.',
  showSummary = true,
  theme = 'default',
}) {
  const [activeMetric, setActiveMetric] = useState('meals');
  const [chartType, setChartType] = useState('area');
  const isEditorial = theme === 'editorial';

  const baseConfig = METRIC_CONFIG[activeMetric] || METRIC_CONFIG.meals;
  const config = isEditorial
    ? { ...baseConfig, ...(EDITORIAL_METRIC_OVERRIDES[activeMetric] || {}) }
    : baseConfig;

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

  const strokeGradId = `impact-stroke-${theme}-${config.key}`;
  const fillGradId = `impact-fill-${theme}-${config.key}`;
  const barGradId = `impact-bar-${theme}-${config.key}`;

  return (
    <div
      className={`border p-4 sm:p-8 space-y-5 sm:space-y-6 min-w-0 ${
        isEditorial
          ? 'rounded-md border-[#D8CEBC] bg-[#FBF8F3] text-[#163026] dark:border-[#293832] dark:bg-[#141C19] dark:text-[#F2F0EA]'
          : 'rounded-[24px] border-border bg-card shadow-soft'
      } ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <h3
            className={`text-lg sm:text-xl font-semibold tracking-tight ${
              isEditorial
                ? 'font-editorial text-[#163026] dark:text-[#F2F0EA]'
                : 'font-display font-bold text-foreground'
            }`}
          >
            {config.title}
          </h3>
          <p
            className={`text-xs sm:text-sm ${
              isEditorial
                ? 'text-[#556059] dark:text-[#9AA89E]'
                : 'text-muted-foreground'
            }`}
          >
            {config.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 max-w-full min-w-0">
          <div
            role="tablist"
            aria-label="Select impact metric"
            className={`inline-flex items-center border p-0.5 gap-0.5 max-w-full overflow-x-auto ${
              isEditorial
                ? 'rounded-sm border-[#D8CEBC] bg-[#F3EEE4] dark:border-[#2A3933] dark:bg-[#0F1412]'
                : 'rounded-xl border-border bg-secondary/60'
            }`}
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
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isEditorial ? 'rounded-xs' : 'rounded-lg'
                  } ${
                    selected
                      ? isEditorial
                        ? 'bg-[#163026] text-[#FBF8F3] dark:bg-[#D6A94F] dark:text-[#0F1B16]'
                        : 'bg-card text-foreground shadow-2xs border border-border/80'
                      : isEditorial
                        ? 'text-[#4F5B54] hover:text-[#163026] dark:text-[#9AA89E] dark:hover:text-[#F2F0EA]'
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
            className={`inline-flex items-center border p-0.5 gap-0.5 ${
              isEditorial
                ? 'rounded-sm border-[#D8CEBC] bg-[#F3EEE4] dark:border-[#2A3933] dark:bg-[#0F1412]'
                : 'rounded-xl border-border bg-secondary/60'
            }`}
          >
            <button
              type="button"
              onClick={() => setChartType('area')}
              aria-label="Area chart view"
              aria-pressed={chartType === 'area'}
              className={`p-1.5 transition-all cursor-pointer ${
                isEditorial ? 'rounded-xs' : 'rounded-lg'
              } ${
                chartType === 'area'
                  ? isEditorial
                    ? 'bg-[#163026] text-[#FBF8F3] dark:bg-[#D6A94F] dark:text-[#0F1B16]'
                    : 'bg-card text-foreground shadow-2xs border border-border/80'
                  : isEditorial
                    ? 'text-[#4F5B54] hover:text-[#163026] dark:text-[#9AA89E] dark:hover:text-[#F2F0EA]'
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
              className={`p-1.5 transition-all cursor-pointer ${
                isEditorial ? 'rounded-xs' : 'rounded-lg'
              } ${
                chartType === 'bar'
                  ? isEditorial
                    ? 'bg-[#163026] text-[#FBF8F3] dark:bg-[#D6A94F] dark:text-[#0F1B16]'
                    : 'bg-card text-foreground shadow-2xs border border-border/80'
                  : isEditorial
                    ? 'text-[#4F5B54] hover:text-[#163026] dark:text-[#9AA89E] dark:hover:text-[#F2F0EA]'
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
                    <stop
                      offset="0%"
                      stopColor={config.gradientMid}
                      stopOpacity={isEditorial ? 0.24 : 0.26}
                    />
                    <stop offset="100%" stopColor={config.gradientMid} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  className={
                    isEditorial ? 'stroke-[#EAE0CE] dark:stroke-border/80' : 'stroke-border/80'
                  }
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  className={
                    isEditorial
                      ? 'fill-[#525568] dark:fill-slate-400'
                      : 'fill-muted-foreground'
                  }
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  allowDecimals={config.decimals > 0}
                  tick={{ fontSize: 12 }}
                  className={
                    isEditorial
                      ? 'fill-[#525568] dark:fill-slate-400'
                      : 'fill-muted-foreground'
                  }
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ stroke: 'var(--border)', strokeDasharray: '4 4' }}
                  content={
                    <CustomTooltip
                      config={config}
                      series={normalizedSeries}
                      isEditorial={isEditorial}
                    />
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
                    fill: isEditorial ? '#FFFDF9' : 'var(--card)',
                  }}
                  activeDot={{
                    r: 6,
                    strokeWidth: 2.5,
                    stroke: isEditorial ? '#FFFDF9' : 'var(--card)',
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
                  className={
                    isEditorial ? 'stroke-[#EAE0CE] dark:stroke-border/80' : 'stroke-border/80'
                  }
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  className={
                    isEditorial
                      ? 'fill-[#525568] dark:fill-slate-400'
                      : 'fill-muted-foreground'
                  }
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  allowDecimals={config.decimals > 0}
                  tick={{ fontSize: 12 }}
                  className={
                    isEditorial
                      ? 'fill-[#525568] dark:fill-slate-400'
                      : 'fill-muted-foreground'
                  }
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: isEditorial ? '#F7F1E4' : 'var(--secondary)', opacity: 0.6 }}
                  content={
                    <CustomTooltip
                      config={config}
                      series={normalizedSeries}
                      isEditorial={isEditorial}
                    />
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
          <div
            className={`h-full flex flex-col items-center justify-center border border-dashed text-center px-6 gap-2 ${
              isEditorial
                ? 'rounded-sm border-[#CFC4B0] bg-[#F3EEE4]/65 dark:border-[#2B3B35] dark:bg-[#0F1412]'
                : 'rounded-2xl border-border/90 bg-secondary/25'
            }`}
          >
            <TrendingUp
              className={`w-5 h-5 ${
                isEditorial ? 'text-[#8B6217] dark:text-[#D6A94F]' : 'text-muted-foreground/70'
              }`}
              aria-hidden="true"
            />
            <p
              className={`text-sm max-w-sm leading-relaxed ${
                isEditorial ? 'text-[#4F5B54] dark:text-[#9AA89E]' : 'text-muted-foreground'
              }`}
            >
              {emptyMessage}
            </p>
          </div>
        )}
      </div>

      {showSummary && hasData && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 pt-4 border-t text-xs ${
            isEditorial
              ? 'border-[#DDD4C4] text-[#4F5B54] dark:border-[#26332D] dark:text-[#9AA89E]'
              : 'border-border/70 text-muted-foreground'
          }`}
        >
          <span>
            6-month total:{' '}
            <span
              className={`font-semibold tabular-nums ${
                isEditorial ? 'text-[#163026] dark:text-[#F2F0EA]' : 'text-foreground'
              }`}
            >
              {formatMetricValue(totalValue, config)} {config.unit}
            </span>
          </span>
          {peakEntry && (Number(peakEntry[config.key]) || 0) > 0 && (
            <span>
              Peak month:{' '}
              <span
                className={`font-semibold ${
                  isEditorial ? 'text-[#163026] dark:text-[#F2F0EA]' : 'text-foreground'
                }`}
              >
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
