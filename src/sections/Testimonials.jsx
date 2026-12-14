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
    <section className="bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-muted-foreground">Community Voices</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground">
              Built on everyday trust between neighbors
            </h2>
          </div>
          <Button asChild>
            <Link href={ROUTES.REGISTER}>Join Your Neighborhood</Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {STORIES.map((story) => (
            <figure
              key={story.name}
              className="rounded-xl border border-border bg-background p-6 flex flex-col justify-between space-y-6"
            >
              <blockquote className="text-sm text-foreground leading-relaxed">
                &ldquo;{story.quote}&rdquo;
              </blockquote>
              <figcaption className="pt-4 border-t border-border">
                <p className="text-sm font-semibold text-foreground">{story.name}</p>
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