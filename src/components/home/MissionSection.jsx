import Link from 'next/link';
import { ArrowRight, Leaf, ShieldCheck, Users } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { MISSION_THEMES } from '@/data/communityContent';
import { ROUTES } from '@/lib/constants/routes';

const THEME_ACCENTS = [
  {
    icon: Leaf,
    bg: 'bg-[#EBF0E5] dark:bg-[#19261C]',
    iconColor: 'text-[#3F5E45] dark:text-[#9FC0A3]',
    border: 'border-[#CFD9C7] dark:border-[#2A3B2D]',
  },
  {
    icon: ShieldCheck,
    bg: 'bg-[#F4ECE2] dark:bg-[#261D17]',
    iconColor: 'text-[#A45638] dark:text-[#D98F72]',
    border: 'border-[#E2CEBC] dark:border-[#423024]',
  },
  {
    icon: Users,
    bg: 'bg-[#EFE9DC] dark:bg-[#22221B]',
    iconColor: 'text-[#5A6754] dark:text-[#B5C1A8]',
    border: 'border-[#D9CEBA] dark:border-[#37372B]',
  },
];

export function MissionSection() {
  return (
    <section
      id="mission"
      aria-labelledby="mission-heading"
      className="relative scroll-mt-20 border-b border-[#E1D7C6] bg-[#F3ECE0] dark:border-[#25302B] dark:bg-[#151C18]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-10 sm:space-y-14">
        <div className="grid lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A45638] dark:text-[#D98F72]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A45638] dark:bg-[#D98F72]" aria-hidden="true" />
              Our Mission
            </p>

            <h2
              id="mission-heading"
              className="font-editorial text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#183228] dark:text-[#F4F0E8]"
            >
              Good food should never go to waste while{' '}
              <span className="italic text-[#A45638] dark:text-[#D98F72]">neighbors go without.</span>
            </h2>

            <p className="text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#4A554E] dark:text-[#C2CCC4] max-w-[56ch]">
              Every day, perfectly usable surplus meals and produce go unshared simply because passing them along safely feels complicated. ShareAPlate bridges that gap—empowering local donors, families, and volunteers to turn everyday surplus into accessible nourishment.
            </p>

            <div className="pt-2">
              <Link
                href={ROUTES.ABOUT}
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EAE1D1] text-sm font-semibold text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-[#19231E] dark:hover:bg-[#223029] dark:text-[#F4F0E8] transition-colors"
              >
                <span>About ShareAPlate</span>
                <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72] transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <figure className="lg:col-span-6 space-y-3">
            <div className="overflow-hidden rounded-2xl border border-[#DFD5C3] bg-[#FFFDF9] p-1.5 dark:border-[#27332D] dark:bg-[#19221D]">
              <div className="overflow-hidden rounded-xl aspect-[4/3] bg-[#E8DFCE] dark:bg-[#1F2A24]">
                <ImageWithFallback
                  src="/images/about-community-kitchen.jpg"
                  alt="Volunteers preparing fresh produce crates and labeled surplus meal containers in a sunlit community kitchen"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <figcaption className="text-xs font-editorial italic text-[#636E5E] dark:text-[#9DA997] text-center sm:text-left px-1">
              Preparing fresh produce and clearly labeled surplus containers for safe local pickup.
            </figcaption>
          </figure>
        </div>

        {/* 3 Core Mission Pillar Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {MISSION_THEMES.map((theme, idx) => {
            const accent = THEME_ACCENTS[idx % THEME_ACCENTS.length];
            const Icon = accent.icon;
            return (
              <div
                key={theme.number}
                className="rounded-2xl border border-[#DFD5C3] bg-[#FFFDF9] p-5 sm:p-7 dark:border-[#27332D] dark:bg-[#161F1A] transition-colors hover:border-[#C6B9A3] dark:hover:border-[#394A41] space-y-3.5 sm:space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border ${accent.bg} ${accent.border}`}
                  >
                    <Icon className={`w-5 h-5 ${accent.iconColor}`} aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-medium text-[#6B7666] dark:text-[#98A699] tabular-nums">
                    {theme.number}
                  </span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
                  {theme.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4A554E] dark:text-[#B9C4BA]">
                  {theme.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
