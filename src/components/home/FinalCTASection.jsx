'use client';

import Link from 'next/link';
import { ArrowRight, Plus, UtensilsCrossed } from 'lucide-react';
import { ROUTES } from '@/lib/constants/routes';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';

export function FinalCTASection() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative overflow-hidden bg-[#F3ECE0] dark:bg-[#151C18] py-14 sm:py-24"
    >
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#DFD5C3] bg-[#FFFDF9] dark:border-[#27332D] dark:bg-[#161F1A] px-5 py-10 sm:px-14 sm:py-16 text-center space-y-5 sm:space-y-6">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6754] dark:text-[#A9B79F]">
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#A45638] dark:bg-[#D98F72]"
              aria-hidden="true"
            />
            Join ShareAPlate
          </p>

          <h2
            id="final-cta-heading"
            className="font-editorial text-[clamp(2.1rem,4.4vw,3.4rem)] font-medium tracking-[-0.02em] leading-[1.08] text-[#183228] dark:text-[#F4F0E8] max-w-3xl mx-auto"
          >
            Be part of a more{' '}
            <span className="italic text-[#A45638] dark:text-[#D98F72]">caring community.</span>
          </h2>

          <p className="text-[15.5px] sm:text-[17px] text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed max-w-2xl mx-auto">
            Share Food. Reduce Waste. Build a Caring Community. Whether you donate surplus meals, request food for your household, or volunteer your time—every action helps.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 pt-2 max-w-sm sm:max-w-none mx-auto">
            <AuthGatedLink
              href={ROUTES.DONATE}
              reason="Sign in to donate surplus food."
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-12 px-7 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Donate Food</span>
            </AuthGatedLink>

            <AuthGatedLink
              href={ROUTES.FOOD}
              reason="Sign in to explore available food near you."
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 h-12 px-7 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-medium transition-colors whitespace-nowrap"
            >
              <UtensilsCrossed className="w-4 h-4 text-[#A45638] dark:text-[#D98F72]" aria-hidden="true" />
              <span>Find Food</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </AuthGatedLink>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-sm font-medium text-[#636E5E] dark:text-[#9DA997]">
            <Link
              href={ROUTES.VOLUNTEER}
              className="hover:text-[#3F5E45] dark:hover:text-[#9FC0A3] underline underline-offset-4 decoration-[#D4CBB8] dark:decoration-[#3A4A40] hover:decoration-[#3F5E45] transition-colors whitespace-nowrap"
            >
              Become a Volunteer
            </Link>
            <span aria-hidden="true" className="text-[#CFC5B1] dark:text-[#3A4A40]">·</span>
            <Link
              href={ROUTES.PARTNERS}
              className="hover:text-[#A45638] dark:hover:text-[#D98F72] underline underline-offset-4 decoration-[#D4CBB8] dark:decoration-[#3A4A40] hover:decoration-[#A45638] transition-colors whitespace-nowrap"
            >
              Partner With Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
