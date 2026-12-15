import { Suspense } from 'react';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { Loading } from '@/components/common/Loading';

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-background grid lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-6 relative border-r border-border overflow-hidden bg-muted">
        <ImageWithFallback
          src="/images/hero-community-table.jpg"
          alt="Neighbors enjoying shared homemade food together"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-white space-y-2 max-w-lg">
          <p className="text-xs font-medium text-white/80">ShareAPlate Community</p>
          <h2 className="font-display text-3xl font-semibold">
            Good food belongs on plates, not in landfills.
          </h2>
          <p className="text-sm text-white/85 leading-relaxed">
            Sign in to post surplus meals, reserve local pickups, and see your neighborhood waste-reduction impact.
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <Suspense fallback={<Loading label="Loading sign in" rows={1} />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
