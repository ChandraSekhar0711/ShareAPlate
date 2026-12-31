'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { JOURNAL_ARTICLES, JOURNAL_CATEGORIES } from '@/data/journalArticles';
import { ROUTES } from '@/lib/constants/routes';

export function JournalSection() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleArticles =
    selectedCategory === 'All'
      ? JOURNAL_ARTICLES
      : JOURNAL_ARTICLES.filter((article) => article.category === selectedCategory);

  const [leadArticle, ...supportingArticles] = visibleArticles;

  return (
    <section
      id="journal"
      aria-labelledby="journal-heading"
      className="relative scroll-mt-20 border-b border-[#E1D7C6] bg-[#F3ECE0] dark:border-[#25302B] dark:bg-[#151C18]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-8 sm:space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6754] dark:text-[#A9B79F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5A6754] dark:bg-[#A9B79F]" aria-hidden="true" />
              ShareAPlate Journal
            </p>
            <h2
              id="journal-heading"
              className="font-editorial text-[clamp(2rem,3.6vw,2.9rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
            >
              Guides for safe &amp; thoughtful sharing.
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#4A554E] dark:text-[#C2CCC4]">
              Practical resources on food waste reduction, safe neighborhood food storage, allergen labeling, and sustainability.
            </p>
          </div>

          <Link
            href={ROUTES.JOURNAL}
            className="group inline-flex w-full lg:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EAE1D1] text-sm font-semibold text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-[#19231E] dark:hover:bg-[#223029] dark:text-[#F4F0E8] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Browse All Articles</span>
            <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72] transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Clean Underline Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter journal guides"
          className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-2 border-b border-[#D8CEBC] dark:border-[#2A3731] -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {JOURNAL_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`relative pb-3 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap after:content-[''] after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-[#183228] dark:after:bg-[#E7DFCE] after:transition-transform after:duration-200 ${
                  active
                    ? 'text-[#183228] dark:text-[#F4F0E8] after:scale-x-100'
                    : 'text-[#636E5E] hover:text-[#183228] dark:text-[#9DA997] dark:hover:text-[#F4F0E8] after:scale-x-0'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {leadArticle && (
          <div className="grid lg:grid-cols-12 gap-7 items-start">
            <article
              className={`group rounded-2xl border border-[#DFD5C3] bg-[#FFFDF9] overflow-hidden dark:border-[#27332D] dark:bg-[#161F1A] transition-colors hover:border-[#C6B9A3] dark:hover:border-[#3A4A41] ${
                supportingArticles.length > 0
                  ? 'lg:col-span-7'
                  : 'lg:col-span-12 grid md:grid-cols-12 items-center'
              }`}
            >
              <Link
                href={`${ROUTES.JOURNAL}/${leadArticle.slug}`}
                className={`block overflow-hidden bg-[#EAE2D3] dark:bg-[#1F2A24] aspect-[16/10] ${
                  supportingArticles.length === 0 ? 'md:col-span-6 h-full' : ''
                }`}
              >
                <ImageWithFallback
                  src={leadArticle.coverImage}
                  alt={leadArticle.coverAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>

              <div
                className={`p-5 sm:p-7 space-y-3 ${
                  supportingArticles.length === 0 ? 'md:col-span-6' : ''
                }`}
              >
                <p className="text-xs text-[#636E5E] dark:text-[#9DA997]">
                  <span className="font-semibold text-[#A45638] dark:text-[#D98F72]">
                    Featured Guide · {leadArticle.category}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{leadArticle.publishedDate}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{leadArticle.readingTime}</span>
                </p>
                <h3 className="font-editorial text-2xl sm:text-[1.7rem] font-semibold leading-snug text-[#183228] group-hover:text-[#A45638] dark:text-[#F4F0E8] dark:group-hover:text-[#D98F72] transition-colors">
                  <Link href={`${ROUTES.JOURNAL}/${leadArticle.slug}`}>
                    {leadArticle.title}
                  </Link>
                </h3>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                  {leadArticle.excerpt}
                </p>
                <div className="pt-1">
                  <Link
                    href={`${ROUTES.JOURNAL}/${leadArticle.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183228] hover:text-[#A45638] dark:text-[#E7DFCE] dark:hover:text-[#D98F72] transition-colors"
                  >
                    <span>Read Featured Guide</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {supportingArticles.length > 0 && (
              <div className="lg:col-span-5 flex flex-col gap-5">
                {supportingArticles.map((article) => (
                  <article
                    key={article.slug}
                    className="group flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#DFD5C3] bg-[#FFFDF9] p-4 dark:border-[#27332D] dark:bg-[#161F1A] transition-colors hover:border-[#C6B9A3] dark:hover:border-[#3A4A41]"
                  >
                    <Link
                      href={`${ROUTES.JOURNAL}/${article.slug}`}
                      className="block w-full sm:w-36 shrink-0 overflow-hidden rounded-xl bg-[#EAE2D3] dark:bg-[#1F2A24] aspect-[16/10] sm:aspect-square"
                    >
                      <ImageWithFallback
                        src={article.coverImage}
                        alt={article.coverAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </Link>

                    <div className="flex flex-col justify-center space-y-2 min-w-0">
                      <p className="text-[11.5px] text-[#636E5E] dark:text-[#9DA997]">
                        <span className="font-semibold text-[#3F5E45] dark:text-[#9FC0A3]">
                          {article.category}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{article.readingTime}</span>
                      </p>
                      <h3 className="font-editorial text-lg font-semibold leading-snug text-[#183228] group-hover:text-[#A45638] dark:text-[#F4F0E8] dark:group-hover:text-[#D98F72] transition-colors">
                        <Link href={`${ROUTES.JOURNAL}/${article.slug}`}>
                          {article.title}
                        </Link>
                      </h3>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-[#4A554E] dark:text-[#B9C4BA] line-clamp-2">
                        {article.excerpt}
                      </p>
                      <Link
                        href={`${ROUTES.JOURNAL}/${article.slug}`}
                        className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[#183228] hover:text-[#A45638] dark:text-[#E7DFCE] dark:hover:text-[#D98F72] transition-colors"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
