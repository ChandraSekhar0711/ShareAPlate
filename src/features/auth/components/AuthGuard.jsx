'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loading } from '@/components/common/Loading';
import { useAuth } from '../hooks/useAuth';
import { buildLoginRedirectUrl } from '../utils/redirectUtils';

export function AuthGuard({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const target = `${pathname}${search || ''}`;
      router.replace(buildLoginRedirectUrl(target));
    }
  }, [user, loading, pathname, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-4xl">
          <Loading
            label={loading ? 'Checking session...' : 'Redirecting to sign in...'}
            rows={3}
          />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
