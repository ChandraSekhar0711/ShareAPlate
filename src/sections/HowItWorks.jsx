'use client';

import Link from 'next/link';
import { ArrowRight, Leaf } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import { ROUTES } from '@/lib/constants/routes';

const STEPS = [
  {
    number: '1',
    title: 'List or Discover Food',
    description: 'Share surplus food or find available meals near you.',
    image: '/images/how-step-1.png',
    alt: 'Smartphone showing surplus food containers ready to list or discover',
  },
  {
    number: '2',
    title: 'Connect & Coordinate',
    description:
      'Set up a convenient pickup or delivery with the donor or recipient.',
    image: '/images/how-step-2.png',
    alt: 'Two people handing over neatly packed kraft meal boxes',
  },
  {
    number: '3',
    title: 'Share with Community',
    description:
      'Get food to individuals, families, and partner organizations in need.',
    image: '/images/how-step-3.png',
    alt: 'Smiling volunteer sharing a warm meal with a community member',
  },
  {
    number: '4',
    title: 'Create Lasting Impact',
    description:
      'Reduce food waste, fight hunger, and build a more caring, sustainable community.',
    image: '/images/how-step-4.png',
    alt: 'Illustrated Earth with olive leaves symbolizing sustainable food sharing',
  },
];

const CONNECTOR_POSITIONS = ['left-[25%]', 'left-[50%]', 'left-[75%]'];

export function HowItWorks() {
  const { isAuthenticated } = useAuthGate();
  const ctaHref = isAuthenticated ? ROUTES.DASHBOARD : ROUTES.REGISTER;

  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-20 overflow-hidden border-b border-[#EADFCB] bg-[#FDF6EF] dark:border-border/80 dark:bg-[#0F1222]"
    >
      {/* Top-left organic peach wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 220"
        fill="none"
        className="pointer-events-none select-none absolute -top-2 -left-4 w-56 sm:w-72 lg:w-80 h-auto text-[#F5E6D6] dark:text-[#1B2138]"
      >
        <path
          d="M0 0H340C295 62 205 68 142 104C78 141 42 184 0 218V0Z"
          fill="currentColor"
        />
      </svg>

      {/* Top-right delicate olive branch */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 200"
        fill="none"
        className="pointer-events-none select-none absolute top-0 right-0 w-36 sm:w-48 lg:w-56 h-auto text-[#839153] opacity-90 dark:text-[#96A864] dark:opacity-55"
      >
        <path
          d="M236 8C198 44 152 78 96 118"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M196 42C176 30 148 34 128 50C150 58 176 58 196 42Z"
          fill="currentColor"
          fillOpacity="0.88"
        />
        <path
          d="M168 68C140 60 110 72 90 92C118 96 148 88 168 68Z"
          fill="currentColor"
          fillOpacity="0.82"
        />
        <path
          d="M196 52C212 72 214 102 202 128C188 106 184 78 196 52Z"
          fill="currentColor"
          fillOpacity="0.86"
        />
        <path
          d="M142 88C152 114 146 146 128 168C118 140 124 112 142 88Z"
          fill="currentColor"
          fillOpacity="0.78"
        />
        <path
          d="M114 108C86 116 58 138 40 164C68 158 98 138 114 108Z"
          fill="currentColor"
          fillOpacity="0.9"
        />
      </svg>

      {/* Bottom-left subtle peach wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 640 120"
        fill="none"
        className="pointer-events-none select-none absolute bottom-0 left-0 w-72 sm:w-[460px] lg:w-[620px] h-auto text-[#F5E7D7] dark:text-[#181D31]"
      >
        <path
          d="M0 18C92 10 162 46 254 74C346 102 496 90 640 120H0V18Z"
          fill="currentColor"
        />
      </svg>

      {/* Bottom-right muted sage-olive wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 460 140"
        fill="none"
        className="pointer-events-none select-none absolute bottom-0 right-0 w-60 sm:w-80 lg:w-[440px] h-auto text-[#AAB681] dark:text-[#334025]"
      >
        <path
          d="M460 12C396 26 334 62 252 66C166 70 86 94 0 140H460V12Z"
          fill="currentColor"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        {/* Eyebrow pill + Editorial Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EEE8D5] px-5 py-2 text-sm font-medium text-[#353C1E] shadow-xs dark:bg-[#1E2438] dark:text-[#D9E2B6]">
            <Leaf className="w-4 h-4 text-[#485226] dark:text-[#B2C278]" />
            <span>How ShareAPlate Works</span>
          </div>

          <h2 className="mt-6 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#141842] dark:text-[#F4F5FB]">
            A Simple Way to
            <br />
            Share Food and{' '}
            <span className="italic font-semibold text-[#8F5B1F] dark:text-[#D9B45A]">
              Create Impact
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#3F4358] dark:text-[#C2C7D6]">
            From surplus food to someone&apos;s next meal — here&apos;s how our
            community makes it happen.
          </p>
        </div>

        {/* 4-Column Step Flow */}
        <div className="relative mt-12 sm:mt-16">
          {/* Curved dashed connectors between steps on desktop */}
          {CONNECTOR_POSITIONS.map((positionClass, index) => (
            <svg
              key={positionClass}
              aria-hidden="true"
              viewBox="0 0 130 56"
              fill="none"
              className={`pointer-events-none select-none hidden lg:block absolute top-[72px] ${positionClass} -translate-x-1/2 z-0 w-24 xl:w-28 h-auto text-[#B99252] dark:text-[#C6A25E]/70`}
            >
              <path
                d={
                  index === 1
                    ? 'M4 46 C 36 8, 94 8, 126 46'
                    : 'M4 44 C 36 10, 94 10, 126 44'
                }
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeDasharray="8 7"
              />
            </svg>
          ))}

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-12 gap-x-8 lg:gap-x-7">
            {STEPS.map((step) => (
              <div key={step.number} className="group flex flex-col">
                <div className="relative h-40 sm:h-44 w-full flex items-end justify-center mb-5">
                  <ImageWithFallback
                    src={step.image}
                    alt={step.alt}
                    referrerPolicy="no-referrer"
                    className="max-h-full w-auto object-contain select-none transition-transform duration-300 group-hover:-translate-y-1 dark:brightness-95"
                  />
                </div>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#A97128] text-sm font-bold text-white shadow-xs tabular-nums dark:bg-[#D9B45A] dark:text-[#1A160B]">
                    {step.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[17px] lg:text-[16px] xl:text-[17px] font-bold leading-snug tracking-[-0.01em] text-[#141842] dark:text-[#F4F5FB]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#45485C] dark:text-[#C2C7D6]">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Primary CTA */}
        <div className="mt-12 sm:mt-16 flex justify-center">
          <Link
            href={ctaHref}
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#485226] px-8 py-3.5 text-[15px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#3B441E] hover:shadow-md dark:bg-[#B2C278] dark:text-[#161B0A] dark:hover:bg-[#C2D08E]"
          >
            <span>Join the ShareAPlate Community</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}