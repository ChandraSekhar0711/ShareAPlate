'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Globe,
  HeartHandshake,
  Leaf,
  Recycle,
  Search,
  Users,
  Utensils,
} from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { ROUTES } from '@/lib/constants/routes';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import {
  fetchFoodListings,
  fetchGuestHomepageData,
} from '@/features/food-listings/services/foodService';
import { buildPublicImpactSummary } from '@/features/food-listings/utils/publicListing';

function BowlIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 5c0 1.2-.8 1.5-.8 2.6" />
      <path d="M12 4.5c0 1.3-.8 1.6-.8 2.8" />
      <path d="M15 5c0 1.2-.8 1.5-.8 2.6" />
      <path d="M4 11h16c0 4.6-3.6 8-8 8s-8-3.4-8-8Z" />
      <path d="M8.5 19.5h7" />
    </svg>
  );
}

function CountUpNumber({ value, decimals = 0, suffix = '', durationMs = 1050, delayMs = 0 }) {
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
  }, [target, decimals, durationMs, delayMs]);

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

const VALUE_PILLARS = [
  {
    icon: Leaf,
    line1: 'Reduce',
    line2: 'Food Waste',
  },
  {
    icon: Users,
    line1: 'Feed',
    line2: 'Communities',
  },
  {
    icon: Globe,
    line1: 'Create',
    line2: 'Lasting Impact',
  },
];

export function Hero() {
  const { user, authLoading } = useAuthGate();
  const [heroStats, setHeroStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return undefined;
    let active = true;
    setStatsLoading(true);

    const loadStats = user
      ? fetchFoodListings().then((items) => buildPublicImpactSummary(items))
      : fetchGuestHomepageData().then((data) =>
          data?.available ? data.stats : null
        );

    loadStats
      .then((stats) => {
        if (active) setHeroStats(stats || null);
      })
      .catch(() => {
        if (active) setHeroStats(null);
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const foodRescuedKg = Number(heroStats?.foodRescuedKg) || 0;
  const statsReady = !statsLoading && Boolean(heroStats);

  const statItems = [
    {
      icon: Utensils,
      rawValue: Number(heroStats?.mealsShared) || 0,
      decimals: 0,
      suffix: '',
      label: 'Meals Shared',
    },
    {
      icon: Recycle,
      rawValue: foodRescuedKg,
      decimals: Number.isInteger(foodRescuedKg) ? 0 : 1,
      suffix: ' kg',
      label: 'Food Rescued',
    },
    {
      icon: Users,
      rawValue: Number(heroStats?.activeNeighborhoods) || 0,
      decimals: 0,
      suffix: '',
      label: 'Neighborhoods Reached',
    },
    {
      icon: HeartHandshake,
      rawValue: Number(heroStats?.activeNeighbors) || 0,
      decimals: 0,
      suffix: '',
      label: 'Community Members',
    },
  ];

  const handleScrollToNearby = (e) => {
    if (typeof window === 'undefined') return;
    const target = document.getElementById('nearby-food');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-[#EAE0CE] dark:border-border bg-[#FCF9F4] dark:bg-[#0D1020]">
      {/* Primary Hero Split */}
      <div className="relative">
        {/* Desktop Full-Bleed Right Photography with Seamless Warm Fade */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-[64%] overflow-hidden"
        >
          <ImageWithFallback
            src="/images/hero-serving-community.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[center_22%]"
          />
          {/* Left-edge feathered fade into hero canvas */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#FCF9F4_0%,rgba(252,249,244,0.92)_16%,rgba(252,249,244,0.45)_34%,rgba(252,249,244,0)_56%)] dark:bg-[linear-gradient(90deg,#0D1020_0%,rgba(13,16,32,0.94)_18%,rgba(13,16,32,0.52)_38%,rgba(13,16,32,0)_62%)]" />
          {/* Subtle top/bottom tint for crisp edges */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FCF9F4]/35 to-transparent dark:from-[#0D1020]/50" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-10 sm:pt-14 sm:pb-14 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7422] dark:text-[#D9B45A]">
                Food · People · Community · Impact
              </p>

              <h1 className="font-editorial text-[40px] sm:text-[52px] lg:text-[62px] font-bold tracking-[-0.02em] leading-[1.06] text-[#141842] dark:text-[#F4F5FB]">
                <span className="block">Share Food.</span>
                <span className="block">Spread Hope.</span>
                <span className="block italic font-bold text-[#9A7422] dark:text-[#D9B45A]">
                  Build Community.
                </span>
              </h1>

              <p className="text-[15px] sm:text-base lg:text-[17px] text-[#3E4158] dark:text-slate-300 leading-relaxed max-w-[490px]">
                ShareAPlate connects surplus food with people in need, bringing together donors, volunteers, NGOs and local communities to reduce food waste and fight hunger.
              </p>

              {/* CTA Pair */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <AuthGatedLink
                  href={ROUTES.DONATE}
                  reason="Sign in to donate surplus food to your community."
                  className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#181C49] hover:bg-[#232964] text-white dark:bg-[#E5C672] dark:hover:bg-[#EDD38B] dark:text-[#12152A] text-sm sm:text-[15px] font-semibold shadow-[0_8px_22px_-8px_rgba(24,28,73,0.45)] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A7422] focus-visible:ring-offset-2"
                >
                  <BowlIcon className="w-[19px] h-[19px]" />
                  <span>Donate Food</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </AuthGatedLink>

                {user ? (
                  <Link
                    href={ROUTES.FOOD}
                    className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full border border-[#B08A30]/75 bg-[#FCF9F4]/90 hover:bg-[#F5EBD6] text-[#8E6A1C] dark:border-[#D9B45A]/60 dark:bg-transparent dark:hover:bg-[#D9B45A]/10 dark:text-[#E5C672] text-sm sm:text-[15px] font-semibold transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A7422] focus-visible:ring-offset-2"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Find Food Near You</span>
                  </Link>
                ) : (
                  <a
                    href="#nearby-food"
                    onClick={handleScrollToNearby}
                    className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full border border-[#B08A30]/75 bg-[#FCF9F4]/90 hover:bg-[#F5EBD6] text-[#8E6A1C] dark:border-[#D9B45A]/60 dark:bg-transparent dark:hover:bg-[#D9B45A]/10 dark:text-[#E5C672] text-sm sm:text-[15px] font-semibold transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A7422] focus-visible:ring-offset-2"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Find Food Near You</span>
                  </a>
                )}
              </div>

              {/* Three Value Pillars */}
              <div className="pt-4 sm:pt-5 flex flex-wrap items-center gap-y-4 max-w-[500px]">
                {VALUE_PILLARS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.line2}
                      className={`flex items-center gap-2.5 pr-5 sm:pr-6 ${
                        idx > 0
                          ? 'pl-5 sm:pl-6 border-l border-[#DFD2BA] dark:border-border'
                          : ''
                      }`}
                    >
                      <Icon
                        className="w-5 h-5 text-[#9A7422] dark:text-[#D9B45A] shrink-0"
                        strokeWidth={1.65}
                        aria-hidden="true"
                      />
                      <span className="text-xs sm:text-[13px] font-medium leading-tight text-[#2D3148] dark:text-slate-200">
                        <span className="block">{pillar.line1}</span>
                        <span className="block">{pillar.line2}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile / Tablet Inline Hero Photograph */}
            <div className="lg:hidden">
              <div className="rounded-[22px] overflow-hidden border border-[#E5DAC5] dark:border-border bg-card shadow-soft-lg aspect-[16/10]">
                <ImageWithFallback
                  src="/images/hero-serving-community.jpg"
                  alt="ShareAPlate volunteers smiling as they serve a warm meal to a community member"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_20%]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Community Stats Strip Directly Below Hero Split */}
      <div className="relative border-t border-[#ECE2CF] dark:border-border bg-[#F7F1E4] dark:bg-[#12162A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-6 lg:divide-x divide-[#E2D6BE] dark:divide-border/80">
            {statItems.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className={`flex items-center justify-start sm:justify-center gap-3.5 ${
                    idx > 0 ? 'lg:pl-6' : ''
                  }`}
                >
                  <span className="w-12 h-12 rounded-2xl bg-[#EFE4CC] dark:bg-[#1E2440] text-[#9A7422] dark:text-[#D9B45A] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#141842] dark:text-[#F4F5FB] tabular-nums leading-none">
                      {statsReady ? (
                        <CountUpNumber
                          value={stat.rawValue}
                          decimals={stat.decimals}
                          suffix={stat.suffix}
                          durationMs={1050}
                          delayMs={idx * 70}
                        />
                      ) : (
                        '—'
                      )}
                    </p>
                    <p className="text-xs sm:text-[13px] font-medium text-[#525568] dark:text-slate-400 mt-1 truncate">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export const HeroSection = Hero;