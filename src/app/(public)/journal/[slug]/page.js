import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { JOURNAL_ARTICLES, getArticleBySlug } from '@/data/journalArticles';
import { ROUTES } from '@/lib/constants/routes';

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map((article) => ({ slug: article.slug }));
}

export function generateMetadata({ params }) {
  const article = getArticleBySlug(params.slug);
  if (!article) {
    return { title: 'Guide Not Found' };
  }
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      images: [{ url: article.coverImage, alt: article.coverAlt }],
    },
  };
}

export default function JournalArticlePage({ params }) {
  const article = getArticleBySlug(params.slug);
  if (!article) {
    notFound();
  }

  const related = JOURNAL_ARTICLES.filter((item) => item.slug !== article.slug);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <article className="py-12 lg:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
            <Link
              href={ROUTES.JOURNAL}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Journal</span>
            </Link>

            <header className="space-y-4">
              <p className="text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
                {article.contentType} · {article.category} · {article.publishedDate} · {article.readingTime}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.08] tracking-[-0.025em] text-foreground">
                {article.title}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {article.excerpt}
              </p>
              <p className="text-sm text-muted-foreground">
                By {article.author}
              </p>
            </header>

            <div className="rounded-[24px] border border-border/80 bg-card p-1.5 shadow-soft-lg">
              <div className="aspect-[16/9] overflow-hidden rounded-[18px] bg-secondary">
                <ImageWithFallback
                  src={article.coverImage}
                  alt={article.coverAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-8 pt-2">
              {article.sections.map((section) => (
                <section key={section.heading} className="space-y-2.5">
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    {section.heading}
                  </h2>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>

            <div className="rounded-[24px] border border-border/80 bg-secondary/50 p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Ready to put these habits into practice?
                </h2>
                <p className="text-sm text-muted-foreground">
                  List safe surplus food or explore meals shared by neighbors today.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href={ROUTES.DONATE}
                  className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#A855F7] hover:brightness-105 text-white text-sm font-semibold transition-all"
                >
                  Donate Food
                </Link>
                <Link
                  href={ROUTES.FOOD}
                  className="inline-flex items-center justify-center h-10 px-5 rounded-full border border-border bg-card hover:bg-secondary text-foreground text-sm font-semibold transition-colors"
                >
                  Find Food
                </Link>
              </div>
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="border-t border-border/70 bg-secondary/45 dark:bg-[#0E0E13] py-16">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                More from the Journal
              </h2>
              <div className="grid sm:grid-cols-2 gap-6">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`${ROUTES.JOURNAL}/${item.slug}`}
                    className="group rounded-2xl border border-border/80 bg-card p-6 shadow-soft space-y-2.5 transition-all hover:-translate-y-0.5 hover:shadow-soft-lg"
                  >
                    <p className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      {item.category} · {item.readingTime}
                    </p>
                    <h3 className="font-display text-lg font-bold text-foreground group-hover:text-[#7C3AED] dark:group-hover:text-[#A78BFA] transition-colors">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#7C3AED] dark:text-[#A78BFA] pt-1">
                      Read guide
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <HomeFooter />
    </div>
  );
}
