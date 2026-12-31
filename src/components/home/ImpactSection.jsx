'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, LogIn } from 'lucide-react';
import { ROUTES } from '@/lib/constants/routes';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import { MonthlyImpactChart } from '@/features/impact/components/MonthlyImpactChart';
import { fetchGuestHomepageData } from '@/features/food-listings/services/foodService';

function CountUpValue({
  value,
  decimals = 0,
  suffix = '',
  start = false,
  durationMs = 1050,
  delayMs = 0,
}) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    currentRef.current = display;
  }, [display]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setDisplay(target);
      return undefined;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return undefined;
    }
    if (!start) return undefined;

    const fromValue = currentRef.current;
    if (target === fromValue) {
      setDisplay(target);
      return undefined;
    }

    let frameId = 0;
    let delayTimer = 0;

    const run = () => {
      const startedAt = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - startedAt) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        const next = fromValue + (target - fromValue) * eased;
        setDisplay(decimals > 0 ? Math.round(next * 10) / 10 : Math.round(next));
        if (progress < 1) {
          frameId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(target);
        }
      };
      frameId = window.requestAnimationFrame(tick);
    };

    if (delayMs > 0 && fromValue === 0) {
      delayTimer = window.setTimeout(run, delayMs);
    } else {
      run();
    }

    return () => {
      window.clearTimeout(delayTimer);
      window.cancelAnimationFrame(frameId);
    };
  }, [target, decimals, start, durationMs, delayMs]);

  const formatted =
    decimals > 0
      ? display.toLocaleString(undefined, {
          minimumFractionDigits: Number.isInteger(target) ? 0 : decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(display).toLocaleString();

  return (
    <>
      {formatted}
      {suffix}
    </>
  );
}

const STAT_ACCENTS = [
  {
    dot: 'bg-[#3F5E45] dark:bg-[#9FC0A3]',
    basisText: 'text-[#3F5E45] dark:text-[#9FC0A3]',
    borderHover: 'hover:border-[#9EB5A0] dark:hover:border-[#3B5240]',
  },
  {
    dot: 'bg-[#A45638] dark:bg-[#D98F72]',
    basisText: 'text-[#A45638] dark:text-[#D98F72]',
    borderHover: 'hover:border-[#D6B0A0] dark:hover:border-[#5C3A2C]',
  },
  {
    dot: 'bg-[#5A6754] dark:bg-[#B2C0A6]',
    basisText: 'text-[#5A6754] dark:text-[#B2C0A6]',
    borderHover: 'hover:border-[#B8C2AE] dark:hover:border-[#424E3C]',
  },
  {
    dot: 'bg-[#183228] dark:bg-[#E7DFCE]',
    basisText: 'text-[#183228] dark:text-[#E7DFCE]',
    borderHover: 'hover:border-[#9EAFA6] dark:hover:border-[#45564C]',
  },
];

export function ImpactSection() {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);
  const { user, authLoading, openLoginPrompt } = useAuthGate();
  const { metrics, loading: authMetricsLoading } = useImpactMetrics();
  const [guestStats, setGuestStats] = useState(null);
  const [guestMonthlyHistory, setGuestMonthlyHistory] = useState([]);
  const [guestAvailable, setGuestAvailable] = useState(false);
  const [guestLoading, setGuestLoading] = useState(true);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    if (
      typeof window === 'undefined' ||
      typeof window.IntersectionObserver === 'undefined'
    ) {
      setInView(true);
      return undefined;
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (authLoading || user) {
      setGuestLoading(false);
      return;
    }

    let active = true;
    setGuestLoading(true);
    fetchGuestHomepageData()
      .then((data) => {
        if (!active) return;
        setGuestStats(data?.stats || null);
        setGuestMonthlyHistory(
          Array.isArray(data?.monthlyHistory) ? data.monthlyHistory : []
        );
        setGuestAvailable(Boolean(data?.available));
      })
      .catch(() => {
        if (!active) return;
        setGuestStats(null);
        setGuestMonthlyHistory([]);
        setGuestAvailable(false);
      })
      .finally(() => {
        if (active) setGuestLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const totals = user ? metrics?.totals || {} : guestStats || {};
  const monthlyHistory = user ? metrics?.monthlyHistory || [] : guestMonthlyHistory;
  const loading = authLoading || (user ? authMetricsLoading : guestLoading);
  const dataReady = Boolean(user) || guestAvailable;
  const foodRescuedKg = Number(totals.foodRescuedKg) || 0;

  const primaryStats = [
    {
      label: 'Completed Donations',
      basis: 'Verified',
      value: Number(totals.completedListings) || 0,
      decimals: 0,
      suffix: '',
      detail: 'Exchanges marked handed off or delivered.',
    },
    {
      label: 'Servings Listed',
      basis: 'Estimated',
      value: Number(totals.mealsShared) || 0,
      decimals: 0,
      suffix: '',
      detail: 'Total servings recorded across community listings.',
    },
    {
      label: 'Food Rescued',
      basis: 'Estimated',
      value: foodRescuedKg,
      decimals: Number.isInteger(foodRescuedKg) ? 0 : 1,
      suffix: ' kg',
      detail: 'Derived from donor-entered listing weights.',
    },
    {
      label: 'Active Contributors',
      basis: 'Recorded',
      value: Number(totals.activeNeighbors) || 0,
      decimals: 0,
      suffix: '',
      detail: 'Distinct accounts posting or claiming meals.',
    },
  ];

  const secondaryRow = [
    {
      label: 'Available Now',
      value: Number(totals.availableListings) || 0,
      suffix: '',
    },
    {
      label: 'Total Listings Posted',
      value: Number(totals.totalListings) || 0,
      suffix: '',
    },
    {
      label: 'Neighborhoods Listed',
      value: Number(totals.activeNeighborhoods) || 0,
      suffix: '',
    },
    {
      label: 'Est. CO₂ Prevented',
      value: Number(totals.co2AvoidedKg) || 0,
      suffix: ' kg',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="impact"
      aria-labelledby="impact-heading"
      className="relative scroll-mt-20 border-b border-[#E5DCCB] bg-[#FBF8F3] dark:border-[#25302B] dark:bg-[#101613]"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-9 sm:space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3F5E45] dark:text-[#9FC0A3]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3F5E45] dark:bg-[#9FC0A3]" aria-hidden="true" />
              Make an Impact
            </p>
            <h2
              id="impact-heading"
              className="font-editorial text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
            >
              Transparent, real-time{' '}
              <span className="italic text-[#A45638] dark:text-[#D98F72]">community impact.</span>
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#4A554E] dark:text-[#C2CCC4]">
              Every number below comes directly from live ShareAPlate listings—clearly separating verified completed handoffs from estimated servings, weight, and CO₂ savings.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
            {!dataReady && !loading && (
              <button
                type="button"
                onClick={() =>
                  openLoginPrompt({
                    redirectTo: '/#impact',
                    reason: 'Sign in to view live community impact metrics.',
                  })
                }
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-5 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Sign In to View Live Data</span>
              </button>
            )}
            <AuthGatedLink
              href={ROUTES.IMPACT}
              reason="Sign in to open the full community impact report."
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FFFDF9] hover:bg-[#EFE7D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-[#161E1A] dark:hover:bg-[#212D27] dark:text-[#F4F0E8] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Full Impact Report</span>
              <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72] transition-transform duration-200 group-hover:translate-x-0.5" />
            </AuthGatedLink>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-36 rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] dark:border-[#26332D] dark:bg-[#161E1A] animate-pulse"
                />
              ))}
            </div>
            <div className="h-72 rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] dark:border-[#26332D] dark:bg-[#161E1A] animate-pulse" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Primary Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {primaryStats.map((stat, idx) => {
                const accent = STAT_ACCENTS[idx % STAT_ACCENTS.length];
                return (
                  <div
                    key={stat.label}
                    className={`rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-5 sm:p-6 dark:border-[#26332D] dark:bg-[#161E1A] transition-colors ${accent.borderHover} space-y-2.5 min-w-0`}
                  >
                    <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B665D] dark:text-[#A4B0A6]">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${accent.dot}`} aria-hidden="true" />
                      <span className={`font-semibold ${accent.basisText}`}>
                        {stat.basis}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{stat.label}</span>
                    </p>
                    <p className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#183228] dark:text-[#F4F0E8] tabular-nums leading-none">
                      {dataReady ? (
                        <CountUpValue
                          value={stat.value}
                          decimals={stat.decimals}
                          suffix={stat.suffix}
                          start={inView}
                          durationMs={1050}
                          delayMs={idx * 70}
                        />
                      ) : (
                        '—'
                      )}
                    </p>
                    <p className="text-xs leading-relaxed text-[#5B665D] dark:text-[#A4B0A6] pt-1">
                      {stat.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Secondary Live Snapshot Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 rounded-2xl border border-[#E5DCCB] bg-[#F3ECE0]/75 p-4 sm:px-6 sm:py-5 dark:border-[#26332D] dark:bg-[#151C18]">
              {secondaryRow.map((item) => (
                <div key={item.label} className="space-y-1">
                  <p className="text-xs text-[#5B665D] dark:text-[#A4B0A6]">{item.label}</p>
                  <p className="font-mono text-xl font-semibold text-[#183228] dark:text-[#F4F0E8] tabular-nums">
                    {dataReady ? (
                      <CountUpValue
                        value={item.value}
                        suffix={item.suffix}
                        start={inView}
                        durationMs={900}
                      />
                    ) : (
                      '—'
                    )}
                  </p>
                </div>
              ))}
            </div>

            {/* Editorial Forest-Green & Earthy Chart Plate */}
            <MonthlyImpactChart
              monthlyHistory={monthlyHistory}
              theme="editorial"
              emptyMessage={
                dataReady
                  ? 'Monthly meals shared will appear here as community donations are posted.'
                  : 'Sign in once so ShareAPlate can publish anonymous monthly activity totals.'
              }
            />

            <p className="text-xs text-[#636E5E] dark:text-[#9DA997] max-w-3xl leading-relaxed">
              Methodology note: Completed donations reflect exchanges marked delivered or completed. Rescued weight and CO₂ figures are estimates calculated from donor-provided listing weights (1 lb ≈ 0.45 kg; CO₂ factor ≈ 1.24 kg per lb).
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
