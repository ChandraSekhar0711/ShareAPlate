import { Suspense } from 'react';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { Loading } from '@/components/common/Loading';

export default function LoginPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8] grid lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-6 relative border-r border-[#E5DCCB] dark:border-[#25302B] overflow-hidden bg-[#14271F]">
        <ImageWithFallback
          src="/images/hero-community-table.jpg"
          alt="Neighbors enjoying shared homemade food together"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1E17]/88 via-[#0E1E17]/35 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-[#FBF8F3] space-y-2.5 max-w-lg">
          <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E4DEC9]">
            <span className="h-px w-6 bg-[#D98F72]" aria-hidden="true" />
            ShareAPlate Community
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium leading-[1.12]">
            Good food belongs on plates, not in landfills.
          </h2>
          <p className="text-sm text-[#E4DEC9]/90 leading-relaxed">
            Sign in to post surplus meals, reserve local pickups, and see your neighborhood waste-reduction impact.
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 flex items-center justify-center p-5 sm:p-10 bg-[#FBF8F3] dark:bg-[#101613]">
        <Suspense fallback={<Loading label="Loading sign in" rows={1} />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
