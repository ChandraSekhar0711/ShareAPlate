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
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8]">
      <Navbar />
      <main className="flex-1 min-w-0">
        <article className="bg-[#FBF8F3] dark:bg-[#101613] py-10 sm:py-12 lg:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
            <Link
              href={ROUTES.JOURNAL}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6754] dark:text-[#A9B79F] hover:text-[#183228] dark:hover:text-[#F4F0E8] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Journal</span>
            </Link>

            <header className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#A45638] dark:text-[#D98F72]">
                {article.contentType} · {article.category} · {article.publishedDate} · {article.readingTime}
              </p>
              <h1 className="font-editorial text-3xl sm:text-5xl font-medium leading-[1.08] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]">
                {article.title}
              </h1>
              <p className="text-lg text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                {article.excerpt}
              </p>
              <p className="text-sm text-[#636E5E] dark:text-[#9DA997]">
                By {article.author}
              </p>
            </header>

            <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#26332D] bg-[#FFFDF9] dark:bg-[#161E1A] p-1.5">
              <div className="aspect-[16/9] overflow-hidden rounded-xl bg-[#EDE6D8] dark:bg-[#1D2822]">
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
                  <h2 className="font-editorial text-2xl sm:text-[26px] font-medium text-[#183228] dark:text-[#F4F0E8]">
                    {section.heading}
                  </h2>
                  <p className="text-base text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>

            <div className="rounded-2xl border border-[#DFD5C3] dark:border-[#27332D] bg-[#F3ECE0] dark:bg-[#151C18] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <h2 className="font-editorial text-2xl font-medium text-[#183228] dark:text-[#F4F0E8]">
                  Ready to put these habits into practice?
                </h2>
                <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA]">
                  List safe surplus food or explore meals shared by neighbors today.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full sm:w-auto">
                <Link
                  href={ROUTES.DONATE}
                  className="inline-flex items-center justify-center h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors"
                >
                  Donate Food
                </Link>
                <Link
                  href={ROUTES.FOOD}
                  className="inline-flex items-center justify-center h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-semibold transition-colors"
                >
                  Find Food
                </Link>
              </div>
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="border-t border-[#E1D7C6] dark:border-[#25302B] bg-[#F3ECE0] dark:bg-[#151C18] py-14 sm:py-16">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#183228] dark:text-[#F4F0E8]">
                More from the Journal
              </h2>
              <div className="grid sm:grid-cols-2 gap-6">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`${ROUTES.JOURNAL}/${item.slug}`}
                    className="group rounded-2xl border border-[#DFD5C3] dark:border-[#27332D] bg-[#FFFDF9] dark:bg-[#161E1A] p-6 space-y-2.5 transition-colors hover:border-[#A45638]/50 dark:hover:border-[#D98F72]/50"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5A6754] dark:text-[#A9B79F]">
                      {item.category} · {item.readingTime}
                    </p>
                    <h3 className="font-editorial text-xl font-medium text-[#183228] dark:text-[#F4F0E8] group-hover:text-[#A45638] dark:group-hover:text-[#D98F72] transition-colors">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#A45638] dark:text-[#D98F72] pt-1">
                      Read guide
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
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
