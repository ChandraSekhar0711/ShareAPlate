'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchNearbyAvailableListings } from '@/features/food-listings/services/foodService';

export function useNearbyFood(userLocation, maxRadiusKm = 7) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lat = userLocation?.lat;
  const lng = userLocation?.lng;
  const hasLocation =
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng);

  const load = useCallback(async () => {
    if (!hasLocation) {
      setListings([]);
      setLoading(false);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const results = await fetchNearbyAvailableListings({ lat, lng }, maxRadiusKm);
      setListings(results);
    } catch (err) {
      console.warn('Error fetching nearby food listings:', err?.message || err);
      setError('Unable to load nearby food listings right now.');
    } finally {
      setLoading(false);
    }
  }, [hasLocation, lat, lng, maxRadiusKm]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    listings,
    loading,
    error,
    refresh: load,
    needsLocation: !hasLocation,
    radiusKm: maxRadiusKm,
  };
}
