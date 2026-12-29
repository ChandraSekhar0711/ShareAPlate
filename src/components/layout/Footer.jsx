'use client';

import Link from 'next/link';
import { BrandMark } from '@/assets/icons/BrandMark';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

export function Footer() {
  return (
    <footer className="border-t border-[#262B54] bg-[#141842] text-[#E6E8F2] dark:border-border/80 dark:bg-[#090C19]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-28 lg:pb-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2.5 text-[19px] font-editorial font-bold text-[#FCF9F4]"
            >
              <BrandMark className="w-6 h-6" />
              <span>ShareAPlate</span>
            </Link>
            <p className="text-sm text-[#B8BDD4] leading-relaxed max-w-sm">
              Share surplus food, reduce food waste, and help people in your community. Every meal shared makes a difference.
            </p>
          </div>

          <div className="space-y-3 md:col-span-3 md:col-start-7">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D9B45A]">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C9CEE3]">
              <li>
                <AuthGatedLink
                  href={ROUTES.FOOD}
                  reason="Sign in to browse all available food listings."
                  className="hover:text-[#FCF9F4] transition-colors"
                >
                  Browse Food
                </AuthGatedLink>
              </li>
              <li>
                <AuthGatedLink
                  href={ROUTES.DONATE}
                  reason="Sign in to donate surplus food."
                  className="hover:text-[#FCF9F4] transition-colors"
                >
                  Donate Food
                </AuthGatedLink>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-[#FCF9F4] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href={ROUTES.ABOUT} className="hover:text-[#FCF9F4] transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D9B45A]">
              Info &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C9CEE3]">
              <li>
                <Link href="/#faq" className="hover:text-[#FCF9F4] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/about#contact" className="hover:text-[#FCF9F4] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/about#privacy" className="hover:text-[#FCF9F4] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/about#terms" className="hover:text-[#FCF9F4] transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A5ABC4]">
          <p>© {new Date().getFullYear()} ShareAPlate. Built for zero-waste communities.</p>
          <div className="flex items-center gap-6">
            <AuthGatedLink
              href={ROUTES.IMPACT}
              reason="Sign in to view the full community impact report."
              className="hover:text-[#FCF9F4] transition-colors"
            >
              Community Impact
            </AuthGatedLink>
            <Link href={ROUTES.ABOUT} className="hover:text-[#FCF9F4] transition-colors">
              Food Safety
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
