'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  LogIn,
  MapPin,
  Package,
  Scale,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { GradientText } from '@/components/shared/GradientText';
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
  durationMs = 1100,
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

    if (!start) {
      return undefined;
    }

    const fromValue = currentRef.current;
    if (target === fromValue) {
      setDisplay(target);
      return undefined;
    }

    let frameId = 0;
    let delayTimer = 0;

    const runAnimation = () => {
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
      delayTimer = window.setTimeout(runAnimation, delayMs);
    } else {
      runAnimation();
    }

    return () => {
      window.clearTimeout(delayTimer);
      window.cancelAnimationFrame(frameId);
    };
  }, [target, decimals, start, durationMs, delayMs]);

  const formatted =
    decimals > 0
      ? display.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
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

export function Impact() {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);
  const { user, authLoading, openLoginPrompt } = useAuthGate();
  const { metrics, loading: authMetricsLoading } = useImpactMetrics();
  const [guestStats, setGuestStats] = useState(null);
  const [guestMonthlyHistory, setGuestMonthlyHistory] = useState([]);
  const [guestAvailable, setGuestAvailable] = useState(false);
  const [guestReason, setGuestReason] = useState(null);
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
      { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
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
        setGuestReason(data?.reason || null);
      })
      .catch(() => {
        if (!active) return;
        setGuestStats(null);
        setGuestMonthlyHistory([]);
        setGuestAvailable(false);
        setGuestReason('not-synced');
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

  const primaryCards = [
    {
      icon: UtensilsCrossed,
      iconTone:
        'text-[#3B82F6] bg-blue-50 border-blue-100 dark:bg-blue-950/50 dark:border-blue-900/60',
      label: 'Total Meals Shared',
      value: Number(totals.mealsShared) || 0,
      decimals: 0,
      suffix: '',
      detail: 'Servings shared through community listings',
    },
    {
      icon: CheckCircle2,
      iconTone:
        'text-[#16A34A] bg-emerald-50 border-emerald-100 dark:bg-emerald-950/50 dark:border-emerald-900/60',
      label: 'Successful Donations',
      value: Number(totals.completedListings) || 0,
      decimals: 0,
      suffix: '',
      detail: 'Donations completed and handed off',
    },
    {
      icon: Users,
      iconTone:
        'text-[#8B5CF6] bg-violet-50 border-violet-100 dark:bg-violet-950/50 dark:border-violet-900/60',
      label: 'Active Community Members',
      value: Number(totals.activeNeighbors) || 0,
      decimals: 0,
      suffix: '',
      detail: 'Neighbors giving and receiving food',
    },
    {
      icon: Scale,
      iconTone:
        'text-[#EC4899] bg-pink-50 border-pink-100 dark:bg-pink-950/50 dark:border-pink-900/60',
      label: 'Total Food Rescued',
      value: foodRescuedKg,
      decimals: Number.isInteger(foodRescuedKg) ? 0 : 1,
      suffix: ' kg',
      detail: 'Estimated weight diverted from waste',
    },
  ];

  const secondaryMetrics = [
    {
      icon: Package,
      label: 'Total Donations Listed',
      value: Number(totals.totalListings) || 0,
      decimals: 0,
      suffix: '',
    },
    {
      icon: Sparkles,
      label: 'Available Now',
      value: Number(totals.availableListings) || 0,
      decimals: 0,
      suffix: '',
    },
    {
      icon: Cloud,
      label: 'CO₂ Prevented',
      value: Number(totals.co2AvoidedKg) || 0,
      decimals: 0,
      suffix: ' kg',
    },
    {
      icon: MapPin,
      label: 'Neighborhoods Served',
      value: Number(totals.activeNeighborhoods) || 0,
      decimals: 0,
      suffix: '',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="impact"
      className="scroll-mt-20 relative overflow-hidden border-b border-border/80 bg-background"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ambient-cta-glow opacity-70"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
        <SectionHeading
          align="center"
          eyebrow="Community Impact"
          title={
            <>
              Small actions.{' '}
              <GradientText variant="brand">Meaningful impact.</GradientText>
            </>
          }
          description="Every shared meal brings communities closer and helps reduce food waste."
        />

        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-[22px] border border-border bg-card p-6 sm:p-7 shadow-soft h-44 animate-pulse"
                />
              ))}
            </div>
            <div className="rounded-[20px] border border-border bg-card/80 p-5 h-20 animate-pulse" />
            <div className="rounded-[22px] border border-border bg-card/80 p-6 h-80 animate-pulse" />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {primaryCards.map((stat, idx) => {
                const Icon = stat.icon;
                const delayClass =
                  ['delay-0', 'delay-75', 'delay-150', 'delay-200'][idx] || 'delay-0';
                return (
                  <div
                    key={stat.label}
                    className={`rounded-[22px] border border-border bg-card p-6 sm:p-7 shadow-soft flex flex-col items-center text-center space-y-3 transition-all duration-500 ease-out hover:delay-0 hover:-translate-y-0.5 hover:shadow-soft-lg motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${delayClass} ${
                      inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                  >
                    <span
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center ${stat.iconTone}`}
                    >
                      <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                    </span>
                    <p className="font-display text-3xl sm:text-4xl font-bold tabular-nums tracking-tight">
                      <GradientText variant="cool">
                        {dataReady ? (
                          <CountUpValue
                            value={stat.value}
                            decimals={stat.decimals}
                            suffix={stat.suffix}
                            start={inView}
                            durationMs={1150}
                            delayMs={idx * 80}
                          />
                        ) : (
                          '—'
                        )}
                      </GradientText>
                    </p>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        {stat.label}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {stat.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className={`rounded-[20px] border border-border/80 bg-card/90 shadow-soft px-5 py-5 sm:px-8 sm:py-6 transition-all duration-500 delay-200 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-6 lg:divide-x divide-border/70">
                {secondaryMetrics.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex flex-col items-center text-center gap-1 ${
                        idx > 0 ? 'lg:pl-6' : ''
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Icon className="w-3.5 h-3.5 text-muted-foreground/80" aria-hidden="true" />
                        {item.label}
                      </span>
                      <p className="font-display text-2xl font-semibold tabular-nums text-foreground tracking-tight">
                        {dataReady ? (
                          <CountUpValue
                            value={item.value}
                            decimals={item.decimals}
                            suffix={item.suffix}
                            start={inView}
                            durationMs={1000}
                            delayMs={240 + idx * 60}
                          />
                        ) : (
                          '—'
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              className={`transition-all duration-500 delay-300 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <MonthlyImpactChart
                monthlyHistory={monthlyHistory}
                emptyMessage={
                  dataReady
                    ? 'Monthly meals shared will appear here as community donations are posted.'
                    : 'Sign in once so ShareAPlate can publish anonymous monthly activity totals.'
                }
              />
            </div>

            {!dataReady && (
              <p className="text-center text-xs sm:text-sm text-muted-foreground">
                {guestReason === 'not-synced' ? (
                  <>
                    Public metrics are enabled and ready — sign in once so ShareAPlate can
                    publish the latest anonymous community totals to{' '}
                    <span className="font-mono text-xs text-foreground/80">
                      public_stats/community
                    </span>
                    .
                  </>
                ) : (
                  <>
                    Live community numbers are currently protected until you sign in or
                    deploy the updated{' '}
                    <span className="font-mono text-xs text-foreground/80">
                      public_stats
                    </span>{' '}
                    rule from{' '}
                    <span className="font-mono text-xs text-foreground/80">
                      docs/firebase/firestore.rules
                    </span>
                    .
                  </>
                )}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {!dataReady && (
            <Button
              type="button"
              onClick={() =>
                openLoginPrompt({
                  redirectTo: '/#impact',
                  reason: 'Sign in to view live community impact metrics.',
                })
              }
              className="shadow-soft"
            >
              <LogIn className="w-4 h-4 mr-1.5" />
              Sign In to View Live Metrics
            </Button>
          )}
          <Button asChild variant="outline" className="bg-card">
            <AuthGatedLink
              href={ROUTES.IMPACT}
              reason="Sign in to view the detailed community impact dashboard."
            >
              Explore Impact Report
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </AuthGatedLink>
          </Button>
        </div>
      </div>
    </section>
  );
}