'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  acceptReservationByDonor,
  cancelReservedClaim,
  claimFoodListing,
  confirmReceivedByClaimant,
  expireReservationIfOverdue,
  fetchReservations,
  rejectReservationByDonor,
  subscribeDonorReservations,
  subscribeReservations,
  verifyPickupHandoverByDonor,
} from '../services/reservationService';

export function useReservations() {
  const { user, profile, loading: authLoading } = useAuth();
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
    return claimFoodListing(listing, user, profile);
  };

  const acceptReservation = async ({
    reservationId = null,
    listingId = null,
    pickupInstructions = '',
  }) => {
    return acceptReservationByDonor({
      reservationId,
      listingId,
      pickupInstructions,
      donorUser: user,
    });
  };

  const rejectReservation = async ({
    reservationId = null,
    listingId = null,
    reason = '',
  }) => {
    return rejectReservationByDonor({
      reservationId,
      listingId,
      reason,
      donorUser: user,
    });
  };

  const verifyPickup = async ({
    reservationId = null,
    listingId = null,
    pickupCodeInput = '',
  }) => {
    return verifyPickupHandoverByDonor({
      reservationId,
      listingId,
      pickupCodeInput,
      donorUser: user,
    });
  };

  const cancelClaim = async ({ reservationId = null, listingId = null }) => {
    return cancelReservedClaim({ reservationId, listingId, actorUser: user });
  };

  const confirmReceived = async ({ reservationId = null, listingId = null }) => {
    return confirmReceivedByClaimant({
      reservationId,
      listingId,
      claimantUser: user,
    });
  };

  const expireReservation = async ({ reservationId = null, listingId = null }) => {
    return expireReservationIfOverdue({
      reservationId,
      listingId,
      actorUser: user,
    });
  };

  return {
    reservations,
    donorReservations,
    loading,
    refresh: load,
    claimFood,
    acceptReservation,
    rejectReservation,
    verifyPickup,
    cancelClaim,
    confirmReceived,
    expireReservation,
    // Backward-compatible aliases
    confirmPickup: acceptReservation,
    completeDelivery: confirmReceived,
  };
}
