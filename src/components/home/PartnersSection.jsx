import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { PARTNER_BENEFITS, PARTNER_TYPES } from '@/data/communityContent';
import { ROUTES } from '@/lib/constants/routes';

export function PartnersSection() {
  return (
    <section
      id="partners"
      aria-labelledby="partners-heading"
      className="relative scroll-mt-20 border-b border-[#DDD4C4] bg-[#FBF8F3] dark:border-[#24312B] dark:bg-[#0F1412]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 space-y-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <p className="text-[13px] font-medium text-[#8B6217] dark:text-[#D6A94F]">
                Become a ShareAPlate Partner
              </p>
              <h2
                id="partners-heading"
                className="font-editorial text-[clamp(2.1rem,3.6vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#163026] dark:text-[#F2F0EA]"
              >
                Stronger together across kitchens and communities.
              </h2>
              <p className="text-[15.5px] leading-[1.7] text-[#3F4A44] dark:text-[#C5CFC8]">
                Restaurants, cafes, hotels, community kitchens, campuses, and NGOs can turn predictable end-of-day surplus into safe, dignified meals for local households.
              </p>
            </div>

            <div className="divide-y divide-[#DDD4C4] dark:divide-[#26332D] border-t border-b border-[#DDD4C4] dark:border-[#26332D]">
              {PARTNER_BENEFITS.map((benefit, idx) => (
                <div key={benefit.title} className="py-5 flex items-start gap-4">
                  <span className="font-mono text-xs text-[#8B6217] dark:text-[#D6A94F] pt-1 tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-editorial text-xl font-semibold text-[#163026] dark:text-[#F2F0EA]">
                      {benefit.title}
                    </h3>
                    <p className="text-[14.5px] text-[#424D46] dark:text-[#BCC7C0] leading-[1.66]">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href={ROUTES.PARTNERS}
                className="group inline-flex items-center gap-2 h-12 px-7 rounded-sm bg-[#163026] hover:bg-[#1F4234] text-[#FBF8F3] dark:bg-[#D6A94F] dark:hover:bg-[#E2BC6D] dark:text-[#0F1B16] text-[14.5px] font-semibold transition-colors whitespace-nowrap"
              >
                <span>Partner With Us</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href={`${ROUTES.PARTNERS}#network`}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-sm border border-[#163026]/30 hover:border-[#163026] hover:bg-[#F3EEE4] text-[#163026] dark:border-[#D6A94F]/45 dark:text-[#E6D0A0] text-[14.5px] font-semibold transition-colors whitespace-nowrap"
              >
                <span>Explore Partner Network</span>
              </Link>
            </div>
          </div>

          <figure className="lg:col-span-6 space-y-3">
            <div className="overflow-hidden rounded-md bg-[#EAE3D5] dark:bg-[#1A2420] aspect-[4/3]">
              <ImageWithFallback
                src="/images/partner-bakery-donation.jpg"
                alt="Local bakery owner passing a wooden crate of fresh sourdough loaves and pastries to a volunteer"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="font-editorial italic text-[12.5px] text-[#58635D] dark:text-[#98A69D]">
              Coordinated end-of-day surplus pickup with a neighborhood bakery partner.
            </figcaption>
          </figure>
        </div>

        {/* Open typographic partner-types strip (zero fake logos) */}
        <div className="border-t border-[#DDD4C4] dark:border-[#26332D] pt-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h3 className="font-editorial text-xl font-semibold text-[#163026] dark:text-[#F2F0EA]">
              Organizations welcome to collaborate
            </h3>
            <p className="text-[12.5px] text-[#5C6660] dark:text-[#98A69D]">
              Verified partner logos are published only after onboarding confirmation.
            </p>
          </div>
          <p className="text-[15px] leading-[1.9] text-[#3B4640] dark:text-[#BCC7C0]">
            {PARTNER_TYPES.map((type, idx) => (
              <span key={type}>
                <span className="font-medium text-[#163026] dark:text-[#EAF0E8]">{type}</span>
                {idx < PARTNER_TYPES.length - 1 && (
                  <span aria-hidden="true" className="mx-3 text-[#C4B79F] dark:text-[#43524A]">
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
