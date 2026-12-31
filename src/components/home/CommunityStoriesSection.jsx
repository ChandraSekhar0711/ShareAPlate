import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { STORY_SPOTLIGHTS } from '@/data/communityContent';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

export function CommunityStoriesSection() {
  const [featured, ...supporting] = STORY_SPOTLIGHTS;

  return (
    <section
      id="stories"
      aria-labelledby="stories-heading"
      className="relative scroll-mt-20 border-b border-[#E5DCCB] bg-[#FBF8F3] dark:border-[#25302B] dark:bg-[#101613]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-9 sm:space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A45638] dark:text-[#D98F72]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A45638] dark:bg-[#D98F72]" aria-hidden="true" />
              Community &amp; Trust
            </p>
            <h2
              id="stories-heading"
              className="font-editorial text-[clamp(2rem,3.6vw,2.9rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
            >
              Built on safety, dignity, and{' '}
              <span className="italic text-[#A45638] dark:text-[#D98F72]">shared stories.</span>
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#4A554E] dark:text-[#C2CCC4]">
              Editorial highlights showing how donors, volunteers, and local organizations share responsibly. Verified member stories appear here as contributors opt in.
            </p>
          </div>

          <Link
            href={ROUTES.JOURNAL}
            className="group inline-flex w-full md:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FFFDF9] hover:bg-[#EFE7D8] text-sm font-semibold text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-[#161E1A] dark:hover:bg-[#212D27] dark:text-[#F4F0E8] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore Stories &amp; Guides</span>
            <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72] transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Featured Story Card */}
          {featured && (
            <article className="lg:col-span-7 group rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] overflow-hidden dark:border-[#26332D] dark:bg-[#161E1A] transition-colors hover:border-[#C8BBA4] dark:hover:border-[#3A4A41]">
              <div className="overflow-hidden aspect-[16/10] bg-[#EAE2D3] dark:bg-[#1F2A24]">
                <ImageWithFallback
                  src={featured.image}
                  alt={featured.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-5 sm:p-8 space-y-3.5 sm:space-y-4">
                <p className="text-xs text-[#636E5E] dark:text-[#9DA997]">
                  <span className="font-semibold text-[#A45638] dark:text-[#D98F72]">
                    Featured · {featured.category}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{featured.contentType}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{featured.contributor}</span>
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold leading-snug text-[#183228] dark:text-[#F4F0E8]">
                  {featured.title}
                </h3>
                <p className="text-[15px] leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                  {featured.excerpt}
                </p>
                <div className="pt-1">
                  <AuthGatedLink
                    href={featured.href}
                    reason="Sign in to share a surplus meal with your neighborhood."
                    className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-[#183228] hover:text-[#A45638] dark:text-[#E7DFCE] dark:hover:text-[#D98F72] transition-colors"
                  >
                    <span>{featured.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/link:translate-x-0.5" aria-hidden="true" />
                  </AuthGatedLink>
                </div>
              </div>
            </article>
          )}

          {/* Supporting Story Cards */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {supporting.map((story) => (
              <article
                key={story.id}
                className="group flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-4 dark:border-[#26332D] dark:bg-[#161E1A] transition-colors hover:border-[#C8BBA4] dark:hover:border-[#3A4A41]"
              >
                <div className="w-full sm:w-36 shrink-0 overflow-hidden rounded-xl bg-[#EAE2D3] dark:bg-[#1F2A24] aspect-[16/10] sm:aspect-square">
                  <ImageWithFallback
                    src={story.image}
                    alt={story.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-col justify-center space-y-2 min-w-0">
                  <p className="text-[11.5px] text-[#636E5E] dark:text-[#9DA997]">
                    <span className="font-semibold text-[#3F5E45] dark:text-[#9FC0A3]">
                      {story.category}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{story.contentType}</span>
                  </p>
                  <h3 className="font-editorial text-lg font-semibold leading-snug text-[#183228] dark:text-[#F4F0E8]">
                    {story.title}
                  </h3>
                  <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#4A554E] dark:text-[#B9C4BA] line-clamp-2">
                    {story.excerpt}
                  </p>
                  <Link
                    href={story.href}
                    className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[#183228] hover:text-[#A45638] dark:text-[#E7DFCE] dark:hover:text-[#D98F72] transition-colors"
                  >
                    <span>{story.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
