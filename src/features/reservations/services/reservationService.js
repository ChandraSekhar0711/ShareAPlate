import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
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
 * Eligible user claims an available listing -> listing becomes Reserved -> donor is notified.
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

  const firestorePayload = {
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
  };

  const docRef = await addDoc(collection(db, COLLECTIONS.RESERVATIONS), {
    ...firestorePayload,
    createdAt: serverTimestamp(),
  });

  await updateFoodListingStatus(listing.id, LISTING_STATUS.RESERVED, {
    extraFields: {
      activeReservationId: docRef.id,
      claimedById: user.uid,
      claimedByName: claimantName,
      pickupCode,
    },
  });

  // Notify the donor that someone claimed their listing
  if (donorId) {
    try {
      await createNotification({
        userId: donorId,
        type: 'reservation',
        listingId: String(listing.id),
        reservationId: docRef.id,
        title: `New claim request for ${listingTitle}`,
        message: `${claimantName} claimed your listing (Pickup code ${pickupCode}). Review and confirm pickup to start delivery.`,
      });
    } catch (err) {
      console.warn('Unable to send claim notification to donor:', err?.message || err);
    }
  }

  return {
    id: docRef.id,
    ...firestorePayload,
    createdAt: new Date().toISOString(),
  };
}

async function findActiveReservationForListing(listingId, preferredReservationId = null) {
  if (preferredReservationId) {
    const snap = await getDoc(doc(db, COLLECTIONS.RESERVATIONS, preferredReservationId));
    if (snap.exists()) {
      return normalizeReservationDoc(snap);
    }
  }

  if (!listingId) return null;

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('listingId', '==', listingId),
    limit(20)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;

  const docs = snap.docs
    .map(normalizeReservationDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    docs.find(
      (item) =>
        isPendingDonorConfirmation(item.status) ||
        item.status === RESERVATION_STATUS.ON_DELIVERY
    ) ||
    docs[0] ||
    null
  );
}

/**
 * Step 3 & Step 4 – Pickup Confirmation & Delivery in Progress:
 * Donor accepts and confirms pickup -> both listing and reservation update to onDelivery -> claimant is notified.
 */
export async function confirmPickupByDonor({ reservationId = null, listingId = null, donorUser }) {
  if (!donorUser?.uid) {
    throw new Error('Please sign in to confirm pickup.');
  }

  let resolvedListingId = listingId;
  let reservation = null;

  if (reservationId) {
    const resSnap = await getDoc(doc(db, COLLECTIONS.RESERVATIONS, reservationId));
    if (resSnap.exists()) {
      reservation = normalizeReservationDoc(resSnap);
      if (!resolvedListingId) {
        resolvedListingId = reservation.listingId;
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

  if (!reservation) {
    reservation = await findActiveReservationForListing(
      resolvedListingId,
      listingData.activeReservationId || null
    );
  }

  if (reservation && !isPendingDonorConfirmation(reservation.status)) {
    throw new Error(
      `This claim cannot be confirmed in its current state (${reservation.status}).`
    );
  }

  await updateFoodListingStatus(resolvedListingId, LISTING_STATUS.ON_DELIVERY, {
    extraFields: {
      pickupConfirmedAt: serverTimestamp(),
    },
  });

  if (reservation?.id) {
    await updateDoc(doc(db, COLLECTIONS.RESERVATIONS, reservation.id), {
      status: RESERVATION_STATUS.ON_DELIVERY,
      donorId: donorUser.uid,
      pickupConfirmedAt: serverTimestamp(),
    });
  }

  const claimantId = reservation?.claimantId || listingData.claimedById || null;
  if (claimantId) {
    try {
      await createNotification({
        userId: claimantId,
        type: 'reservation',
        listingId: resolvedListingId,
        reservationId: reservation?.id || null,
        title: `Pickup confirmed — onDelivery`,
        message: `${listingData.donorName || 'The donor'} confirmed pickup for "${listingData.title}". Delivery is now in progress (onDelivery).`,
      });
    } catch (err) {
      console.warn('Unable to send pickup confirmation notification:', err?.message || err);
    }
  }

  return {
    listingId: resolvedListingId,
    reservationId: reservation?.id || null,
    status: LISTING_STATUS.ON_DELIVERY,
    title: listingData.title,
    pickupAddress: listingData.pickupAddress || reservation?.pickupAddress || '',
    neighborhood: listingData.neighborhood || reservation?.neighborhood || '',
    coordinates: listingData.coordinates || reservation?.coordinates || null,
  };
}

/**
 * Cancel / Decline a Reserved claim before pickup confirmation:
 * Returns listing to Available and marks reservation Cancelled.
 */
export async function cancelReservedClaim({ reservationId = null, listingId = null, actorUser }) {
  if (!actorUser?.uid) {
    throw new Error('Please sign in to cancel this claim.');
  }

  let resolvedListingId = listingId;
  let reservation = null;

  if (reservationId) {
    const resSnap = await getDoc(doc(db, COLLECTIONS.RESERVATIONS, reservationId));
    if (resSnap.exists()) {
      reservation = normalizeReservationDoc(resSnap);
      if (!resolvedListingId) resolvedListingId = reservation.listingId;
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
  if (!reservation) {
    reservation = await findActiveReservationForListing(
      resolvedListingId,
      listingData.activeReservationId || null
    );
  }

  const isDonor = listingData.donorId === actorUser.uid;
  const isClaimant =
    reservation?.claimantId === actorUser.uid ||
    listingData.claimedById === actorUser.uid;

  if (!isDonor && !isClaimant) {
    throw new Error('You do not have permission to cancel this claim.');
  }

  if (listingData.status !== LISTING_STATUS.RESERVED) {
    throw new Error(
      'Only Reserved claims awaiting pickup confirmation can be released or declined.'
    );
  }

  if (reservation?.id) {
    await updateDoc(doc(db, COLLECTIONS.RESERVATIONS, reservation.id), {
      status: RESERVATION_STATUS.CANCELLED,
    });
  }

  await updateFoodListingStatus(resolvedListingId, LISTING_STATUS.AVAILABLE, {
    extraFields: {
      activeReservationId: null,
      claimedById: null,
      claimedByName: null,
      pickupCode: null,
    },
  });

  const targetUserId = isDonor
    ? reservation?.claimantId || listingData.claimedById
    : listingData.donorId;

  if (targetUserId && targetUserId !== actorUser.uid) {
    try {
      await createNotification({
        userId: targetUserId,
        type: 'reservation',
        listingId: resolvedListingId,
        reservationId: reservation?.id || null,
        title: isDonor
          ? `Pickup request declined for ${listingData.title}`
          : `Claim released for ${listingData.title}`,
        message: isDonor
          ? `${listingData.donorName || 'The donor'} declined the pickup request. The listing has been reopened.`
          : `${reservation?.claimantName || 'The claimant'} released their claim. Your listing is Available again.`,
      });
    } catch {
      // Non-blocking notification
    }
  }

  return {
    listingId: resolvedListingId,
    reservationId: reservation?.id || null,
    status: LISTING_STATUS.AVAILABLE,
  };
}

/**
 * Step 5 – Delivery Completion:
 * Claimant marks delivery as Completed -> reservation becomes Completed -> donor listing becomes Delivered.
 */
export async function completeDeliveryByClaimant({
  reservationId = null,
  listingId = null,
  claimantUser,
}) {
  if (!claimantUser?.uid) {
    throw new Error('Please sign in to complete delivery.');
  }

  let reservation = null;
  let resolvedListingId = listingId;

  if (reservationId) {
    const resSnap = await getDoc(doc(db, COLLECTIONS.RESERVATIONS, reservationId));
    if (resSnap.exists()) {
      reservation = normalizeReservationDoc(resSnap);
      if (!resolvedListingId) resolvedListingId = reservation.listingId;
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

  if (!reservation) {
    reservation = await findActiveReservationForListing(
      resolvedListingId,
      listingData.activeReservationId || null
    );
  }

  const effectiveClaimantId = reservation?.claimantId || listingData.claimedById;
  if (effectiveClaimantId !== claimantUser.uid) {
    throw new Error('Only the claimant can mark this delivery as Completed.');
  }

  if (listingData.status !== LISTING_STATUS.ON_DELIVERY) {
    throw new Error(
      `Delivery can only be marked Completed while status is onDelivery (current status: ${listingData.status}).`
    );
  }

  if (reservation && reservation.status !== RESERVATION_STATUS.ON_DELIVERY) {
    throw new Error(
      `Reservation must be in onDelivery status before completion (current status: ${reservation.status}).`
    );
  }

  if (reservation?.id) {
    await updateDoc(doc(db, COLLECTIONS.RESERVATIONS, reservation.id), {
      status: RESERVATION_STATUS.COMPLETED,
      completedAt: serverTimestamp(),
    });
  }

  await updateFoodListingStatus(resolvedListingId, LISTING_STATUS.DELIVERED, {
    extraFields: {
      deliveredAt: serverTimestamp(),
    },
  });

  if (listingData.donorId) {
    try {
      await createNotification({
        userId: listingData.donorId,
        type: 'reservation',
        listingId: resolvedListingId,
        reservationId: reservation?.id || null,
        title: `Delivery completed — ${listingData.title}`,
        message: `${reservation?.claimantName || listingData.claimedByName || 'The claimant'} marked delivery as Completed. Your listing status is now Delivered.`,
      });
    } catch (err) {
      console.warn('Unable to notify donor of delivery completion:', err?.message || err);
    }
  }

  return {
    listingId: resolvedListingId,
    reservationId: reservation?.id || null,
    reservationStatus: RESERVATION_STATUS.COMPLETED,
    listingStatus: LISTING_STATUS.DELIVERED,
  };
}
