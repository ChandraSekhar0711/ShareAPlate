'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  claimFoodListing,
  fetchReservations,
  updateReservationStatus,
} from '../services/reservationService';

export function useReservations() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const items = await fetchReservations(user);
    setReservations(items);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const claimFood = async (listing) => {
    const created = await claimFoodListing(listing, user);
    setReservations((prev) => [created, ...prev]);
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
