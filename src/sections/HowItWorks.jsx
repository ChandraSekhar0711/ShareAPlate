import Link from 'next/link';
import { ROUTES } from '@/lib/constants/routes';

const STEPS = [
  {
    number: '01',
    title: 'Post surplus food in under a minute',
    description:
      'Add portions, dietary notes, best-before window, and a pickup landmark from your home kitchen, cafe, or event.',
    href: ROUTES.DONATE,
    action: 'Post a listing',
  },
  {
    number: '02',
    title: 'Neighbors discover meals by distance',
    description:
      'Geohash-indexed neighborhood discovery surfaces fresh food within walking or cycling distance without exposing private addresses.',
    href: ROUTES.FOOD,
    action: 'Browse nearby food',
  },
  {
    number: '03',
    title: 'Reserve and coordinate safe handoff',
    description:
      'Claimants reserve a pickup slot, confirm handoff status in real time, and every completed exchange updates community CO2 impact.',
    href: ROUTES.IMPACT,
    action: 'See community impact',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl space-y-3 mb-14">
          <p className="text-xs font-medium text-muted-foreground">How ShareAPlate Works</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground">
            Three straightforward steps from surplus to shared meal
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed">
            Built for fast handoffs while food is still fresh, with clear food-safety timestamps and dignified pickup coordination.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-border bg-background p-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <p className="font-mono text-sm font-medium text-primary tabular-nums">
                  {step.number}.
                </p>
                <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
              <Link
                href={step.href}
                className="text-sm font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors w-fit"
              >
                {step.action}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}