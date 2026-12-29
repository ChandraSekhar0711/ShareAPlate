import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { VolunteerInterestForm } from '@/components/community/VolunteerInterestForm';
import { VOLUNTEER_OPPORTUNITIES } from '@/data/communityContent';

export const metadata = {
  title: 'Volunteer With ShareAPlate',
  description:
    'Explore ways to lend your time supporting local food sharing, neighborhood drives, and food safety awareness.',
};

export default function VolunteerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/70 bg-secondary/45 dark:bg-[#0E0E13] py-16 lg:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 ambient-hero-glow opacity-65" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#16A34A] dark:text-[#4ADE80]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
                Volunteer With Us
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-[1.08] tracking-[-0.03em]">
                Help turn surplus food into{' '}
                <span className="text-gradient-cool">shared care.</span>
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed">
                Whether you can spare an afternoon at a neighborhood food drive or help spread practical food-safety habits locally, community helpers keep ShareAPlate welcoming and dependable.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-[24px] border border-border/80 bg-card p-1.5 shadow-soft-lg">
                <div className="aspect-[4/3] overflow-hidden rounded-[18px] bg-secondary">
                  <ImageWithFallback
                    src="/images/volunteer-food-drive.jpg"
                    alt="Community volunteers packing fresh produce and meal boxes together"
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
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#16A34A] dark:text-[#4ADE80]">
                  Ways to contribute
                </p>
                <h2 className="font-display text-3xl font-bold text-foreground">
                  Where local hands make a difference
                </h2>
              </div>
              <div className="space-y-5">
                {VOLUNTEER_OPPORTUNITIES.map((item, index) => (
                  <div
                    key={item.title}
                    className="border-t border-border/80 pt-4 space-y-1.5"
                  >
                    <p className="font-mono text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                      0{index + 1}
                    </p>
                    <h3 className="font-display text-lg font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <VolunteerInterestForm />
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
