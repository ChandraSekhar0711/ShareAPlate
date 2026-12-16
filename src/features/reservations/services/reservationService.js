import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import { updateFoodListingStatus } from '@/features/food-listings/services/foodService';
import {
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { createNotification } from '@/features/notifications/services/notificationService';

function normalizeReservationDoc(item) {
  const data = item.data();
  return {
    id: item.id,
    requestId: data.requestId || item.id,
    ...data,
    createdAt:
      typeof data.createdAt?.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.createdAt || new Date().toISOString(),
  };
}

function isPendingDonorConfirmation(status) {
  return status === RESERVATION_STATUS.RESERVED || status === 'confirmed';
}

function isImmutableReservationStatus(status) {
  return (
    status === RESERVATION_STATUS.CANCELLED ||
    status === RESERVATION_STATUS.COMPLETED ||
    status === 'picked_up'
  );
}

export async function fetchReservations(user) {
  if (!user?.uid) return [];

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('claimantId', '==', user.uid),
    limit(100)
  );
  const snap = await getDocs(q);
  if (snap.empty) return [];

  return snap.docs
    .map(normalizeReservationDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function subscribeReservations(userId, onData, onError) {
  if (!userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('claimantId', '==', userId),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      const remote = snap.docs
        .map(normalizeReservationDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(remote);
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to reservations:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

export function subscribeDonorReservations(userId, onData, onError) {
  if (!userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('donorId', '==', userId),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      const remote = snap.docs
        .map(normalizeReservationDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(remote);
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to donor reservations:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

/**
 * Step 2 – Food Claiming:
 * Creates a brand-new reservation document with a unique request ID for every claim,
 * links listingId/donorId/claimantId, sets listing to Reserved with activeReservationId,
 * and notifies the donor. Never modifies previous cancelled requests.
 */
export async function claimFoodListing(listing, user) {
  if (!user?.uid) {
    throw new Error('Please sign in to claim a food listing.');
  }

  if (!listing?.id) {
    throw new Error('Invalid food listing.');
  }

  if (listing?.donorId && listing.donorId === user.uid) {
    throw new Error('You cannot claim your own food listing.');
  }

  const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, listing.id);
  const listingSnap = await getDoc(listingRef);
  if (!listingSnap.exists()) {
    throw new Error('This food listing no longer exists.');
  }

  const liveListing = listingSnap.data();
  if (liveListing.donorId === user.uid) {
    throw new Error('You cannot claim your own food listing.');
  }
  if (liveListing.status !== LISTING_STATUS.AVAILABLE) {
    throw new Error('This food listing is no longer available to claim.');
  }

  const pickupCode = `SAP-${Math.floor(100 + Math.random() * 900)}`;
  const claimantName =
    user.displayName || user.email?.split('@')[0] || 'Neighborhood Member';
  const donorId = String(liveListing.donorId || listing.donorId || '');
  const donorName = String(
    liveListing.donorName || listing.donorName || 'Community Donor'
  );
  const listingTitle = String(
    liveListing.title || listing.title || 'Community Meal'
  );

  // Allocate a new unique Firestore document ID for this claim request
  const reservationRef = doc(collection(db, COLLECTIONS.RESERVATIONS));
  const uniqueRequestId = reservationRef.id;

  const firestorePayload = {
    requestId: uniqueRequestId,
    listingId: String(listing.id),
    listingTitle,
    donorId,
    donorName,
    claimantId: user.uid,
    claimantName,
    pickupCode,
    pickupAddress: String(liveListing.pickupAddress || listing.pickupAddress || '').trim(),
    neighborhood: String(liveListing.neighborhood || listing.neighborhood || '').trim(),
    coordinates:
      liveListing.coordinates &&
      typeof liveListing.coordinates.lat === 'number' &&
      typeof liveListing.coordinates.lng === 'number'
        ? { lat: liveListing.coordinates.lat, lng: liveListing.coordinates.lng }
        : null,
    status: RESERVATION_STATUS.RESERVED,
    pickupConfirmed: false,
  };

  await setDoc(reservationRef, {
    ...firestorePayload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await updateFoodListingStatus(listing.id, LISTING_STATUS.RESERVED, {
    extraFields: {
      activeReservationId: uniqueRequestId,
      claimedById: user.uid,
      claimedByName: claimantName,
      pickupCode,
    },
  });

  if (donorId) {
    try {
      await createNotification({
        userId: donorId,
        type: 'reservation',
        listingId: String(listing.id),
        reservationId: uniqueRequestId,
        title: `New claim request for ${listingTitle}`,
        message: `${claimantName} claimed your listing (Pickup code ${pickupCode}). Review and confirm pickup to start delivery.`,
      });
    } catch (err) {
      console.warn('Unable to send claim notification to donor:', err?.message || err);
    }
  }

  return {
    id: uniqueRequestId,
    ...firestorePayload,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Resolves the single active reservation document by unique ID first.
 * Never returns a Cancelled or Completed reservation.
 */
async function findActiveReservationForListing(
  listingId,
  preferredReservationId = null,
  allowedStatuses = null
) {
  const matchesAllowed = (res) => {
    if (!res || isImmutableReservationStatus(res.status)) return false;
    if (Array.isArray(allowedStatuses) && allowedStatuses.length > 0) {
      return allowedStatuses.includes(res.status);
    }
    return (
      isPendingDonorConfirmation(res.status) ||
      res.status === RESERVATION_STATUS.ON_DELIVERY
    );
  };

  if (preferredReservationId) {
    const snap = await getDoc(doc(db, COLLECTIONS.RESERVATIONS, preferredReservationId));
    if (snap.exists()) {
      const normalized = normalizeReservationDoc(snap);
      return matchesAllowed(normalized) ? normalized : null;
    }
    return null;
  }

  if (!listingId) return null;

  // Legacy fallback only when listing.activeReservationId is absent
  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('listingId', '==', listingId),
    limit(25)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;

  const docs = snap.docs
    .map(normalizeReservationDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return docs.find(matchesAllowed) || null;
}

/**
 * Step 3 & Step 4 – Pickup Confirmation & Delivery in Progress:
 * Donor confirms pickup -> ONLY the currently active claim request ID and listing update to onDelivery ->
 * claimant is notified and receives the Get Directions option.
 */
export async function confirmPickupByDonor({ reservationId = null, listingId = null, donorUser }) {
  if (!donorUser?.uid) {
    throw new Error('Please sign in to confirm pickup.');
  }

  let resolvedListingId = listingId;
  let requestedReservation = null;

  if (reservationId) {
    const resSnap = await getDoc(doc(db, COLLECTIONS.RESERVATIONS, reservationId));
    if (resSnap.exists()) {
      requestedReservation = normalizeReservationDoc(resSnap);
      if (!resolvedListingId) {
        resolvedListingId = requestedReservation.listingId;
      }
    }
  }

  if (!resolvedListingId) {
    throw new Error('Could not find the associated food listing.');
  }

  const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId);
  const listingSnap = await getDoc(listingRef);
  if (!listingSnap.exists()) {
    throw new Error('Food listing not found.');
  }

  const listingData = listingSnap.data();
  if (listingData.donorId !== donorUser.uid) {
    throw new Error('Only the donor who created this listing can confirm pickup.');
  }

  if (listingData.status !== LISTING_STATUS.RESERVED) {
    throw new Error(
      `Pickup can only be confirmed when the listing is Reserved (current status: ${listingData.status}).`
    );
  }

  if (
    listingData.activeReservationId &&
    reservationId &&
    listingData.activeReservationId !== reservationId
  ) {
    throw new Error(
      'This claim request is no longer active. Please confirm only the latest active claim request.'
    );
  }

  const targetReservationId = listingData.activeReservationId || reservationId || null;
  let reservation = null;

  if (
    requestedReservation &&
    (!targetReservationId || requestedReservation.id === targetReservationId)
  ) {
    reservation = requestedReservation;
  } else {
    reservation = await findActiveReservationForListing(
      resolvedListingId,
      targetReservationId,
      [RESERVATION_STATUS.RESERVED, 'confirmed']
    );
  }

  if (!reservation?.id) {
    throw new Error('No active claim request found for this listing.');
  }

  if (reservation.status === RESERVATION_STATUS.CANCELLED) {
    throw new Error('A cancelled claim request cannot be confirmed.');
  }

  if (!isPendingDonorConfirmation(reservation.status)) {
    throw new Error(
      `This claim cannot be confirmed in its current state (${reservation.status}).`
    );
  }

  // Update ONLY this specific active claim request document
  await updateDoc(doc(db, COLLECTIONS.RESERVATIONS, reservation.id), {
    status: RESERVATION_STATUS.ON_DELIVERY,
    pickupConfirmed: true,
    donorId: donorUser.uid,
    pickupConfirmedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await updateFoodListingStatus(resolvedListingId, LISTING_STATUS.ON_DELIVERY, {
    extraFields: {
      activeReservationId: reservation.id,
      pickupConfirmedAt: serverTimestamp(),
    },
  });

  const claimantId = reservation.claimantId || listingData.claimedById || null;
  if (claimantId) {
    try {
      await createNotification({
        userId: claimantId,
        type: 'reservation',
        listingId: resolvedListingId,
        reservationId: reservation.id,
        title: `Pickup confirmed — onDelivery`,
        message: `${listingData.donorName || 'The donor'} confirmed your pickup for "${listingData.title}". Open My Claimed Pickups to use Get Directions and navigate to the pickup location.`,
      });
    } catch (err) {
      console.warn('Unable to send pickup confirmation notification:', err?.message || err);
    }
  }

  return {
    listingId: resolvedListingId,
    reservationId: reservation.id,
    status: LISTING_STATUS.ON_DELIVERY,
    title: listingData.title,
    pickupAddress: listingData.pickupAddress || reservation.pickupAddress || '',
    neighborhood: listingData.neighborhood || reservation.neighborhood || '',
    coordinates: listingData.coordinates || reservation.coordinates || null,
  };
}

/**
 * Cancel / Decline a Reserved claim before pickup confirmation:
 * Marks ONLY that specific claim request Cancelled and reopens the listing as Available.
 * Previous cancelled requests remain untouched permanently.
 */
export async function cancelReservedClaim({ reservationId = null, listingId = null, actorUser }) {
  if (!actorUser?.uid) {
    throw new Error('Please sign in to cancel this claim.');
  }

  let resolvedListingId = listingId;
  let requestedReservation = null;

  if (reservationId) {
    const resSnap = await getDoc(doc(db, COLLECTIONS.RESERVATIONS, reservationId));
    if (resSnap.exists()) {
      requestedReservation = normalizeReservationDoc(resSnap);
      if (!resolvedListingId) resolvedListingId = requestedReservation.listingId;
    }
  }

  if (!resolvedListingId) {
    throw new Error('Food listing not found.');
  }

  const listingSnap = await getDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId));
  if (!listingSnap.exists()) {
    throw new Error('Food listing not found.');
  }

  const listingData = listingSnap.data();

  if (
    listingData.activeReservationId &&
    reservationId &&
    listingData.activeReservationId !== reservationId
  ) {
    throw new Error('This claim request is no longer active.');
  }

  const targetReservationId = reservationId || listingData.activeReservationId || null;
  let reservation = null;

  if (
    requestedReservation &&
    (!targetReservationId || requestedReservation.id === targetReservationId)
  ) {
    reservation = requestedReservation;
  } else {
    reservation = await findActiveReservationForListing(
      resolvedListingId,
      targetReservationId,
      [RESERVATION_STATUS.RESERVED, 'confirmed']
    );
  }

  if (!reservation?.id) {
    throw new Error('No active claim request found to cancel.');
  }

  if (reservation.status === RESERVATION_STATUS.CANCELLED) {
    throw new Error('This claim request is already cancelled.');
  }

  if (!isPendingDonorConfirmation(reservation.status)) {
    throw new Error(
      'Only Reserved claims awaiting pickup confirmation can be cancelled or declined.'
    );
  }

  const isDonor = listingData.donorId === actorUser.uid;
  const isClaimant =
    reservation.claimantId === actorUser.uid ||
    listingData.claimedById === actorUser.uid;

  if (!isDonor && !isClaimant) {
    throw new Error('You do not have permission to cancel this claim.');
  }

  if (listingData.status !== LISTING_STATUS.RESERVED) {
    throw new Error(
      'Only Reserved claims awaiting pickup confirmation can be released or declined.'
    );
  }

  // Mark ONLY this specific claim request Cancelled permanently
  await updateDoc(doc(db, COLLECTIONS.RESERVATIONS, reservation.id), {
    status: RESERVATION_STATUS.CANCELLED,
    cancelledAt: serverTimestamp(),
    cancelledBy: actorUser.uid,
    updatedAt: serverTimestamp(),
  });

  // Reopen listing as Available with activeReservationId cleared for the next unique claim
  await updateFoodListingStatus(resolvedListingId, LISTING_STATUS.AVAILABLE, {
    extraFields: {
      activeReservationId: null,
      claimedById: null,
      claimedByName: null,
      pickupCode: null,
    },
  });

  const targetUserId = isDonor
    ? reservation.claimantId || listingData.claimedById
    : listingData.donorId;

  if (targetUserId && targetUserId !== actorUser.uid) {
    try {
      await createNotification({
        userId: targetUserId,
        type: 'reservation',
        listingId: resolvedListingId,
        reservationId: reservation.id,
        title: isDonor
          ? `Pickup request declined for ${listingData.title}`
          : `Claim cancelled for ${listingData.title}`,
        message: isDonor
          ? `${listingData.donorName || 'The donor'} declined the pickup request. The listing has been reopened.`
          : `${reservation.claimantName || 'The claimant'} cancelled their claim. Your listing is Available again.`,
      });
    } catch {
      // Non-blocking notification
    }
  }

  return {
    listingId: resolvedListingId,
    reservationId: reservation.id,
    status: LISTING_STATUS.AVAILABLE,
  };
}

/**
 * Step 5 – Delivery Completion:
 * Claimant marks ONLY the currently active onDelivery claim request as Completed ->
 * donor listing updates to Delivered. Previous cancelled requests remain Cancelled.
 */
export async function completeDeliveryByClaimant({
  reservationId = null,
  listingId = null,
  claimantUser,
}) {
  if (!claimantUser?.uid) {
    throw new Error('Please sign in to complete delivery.');
  }

  let requestedReservation = null;
  let resolvedListingId = listingId;

  if (reservationId) {
    const resSnap = await getDoc(doc(db, COLLECTIONS.RESERVATIONS, reservationId));
    if (resSnap.exists()) {
      requestedReservation = normalizeReservationDoc(resSnap);
      if (!resolvedListingId) resolvedListingId = requestedReservation.listingId;
    }
  }

  if (!resolvedListingId) {
    throw new Error('Associated food listing could not be found.');
  }

  const listingSnap = await getDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId));
  if (!listingSnap.exists()) {
    throw new Error('Food listing not found.');
  }

  const listingData = listingSnap.data();

  if (
    listingData.activeReservationId &&
    reservationId &&
    listingData.activeReservationId !== reservationId
  ) {
    throw new Error('Only the currently active claim request can be marked as Completed.');
  }

  const targetReservationId = listingData.activeReservationId || reservationId || null;
  let reservation = null;

  if (
    requestedReservation &&
    (!targetReservationId || requestedReservation.id === targetReservationId)
  ) {
    reservation = requestedReservation;
  } else {
    reservation = await findActiveReservationForListing(
      resolvedListingId,
      targetReservationId,
      [RESERVATION_STATUS.ON_DELIVERY]
    );
  }

  if (!reservation?.id) {
    throw new Error('No active delivery request found for this listing.');
  }

  if (reservation.status === RESERVATION_STATUS.CANCELLED) {
    throw new Error('A cancelled claim request cannot be marked as Completed.');
  }

  const effectiveClaimantId = reservation.claimantId || listingData.claimedById;
  if (effectiveClaimantId !== claimantUser.uid) {
    throw new Error('Only the claimant can mark this delivery as Completed.');
  }

  if (listingData.status !== LISTING_STATUS.ON_DELIVERY) {
    throw new Error(
      `Delivery can only be marked Completed while status is onDelivery (current status: ${listingData.status}).`
    );
  }

  if (reservation.status !== RESERVATION_STATUS.ON_DELIVERY) {
    throw new Error(
      `Reservation must be in onDelivery status before completion (current status: ${reservation.status}).`
    );
  }

  // Update ONLY this specific active claim request document
  await updateDoc(doc(db, COLLECTIONS.RESERVATIONS, reservation.id), {
    status: RESERVATION_STATUS.COMPLETED,
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await updateFoodListingStatus(resolvedListingId, LISTING_STATUS.DELIVERED, {
    extraFields: {
      activeReservationId: reservation.id,
      completedReservationId: reservation.id,
      deliveredAt: serverTimestamp(),
    },
  });

  if (listingData.donorId) {
    try {
      await createNotification({
        userId: listingData.donorId,
        type: 'reservation',
        listingId: resolvedListingId,
        reservationId: reservation.id,
        title: `Delivery completed — ${listingData.title}`,
        message: `${reservation.claimantName || listingData.claimedByName || 'The claimant'} marked delivery as Completed. Your listing status is now Delivered.`,
      });
    } catch (err) {
      console.warn('Unable to notify donor of delivery completion:', err?.message || err);
    }
  }

  return {
    listingId: resolvedListingId,
    reservationId: reservation.id,
    reservationStatus: RESERVATION_STATUS.COMPLETED,
    listingStatus: LISTING_STATUS.DELIVERED,
  };
}
