import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { PartnerEnquiryForm } from '@/components/community/PartnerEnquiryForm';
import { PARTNER_BENEFITS, PARTNER_TYPES } from '@/data/communityContent';

export const metadata = {
  title: 'Partner With ShareAPlate',
  description:
    'Collaborate with ShareAPlate as a restaurant, cafe, bakery, NGO, community kitchen, or local organization to share surplus food safely.',
};

export default function PartnersPage() {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8]">
      <Navbar />
      <main className="flex-1 min-w-0">
        <section className="relative border-b border-[#E1D7C6] bg-[#F3ECE0] dark:border-[#25302B] dark:bg-[#151C18] py-12 sm:py-16 lg:py-20">
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-4 min-w-0">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A45638] dark:text-[#D98F72]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A45638] dark:bg-[#D98F72]" aria-hidden="true" />
                Become a Partner
              </p>
              <h1 className="font-editorial text-[34px] sm:text-5xl font-semibold text-[#183228] dark:text-[#F4F0E8] leading-[1.08] tracking-[-0.02em]">
                Partner for{' '}
                <span className="italic text-[#A45638] dark:text-[#D98F72]">dependable surplus sharing.</span>
              </h1>
              <p className="text-[15.5px] sm:text-base text-[#4A554E] dark:text-[#C2CCC4] leading-relaxed">
                We welcome restaurants, bakeries, caterers, NGOs, schools, and local community kitchens ready to turn surplus edible food into neighborly care with privacy-first coordination.
              </p>
            </div>
            <div className="lg:col-span-6 min-w-0">
              <div className="rounded-2xl border border-[#DFD5C3] bg-[#FFFDF9] p-1.5 dark:border-[#27332D] dark:bg-[#19221D]">
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#EAE2D3] dark:bg-[#1F2A24]">
                  <ImageWithFallback
                    src="/images/partner-bakery-donation.jpg"
                    alt="Artisan bakery packing surplus fresh bread loaves and pastries for community pickup"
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
            <div className="lg:col-span-5 space-y-8 min-w-0">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6754] dark:text-[#A9B79F]">
                  Why collaborate
                </p>
                <div className="space-y-5">
                  {PARTNER_BENEFITS.map((benefit, index) => (
                    <div
                      key={benefit.title}
                      className="border-t border-[#E5DCCB] dark:border-[#25302B] pt-4 space-y-1.5"
                    >
                      <p className="font-mono text-xs font-semibold text-[#A45638] dark:text-[#D98F72] tabular-nums">
                        0{index + 1}
                      </p>
                      <h2 className="font-editorial text-lg font-semibold text-[#183228] dark:text-[#F4F0E8]">
                        {benefit.title}
                      </h2>
                      <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                        {benefit.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-[#E5DCCB] dark:border-[#25302B] pt-6">
                <h3 className="font-editorial text-lg font-semibold text-[#183228] dark:text-[#F4F0E8]">
                  Who can partner
                </h3>
                <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                  {PARTNER_TYPES.join(' · ')}
                </p>
              </div>

              <div
                id="network"
                className="scroll-mt-24 rounded-2xl border border-dashed border-[#D6CBB8] bg-[#F3ECE0]/70 dark:border-[#324039] dark:bg-[#151C18] p-5 sm:p-6 space-y-2"
              >
                <h3 className="font-editorial text-lg font-semibold text-[#183228] dark:text-[#F4F0E8]">
                  Verified partner directory
                </h3>
                <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                  We only feature partner names and logos after explicit permission and verification. No verified public partners are listed here yet—be among the first organizations to collaborate.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0">
              <PartnerEnquiryForm />
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
