import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

export const metadata = {
  title: 'About ShareAPlate',
  description:
    'Learn how ShareAPlate connects surplus kitchens, donors, volunteers, and local communities with dignity, transparency, and privacy-first pickup coordination.',
};

const PRINCIPLES = [
  {
    number: '01',
    title: 'Dignity First',
    accent: 'text-[#EA580C] dark:text-[#FB923C]',
    body: 'Every exchange is neighbor-to-neighbor and 100% free. There are no invasive intake forms or stigma—just fresh food shared openly and respectfully.',
  },
  {
    number: '02',
    title: 'Transparent Food Safety',
    accent: 'text-[#16A34A] dark:text-[#4ADE80]',
    body: 'Listings require clear preparation times, dietary and allergen tags, and future best-before timestamps so every household can make informed choices.',
  },
  {
    number: '03',
    title: 'Privacy-Respecting Discovery',
    accent: 'text-[#2563EB] dark:text-[#60A5FA]',
    body: 'Public discovery uses neighborhood-level geohash radii. Exact pickup instructions are only shared after a donor approves a reservation.',
  },
  {
    number: '04',
    title: 'Open Impact Accountability',
    accent: 'text-[#7C3AED] dark:text-[#A78BFA]',
    body: 'We clearly distinguish verified completed handoffs from estimated servings, food weight, and CO₂ savings so donors and communities see honest progress.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/70 bg-background py-16 lg:py-22">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 subtle-grid-bg opacity-70" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 ambient-hero-glow opacity-75" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#7C3AED] dark:text-[#A78BFA]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" aria-hidden="true" />
                About ShareAPlate
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-[1.08] tracking-[-0.03em]">
                A caring bridge between{' '}
                <span className="text-gradient-brand">surplus kitchens</span>{' '}
                and busy tables.
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed">
                Good food often goes unused simply because passing it along safely feels complicated. ShareAPlate makes sharing fresh surplus food simple, transparent, and rooted in local trust—uniting donors, volunteers, NGOs, and neighbors.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={ROUTES.REGISTER}
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#A855F7] hover:brightness-105 text-white text-sm font-semibold shadow-[0_8px_22px_-6px_rgba(139,92,246,0.5)] transition-all"
                >
                  <span>Join Community</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <AuthGatedLink
                  href={ROUTES.FOOD}
                  reason="Sign in to browse all available food near you."
                  className="inline-flex items-center justify-center h-11 px-6 rounded-full border border-border bg-card hover:bg-secondary text-foreground text-sm font-semibold shadow-soft transition-colors"
                >
                  Find Food
                </AuthGatedLink>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-[24px] border border-border/80 bg-card p-1.5 shadow-soft-lg">
                <div className="rounded-[18px] overflow-hidden aspect-[4/3] bg-secondary">
                  <ImageWithFallback
                    src="/images/about-community-kitchen.jpg"
                    alt="ShareAPlate volunteers preparing fresh community produce crates"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-secondary/45 dark:bg-[#0E0E13]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-[#60A5FA]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" aria-hidden="true" />
                Community Charter
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
                How we keep sharing safe, local, and sustainable
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.number}
                  className="rounded-[24px] border border-border/80 bg-card p-7 shadow-soft space-y-3"
                >
                  <span className={`font-mono text-xs font-semibold tabular-nums ${item.accent}`}>
                    {item.number}
                  </span>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 border-t border-border/70 bg-background">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
            <div id="contact" className="scroll-mt-24 space-y-2">
              <h3 className="font-display text-lg font-bold text-foreground">Contact</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Questions about donating food, coordinating pickups, or partnering with a neighborhood pantry? Reach our team at{' '}
                <a
                  href="mailto:hello@shareaplate.org"
                  className="font-medium text-[#2563EB] dark:text-[#60A5FA] underline underline-offset-4 hover:text-[#7C3AED] transition-colors"
                >
                  hello@shareaplate.org
                </a>
                .
              </p>
            </div>

            <div id="privacy" className="scroll-mt-24 space-y-2">
              <h3 className="font-display text-lg font-bold text-foreground">Privacy Policy</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Location coordinates are used only to show nearby food within your chosen radius. Exact pickup details are shared exclusively after a reservation is accepted.
              </p>
            </div>

            <div id="terms" className="scroll-mt-24 space-y-2">
              <h3 className="font-display text-lg font-bold text-foreground">
                Terms &amp; Community Guidelines
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                All listings shared on ShareAPlate must be free, accurately labeled for allergens and best-before times, and safe for consumption. Expired listings are automatically hidden.
              </p>
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
