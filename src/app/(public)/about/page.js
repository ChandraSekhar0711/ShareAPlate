import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { ROUTES } from '@/lib/constants/routes';

export const metadata = {
  title: 'About ShareAPlate',
  description:
    'Learn how ShareAPlate connects surplus kitchens, donors, volunteers, and local communities with dignity, transparency, and privacy-first pickup coordination.',
};

const PRINCIPLES = [
  {
    number: '01',
    title: 'Dignity First',
    accent: 'text-[#A45638] dark:text-[#D98F72]',
    body: 'Every exchange is neighbor-to-neighbor and 100% free. There are no invasive intake forms or stigma—just fresh food shared openly and respectfully.',
  },
  {
    number: '02',
    title: 'Transparent Food Safety',
    accent: 'text-[#3F5E45] dark:text-[#9FC0A3]',
    body: 'Listings require clear preparation times, dietary and allergen tags, and future best-before timestamps so every household can make informed choices.',
  },
  {
    number: '03',
    title: 'Privacy-Respecting Discovery',
    accent: 'text-[#5A6754] dark:text-[#A9B79F]',
    body: 'Public discovery uses neighborhood-level geohash radii. Exact pickup instructions are only shared after a donor approves a reservation.',
  },
  {
    number: '04',
    title: 'Open Impact Accountability',
    accent: 'text-[#183228] dark:text-[#E7DFCE]',
    body: 'We clearly distinguish verified completed handoffs from estimated servings, food weight, and CO₂ savings so donors and communities see honest progress.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8]">
      <Navbar />
      <main className="flex-1 min-w-0">
        <section className="relative border-b border-[#E5DCCB] bg-[#FBF8F3] dark:border-[#25302B] dark:bg-[#101613] py-12 sm:py-16 lg:py-20">
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5 min-w-0">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A45638] dark:text-[#D98F72]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A45638] dark:bg-[#D98F72]" aria-hidden="true" />
                About ShareAPlate
              </p>
              <h1 className="font-editorial text-[34px] sm:text-5xl font-semibold text-[#183228] dark:text-[#F4F0E8] leading-[1.08] tracking-[-0.02em]">
                A caring bridge between{' '}
                <span className="italic text-[#A45638] dark:text-[#D98F72]">surplus kitchens</span>{' '}
                and busy tables.
              </h1>
              <p className="text-[15.5px] sm:text-base text-[#4A554E] dark:text-[#C2CCC4] leading-relaxed">
                Good food often goes unused simply because passing it along safely feels complicated. ShareAPlate makes sharing fresh surplus food simple, transparent, and rooted in local trust—uniting donors, volunteers, NGOs, and neighbors.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href={ROUTES.REGISTER}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors"
                >
                  <span>Join Community</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <AuthGatedLink
                  href={ROUTES.FOOD}
                  reason="Sign in to browse all available food near you."
                  className="inline-flex w-full sm:w-auto items-center justify-center h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-medium transition-colors"
                >
                  Find Food
                </AuthGatedLink>
              </div>
            </div>

            <div className="lg:col-span-6 min-w-0">
              <div className="rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-1.5 dark:border-[#26332D] dark:bg-[#19221D]">
                <div className="rounded-xl overflow-hidden aspect-[4/3] bg-[#EAE2D3] dark:bg-[#1F2A24]">
                  <ImageWithFallback
                    src="/images/about-community-kitchen.jpg"
                    alt="ShareAPlate volunteers preparing fresh community produce crates"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-20 bg-[#F3ECE0] dark:bg-[#151C18]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
            <div className="max-w-2xl space-y-2.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6754] dark:text-[#A9B79F]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5A6754] dark:bg-[#A9B79F]" aria-hidden="true" />
                Community Charter
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#183228] dark:text-[#F4F0E8] tracking-[-0.02em]">
                How we keep sharing safe, local, and sustainable
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-5 sm:gap-6">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.number}
                  className="rounded-2xl border border-[#DFD5C3] bg-[#FFFDF9] p-5 sm:p-7 dark:border-[#27332D] dark:bg-[#161F1A] space-y-3"
                >
                  <span className={`font-mono text-xs font-semibold tabular-nums ${item.accent}`}>
                    {item.number}
                  </span>
                  <h3 className="font-editorial text-xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16 border-t border-[#E1D7C6] bg-[#FBF8F3] dark:border-[#25302B] dark:bg-[#101613]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
            <div id="contact" className="scroll-mt-24 space-y-2">
              <h3 className="font-editorial text-lg font-semibold text-[#183228] dark:text-[#F4F0E8]">Contact</h3>
              <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                Questions about donating food, coordinating pickups, or partnering with a neighborhood pantry? Reach our team at{' '}
                <a
                  href="mailto:hello@shareaplate.org"
                  className="font-medium text-[#A45638] dark:text-[#D98F72] underline underline-offset-4 hover:text-[#183228] dark:hover:text-[#F4F0E8] transition-colors"
                >
                  hello@shareaplate.org
                </a>
                .
              </p>
            </div>

            <div id="privacy" className="scroll-mt-24 space-y-2">
              <h3 className="font-editorial text-lg font-semibold text-[#183228] dark:text-[#F4F0E8]">Privacy Policy</h3>
              <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                Location coordinates are used only to show nearby food within your chosen radius. Exact pickup details are shared exclusively after a reservation is accepted.
              </p>
            </div>

            <div id="terms" className="scroll-mt-24 space-y-2">
              <h3 className="font-editorial text-lg font-semibold text-[#183228] dark:text-[#F4F0E8]">
                Terms &amp; Community Guidelines
              </h3>
              <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                All listings shared on ShareAPlate must be free, accurately labeled for allergens and best-before times, and safe for consumption. Expired listings are automatically hidden.
              </p>
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
