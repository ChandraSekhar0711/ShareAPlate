'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, PackagePlus } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import { ROUTES } from '@/lib/constants/routes';

const WORKFLOW_STEPS = [
  {
    number: '01',
    role: 'For Donors',
    title: 'List available surplus food',
    description:
      'Add a photo, honest dietary and allergen notes, servings count, and a clear best-before time. Listings stay free and automatically expire when that window passes.',
    image: '/images/food-fresh-produce.jpg',
    alt: 'Wicker basket filled with fresh seasonal vegetables, apples, citrus, and sourdough bread on a wooden sharing table',
    icon: PackagePlus,
    accentDot: 'bg-[#A45638]',
    accentText: 'text-[#A45638] dark:text-[#D98F72]',
    accentBg: 'bg-[#F4ECE2] dark:bg-[#261D17]',
  },
  {
    number: '02',
    role: 'For Requestors',
    title: 'Discover nearby food and request pickup',
    description:
      'Search publicly shared surplus meals around your area using privacy-first neighborhood matching. Submit a pickup request with one tap when you find food that fits your household.',
    image: '/images/partner-bakery-donation.jpg',
    alt: 'Local bakery owner smiling while passing a crate of fresh sourdough loaves to a community volunteer',
    icon: MapPin,
    accentDot: 'bg-[#5A6754]',
    accentText: 'text-[#5A6754] dark:text-[#A9B79F]',
    accentBg: 'bg-[#EFE9DC] dark:bg-[#22221B]',
  },
  {
    number: '03',
    role: 'Donors & Volunteers',
    title: 'Coordinate safe pickup & handover',
    description:
      'Once approved, exact pickup instructions, quick coordination notes, and a unique verification code unlock privately—supporting smooth neighbor handoffs and volunteer-led community drives.',
    image: '/images/story-neighbors-sharing.jpg',
    alt: 'Two neighbors exchanging home-cooked meals in sealed glass containers on a sunlit porch',
    icon: CheckCircle2,
    accentDot: 'bg-[#3F5E45]',
    accentText: 'text-[#3F5E45] dark:text-[#9FC0A3]',
    accentBg: 'bg-[#EBF0E5] dark:bg-[#19261C]',
  },
];

export function HowItWorksSection() {
  const { isAuthenticated } = useAuthGate();
  const ctaHref = isAuthenticated ? ROUTES.DASHBOARD : ROUTES.REGISTER;

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative scroll-mt-20 border-b border-[#E5DCCB] bg-[#FBF8F3] dark:border-[#25302B] dark:bg-[#101613]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-10 sm:space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6754] dark:text-[#A9B79F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5A6754] dark:bg-[#A9B79F]" aria-hidden="true" />
              How It Works
            </p>
            <h2
              id="how-it-works-heading"
              className="font-editorial text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
            >
              Three simple steps to{' '}
              <span className="italic text-[#A45638] dark:text-[#D98F72]">share with care.</span>
            </h2>
          </div>
          <p className="text-[15.5px] leading-relaxed text-[#4A554E] dark:text-[#C2CCC4] max-w-md">
            Designed to keep every surplus exchange private, safe, and respectful—from posting a meal to verifying handover.
          </p>
        </div>

        {/* 3 Clear Workflow Cards with Authentic Photography */}
        <div className="grid lg:grid-cols-3 gap-7">
          {WORKFLOW_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="group flex flex-col rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] overflow-hidden dark:border-[#26332D] dark:bg-[#161E1A] transition-colors hover:border-[#C8BBA4] dark:hover:border-[#3A4A41]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#EAE2D3] dark:bg-[#1F2A24]">
                  <ImageWithFallback
                    src={step.image}
                    alt={step.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FBF8F3]/95 backdrop-blur-sm text-xs font-mono font-semibold text-[#183228] border border-[#E5DCCB] tabular-nums dark:bg-[#101613]/92 dark:text-[#F4F0E8] dark:border-[#2A3832]">
                    <span className={`w-1.5 h-1.5 rounded-full ${step.accentDot}`} aria-hidden="true" />
                    Step {step.number}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${step.accentBg}`}
                    >
                      <Icon className={`w-4 h-4 ${step.accentText}`} aria-hidden="true" />
                    </div>
                    <span className={`text-xs font-semibold ${step.accentText}`}>
                      {step.role}
                    </span>
                  </div>

                  <h3 className="font-editorial text-xl font-semibold leading-snug text-[#183228] dark:text-[#F4F0E8]">
                    {step.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#4A554E] dark:text-[#B9C4BA] flex-1">
                    {step.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 rounded-2xl border border-[#E5DCCB] bg-[#F3ECE0]/80 p-5 sm:px-6 sm:py-5 dark:border-[#26332D] dark:bg-[#151C18]">
          <p className="text-sm text-[#4A554E] dark:text-[#C2CCC4]">
            Zero platform fees or middlemen—pickups are coordinated directly and privately between community members.
          </p>
          <Link
            href={ctaHref}
            className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>{isAuthenticated ? 'Go to Dashboard' : 'Start Sharing Today'}</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
