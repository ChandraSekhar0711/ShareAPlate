import { Suspense } from 'react';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { Loading } from '@/components/common/Loading';

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-background grid lg:grid-cols-12">
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <Suspense fallback={<Loading label="Loading registration" rows={1} />}>
          <RegisterForm />
        </Suspense>
      </div>

      <div className="hidden lg:flex lg:col-span-5 relative border-l border-border overflow-hidden bg-muted">
        <ImageWithFallback
          src="/images/about-community-kitchen.jpg"
          alt="Community volunteers sorting fresh food boxes"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-white space-y-2">
          <p className="text-xs font-medium text-white/80">Join 186+ Active Neighbors</p>
          <h2 className="font-display text-3xl font-semibold">
            Share surplus, volunteer pickups, or find meals nearby.
          </h2>
        </div>
      </div>
    </main>
  );
}
