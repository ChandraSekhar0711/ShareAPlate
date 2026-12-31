import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import {
  PARTNER_BENEFITS,
  PARTNER_TYPES,
  VOLUNTEER_OPPORTUNITIES,
} from '@/data/communityContent';
import { ROUTES } from '@/lib/constants/routes';

export function VolunteerPartnerSection() {
  return (
    <section
      id="volunteer"
      aria-labelledby="volunteer-partner-heading"
      className="relative scroll-mt-20 border-b border-[#E5DCCB] bg-[#FBF8F3] dark:border-[#25302B] dark:bg-[#101613]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-9 sm:space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3F5E45] dark:text-[#9FC0A3]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3F5E45] dark:bg-[#9FC0A3]" aria-hidden="true" />
              Get Involved
            </p>
            <h2
              id="volunteer-partner-heading"
              className="font-editorial text-[clamp(2rem,3.6vw,2.9rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
            >
              Volunteer &amp;{' '}
              <span className="italic text-[#A45638] dark:text-[#D98F72]">Partner With Us.</span>
            </h2>
          </div>
          <p className="text-[15.5px] leading-relaxed text-[#4A554E] dark:text-[#C2CCC4] max-w-md">
            Two practical paths to strengthen local food sharing—whether contributing your time as an individual or surplus food as an organization.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-7">
          {/* Path 01: Volunteer */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-5 sm:p-8 dark:border-[#26332D] dark:bg-[#161E1A] space-y-6 min-w-0">
            <div className="space-y-5">
              <div className="overflow-hidden rounded-xl aspect-[16/10] bg-[#EAE2D3] dark:bg-[#1F2A24]">
                <ImageWithFallback
                  src="/images/volunteer-food-drive.jpg"
                  alt="Diverse group of community volunteers packing fresh produce and meal boxes at a wooden table"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#3F5E45] dark:text-[#9FC0A3]">
                  Path 01 · Individuals &amp; local volunteers
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                  Your time keeps good food moving.
                </h3>
                <p className="text-sm leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                  Support neighborhood food drives, help spread practical food-safety awareness, and connect kitchens with households who benefit from timely pickups.
                </p>
              </div>

              <ul className="divide-y divide-[#E5DCCB] border-t border-b border-[#E5DCCB] dark:divide-[#26332D] dark:border-[#26332D]">
                {VOLUNTEER_OPPORTUNITIES.map((item) => (
                  <li key={item.title} className="py-3 space-y-0.5">
                    <p className="text-sm font-semibold text-[#183228] dark:text-[#F4F0E8]">
                      {item.title}
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#5B665D] dark:text-[#A4B0A6] leading-relaxed">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
              <Link
                href={ROUTES.VOLUNTEER}
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#3F5E45] hover:bg-[#334C38] text-[#FBF8F3] dark:bg-[#8FB394] dark:hover:bg-[#A4C4A8] dark:text-[#121D14] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Become a Volunteer</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <span className="text-xs text-[#636E5E] dark:text-[#9DA997] text-center sm:text-left">
                Placements depend on local needs.
              </span>
            </div>
          </article>

          {/* Path 02: Partner */}
          <article
            id="partners"
            className="scroll-mt-24 flex flex-col justify-between rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-5 sm:p-8 dark:border-[#26332D] dark:bg-[#161E1A] space-y-6 min-w-0"
          >
            <div className="space-y-5">
              <div className="overflow-hidden rounded-xl aspect-[16/10] bg-[#EAE2D3] dark:bg-[#1F2A24]">
                <ImageWithFallback
                  src="/images/partner-bakery-donation.jpg"
                  alt="Local bakery owner passing a wooden crate of fresh sourdough loaves and pastries to a volunteer"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#A45638] dark:text-[#D98F72]">
                  Path 02 · Restaurants, bakeries, NGOs &amp; kitchens
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                  Stronger together across local kitchens.
                </h3>
                <p className="text-sm leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                  Turn predictable end-of-day surplus into safe, dignified meals for local households through privacy-first pickup coordination.
                </p>
              </div>

              <ul className="divide-y divide-[#E5DCCB] border-t border-b border-[#E5DCCB] dark:divide-[#26332D] dark:border-[#26332D]">
                {PARTNER_BENEFITS.map((benefit) => (
                  <li key={benefit.title} className="py-3 space-y-0.5">
                    <p className="text-sm font-semibold text-[#183228] dark:text-[#F4F0E8]">
                      {benefit.title}
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#5B665D] dark:text-[#A4B0A6] leading-relaxed">
                      {benefit.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
              <Link
                href={ROUTES.PARTNERS}
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Partner With Us</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href={`${ROUTES.PARTNERS}#network`}
                className="text-sm font-semibold text-center sm:text-left text-[#183228] hover:text-[#A45638] dark:text-[#E7DFCE] dark:hover:text-[#D98F72] underline underline-offset-4 decoration-[#CFC3AE] transition-colors whitespace-nowrap"
              >
                Explore Partner Network
              </Link>
            </div>
          </article>
        </div>

        {/* Open Partner Types Strip */}
        <div className="rounded-2xl border border-[#E5DCCB] bg-[#F3ECE0]/75 p-5 sm:p-6 space-y-2 dark:border-[#26332D] dark:bg-[#151C18]">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#183228] dark:text-[#F4F0E8]">
              Organizations welcome to collaborate
            </p>
            <p className="text-xs text-[#636E5E] dark:text-[#9DA997]">
              Verified partner logos are published only after onboarding confirmation.
            </p>
          </div>
          <p className="text-sm leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
            {PARTNER_TYPES.map((type, idx) => (
              <span key={type}>
                <span className="font-medium text-[#183228] dark:text-[#F4F0E8]">{type}</span>
                {idx < PARTNER_TYPES.length - 1 && (
                  <span aria-hidden="true" className="mx-2.5 text-[#CFC3AE] dark:text-[#3A4740]">
                    ·
                  </span>
                )}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
