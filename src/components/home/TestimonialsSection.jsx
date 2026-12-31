import Link from 'next/link';
import { ArrowRight, MessageSquareHeart } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { PUBLISHED_TESTIMONIALS } from '@/data/communityContent';
import { ROUTES } from '@/lib/constants/routes';

export function TestimonialsSection() {
  const hasTestimonials = PUBLISHED_TESTIMONIALS.length > 0;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative scroll-mt-20 border-b border-[#D5DEC9] bg-[#ECF0E8] dark:border-[#243228] dark:bg-[#131C16]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-8 sm:space-y-10">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3F5E45] dark:text-[#9FC0A3]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3F5E45] dark:bg-[#9FC0A3]" aria-hidden="true" />
            Community Voices
          </p>
          <h2
            id="testimonials-heading"
            className="font-editorial text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
          >
            What our community says
          </h2>
        </div>

        {hasTestimonials ? (
          <div className="grid md:grid-cols-3 gap-6">
            {PUBLISHED_TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] p-6 dark:border-[#29382E] dark:bg-[#17211B] space-y-5"
              >
                <blockquote className="font-editorial italic text-[17px] leading-relaxed text-[#183228] dark:text-[#F4F0E8]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-3 pt-4 border-t border-[#E5DCCB] dark:border-[#25302B]">
                  {item.photoUrl && (
                    <ImageWithFallback
                      src={item.photoUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#183228] dark:text-[#F4F0E8] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#636E5E] dark:text-[#9DA997] truncate">
                      {item.role}
                      {item.organization ? ` · ${item.organization}` : ''}
                      {item.location ? ` · ${item.location}` : ''}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-3xl rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] p-6 sm:p-12 dark:border-[#29382E] dark:bg-[#17211B] text-center space-y-5">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#F4ECE2] text-[#A45638] border border-[#E2CEBC] dark:bg-[#261D17] dark:text-[#D98F72] dark:border-[#423024] mx-auto">
              <MessageSquareHeart className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="font-editorial text-xl sm:text-2xl font-semibold leading-snug text-[#183228] dark:text-[#F4F0E8]">
              Verified reflections from participating donors, volunteers, and partners are published here only with permission.
            </p>
            <p className="text-sm sm:text-[15px] text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed max-w-xl mx-auto">
              We never display invented or placeholder quotes. Completed a food exchange and want to share your experience? We would love to hear from you.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 pt-2">
              <a
                href="mailto:hello@shareaplate.org?subject=ShareAPlate%20Community%20Testimonial"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Share Your Experience</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                href={ROUTES.PARTNERS}
                className="inline-flex w-full sm:w-auto items-center justify-center h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-sm font-medium text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] transition-colors whitespace-nowrap"
              >
                Partner With Us
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
