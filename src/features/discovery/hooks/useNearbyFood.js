'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchNearbyAvailableListings } from '@/features/food-listings/services/foodService';
import {
  clampSearchRadiusKm,
  DEFAULT_SEARCH_RADIUS_KM,
  NEARBY_REFETCH_THRESHOLD_KM,
} from '../constants/discoveryConfig';
import { calculateDistanceKm } from '../utils/distanceCalculator';

export function useNearbyFood(
  userLocation,
  requestedRadiusKm = DEFAULT_SEARCH_RADIUS_KM
) {
  const effectiveRadiusKm = clampSearchRadiusKm(requestedRadiusKm);

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const mountedRef = useRef(true);
  const activeSeqRef = useRef(0);
  const inFlightKeyRef = useRef('');
  const lastQueryRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const lat = userLocation?.lat;
  const lng = userLocation?.lng;
  const hasLocation =
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng);

  const executeFetch = useCallback(
    async ({ force = false } = {}) => {
      if (!hasLocation) {
        activeSeqRef.current += 1;
        inFlightKeyRef.current = '';
        lastQueryRef.current = null;
        setListings([]);
        setLoading(false);
        setRefreshing(false);
        setError('');
        return;
      }

      const prev = lastQueryRef.current;
      if (!force && prev && prev.radiusKm === effectiveRadiusKm) {
        const movedKm = calculateDistanceKm(prev, { lat, lng });
        if (movedKm !== null && movedKm < NEARBY_REFETCH_THRESHOLD_KM) {
          return;
        }
      }

      const queryKey = `${lat.toFixed(5)}:${lng.toFixed(5)}:${effectiveRadiusKm}`;
      if (!force && inFlightKeyRef.current === queryKey) {
        return;
      }

      const seq = ++activeSeqRef.current;
      inFlightKeyRef.current = queryKey;

      const isInitialLoad = prev === null;
      if (isInitialLoad) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      setError('');

      try {
        const results = await fetchNearbyAvailableListings(
          { lat, lng },
          effectiveRadiusKm
        );
        if (!mountedRef.current || seq !== activeSeqRef.current) return;

        lastQueryRef.current = { lat, lng, radiusKm: effectiveRadiusKm };
        setListings(results);
      } catch (err) {
        if (!mountedRef.current || seq !== activeSeqRef.current) return;
        console.warn('Error fetching nearby food listings:', err?.message || err);
        setError('Unable to load nearby food listings right now.');
      } finally {
        if (inFlightKeyRef.current === queryKey) {
          inFlightKeyRef.current = '';
        }
        if (mountedRef.current && seq === activeSeqRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [hasLocation, lat, lng, effectiveRadiusKm]
  );

  useEffect(() => {
    executeFetch({ force: false });
  }, [executeFetch]);

  const refresh = useCallback(
    () => executeFetch({ force: true }),
    [executeFetch]
  );

  return {
    listings,
    loading,
    refreshing,
    error,
    refresh,
    needsLocation: !hasLocation,
    radiusKm: effectiveRadiusKm,
  };
}
