import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { VOLUNTEER_OPPORTUNITIES } from '@/data/communityContent';
import { ROUTES } from '@/lib/constants/routes';

export function VolunteerSection() {
  return (
    <section
      id="volunteer"
      aria-labelledby="volunteer-heading"
      className="relative scroll-mt-20 border-b border-[#CFD9CC] bg-[#E8EEE5] dark:border-[#243228] dark:bg-[#131F18]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <figure className="lg:col-span-6 space-y-3">
            <div className="overflow-hidden rounded-md bg-[#D5E0D0] dark:bg-[#1C2B22] aspect-[4/3]">
              <ImageWithFallback
                src="/images/volunteer-food-drive.jpg"
                alt="Diverse group of community volunteers packing fresh produce and meal boxes at a wooden table"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="font-editorial italic text-[12.5px] text-[#4C594D] dark:text-[#98AA9B]">
              Local volunteers sorting fresh produce and pantry boxes before community distribution.
            </figcaption>
          </figure>

          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <p className="text-[13px] font-medium text-[#2F5239] dark:text-[#9FC6A4]">
                Volunteer With ShareAPlate
              </p>
              <h2
                id="volunteer-heading"
                className="font-editorial text-[clamp(2.1rem,3.6vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#163026] dark:text-[#F2F0EA]"
              >
                Your time helps good food reach the right table.
              </h2>
              <p className="text-[15.5px] leading-[1.7] text-[#354338] dark:text-[#C1CEC2] max-w-xl">
                Beyond sharing meals, neighbors lend their time to help coordinate donation drives, spread food safety guidance, and connect local kitchens with partner groups.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6 border-t border-[#C4D1C0] dark:border-[#2A3B2F] pt-6">
              {VOLUNTEER_OPPORTUNITIES.map((item) => (
                <div key={item.title} className="space-y-1.5">
                  <h3 className="font-editorial text-lg font-semibold text-[#163026] dark:text-[#F2F0EA]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[1.65] text-[#3E4C40] dark:text-[#B9C7BA]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={ROUTES.VOLUNTEER}
                className="group inline-flex items-center gap-2.5 h-12 px-7 rounded-sm bg-[#163026] hover:bg-[#1F4234] text-[#FBF8F3] dark:bg-[#9FC6A4] dark:text-[#101C13] dark:hover:bg-[#B4D4B8] text-[14.5px] font-semibold transition-colors whitespace-nowrap"
              >
                <span>Become a Volunteer</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <span className="text-[12.5px] text-[#4C594D] dark:text-[#9AA89C]">
                Express interest online — placements depend on local needs.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
