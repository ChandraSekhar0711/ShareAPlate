'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { RESERVATION_EXPIRY_MINUTES } from '@/features/food-listings/constants/foodCategories';

const EXPIRY_WINDOW_LABEL =
  RESERVATION_EXPIRY_MINUTES >= 60 && RESERVATION_EXPIRY_MINUTES % 60 === 0
    ? `${RESERVATION_EXPIRY_MINUTES / 60} ${
        RESERVATION_EXPIRY_MINUTES === 60 ? 'hour' : 'hours'
      }`
    : `${RESERVATION_EXPIRY_MINUTES} minutes`;

const FAQ_CATEGORIES = [
  { id: 'all', label: 'All Questions' },
  { id: 'safety', label: 'Food Safety' },
  { id: 'reservations', label: 'Reservations' },
  { id: 'pickup', label: 'Pickup Times' },
  { id: 'community', label: 'Donors & Receivers' },
];

const FAQ_ITEMS = [
  {
    id: 'safety-what-food',
    category: 'safety',
    categoryLabel: 'Food Safety',
    audience: 'Donors',
    question: 'What types of food can be shared on ShareAPlate?',
    answer:
      'You can share wholesome, safe-to-eat surplus items including freshly prepared meals, fresh produce, bakery and bread items, pantry staples, vegetarian or vegan dishes, and sealed snacks or beverages. Please never list spoiled, recalled, expired, or previously served food.',
  },
  {
    id: 'safety-allergens',
    category: 'safety',
    categoryLabel: 'Food Safety',
    audience: 'Donors & Receivers',
    question: 'How should donors label dietary information and allergens?',
    answer:
      'When posting a listing, select all relevant dietary tags (such as Vegetarian, Vegan, Gluten-Free, Dairy-Free, Nut-Free, or Halal) and note key ingredients, preparation time, or refrigeration advice in the description. Receivers with food allergies should double-check details with the donor before consuming.',
  },
  {
    id: 'safety-expired',
    category: 'safety',
    categoryLabel: 'Food Safety',
    audience: 'Receivers',
    question: 'What happens when a listing passes its best-before time?',
    answer:
      'ShareAPlate requires a valid future best-before timestamp for every listing. Once that time passes, the listing is automatically marked Expired, hidden from nearby discovery, and blocked from new pickup requests.',
  },
  {
    id: 'res-how-it-works',
    category: 'reservations',
    categoryLabel: 'Reservations',
    audience: 'Receivers',
    question: 'How does reserving a meal work?',
    answer:
      'Signed-in receivers tap Claim Pickup on any available listing to send a request. Reservations lock the listing atomically so two neighbors can never claim the same meal at once, and a unique pickup verification code (like SAP-4821) is created for handover.',
  },
  {
    id: 'res-expiry-window',
    category: 'reservations',
    categoryLabel: 'Reservations',
    audience: 'Donors & Receivers',
    question: 'How long does a reservation stay active?',
    answer: `Pending and accepted pickup requests stay active for up to ${EXPIRY_WINDOW_LABEL}, or until the listing's best-before time if earlier (with at least a 15-minute minimum window). Overdue reservations expire automatically so food does not go to waste.`,
  },
  {
    id: 'res-cancel-decline',
    category: 'reservations',
    categoryLabel: 'Reservations',
    audience: 'Donors & Receivers',
    question: 'Can a donor or receiver cancel or decline a pickup request?',
    answer:
      'Yes. Donors can accept or decline pending requests in My Listings (and optionally share a brief reason). Either the donor or receiver can also cancel an active reservation before handover—doing so immediately notifies the other person and reopens the listing as Available.',
  },
  {
    id: 'pickup-address-privacy',
    category: 'pickup',
    categoryLabel: 'Pickup Times',
    audience: 'Donors & Receivers',
    question: 'When is the exact pickup address shared?',
    answer:
      'Exact pickup addresses, handover instructions, coordinates, and contact details stay completely private while a listing is browsed or awaiting approval. They are unlocked only for the assigned receiver after the donor explicitly accepts the pickup request.',
  },
  {
    id: 'pickup-verification',
    category: 'pickup',
    categoryLabel: 'Pickup Times',
    audience: 'Donors & Receivers',
    question: 'How does pickup verification work at handover?',
    answer:
      'When arriving at the agreed pickup window, the receiver shows their unique pickup code from My Claims. The donor enters that code to verify handover and mark the listing Picked Up. Afterward, the receiver taps Confirm Received to complete the exchange and update community impact totals.',
  },
  {
    id: 'pickup-missed-window',
    category: 'pickup',
    categoryLabel: 'Pickup Times',
    audience: 'Receivers',
    question: 'What happens if a receiver misses their pickup window?',
    answer:
      'If handover does not happen before the reservation window closes, the request transitions to Expired and both parties receive a notification. As long as the food has not passed its best-before time, the listing automatically returns to Available for another neighbor to claim.',
  },
  {
    id: 'community-free',
    category: 'community',
    categoryLabel: 'Donors & Receivers',
    audience: 'Everyone',
    question: 'Is ShareAPlate free to use for donors and receivers?',
    answer:
      'Yes. All meals and groceries on ShareAPlate are shared freely within the community to reduce food waste and help neighbors—there are no listing fees, pickup charges, or payments involved.',
  },
  {
    id: 'community-account',
    category: 'community',
    categoryLabel: 'Donors & Receivers',
    audience: 'Donors & Receivers',
    question: 'Why do I need an account to claim or donate food?',
    answer:
      'Guest visitors can explore our community impact metrics and preview one nearby listing using their location. Signing in protects donor privacy, keeps pickup codes accountable, prevents donors from claiming their own listings, and unlocks notifications and pickup directions.',
  },
  {
    id: 'community-location-privacy',
    category: 'community',
    categoryLabel: 'Donors & Receivers',
    audience: 'Everyone',
    question: 'How is my location privacy protected?',
    answer:
      'ShareAPlate never asks for browser location permission automatically when the homepage loads. For unauthenticated visitors, coordinates are used strictly in memory when you click Fetch My Location (or you can type a city, area, or PIN code instead) and are never saved.',
  },
];

export function FAQ() {
  const [activeCategory, setActiveCategory] = useState('all');

  const visibleItems =
    activeCategory === 'all'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="faq"
      className="relative scroll-mt-20 border-b border-[#EAE0CE] bg-[#FCF9F4] dark:border-border/80 dark:bg-[#0D1020]"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 space-y-10">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7422] dark:text-[#D9B45A]">
            FAQ
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#141842] dark:text-[#F4F5FB]">
            Questions from{' '}
            <span className="italic font-semibold text-[#9A7422] dark:text-[#D9B45A]">
              donors &amp; receivers.
            </span>
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#45485C] dark:text-slate-300">
            Clear answers on food safety guidelines, reservation policies, pickup windows, and keeping every handoff safe.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter frequently asked questions"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {FAQ_CATEGORIES.map((category) => {
            const selected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                  selected
                    ? 'bg-[#181C49] text-white border-[#181C49] shadow-xs dark:bg-[#E5C672] dark:text-[#12152A] dark:border-[#E5C672]'
                    : 'bg-[#FFFDF9] text-[#45485C] border-[#E5D9C3] hover:text-[#141842] hover:border-[#B08A30]/70 dark:bg-[#161B30] dark:text-slate-300 dark:border-border dark:hover:text-[#F4F5FB]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <div className="rounded-[24px] border border-[#E5D9C3] bg-[#FFFDF9] px-5 sm:px-8 py-2 shadow-[0_12px_36px_-18px_rgba(20,24,66,0.12)] dark:border-border dark:bg-[#161B30]">
          <Accordion type="single" collapsible className="w-full">
            {visibleItems.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="border-[#EAE0CE] dark:border-border/70 last:border-b-0"
              >
                <AccordionTrigger className="py-5 text-left hover:no-underline group">
                  <div className="space-y-1 pr-2">
                    {activeCategory === 'all' && (
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A7422] dark:text-[#D9B45A]">
                        {item.categoryLabel}
                        <span className="mx-1.5 text-[#D8CBB2] dark:text-border">·</span>
                        <span className="normal-case tracking-normal font-medium text-[#6B6E82] dark:text-slate-400">
                          {item.audience}
                        </span>
                      </p>
                    )}
                    <span className="block text-[15px] sm:text-base font-semibold text-[#141842] group-hover:text-[#9A7422] dark:text-[#F4F5FB] dark:group-hover:text-[#D9B45A] transition-colors leading-snug">
                      {item.question}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm text-[#45485C] dark:text-slate-300 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <p className="text-center text-sm text-[#525568] dark:text-slate-400">
          Still have a question about sharing or picking up food?{' '}
          <Link
            href="/about#contact"
            className="inline-flex items-center gap-1 font-semibold text-[#141842] underline underline-offset-4 decoration-[#B08A30]/70 hover:text-[#9A7422] dark:text-[#E5C672] dark:decoration-[#D9B45A]/50 transition-colors"
          >
            Reach out to our team
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  );
}
