'use client';

import Link from 'next/link';
import { ArrowRight, HandHeart, HeartHandshake, Search } from 'lucide-react';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

const STEPS = [
  {
    number: '01',
    icon: HandHeart,
    iconWrap:
      'bg-gradient-to-br from-blue-500/12 to-purple-500/12 text-[#3B82F6] border-blue-200/70 dark:from-blue-500/20 dark:to-purple-500/20 dark:border-blue-800/50',
    title: 'Donate Food',
    description:
      'Have surplus food? List it on ShareAPlate and make it available to your community.',
    href: ROUTES.DONATE,
    action: 'Share a listing',
    protected: true,
    reason: 'Sign in to create a surplus food listing.',
  },
  {
    number: '02',
    icon: Search,
    iconWrap:
      'bg-gradient-to-br from-purple-500/12 to-pink-500/12 text-[#8B5CF6] border-purple-200/70 dark:from-purple-500/20 dark:to-pink-500/20 dark:border-purple-800/50',
    title: 'Discover Food',
    description:
      'Explore available food and find sharing opportunities around you.',
    href: ROUTES.FOOD,
    action: 'Browse available food',
    protected: true,
    reason: 'Sign in to search and discover available food.',
  },
  {
    number: '03',
    icon: HeartHandshake,
    iconWrap:
      'bg-gradient-to-br from-pink-500/12 to-amber-500/12 text-[#16A34A] border-emerald-200/70 dark:from-pink-500/20 dark:to-amber-500/20 dark:border-emerald-800/50',
    title: 'Share Happiness',
    description:
      'Connect with donors, coordinate collection, and help reduce food waste.',
    href: ROUTES.ABOUT,
    action: 'Learn more',
    protected: false,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-border/80 bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        <SectionHeading
          align="center"
          eyebrow="How It Works"
          title="Sharing food is simple."
          description="Three simple steps can make a meaningful difference."
        />

        <div className="grid md:grid-cols-3 gap-6">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const linkClass =
              'inline-flex items-center gap-1.5 text-sm font-medium text-foreground group-hover:text-[#16A34A] transition-colors w-fit';

            return (
              <div
                key={step.number}
                className="group rounded-[22px] border border-border bg-card p-7 shadow-soft flex flex-col justify-between space-y-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/18 hover:shadow-soft-lg"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${step.iconWrap}`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                      Step {step.number}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {step.protected ? (
                  <AuthGatedLink
                    href={step.href}
                    reason={step.reason}
                    className={linkClass}
                  >
                    <span>{step.action}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </AuthGatedLink>
                ) : (
                  <Link href={step.href} className={linkClass}>
                    <span>{step.action}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}