'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/lib/constants/routes';
import { Loading } from '@/components/common/Loading';

export default function NearbyFoodRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(ROUTES.FOOD);
  }, [router]);

  return <Loading label="Opening unified food discovery" rows={2} />;
}
