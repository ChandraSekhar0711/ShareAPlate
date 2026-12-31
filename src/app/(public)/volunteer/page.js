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
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8]">
      <Navbar />
      <main className="flex-1 min-w-0">
        <section className="relative border-b border-[#D5DEC9] bg-[#ECF0E8] dark:border-[#243228] dark:bg-[#131C16] py-12 sm:py-16 lg:py-20">
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-4 min-w-0">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3F5E45] dark:text-[#9FC0A3]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3F5E45] dark:bg-[#9FC0A3]" aria-hidden="true" />
                Volunteer With Us
              </p>
              <h1 className="font-editorial text-[34px] sm:text-5xl font-semibold text-[#183228] dark:text-[#F4F0E8] leading-[1.08] tracking-[-0.02em]">
                Help turn surplus food into{' '}
                <span className="italic text-[#A45638] dark:text-[#D98F72]">shared care.</span>
              </h1>
              <p className="text-[15.5px] sm:text-base text-[#465248] dark:text-[#C0CCC1] leading-relaxed">
                Whether you can spare an afternoon at a neighborhood food drive or help spread practical food-safety habits locally, community helpers keep ShareAPlate welcoming and dependable.
              </p>
            </div>
            <div className="lg:col-span-6 min-w-0">
              <div className="rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] p-1.5 dark:border-[#29382E] dark:bg-[#17211B]">
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#EAE2D3] dark:bg-[#1F2A24]">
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

        <section className="py-12 sm:py-16 lg:py-20 bg-[#FBF8F3] dark:bg-[#101613]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6 min-w-0">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3F5E45] dark:text-[#9FC0A3]">
                  Ways to contribute
                </p>
                <h2 className="font-editorial text-3xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                  Where local hands make a difference
                </h2>
              </div>
              <div className="space-y-5">
                {VOLUNTEER_OPPORTUNITIES.map((item, index) => (
                  <div
                    key={item.title}
                    className="border-t border-[#E5DCCB] dark:border-[#25302B] pt-4 space-y-1.5"
                  >
                    <p className="font-mono text-xs font-semibold text-[#3F5E45] dark:text-[#9FC0A3] tabular-nums">
                      0{index + 1}
                    </p>
                    <h3 className="font-editorial text-lg font-semibold text-[#183228] dark:text-[#F4F0E8]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0">
              <VolunteerInterestForm />
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
