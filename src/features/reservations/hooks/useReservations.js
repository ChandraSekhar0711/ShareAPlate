'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  cancelReservedClaim,
  claimFoodListing,
  completeDeliveryByClaimant,
  confirmPickupByDonor,
  fetchReservations,
  subscribeDonorReservations,
  subscribeReservations,
} from '../services/reservationService';

export function useReservations() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.uid || null;
  const [reservations, setReservations] = useState([]);
  const [donorReservations, setDonorReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const items = await fetchReservations(user);
      setReservations(items);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!userId) {
      setReservations([]);
      setDonorReservations([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    let claimantReady = false;
    let donorReady = false;

    const markReady = () => {
      if (claimantReady && donorReady) {
        setLoading(false);
      }
    };

    const unsubscribeClaimant = subscribeReservations(
      userId,
      (items) => {
        setReservations(items);
        claimantReady = true;
        markReady();
      },
      () => {
        claimantReady = true;
        markReady();
      }
    );

    const unsubscribeDonor = subscribeDonorReservations(
      userId,
      (items) => {
        setDonorReservations(items);
        donorReady = true;
        markReady();
      },
      () => {
        donorReady = true;
        markReady();
      }
    );

    return () => {
      unsubscribeClaimant();
      unsubscribeDonor();
    };
  }, [userId, authLoading]);

  const claimFood = async (listing) => {
    return claimFoodListing(listing, user);
  };

  const confirmPickup = async ({ reservationId = null, listingId = null }) => {
    return confirmPickupByDonor({ reservationId, listingId, donorUser: user });
  };

  const cancelClaim = async ({ reservationId = null, listingId = null }) => {
    return cancelReservedClaim({ reservationId, listingId, actorUser: user });
  };

  const completeDelivery = async ({ reservationId = null, listingId = null }) => {
    return completeDeliveryByClaimant({
      reservationId,
      listingId,
      claimantUser: user,
    });
  };

  return {
    reservations,
    donorReservations,
    loading,
    refresh: load,
    claimFood,
    confirmPickup,
    cancelClaim,
    completeDelivery,
  };
}
