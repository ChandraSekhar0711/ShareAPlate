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
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8]">
      <Navbar />
      <main className="flex-1 min-w-0">
        <section className="relative border-b border-[#D5DEC9] bg-[#ECF0E8] dark:border-[#243228] dark:bg-[#131C16] py-12 sm:py-16 lg:py-20">
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="max-w-3xl space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A45638] dark:text-[#D98F72]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A45638] dark:bg-[#D98F72]" aria-hidden="true" />
                Events &amp; Gatherings
              </p>
              <h1 className="font-editorial text-[34px] sm:text-5xl font-semibold text-[#183228] dark:text-[#F4F0E8] leading-[1.08] tracking-[-0.02em]">
                Gather to share food and{' '}
                <span className="italic text-[#A45638] dark:text-[#D98F72]">build local ties.</span>
              </h1>
              <p className="text-[15.5px] sm:text-base text-[#465248] dark:text-[#C0CCC1] leading-relaxed">
                Verified food drives, awareness workshops, and neighborhood meetups will be posted here as dates are confirmed.
              </p>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16 lg:py-20 bg-[#FBF8F3] dark:bg-[#101613]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            {SCHEDULED_EVENTS.length === 0 ? (
              <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-5 sm:p-10 lg:p-12 dark:border-[#26332D] dark:bg-[#161E1A]">
                <div className="lg:col-span-6 space-y-5 min-w-0">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#F3ECE0] dark:bg-[#232F27] text-[#A45638] dark:text-[#D98F72]">
                    <CalendarDays className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                    No scheduled events are open right now
                  </h2>
                  <p className="text-[15px] sm:text-base text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                    We only publish confirmed community dates, locations, and organizers. If you would like to help plan a weekend food drive or awareness workshop with your neighborhood group, let us know.
                  </p>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                    <Link
                      href={ROUTES.PARTNERS}
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors"
                    >
                      <span>Co-host an event</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={ROUTES.VOLUNTEER}
                      className="inline-flex w-full sm:w-auto items-center justify-center h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-medium transition-colors"
                    >
                      Volunteer interest
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-6 min-w-0">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#E5DCCB] bg-[#EAE2D3] dark:border-[#26332D] dark:bg-[#1F2A24]">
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
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {SCHEDULED_EVENTS.map((event) => (
                  <article
                    key={event.id}
                    className="rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-5 sm:p-6 dark:border-[#26332D] dark:bg-[#161E1A] space-y-3"
                  >
                    <p className="text-xs font-semibold text-[#A45638] dark:text-[#D98F72]">
                      {event.date} · {event.time}
                    </p>
                    <h2 className="font-editorial text-xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                      {event.title}
                    </h2>
                    <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                      {event.description}
                    </p>
                    <p className="text-xs text-[#636E5E] dark:text-[#9DA997]">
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
