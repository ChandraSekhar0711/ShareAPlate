import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { ROUTES } from '@/lib/constants/routes';

const PRINCIPLES = [
  {
    title: '01. Dignity First',
    body: 'Every exchange is neighbor-to-neighbor and 100% free. There are no invasive intake forms or stigma—just fresh food shared openly.',
  },
  {
    title: '02. Transparent Food Safety',
    body: 'Listings require clear preparation times, allergen tags, and best-before timestamps so every household can make informed choices.',
  },
  {
    title: '03. Privacy-Respecting Discovery',
    body: 'Public discovery uses neighborhood-level geohash radii. Exact pickup instructions are only shared after a reservation is confirmed.',
  },
  {
    title: '04. Open Climate Accountability',
    body: 'We convert rescued meal weights into plain, auditable environmental savings so local kitchens and donors can track real waste diversion.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-border py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-medium text-muted-foreground">About ShareAPlate</p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-foreground leading-tight">
                A neighborhood bridge between surplus kitchens and busy tables.
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed">
                Nearly a third of prepared food goes uneaten while households right down the block stretch grocery budgets. ShareAPlate was created to make redistributing fresh surplus food as easy as messaging a friend.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild>
                  <Link href={ROUTES.REGISTER}>Join Community</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={ROUTES.FOOD}>Browse Available Food</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-border bg-muted">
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

        <section className="py-20 bg-card">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Community Charter</p>
              <h2 className="font-display text-3xl font-semibold text-foreground">
                How we keep sharing safe, local, and sustainable
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-background p-6 space-y-2"
                >
                  <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
