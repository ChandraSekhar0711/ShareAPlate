'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { ROUTES } from '@/lib/constants/routes';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';

export function HeroSection() {
  const { user } = useAuthGate();

  const handleScrollToNearby = (e) => {
    if (typeof window === 'undefined') return;
    const target = document.getElementById('nearby-food');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-[#E5DCCB] bg-[#FBF8F3] dark:border-[#25302B] dark:bg-[#101613]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-7 sm:py-11 lg:py-10 lg:min-h-[540px] lg:max-h-[600px] flex items-center">
        <div className="grid w-full grid-cols-1 lg:grid-cols-[minmax(0,46%)_minmax(0,1fr)] gap-7 sm:gap-8 lg:gap-12 items-center">
          {/* Left Text Column */}
          <div className="space-y-4 sm:space-y-5 min-w-0">
            <p className="text-[12px] sm:text-[12.5px] font-medium tracking-[0.06em] uppercase text-[#A45638] dark:text-[#D98F72]">
              Community Food Sharing
            </p>

            <h1
              id="hero-heading"
              className="font-editorial text-[32px] min-[390px]:text-[36px] sm:text-[46px] lg:text-[54px] xl:text-[60px] font-semibold tracking-[-0.02em] leading-[1.08] sm:leading-[1.06] text-[#183228] dark:text-[#F4F0E8]"
            >
              Good Food Deserves to Be Shared.
            </h1>

            <p className="text-[15.5px] sm:text-[16.5px] leading-[1.6] text-[#4A554E] dark:text-[#C2CCC4] max-w-[46ch]">
              ShareAPlate connects surplus food with people who need it, bringing together donors, volunteers and local communities to reduce food waste and make sharing easier.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <AuthGatedLink
                href={ROUTES.DONATE}
                reason="Sign in to donate surplus food to your community."
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-[14.5px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F3] dark:focus-visible:ring-offset-[#101613]"
              >
                <span>Donate Food</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </AuthGatedLink>

              {user ? (
                <Link
                  href={ROUTES.FOOD}
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md border border-[#183228]/25 hover:border-[#183228]/55 hover:bg-[#EFE7D8]/70 text-[#183228] dark:border-[#C2CCC4]/30 dark:hover:border-[#E7DFCE]/60 dark:hover:bg-[#19231E] dark:text-[#ECE5D7] text-[14.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F3] dark:focus-visible:ring-offset-[#101613]"
                >
                  <span>Discover Food Near You</span>
                </Link>
              ) : (
                <a
                  href="#nearby-food"
                  onClick={handleScrollToNearby}
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md border border-[#183228]/25 hover:border-[#183228]/55 hover:bg-[#EFE7D8]/70 text-[#183228] dark:border-[#C2CCC4]/30 dark:hover:border-[#E7DFCE]/60 dark:hover:bg-[#19231E] dark:text-[#ECE5D7] text-[14.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F3] dark:focus-visible:ring-offset-[#101613]"
                >
                  <span>Discover Food Near You</span>
                </a>
              )}
            </div>

            {/* Supporting Links */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-[13.5px] font-medium text-[#5A6754] dark:text-[#A9B79F]">
              <Link
                href={ROUTES.VOLUNTEER}
                className="underline underline-offset-4 decoration-[#CFC3AE] hover:text-[#183228] hover:decoration-[#183228] dark:decoration-[#3A4740] dark:hover:text-[#F4F0E8] dark:hover:decoration-[#F4F0E8] transition-colors whitespace-nowrap"
              >
                Volunteer With Us
              </Link>
              <span aria-hidden="true" className="text-[#CFC3AE] dark:text-[#3A4740]">
                ·
              </span>
              <a
                href="#mission"
                className="underline underline-offset-4 decoration-[#CFC3AE] hover:text-[#183228] hover:decoration-[#183228] dark:decoration-[#3A4740] dark:hover:text-[#F4F0E8] dark:hover:decoration-[#F4F0E8] transition-colors whitespace-nowrap"
              >
                Our Mission
              </a>
            </div>
          </div>

          {/* Right Photography Column */}
          <figure className="space-y-2.5 min-w-0">
            <div className="w-full h-[220px] min-[420px]:h-[260px] sm:h-[340px] lg:h-[430px] xl:h-[456px] overflow-hidden rounded-2xl bg-[#EAE2D3] dark:bg-[#19221D]">
              <ImageWithFallback
                src="/images/hero-serving-community.jpg"
                alt="ShareAPlate volunteers smiling as they serve a warm freshly prepared meal to a community member"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[center_20%]"
              />
            </div>
            <figcaption className="text-[12.5px] font-editorial italic text-[#636E5E] dark:text-[#9DA997]">
              Local volunteers sharing freshly prepared meals during a community gathering.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
