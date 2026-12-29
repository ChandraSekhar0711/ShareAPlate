import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { PartnerEnquiryForm } from '@/components/community/PartnerEnquiryForm';
import { PARTNER_BENEFITS, PARTNER_TYPES } from '@/data/communityContent';

export const metadata = {
  title: 'Partner With ShareAPlate',
  description:
    'Collaborate with ShareAPlate as a restaurant, cafe, bakery, NGO, community kitchen, or local organization to share surplus food safely.',
};

export default function PartnersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/70 bg-secondary/45 dark:bg-[#0E0E13] py-16 lg:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 ambient-cta-glow opacity-70" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#7C3AED] dark:text-[#A78BFA]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" aria-hidden="true" />
                Become a Partner
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-[1.08] tracking-[-0.03em]">
                Partner for{' '}
                <span className="text-gradient-brand">dependable surplus sharing.</span>
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed">
                We welcome restaurants, bakeries, caterers, NGOs, schools, and local community kitchens ready to turn surplus edible food into neighborly care with privacy-first coordination.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-[24px] border border-border/80 bg-card p-1.5 shadow-soft-lg">
                <div className="aspect-[4/3] overflow-hidden rounded-[18px] bg-secondary">
                  <ImageWithFallback
                    src="/images/partner-bakery-donation.jpg"
                    alt="Artisan bakery packing surplus fresh bread loaves and pastries for community pickup"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7C3AED] dark:text-[#A78BFA]">
                  Why collaborate
                </p>
                <div className="space-y-5">
                  {PARTNER_BENEFITS.map((benefit, index) => (
                    <div
                      key={benefit.title}
                      className="border-t border-border/80 pt-4 space-y-1.5"
                    >
                      <p className="font-mono text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] tabular-nums">
                        0{index + 1}
                      </p>
                      <h2 className="font-display text-lg font-bold text-foreground">
                        {benefit.title}
                      </h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {benefit.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-border/80 pt-6">
                <h3 className="font-display text-lg font-bold text-foreground">
                  Who can partner
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {PARTNER_TYPES.join(' · ')}
                </p>
              </div>

              <div
                id="network"
                className="scroll-mt-24 rounded-2xl border border-dashed border-border bg-secondary/50 p-6 space-y-2"
              >
                <h3 className="font-display text-lg font-bold text-foreground">
                  Verified partner directory
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We only feature partner names and logos after explicit permission and verification. No verified public partners are listed here yet—be among the first organizations to collaborate.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <PartnerEnquiryForm />
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
