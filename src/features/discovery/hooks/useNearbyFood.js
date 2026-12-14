'use client';

import { useMemo } from 'react';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { calculateDistanceMiles } from '../utils/distanceCalculator';

export function useNearbyFood(userLocation, maxRadiusMiles = 5) {
  const { listings, loading, error, refresh, setStatus } = useFoodListings();

  const nearbyListings = useMemo(() => {
    return listings
      .map((item) => {
        const distanceMiles = calculateDistanceMiles(userLocation, item.coordinates);
        return {
          ...item,
          distanceMiles: distanceMiles ?? 0.6,
        };
      })
      .filter((item) => item.distanceMiles <= maxRadiusMiles)
      .sort((a, b) => a.distanceMiles - b.distanceMiles);
  }, [listings, userLocation, maxRadiusMiles]);

  return {
    listings: nearbyListings,
    loading,
    error,
    refresh,
    setStatus,
  };
}
