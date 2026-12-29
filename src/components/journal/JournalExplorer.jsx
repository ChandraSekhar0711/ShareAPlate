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
    <div className="space-y-10">
      <div
        className="flex flex-wrap items-center gap-2 border-b border-border/80 pb-5"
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
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active
                  ? 'bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#A855F7] text-white shadow-[0_6px_16px_-6px_rgba(139,92,246,0.5)]'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {visibleArticles.length === 0 ? (
        <div className="rounded-[24px] border border-border/80 bg-card p-10 text-center space-y-2 shadow-soft">
          <p className="font-display text-xl font-bold text-foreground">
            No guides in this topic yet
          </p>
          <p className="text-sm text-muted-foreground">
            Select another topic to read our current practical guides.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleArticles.map((article) => (
            <article
              key={article.slug}
              className="group flex flex-col rounded-[24px] border border-border/80 bg-card overflow-hidden shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-soft-lg"
            >
              <Link
                href={`${ROUTES.JOURNAL}/${article.slug}`}
                className="block aspect-[4/3] overflow-hidden bg-secondary"
              >
                <ImageWithFallback
                  src={article.coverImage}
                  alt={article.coverAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="flex flex-1 flex-col p-6 space-y-3">
                <p className="text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
                  {article.category} · {article.publishedDate} · {article.readingTime}
                </p>

                <h2 className="font-display text-xl font-bold leading-snug text-foreground group-hover:text-[#7C3AED] dark:group-hover:text-[#A78BFA] transition-colors">
                  <Link href={`${ROUTES.JOURNAL}/${article.slug}`}>
                    {article.title}
                  </Link>
                </h2>

                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                  {article.excerpt}
                </p>

                <div className="pt-2">
                  <Link
                    href={`${ROUTES.JOURNAL}/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:text-foreground transition-colors"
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
