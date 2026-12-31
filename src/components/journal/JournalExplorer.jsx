'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { JOURNAL_ARTICLES, JOURNAL_CATEGORIES } from '@/data/journalArticles';
import { ROUTES } from '@/lib/constants/routes';

export function JournalExplorer() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleArticles =
    selectedCategory === 'All'
      ? JOURNAL_ARTICLES
      : JOURNAL_ARTICLES.filter((article) => article.category === selectedCategory);

  return (
    <div className="space-y-10 min-w-0">
      <div
        className="flex items-center gap-6 overflow-x-auto border-b border-[#E5DCCB] dark:border-[#26332D] -mx-4 px-4 sm:mx-0 sm:px-0"
        role="tablist"
        aria-label="Filter journal guides by topic"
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
              className={`shrink-0 pb-3.5 border-b-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] ${
                active
                  ? 'border-[#183228] text-[#183228] dark:border-[#E7DFCE] dark:text-[#F4F0E8]'
                  : 'border-transparent text-[#636E5E] hover:text-[#183228] dark:text-[#9DA997] dark:hover:text-[#F4F0E8]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {visibleArticles.length === 0 ? (
        <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#26332D] bg-[#FFFDF9] dark:bg-[#161E1A] p-10 text-center space-y-2">
          <p className="font-editorial text-2xl font-medium text-[#183228] dark:text-[#F4F0E8]">
            No guides in this topic yet
          </p>
          <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA]">
            Select another topic to read our current practical guides.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleArticles.map((article) => (
            <article
              key={article.slug}
              className="group flex flex-col rounded-2xl border border-[#E5DCCB] dark:border-[#26332D] bg-[#FFFDF9] dark:bg-[#161E1A] overflow-hidden transition-colors hover:border-[#A45638]/50 dark:hover:border-[#D98F72]/50"
            >
              <Link
                href={`${ROUTES.JOURNAL}/${article.slug}`}
                className="block aspect-[4/3] overflow-hidden bg-[#EDE6D8] dark:bg-[#1D2822]"
              >
                <ImageWithFallback
                  src={article.coverImage}
                  alt={article.coverAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="flex flex-1 flex-col p-6 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5A6754] dark:text-[#A9B79F]">
                  {article.category} · {article.publishedDate} · {article.readingTime}
                </p>

                <h2 className="font-editorial text-xl font-medium leading-snug text-[#183228] dark:text-[#F4F0E8] group-hover:text-[#A45638] dark:group-hover:text-[#D98F72] transition-colors">
                  <Link href={`${ROUTES.JOURNAL}/${article.slug}`}>
                    {article.title}
                  </Link>
                </h2>

                <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed flex-1">
                  {article.excerpt}
                </p>

                <div className="pt-2">
                  <Link
                    href={`${ROUTES.JOURNAL}/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A45638] dark:text-[#D98F72] hover:text-[#183228] dark:hover:text-[#F4F0E8] transition-colors"
                  >
                    <span>Read guide</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
