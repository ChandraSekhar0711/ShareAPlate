'use client';

import { useMemo } from 'react';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { buildImpactMetrics } from '../services/impactService';

export function useImpactMetrics() {
  const { listings, loading, refresh } = useFoodListings();

  const metrics = useMemo(() => buildImpactMetrics(listings), [listings]);

  return { metrics, loading, refresh };
}
