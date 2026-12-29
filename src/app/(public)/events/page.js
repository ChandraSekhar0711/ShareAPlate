import Link from 'next/link';
import { CalendarDays, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { SCHEDULED_EVENTS } from '@/data/communityContent';
import { ROUTES } from '@/lib/constants/routes';

export const metadata = {
  title: 'Community Events & Activities',
  description:
    'Discover upcoming ShareAPlate food drives, workshops, and community gatherings, or express interest in co-hosting one locally.',
};

export default function EventsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/70 bg-secondary/45 dark:bg-[#0E0E13] py-16 lg:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 ambient-cta-glow opacity-70" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="max-w-3xl space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#D97706] dark:text-[#FBBF24]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" aria-hidden="true" />
                Events &amp; Gatherings
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-[1.08] tracking-[-0.03em]">
                Gather to share food and{' '}
                <span className="text-gradient-brand">build local ties.</span>
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed">
                Verified food drives, awareness workshops, and neighborhood meetups will be posted here as dates are confirmed.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            {SCHEDULED_EVENTS.length === 0 ? (
              <div className="grid lg:grid-cols-12 gap-10 items-center rounded-[24px] border border-border/80 bg-card p-8 sm:p-12 shadow-soft">
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FFFBEB] dark:bg-[#291E0B] text-[#D97706] dark:text-[#FBBF24]">
                    <CalendarDays className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                    No scheduled events are open right now
                  </h2>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    We only publish confirmed community dates, locations, and organizers. If you would like to help plan a weekend food drive or awareness workshop with your neighborhood group, let us know.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href={ROUTES.PARTNERS}
                      className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#A855F7] hover:brightness-105 text-white text-sm font-semibold shadow-[0_8px_22px_-6px_rgba(139,92,246,0.5)] transition-all"
                    >
                      <span>Co-host an event</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={ROUTES.VOLUNTEER}
                      className="inline-flex items-center justify-center h-11 px-6 rounded-full border border-border bg-background hover:bg-secondary text-foreground text-sm font-semibold transition-colors"
                    >
                      Volunteer interest
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-6">
                  <div className="aspect-[16/10] overflow-hidden rounded-[20px] border border-border/80 bg-secondary">
                    <ImageWithFallback
                      src="/images/campaign-community-drive.jpg"
                      alt="Neighborhood community food drive gathering table"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                {SCHEDULED_EVENTS.map((event) => (
                  <article
                    key={event.id}
                    className="rounded-[24px] border border-border/80 bg-card p-6 shadow-soft space-y-3"
                  >
                    <p className="text-xs font-semibold text-[#D97706] dark:text-[#FBBF24]">
                      {event.date} · {event.time}
                    </p>
                    <h2 className="font-display text-xl font-bold text-foreground">
                      {event.title}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {event.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {event.location} · {event.organizer}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
