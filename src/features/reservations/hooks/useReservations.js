'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  claimFoodListing,
  fetchReservations,
  subscribeReservations,
  updateReservationStatus,
} from '../services/reservationService';

export function useReservations() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.uid || null;
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const items = await fetchReservations(user);
    setReservations(items);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (authLoading) return undefined;

    setLoading(true);
    const unsubscribe = subscribeReservations(
      userId,
      (items) => {
        setReservations(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId, authLoading]);

  const claimFood = async (listing) => {
    const created = await claimFoodListing(listing, user);
    setReservations((prev) => [
      created,
      ...prev.filter((item) => item.id !== created.id),
    ]);
    return created;
  };

  const changeStatus = async (reservationId, status) => {
    const updated = await updateReservationStatus(reservationId, status);
    setReservations(updated);
  };

  return {
    reservations,
    loading,
    refresh: load,
    claimFood,
    changeStatus,
  };
}
