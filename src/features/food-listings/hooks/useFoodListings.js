'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  fetchFoodListings,
  subscribeFoodListings,
  updateFoodListingStatus,
  deleteFoodListing,
} from '../services/foodService';

export function useFoodListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFoodListings();
      setListings(data);
    } catch (err) {
      setError(err?.message || 'Unable to load food listings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeFoodListings(
      (data) => {
        setListings(data);
        setError(null);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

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
