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
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8]">
      <Navbar />
      <main className="flex-1 min-w-0">
        <section className="border-b border-[#E1D7C6] dark:border-[#25302B] bg-[#F3ECE0] dark:bg-[#151C18] py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="max-w-3xl space-y-4">
              <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6754] dark:text-[#A9B79F]">
                <span className="h-px w-6 bg-[#A45638]" aria-hidden="true" />
                ShareAPlate Journal
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#183228] dark:text-[#F4F0E8] leading-[1.08] tracking-[-0.02em]">
                Practical guides for{' '}
                <span className="italic text-[#A45638] dark:text-[#D98F72]">thoughtful sharing.</span>
              </h1>
              <p className="text-base text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                Clear, everyday guidance on food waste awareness, safe storage, labeling, and sustainable neighborhood habits.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-[#FBF8F3] dark:bg-[#101613] py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 min-w-0">
            <JournalExplorer />
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
