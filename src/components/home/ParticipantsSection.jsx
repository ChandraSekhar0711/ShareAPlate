'use client';

import Link from 'next/link';
import { ArrowRight, HandHeart, HeartHandshake, ShoppingBasket } from 'lucide-react';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

const PARTICIPANT_ROLES = [
  {
    id: 'donors',
    title: 'Food Donors',
    eyebrow: 'Households, cafes & bakeries',
    description:
      'Share fresh surplus meals, produce, or bakery goods with clear allergen and best-before notes—reducing everyday waste while keeping pickups private until approved.',
    highlights: [
      'Publish listings in under two minutes',
      'Edit details or repost expired items anytime',
      'Approve requests and verify handover via code',
    ],
    ctaLabel: 'Donate Food',
    href: ROUTES.DONATE,
    gated: true,
    gateReason: 'Sign in to donate surplus food to your community.',
    icon: HeartHandshake,
    iconBg: 'bg-[#F4ECE2] dark:bg-[#261D17]',
    iconBorder: 'border-[#E2CEBC] dark:border-[#423024]',
    iconColor: 'text-[#A45638] dark:text-[#D98F72]',
    accentText: 'text-[#A45638] dark:text-[#D98F72]',
    checkDot: 'bg-[#A45638] dark:bg-[#D98F72]',
    buttonClass:
      'bg-[#A45638] hover:bg-[#8E482D] text-[#FBF8F3] dark:bg-[#C97C5D] dark:hover:bg-[#D78F72] dark:text-[#1A120E]',
  },
  {
    id: 'requestors',
    title: 'Food Requestors',
    eyebrow: 'Individuals & local families',
    description:
      'Discover free, safe surplus food nearby without fees or stigma. Request available items directly, receive private pickup details after approval, and coordinate smoothly.',
    highlights: [
      'Privacy-first neighborhood food search',
      'One-tap pickup requests with status tracking',
      'In-app quick notes to confirm arrival timing',
    ],
    ctaLabel: 'Find Food',
    href: ROUTES.FOOD,
    gated: true,
    gateReason: 'Sign in to explore available food listings near you.',
    icon: ShoppingBasket,
    iconBg: 'bg-[#EFE9DC] dark:bg-[#22221B]',
    iconBorder: 'border-[#D9CEBA] dark:border-[#37372B]',
    iconColor: 'text-[#183228] dark:text-[#E7DFCE]',
    accentText: 'text-[#5A6754] dark:text-[#A9B79F]',
    checkDot: 'bg-[#5A6754] dark:bg-[#A9B79F]',
    buttonClass:
      'bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F]',
  },
  {
    id: 'volunteers',
    title: 'Volunteers',
    eyebrow: 'Community builders & helpers',
    description:
      'Lend a hand at local food drives, share practical food-safety awareness guides, and help connect neighborhood kitchens with organizations looking to participate.',
    highlights: [
      'Register interest by city & availability',
      'Support local food drives & awareness events',
      'Flexible community involvement (no forced shifts)',
    ],
    ctaLabel: 'Become a Volunteer',
    href: ROUTES.VOLUNTEER,
    gated: false,
    icon: HandHeart,
    iconBg: 'bg-[#EBF0E5] dark:bg-[#19261C]',
    iconBorder: 'border-[#CFD9C7] dark:border-[#2A3B2D]',
    iconColor: 'text-[#3F5E45] dark:text-[#9FC0A3]',
    accentText: 'text-[#3F5E45] dark:text-[#9FC0A3]',
    checkDot: 'bg-[#3F5E45] dark:bg-[#9FC0A3]',
    buttonClass:
      'bg-[#3F5E45] hover:bg-[#334C38] text-[#FBF8F3] dark:bg-[#8FB394] dark:hover:bg-[#A4C4A8] dark:text-[#121D14]',
  },
];

export function ParticipantsSection() {
  return (
    <section
      id="participate"
      aria-labelledby="participate-heading"
      className="relative scroll-mt-20 border-b border-[#E1D7C6] bg-[#F3ECE0] dark:border-[#25302B] dark:bg-[#151C18]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-9 sm:space-y-12">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6754] dark:text-[#A9B79F]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5A6754] dark:bg-[#A9B79F]" aria-hidden="true" />
            Who Can Participate?
          </p>
          <h2
            id="participate-heading"
            className="font-editorial text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
          >
            Everyone has a role in{' '}
            <span className="italic text-[#A45638] dark:text-[#D98F72]">sharing well.</span>
          </h2>
          <p className="text-[15.5px] leading-relaxed text-[#4A554E] dark:text-[#C2CCC4]">
            Whether you have surplus meals to pass along, food needs in your household, or time to support local awareness, ShareAPlate makes participating straightforward.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-7">
          {PARTICIPANT_ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <article
                key={role.id}
                className="flex flex-col rounded-2xl border border-[#DFD5C3] bg-[#FFFDF9] p-5 sm:p-7 dark:border-[#27332D] dark:bg-[#161F1A] transition-colors hover:border-[#C6B9A3] dark:hover:border-[#3A4A41] space-y-4 sm:space-y-5 min-w-0"
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`inline-flex items-center justify-center w-12 h-12 rounded-xl border ${role.iconBg} ${role.iconBorder}`}
                  >
                    <Icon className={`w-5 h-5 ${role.iconColor}`} aria-hidden="true" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className={`text-xs font-semibold ${role.accentText}`}>
                    {role.eyebrow}
                  </p>
                  <h3 className="font-editorial text-2xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                    {role.title}
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                  {role.description}
                </p>

                <ul className="space-y-2.5 pt-1 flex-1">
                  {role.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#2A3E35] dark:text-[#DCE3DC]"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${role.checkDot}`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  {role.gated ? (
                    <AuthGatedLink
                      href={role.href}
                      reason={role.gateReason}
                      className={`group inline-flex items-center justify-center gap-2 w-full h-11 px-5 rounded-md text-sm font-semibold transition-colors ${role.buttonClass}`}
                    >
                      <span>{role.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </AuthGatedLink>
                  ) : (
                    <Link
                      href={role.href}
                      className={`group inline-flex items-center justify-center gap-2 w-full h-11 px-5 rounded-md text-sm font-semibold transition-colors ${role.buttonClass}`}
                    >
                      <span>{role.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
