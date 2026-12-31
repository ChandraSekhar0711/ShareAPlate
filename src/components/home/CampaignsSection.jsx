import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { CAMPAIGN_CONCEPTS } from '@/data/communityContent';
import { ROUTES } from '@/lib/constants/routes';

export function CampaignsSection() {
  return (
    <section
      id="campaigns"
      aria-labelledby="campaigns-heading"
      className="relative scroll-mt-20 border-b border-[#E5DCCB] bg-[#FBF8F3] dark:border-[#25302B] dark:bg-[#101613]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-8 sm:space-y-10">
        {/* Panoramic Community Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-[#DFD5C3] bg-[#14271F] dark:border-[#26332D] min-h-[340px] sm:min-h-[360px] lg:aspect-[21/9] flex flex-col justify-end">
          <ImageWithFallback
            src="/images/campaign-community-drive.jpg"
            alt="Outdoor neighborhood food-sharing table beneath leafy trees with crates of fresh produce and bread"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0E1E17]/92 via-[#0E1E17]/60 to-[#0E1E17]/20"
          />
          <div className="relative z-10 flex flex-col justify-end p-5 sm:p-10 lg:p-12 pt-24 sm:pt-28">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#E0A58A]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E0A58A]" aria-hidden="true" />
                  Community Initiatives
                </p>
                <h2
                  id="campaigns-heading"
                  className="font-editorial text-[clamp(1.75rem,3.4vw,2.85rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FBF8F3]"
                >
                  Together, we can do more.
                </h2>
                <p className="text-sm sm:text-[15.5px] leading-relaxed text-[#E4DFD3]">
                  Proposed neighborhood initiatives curated for future launch with local volunteers and partners. Each entry is labeled as a concept until officially active.
                </p>
              </div>
              <Link
                href={ROUTES.VOLUNTEER}
                className="group inline-flex w-full sm:w-fit items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#E7DFCE] hover:bg-[#F2ECDF] text-[#15261F] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Help Launch an Initiative</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 2-Column Clean Initiative Cards */}
        <div className="grid md:grid-cols-2 gap-5">
          {CAMPAIGN_CONCEPTS.map((campaign, idx) => (
            <article
              key={campaign.id}
              className="flex items-start gap-3.5 sm:gap-4 rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-5 sm:p-6 dark:border-[#26332D] dark:bg-[#161E1A] transition-colors hover:border-[#C8BBA4] dark:hover:border-[#3A4A41] min-w-0"
            >
              <span className="font-mono text-xs font-semibold text-[#5A6754] bg-[#EFE9DC] dark:text-[#A9B79F] dark:bg-[#22291F] rounded-md px-2.5 py-1.5 tabular-nums shrink-0">
                0{idx + 1}
              </span>
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                  <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                    {campaign.title}
                  </h3>
                  <span className="text-xs text-[#636E5E] dark:text-[#9DA997]">
                    <span className="font-semibold text-[#A45638] dark:text-[#D98F72]">
                      {campaign.status}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{campaign.purpose}</span>
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                  {campaign.description}
                </p>
                <Link
                  href={ROUTES.VOLUNTEER}
                  className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#183228] hover:text-[#A45638] dark:text-[#E7DFCE] dark:hover:text-[#D98F72] transition-colors"
                >
                  <span>Express Interest</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
