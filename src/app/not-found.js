import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8] flex items-center justify-center px-5 py-20 sm:py-24">
      <div className="max-w-md w-full text-center space-y-6 rounded-2xl border border-[#E5DCCB] bg-[#FFFDF9] p-7 sm:p-10 dark:border-[#26332D] dark:bg-[#161E1A]">
        <div className="mx-auto w-12 h-12 rounded-xl border border-[#E2CEBC] bg-[#F4ECE2] text-[#A45638] dark:border-[#423024] dark:bg-[#261D17] dark:text-[#D98F72] flex items-center justify-center">
          <Compass className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono tabular-nums text-[#5A6754] dark:text-[#A9B79F]">Error 404</p>
          <h1 className="font-editorial text-3xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
            This plate could not be found
          </h1>
          <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
            The page you requested may have moved or been claimed. Return home or browse fresh meals available nearby.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <Button
            asChild
            variant="outline"
            className="rounded-md border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7]"
          >
            <Link href={ROUTES.HOME}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back Home
            </Link>
          </Button>
          <Button
            asChild
            className="rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F]"
          >
            <Link href={ROUTES.FOOD}>Browse Food</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
