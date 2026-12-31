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
  { id: 'all', label: 'All Topics' },
  { id: 'donating', label: 'Donating Food' },
  { id: 'finding', label: 'Finding Food' },
  { id: 'safety', label: 'Food Safety' },
  { id: 'reservations', label: 'Reservations & Pickup' },
  { id: 'community', label: 'Donors & Recipients' },
  { id: 'privacy', label: 'Account & Privacy' },
];

const FAQ_ITEMS = [
  {
    id: 'donating-what-food',
    category: 'donating',
    categoryLabel: 'Donating Food',
    question: 'What types of food can be shared on ShareAPlate?',
    answer:
      'You can share wholesome, safe-to-eat surplus items including freshly prepared meals, fresh produce, bakery and bread items, pantry staples, vegetarian or vegan dishes, and sealed snacks or beverages. Please never list spoiled, recalled, expired, or previously served food.',
  },
  {
    id: 'donating-cost',
    category: 'donating',
    categoryLabel: 'Donating Food',
    question: 'Is ShareAPlate free to use for donors and recipients?',
    answer:
      'Yes. All meals and groceries on ShareAPlate are shared freely within the community to reduce food waste and help neighbors—there are no listing fees, pickup charges, or payments involved.',
  },
  {
    id: 'finding-how',
    category: 'finding',
    categoryLabel: 'Finding Food',
    question: 'How do I discover available meals near my location?',
    answer:
      'Guests can check publicly shared nearby meals by clicking Fetch My Location or entering a city, area, or PIN code in the Featured Food Donations section. Signed-in members unlock the full Browse Food marketplace and real-time updates.',
  },
  {
    id: 'safety-allergens',
    category: 'safety',
    categoryLabel: 'Food Safety',
    question: 'How should donors label dietary information and allergens?',
    answer:
      'When posting a listing, select all relevant dietary tags (such as Vegetarian, Vegan, Gluten-Free, Dairy-Free, Nut-Free, or Halal) and note key ingredients, preparation time, or refrigeration advice in the description. Recipients with allergies should confirm details directly before consuming.',
  },
  {
    id: 'safety-expired',
    category: 'safety',
    categoryLabel: 'Food Safety',
    question: 'What happens when a listing passes its best-before time?',
    answer:
      'Every listing requires a valid future best-before timestamp. Once that time passes, the listing is automatically marked Expired, hidden from nearby discovery, and blocked from new pickup requests.',
  },
  {
    id: 'res-how-it-works',
    category: 'reservations',
    categoryLabel: 'Reservations & Pickup',
    question: 'How do reservations and pickup verification work?',
    answer:
      'Signed-in recipients tap Claim Pickup on an available listing. Reservations lock the listing atomically and create a pickup verification code (like SAP-4821). At handover, the donor verifies that code to mark the listing Picked Up, and the recipient confirms receipt to complete the exchange.',
  },
  {
    id: 'res-expiry-window',
    category: 'reservations',
    categoryLabel: 'Reservations & Pickup',
    question: 'How long does a reservation stay active?',
    answer: `Pending and accepted pickup requests stay active for up to ${EXPIRY_WINDOW_LABEL}, or until the listing's best-before time if earlier (with at least a 15-minute minimum window). Overdue reservations expire automatically so wholesome food can return to Available if still fresh.`,
  },
  {
    id: 'res-cancel-decline',
    category: 'reservations',
    categoryLabel: 'Reservations & Pickup',
    question: 'Can a donor or recipient cancel or decline a pickup request?',
    answer:
      'Yes. Donors can accept or decline pending requests in My Listings. Either side can also cancel an active reservation before handover—immediately notifying the other person and reopening the listing as Available when unexpired.',
  },
  {
    id: 'community-coordination',
    category: 'community',
    categoryLabel: 'Donors & Recipients',
    question: 'How do donors and recipients coordinate pickup times?',
    answer:
      'After a donor accepts a request, exact pickup instructions are unlocked exclusively for that recipient, and both sides can exchange short in-app quick notes on the active reservation to confirm arrival timing.',
  },
  {
    id: 'privacy-address',
    category: 'privacy',
    categoryLabel: 'Account & Privacy',
    question: 'When is my exact pickup address or location shared?',
    answer:
      'Public discovery only uses neighborhood-level approximate areas. Exact pickup addresses, handover notes, coordinates, and contact details stay completely private until a donor explicitly accepts a pickup request. Guest location lookups run strictly in memory and are never saved.',
  },
  {
    id: 'privacy-account',
    category: 'privacy',
    categoryLabel: 'Account & Privacy',
    question: 'Why do I need an account to claim or donate food?',
    answer:
      'Requiring an account protects donor privacy, keeps pickup verification codes accountable, prevents donors from claiming their own listings, and enables pickup notifications and status history.',
  },
];

export function FAQSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const visibleItems =
    activeCategory === 'all'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative scroll-mt-20 border-b border-[#E5DCCB] dark:border-[#25302B] bg-[#FBF8F3] dark:bg-[#101613]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-start">
          {/* Left Sticky Heading + Filter */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6 sm:space-y-7 min-w-0">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6754] dark:text-[#A9B79F]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A45638] dark:bg-[#D98F72]" aria-hidden="true" />
                Frequently Asked Questions
              </p>
              <h2
                id="faq-heading"
                className="font-editorial text-[clamp(1.9rem,3.4vw,2.6rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
              >
                Clear answers for donors &amp; recipients.
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                Guidance on donating safely, finding food, pickup verification, and protecting your privacy.
              </p>
            </div>

            <nav
              role="tablist"
              aria-label="Filter frequently asked questions"
              className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-2 -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 lg:pb-0"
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
                    className={`flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg text-left text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-[#F3ECE0] font-semibold text-[#183228] border border-[#DFD5C3] dark:bg-[#1A241E] dark:text-[#F4F0E8] dark:border-[#2C3A31]'
                        : 'font-medium text-[#636E5E] hover:text-[#183228] hover:bg-[#F3ECE0]/60 dark:text-[#9DA997] dark:hover:text-[#F4F0E8] dark:hover:bg-[#18211B]/70 border border-transparent'
                    }`}
                  >
                    <span>{category.label}</span>
                    {selected && (
                      <ArrowRight
                        className="hidden lg:inline w-3.5 h-3.5 text-[#A45638] dark:text-[#D98F72]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <p className="hidden lg:block text-xs text-[#636E5E] dark:text-[#9DA997] leading-relaxed">
              Still have a question?{' '}
              <Link
                href="/about#contact"
                className="font-medium text-[#183228] dark:text-[#E7DFCE] hover:text-[#A45638] dark:hover:text-[#D98F72] underline underline-offset-4 decoration-[#D4CBB8] dark:decoration-[#3A4A40] transition-colors"
              >
                Reach out to our team
              </Link>
              .
            </p>
          </div>

          {/* Right Rounded Card Accordion */}
          <div className="lg:col-span-8 min-w-0">
            <div className="rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] dark:border-[#26332D] dark:bg-[#161E1A] px-4 sm:px-8">
              <Accordion type="single" collapsible className="w-full">
                {visibleItems.map((item) => (
                  <AccordionItem
                    key={item.id}
                    value={item.id}
                    className="border-b border-[#E5DCCB] dark:border-[#26332D] last:border-b-0"
                  >
                    <AccordionTrigger className="py-5 text-left hover:no-underline group">
                      <div className="space-y-1 pr-4">
                        {activeCategory === 'all' && (
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A45638] dark:text-[#D98F72]">
                            {item.categoryLabel}
                          </p>
                        )}
                        <span className="block font-editorial text-base sm:text-lg font-medium text-[#183228] dark:text-[#F4F0E8] group-hover:text-[#A45638] dark:group-hover:text-[#D98F72] transition-colors leading-snug">
                          {item.question}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm sm:text-[15px] text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed max-w-2xl">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            <p className="lg:hidden pt-6 text-sm text-[#636E5E] dark:text-[#9DA997]">
              Still have a question?{' '}
              <Link
                href="/about#contact"
                className="font-medium text-[#183228] dark:text-[#E7DFCE] hover:text-[#A45638] dark:hover:text-[#D98F72] underline underline-offset-4 decoration-[#D4CBB8] dark:decoration-[#3A4A40]"
              >
                Reach out to our team
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
