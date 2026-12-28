import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';

const STORIES = [
  {
    quote:
      'After catering neighborhood workshops we used to throw away four or five full trays a week. Now every tray is claimed within thirty minutes by families two blocks away.',
    name: 'James Chen',
    role: 'Owner, Hearth & Grain Cafe',
    neighborhood: 'Downtown District',
  },
  {
    quote:
      'While recovering from knee surgery, two neighbors brought warm lentil soup and fresh produce through ShareAPlate. Once I was back on my feet, I signed up as a weekend donor.',
    name: 'Elena Patel',
    role: 'Community Member',
    neighborhood: 'Maple Heights',
  },
  {
    quote:
      'The nearby discovery view lets our volunteer cyclists batch three bakery pickups in a single loop and drop them directly at the community pantry before evening service.',
    name: 'Aisha Morales',
    role: 'Volunteer Route Coordinator',
    neighborhood: 'Riverside Mutual Aid',
  },
];

export function Testimonials() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Community Voices
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Built on everyday trust between neighbors
            </h2>
          </div>
          <Button asChild variant="emerald" size="lg">
            <Link href={ROUTES.REGISTER}>Join Your Neighborhood</Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {STORIES.map((story) => (
            <figure
              key={story.name}
              className="rounded-[22px] border border-border bg-card p-7 shadow-soft flex flex-col justify-between space-y-6"
            >
              <blockquote className="text-sm text-foreground/90 leading-relaxed">
                &ldquo;{story.quote}&rdquo;
              </blockquote>
              <figcaption className="pt-4 border-t border-border/80">
                <p className="text-sm font-semibold text-foreground">
                  {story.name}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {story.role} · {story.neighborhood}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}