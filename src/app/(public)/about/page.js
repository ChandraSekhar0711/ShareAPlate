import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { GradientText } from '@/components/shared/GradientText';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

const PRINCIPLES = [
  {
    number: '01',
    title: 'Dignity First',
    body: 'Every exchange is neighbor-to-neighbor and 100% free. There are no invasive intake forms or stigma—just fresh food shared openly.',
  },
  {
    number: '02',
    title: 'Transparent Food Safety',
    body: 'Listings require clear preparation times, allergen tags, and best-before timestamps so every household can make informed choices.',
  },
  {
    number: '03',
    title: 'Privacy-Respecting Discovery',
    body: 'Public discovery uses neighborhood-level geohash radii. Exact pickup instructions are only shared after a reservation is confirmed.',
  },
  {
    number: '04',
    title: 'Open Climate Accountability',
    body: 'We convert rescued meal weights into plain, auditable environmental savings so local kitchens and donors can track real waste diversion.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/80 py-16 lg:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 subtle-grid-bg" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 ambient-hero-glow" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                About ShareAPlate
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-[1.08] tracking-tight">
                A neighborhood bridge between{' '}
                <GradientText>surplus kitchens</GradientText> and busy tables.
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed">
                Nearly a third of prepared food goes uneaten while households right down the block stretch grocery budgets. ShareAPlate makes redistributing fresh surplus food as effortless as sharing with a friend.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="emerald" size="lg">
                  <Link href={ROUTES.REGISTER}>Join Community</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="bg-card">
                  <AuthGatedLink
                    href={ROUTES.FOOD}
                    reason="Sign in to browse all available food near you."
                  >
                    Browse Available Food
                  </AuthGatedLink>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-[24px] overflow-hidden border border-border bg-card shadow-soft-lg aspect-[4/3]">
                <ImageWithFallback
                  src="/images/about-community-kitchen.jpg"
                  alt="ShareAPlate volunteers preparing fresh community produce crates"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-secondary/40">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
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
                  className="rounded-[22px] border border-border bg-card p-7 shadow-soft space-y-3"
                >
                  <span className="font-mono text-xs font-medium text-[#16A34A] tabular-nums">
                    {item.number}.
                  </span>
                  <h3 className="font-display text-lg font-semibold text-foreground">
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

        <section className="py-16 border-t border-border/80 bg-background">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
            <div id="contact" className="scroll-mt-24 space-y-2">
              <h3 className="font-display text-base font-semibold text-foreground">
                Contact
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Questions about donating food, coordinating pickups, or partnering with a neighborhood pantry? Reach our team at{' '}
                <a
                  href="mailto:hello@shareaplate.org"
                  className="text-foreground underline underline-offset-4 hover:text-[#16A34A] transition-colors"
                >
                  hello@shareaplate.org
                </a>
                .
              </p>
            </div>

            <div id="privacy" className="scroll-mt-24 space-y-2">
              <h3 className="font-display text-base font-semibold text-foreground">
                Privacy Policy
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Location coordinates are used only to show nearby food within your chosen radius. Exact pickup details are shared exclusively after a reservation is accepted.
              </p>
            </div>

            <div id="terms" className="scroll-mt-24 space-y-2">
              <h3 className="font-display text-base font-semibold text-foreground">
                Terms and Conditions
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                All listings shared on ShareAPlate must be free, accurately labeled for allergens and best-before times, and safe for consumption. Expired listings are automatically hidden.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
