import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { SCHEDULED_EVENTS } from '@/data/communityContent';
import { ROUTES } from '@/lib/constants/routes';

export function EventsSection() {
  const hasEvents = SCHEDULED_EVENTS.length > 0;

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="relative scroll-mt-20 border-b border-[#D5DEC9] dark:border-[#243228] bg-[#ECF0E8] dark:bg-[#131C16]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-8 sm:space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A45638] dark:text-[#D98F72]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A45638] dark:bg-[#D98F72]" aria-hidden="true" />
              Events &amp; Gatherings
            </p>
            <h2
              id="events-heading"
              className="font-editorial text-[clamp(1.9rem,3.4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
            >
              Come together locally.
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
              Verified food drives, volunteer meetups, and food-safety workshops appear here as soon as dates are confirmed.
            </p>
          </div>

          <Link
            href={ROUTES.EVENTS}
            className="group inline-flex w-full md:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FFFDF9] hover:bg-[#E1E8DB] text-sm font-medium text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-[#17211B] dark:hover:bg-[#1F2C24] dark:text-[#ECE5D7] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Events Page</span>
            <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72] transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {hasEvents ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SCHEDULED_EVENTS.map((event) => (
              <article
                key={event.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] dark:border-[#29382E] dark:bg-[#17211B] p-6 space-y-4"
              >
                <div className="space-y-4">
                  {event.imageUrl && (
                    <div className="aspect-[16/9] overflow-hidden rounded-xl bg-[#ECF0E8] dark:bg-[#1D2821]">
                      <ImageWithFallback
                        src={event.imageUrl}
                        alt={event.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <p className="text-xs text-[#636E5E] dark:text-[#9DA997]">
                      <span className="font-semibold text-[#A45638] dark:text-[#D98F72]">
                        {event.date}
                      </span>
                      {event.time ? ` · ${event.time}` : ''}
                    </p>
                    <h3 className="font-editorial text-xl font-medium text-[#183228] dark:text-[#F4F0E8]">
                      {event.title}
                    </h3>
                    <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                      {event.description}
                    </p>
                    {event.location && (
                      <p className="flex items-center gap-1.5 text-xs text-[#636E5E] dark:text-[#9DA997] pt-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{event.location}</span>
                      </p>
                    )}
                  </div>
                </div>
                <Link
                  href={event.registrationUrl || ROUTES.EVENTS}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#183228] dark:text-[#E7DFCE] hover:text-[#A45638] dark:hover:text-[#D98F72] transition-colors"
                >
                  <span>Event Details</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] dark:border-[#29382E] dark:bg-[#17211B] p-5 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8">
            <div className="flex items-start gap-3.5 sm:gap-4 max-w-2xl min-w-0">
              <div className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#F3ECE0] dark:bg-[#232F27] text-[#A45638] dark:text-[#D98F72] shrink-0">
                <CalendarDays className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <h3 className="font-editorial text-xl sm:text-2xl font-medium text-[#183228] dark:text-[#F4F0E8]">
                  No community events are scheduled yet.
                </h3>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                  We only list verified, confirmed gatherings. Want to organize a neighborhood food drive, campus awareness session, or volunteer meetup? Let us know and confirmed details will appear here.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
              <Link
                href={ROUTES.PARTNERS}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>Propose an Event</span>
              </Link>
              <Link
                href={ROUTES.VOLUNTEER}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>Join Volunteer List</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
