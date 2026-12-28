'use client';

import Link from 'next/link';
import { BrandMark } from '@/assets/icons/BrandMark';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-28 lg:pb-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2.5 text-[17px] font-display font-semibold text-foreground"
            >
              <BrandMark className="w-6 h-6" />
              <span>ShareAPlate</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Share surplus food, reduce food waste, and help people in your community. Every meal shared makes a difference.
            </p>
          </div>

          <div className="space-y-3 md:col-span-3 md:col-start-7">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <AuthGatedLink
                  href={ROUTES.FOOD}
                  reason="Sign in to browse all available food listings."
                  className="hover:text-foreground transition-colors"
                >
                  Browse Food
                </AuthGatedLink>
              </li>
              <li>
                <AuthGatedLink
                  href={ROUTES.DONATE}
                  reason="Sign in to donate surplus food."
                  className="hover:text-foreground transition-colors"
                >
                  Donate Food
                </AuthGatedLink>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-foreground transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href={ROUTES.ABOUT} className="hover:text-foreground transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Info &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/#faq" className="hover:text-foreground transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/about#contact" className="hover:text-foreground transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/about#privacy" className="hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/about#terms" className="hover:text-foreground transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} ShareAPlate. Built for zero-waste communities.</p>
          <div className="flex items-center gap-6">
            <AuthGatedLink
              href={ROUTES.IMPACT}
              reason="Sign in to view the full community impact report."
              className="hover:text-foreground transition-colors"
            >
              Community Impact
            </AuthGatedLink>
            <Link href={ROUTES.ABOUT} className="hover:text-foreground transition-colors">
              Food Safety
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
