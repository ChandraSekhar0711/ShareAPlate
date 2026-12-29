'use client';

import { ArrowRight, Plus, UtensilsCrossed } from 'lucide-react';
import { ROUTES } from '@/lib/constants/routes';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[#F7F1E4] dark:bg-[#12162A]">
      {/* Warm gold & olive ambient corner washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-64 w-[38rem] rounded-full bg-[#D9B45A]/18 blur-3xl dark:bg-[#D9B45A]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#AAB681]/22 blur-3xl dark:bg-[#485226]/20"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-28 text-center space-y-6">
        <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7422] dark:text-[#D9B45A]">
          Join the Movement
        </p>

        <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.02em] leading-[1.08] text-[#141842] dark:text-[#F4F5FB]">
          Be part of{' '}
          <span className="italic font-semibold text-[#9A7422] dark:text-[#D9B45A]">
            the change.
          </span>
        </h2>

        <p className="text-base sm:text-lg text-[#45485C] dark:text-slate-300 leading-relaxed max-w-xl mx-auto">
          Share what you can. Find what you need. Together, we can reduce food waste and strengthen our community.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <AuthGatedLink
            href={ROUTES.DONATE}
            reason="Sign in to donate surplus food."
            className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#181C49] hover:bg-[#232964] text-white dark:bg-[#E5C672] dark:hover:bg-[#EDD38B] dark:text-[#12152A] text-sm sm:text-[15px] font-semibold shadow-[0_8px_22px_-8px_rgba(24,28,73,0.4)] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Donate Food</span>
          </AuthGatedLink>

          <AuthGatedLink
            href={ROUTES.FOOD}
            reason="Sign in to explore available food near you."
            className="group inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full border border-[#B08A30]/75 bg-[#FCF9F4] hover:bg-[#EFE5CF] text-[#8E6A1C] dark:border-[#D9B45A]/60 dark:bg-transparent dark:hover:bg-[#D9B45A]/10 dark:text-[#E5C672] text-sm sm:text-[15px] font-semibold transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Explore Food</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </AuthGatedLink>
        </div>
      </div>
    </section>
  );
}
