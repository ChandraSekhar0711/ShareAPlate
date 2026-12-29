import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { JournalExplorer } from '@/components/journal/JournalExplorer';

export const metadata = {
  title: 'ShareAPlate Journal',
  description:
    'Practical educational guides on reducing food waste, safe surplus food storage, allergen labeling, and building sustainable sharing habits.',
};

export default function JournalPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/70 bg-secondary/45 dark:bg-[#0E0E13] py-16 lg:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 ambient-cta-glow opacity-70" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="max-w-3xl space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-[#60A5FA]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" aria-hidden="true" />
                ShareAPlate Journal
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-[1.08] tracking-[-0.03em]">
                Practical guides for{' '}
                <span className="text-gradient-cool">thoughtful sharing.</span>
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed">
                Clear, everyday guidance on food waste awareness, safe storage, labeling, and sustainable neighborhood habits.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <JournalExplorer />
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
