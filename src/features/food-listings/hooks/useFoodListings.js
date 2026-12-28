'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  deleteFoodListing,
  fetchFoodListings,
  fetchListingsByDonor,
  repostExpiredListing,
  subscribeFoodListings,
  subscribeListingsByDonor,
  updateFoodListingDetails,
  updateFoodListingStatus,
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

export function useDonorListings(explicitDonorId = null) {
  const { user, profile, loading: authLoading } = useAuth();
  const donorId = explicitDonorId || user?.uid || profile?.uid || null;
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!donorId) {
      setListings([]);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchListingsByDonor(donorId);
      setListings(data);
    } catch (err) {
      if (err?.code !== 'permission-denied') {
        setError(err?.message || 'Unable to load your food listings');
      }
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [donorId]);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!donorId) {
      setListings([]);
      setError(null);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const unsubscribe = subscribeListingsByDonor(
      donorId,
      (data) => {
        setListings(data);
        setError(null);
        setLoading(false);
      },
      (err) => {
        if (err?.code !== 'permission-denied') {
          setError(err?.message || 'Unable to load your food listings');
        }
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [donorId, authLoading]);

  const removeListing = async (listingId) => {
    await deleteFoodListing(listingId);
    setListings((prev) => prev.filter((item) => item.id !== listingId));
  };

  const updateListing = async (listingId, payload) => {
    const updated = await updateFoodListingDetails(listingId, payload, user);
    setListings((prev) =>
      prev.map((item) => (item.id === listingId ? { ...item, ...updated } : item))
    );
    return updated;
  };

  const repostListing = async (listingId, payload) => {
    const updated = await repostExpiredListing(listingId, payload, user);
    setListings((prev) =>
      prev.map((item) => (item.id === listingId ? { ...item, ...updated } : item))
    );
    return updated;
  };

  return {
    listings,
    loading,
    error,
    refresh,
    removeListing,
    updateListing,
    repostListing,
  };
}
