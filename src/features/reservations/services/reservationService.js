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
import { LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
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

export async function claimFoodListing(listing, user) {
  if (!user?.uid) {
    throw new Error('Please sign in to claim a pickup.');
  }

  if (listing?.donorId && listing.donorId === user.uid) {
    throw new Error('You cannot claim your own food listing.');
  }

  const pickupCode = `SAP-${Math.floor(100 + Math.random() * 900)}`;
  const firestorePayload = {
    listingId: String(listing.id),
    listingTitle: String(listing.title || 'Community Meal'),
    donorName: String(listing.donorName || 'Community Donor'),
    claimantId: user.uid,
    claimantName:
      user.displayName || user.email?.split('@')[0] || 'Neighborhood Member',
    pickupCode,
    pickupAddress: String(listing.pickupAddress || '').trim(),
    neighborhood: String(listing.neighborhood || '').trim(),
    coordinates:
      listing.coordinates &&
      typeof listing.coordinates.lat === 'number' &&
      typeof listing.coordinates.lng === 'number'
        ? { lat: listing.coordinates.lat, lng: listing.coordinates.lng }
        : null,
    status: 'confirmed',
  };

  const docRef = await addDoc(collection(db, COLLECTIONS.RESERVATIONS), {
    ...firestorePayload,
    createdAt: serverTimestamp(),
  });

  await updateFoodListingStatus(listing.id, LISTING_STATUS.RESERVED);

  try {
    await createNotification({
      userId: user.uid,
      type: 'reservation',
      title: `Pickup confirmed for ${firestorePayload.listingTitle}`,
      message: `${firestorePayload.donorName} confirmed your pickup code ${pickupCode}.`,
    });
  } catch {
    // Non-blocking notification
  }

  return {
    id: docRef.id,
    ...firestorePayload,
    createdAt: new Date().toISOString(),
  };
}

export async function updateReservationStatus(
  reservationId,
  status,
  explicitListingId = null
) {
  if (!reservationId) return null;

  const resRef = doc(db, COLLECTIONS.RESERVATIONS, reservationId);
  let listingId = explicitListingId || null;

  if (!listingId) {
    try {
      const snap = await getDoc(resRef);
      if (snap.exists()) {
        listingId = snap.data()?.listingId || null;
      }
    } catch {
      // Proceed with reservation status update
    }
  }

  await updateDoc(resRef, { status });

  if (listingId) {
    if (status === 'picked_up') {
      await updateFoodListingStatus(listingId, LISTING_STATUS.COMPLETED);
    } else if (status === 'cancelled') {
      await updateFoodListingStatus(listingId, LISTING_STATUS.AVAILABLE);
    }
  }

  return { id: reservationId, status, listingId };
}
