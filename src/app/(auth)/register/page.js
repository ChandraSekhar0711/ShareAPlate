import { Suspense } from 'react';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { Loading } from '@/components/common/Loading';

export default function RegisterPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8] grid lg:grid-cols-12">
      <div className="lg:col-span-7 flex items-center justify-center p-5 sm:p-10 bg-[#FBF8F3] dark:bg-[#101613]">
        <Suspense fallback={<Loading label="Loading registration" rows={1} />}>
          <RegisterForm />
        </Suspense>
      </div>

      <div className="hidden lg:flex lg:col-span-5 relative border-l border-[#E5DCCB] dark:border-[#25302B] overflow-hidden bg-[#14271F]">
        <ImageWithFallback
          src="/images/about-community-kitchen.jpg"
          alt="Community volunteers sorting fresh food boxes"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1E17]/88 via-[#0E1E17]/35 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-[#FBF8F3] space-y-2.5">
          <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E4DEC9]">
            <span className="h-px w-6 bg-[#D98F72]" aria-hidden="true" />
            Join 186+ Active Neighbors
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium leading-[1.12]">
            Share surplus, volunteer pickups, or find meals nearby.
          </h2>
        </div>
      </div>
    </main>
  );
}
