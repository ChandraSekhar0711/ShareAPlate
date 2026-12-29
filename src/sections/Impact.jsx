'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, BarChart3, LogIn } from 'lucide-react';
import { ROUTES } from '@/lib/constants/routes';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { useImpactMetrics } from '@/features/impact/hooks/useImpactMetrics';
import { MonthlyImpactChart } from '@/features/impact/components/MonthlyImpactChart';
import { fetchGuestHomepageData } from '@/features/food-listings/services/foodService';

export function Impact() {
  const { user, authLoading, openLoginPrompt } = useAuthGate();
  const { metrics, loading: authMetricsLoading } = useImpactMetrics();
  const [guestMonthlyHistory, setGuestMonthlyHistory] = useState([]);
  const [guestAvailable, setGuestAvailable] = useState(false);
  const [guestLoading, setGuestLoading] = useState(true);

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
        setGuestMonthlyHistory(
          Array.isArray(data?.monthlyHistory) ? data.monthlyHistory : []
        );
        setGuestAvailable(Boolean(data?.available));
      })
      .catch(() => {
        if (!active) return;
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

  const monthlyHistory = user ? metrics?.monthlyHistory || [] : guestMonthlyHistory;
  const loading = authLoading || (user ? authMetricsLoading : guestLoading);
  const dataReady = Boolean(user) || guestAvailable;

  return (
    <section
      id="impact"
      className="relative scroll-mt-20 overflow-hidden border-b border-[#EAE0CE] bg-[#F7F1E4] dark:border-border/80 dark:bg-[#12162A]"
    >
      {/* Subtle warm radial corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#D9B45A]/15 blur-3xl dark:bg-[#D9B45A]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#AAB681]/20 blur-3xl dark:bg-[#485226]/20"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EDE3CC] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#8E6A1C] dark:bg-[#1E2438] dark:text-[#D9B45A]">
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Community Impact Trends</span>
            </div>

            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#141842] dark:text-[#F4F5FB]">
              Small actions,{' '}
              <span className="italic font-semibold text-[#9A7422] dark:text-[#D9B45A]">
                growing over time.
              </span>
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-[#45485C] dark:text-slate-300">
              Track monthly meals shared, food rescued, and emissions prevented across our community.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!dataReady && !loading && (
              <button
                type="button"
                onClick={() =>
                  openLoginPrompt({
                    redirectTo: '/#impact',
                    reason: 'Sign in to view live monthly impact trends.',
                  })
                }
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#181C49] hover:bg-[#232964] text-white dark:bg-[#E5C672] dark:hover:bg-[#EDD38B] dark:text-[#12152A] text-sm font-semibold shadow-xs transition-all duration-200 cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Sign In to Sync</span>
              </button>
            )}

            <AuthGatedLink
              href={ROUTES.IMPACT}
              reason="Sign in to view the detailed community impact report."
              className="group inline-flex items-center gap-2 h-11 px-6 rounded-full border border-[#B08A30]/75 bg-[#FCF9F4] hover:bg-[#EFE5CF] text-[#8E6A1C] dark:border-[#D9B45A]/60 dark:bg-transparent dark:hover:bg-[#D9B45A]/10 dark:text-[#E5C672] text-sm font-semibold transition-all duration-200 whitespace-nowrap"
            >
              <span>Explore Impact Report</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </AuthGatedLink>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[24px] border border-[#E5D9C3] bg-[#FFFDF9] dark:border-border dark:bg-[#161B30] p-6 sm:p-8 h-80 animate-pulse" />
        ) : (
          <MonthlyImpactChart
            monthlyHistory={monthlyHistory}
            theme="editorial"
            emptyMessage={
              dataReady
                ? 'Monthly meals shared will appear here as community donations are posted.'
                : 'Sign in once so ShareAPlate can publish anonymous monthly activity totals.'
            }
          />
        )}
      </div>
    </section>
  );
}