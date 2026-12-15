'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  fetchFoodListings,
  subscribeFoodListings,
  updateFoodListingStatus,
  deleteFoodListing,
} from '../services/foodService';

export function useFoodListings() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.uid || null;
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!userId) {
      setListings([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchFoodListings();
      setListings(data);
    } catch (err) {
      if (err?.code !== 'permission-denied') {
        setError(err?.message || 'Unable to load food listings');
      }
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!userId) {
      setListings([]);
      setError(null);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const unsubscribe = subscribeFoodListings(
      (data) => {
        setListings(data);
        setError(null);
        setLoading(false);
      },
      (err) => {
        if (err?.code !== 'permission-denied') {
          setError(err?.message || 'Unable to load food listings');
        }
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId, authLoading]);

  const setStatus = async (listingId, status) => {
    await updateFoodListingStatus(listingId, status);
    setListings((prev) =>
      prev.map((item) => (item.id === listingId ? { ...item, status } : item))
    );
  };

  const removeListing = async (listingId) => {
    await deleteFoodListing(listingId);
    setListings((prev) => prev.filter((item) => item.id !== listingId));
  };

  return {
    listings,
    loading,
    error,
    refresh: load,
    setStatus,
    removeListing,
  };
}
