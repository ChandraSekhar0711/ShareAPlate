'use client';

import Link from 'next/link';
import { Mail } from 'lucide-react';
import { BrandMark } from '@/assets/icons/BrandMark';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

export function HomeFooter() {
  return (
    <footer className="border-t border-[#243B32] bg-[#14271F] text-[#E6E0D3]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-12">
        <div className="grid gap-10 lg:gap-12 lg:grid-cols-12">
          {/* Brand + Mission */}
          <div className="space-y-4 lg:col-span-4">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2.5 text-[21px] font-editorial font-bold tracking-tight text-[#FBF8F3]"
            >
              <BrandMark className="w-6 h-6" />
              <span>ShareAPlate</span>
            </Link>
            <p className="text-sm font-medium text-[#F4EFE4]">
              Share Food. Reduce Waste. Build a Caring Community.
            </p>
            <p className="text-sm text-[#B7C3B9] leading-relaxed max-w-sm">
              A community-driven platform connecting food donors, people requesting food, and volunteers to reduce surplus waste with dignity and trust.
            </p>
            <a
              href="mailto:hello@shareaplate.org"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#E0A58A] hover:text-[#FBF8F3] transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>hello@shareaplate.org</span>
            </a>
          </div>

          {/* 5-Group Sitemap */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-6 gap-y-8">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E7DFCE]">
                ShareAPlate
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C3CEC5]">
                <li>
                  <Link href={ROUTES.ABOUT} className="hover:text-[#FBF8F3] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/#mission" className="hover:text-[#FBF8F3] transition-colors">
                    Our Mission
                  </Link>
                </li>
                <li>
                  <AuthGatedLink
                    href={ROUTES.IMPACT}
                    reason="Sign in to view the detailed community impact report."
                    className="hover:text-[#FBF8F3] transition-colors"
                  >
                    Make an Impact
                  </AuthGatedLink>
                </li>
                <li>
                  <Link href="/about#contact" className="hover:text-[#FBF8F3] transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E7DFCE]">
                Discover
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C3CEC5]">
                <li>
                  <AuthGatedLink
                    href={ROUTES.FOOD}
                    reason="Sign in to browse all available food listings."
                    className="hover:text-[#FBF8F3] transition-colors"
                  >
                    Find Food
                  </AuthGatedLink>
                </li>
                <li>
                  <AuthGatedLink
                    href={ROUTES.DONATE}
                    reason="Sign in to donate surplus food."
                    className="hover:text-[#FBF8F3] transition-colors"
                  >
                    Donate Food
                  </AuthGatedLink>
                </li>
                <li>
                  <Link href="/#how-it-works" className="hover:text-[#FBF8F3] transition-colors">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="hover:text-[#FBF8F3] transition-colors">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E7DFCE]">
                Community
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C3CEC5]">
                <li>
                  <Link href="/#participate" className="hover:text-[#FBF8F3] transition-colors">
                    Participate
                  </Link>
                </li>
                <li>
                  <Link href="/#stories" className="hover:text-[#FBF8F3] transition-colors">
                    Stories
                  </Link>
                </li>
                <li>
                  <Link href={ROUTES.VOLUNTEER} className="hover:text-[#FBF8F3] transition-colors">
                    Volunteer
                  </Link>
                </li>
                <li>
                  <Link href={ROUTES.EVENTS} className="hover:text-[#FBF8F3] transition-colors">
                    Events
                  </Link>
                </li>
                <li>
                  <Link href={ROUTES.PARTNERS} className="hover:text-[#FBF8F3] transition-colors">
                    Partners
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E7DFCE]">
                Resources
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C3CEC5]">
                <li>
                  <Link href={ROUTES.JOURNAL} className="hover:text-[#FBF8F3] transition-colors">
                    Journal
                  </Link>
                </li>
                <li>
                  <Link
                    href={`${ROUTES.JOURNAL}/food-donation-safety-and-storage`}
                    className="hover:text-[#FBF8F3] transition-colors"
                  >
                    Food Safety
                  </Link>
                </li>
                <li>
                  <Link
                    href={`${ROUTES.JOURNAL}/ways-to-reduce-food-waste-at-home`}
                    className="hover:text-[#FBF8F3] transition-colors"
                  >
                    Waste Awareness
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E7DFCE]">
                Legal
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C3CEC5]">
                <li>
                  <Link href="/about#privacy" className="hover:text-[#FBF8F3] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/about#terms" className="hover:text-[#FBF8F3] transition-colors">
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link
                    href={`${ROUTES.JOURNAL}/food-donation-safety-and-storage`}
                    className="hover:text-[#FBF8F3] transition-colors"
                  >
                    Sharing Guidelines
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-14 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-center sm:text-left text-xs text-[#A5B4A8]">
          <p>© {new Date().getFullYear()} ShareAPlate. Built for caring, zero-waste communities.</p>
          <p>Free community food sharing · Privacy-first pickups</p>
        </div>
      </div>
    </footer>
  );
}
