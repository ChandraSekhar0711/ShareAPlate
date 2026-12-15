import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import { updateFoodListingStatus } from '@/features/food-listings/services/foodService';
import { LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';

const STORAGE_KEY = 'shareaplate_reservations_v1';

const INITIAL_RESERVATIONS = [
  {
    id: 'res-1',
    listingId: 'listing-4',
    listingTitle: 'Community Kitchen Vegetable Curry Trays',
    donorName: 'Community Harvest Kitchen',
    neighborhood: 'Riverside',
    claimantId: 'local-user',
    claimantName: 'Neighborhood Member',
    status: 'confirmed',
    pickupCode: 'SAP-482',
    createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
  },
];

function readReservations() {
  if (typeof window === 'undefined') return INITIAL_RESERVATIONS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_RESERVATIONS));
      return INITIAL_RESERVATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_RESERVATIONS;
  }
}

function writeReservations(items) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage error
  }
}

export async function fetchReservations() {
  return readReservations();
}

export async function claimFoodListing(listing, user) {
  if (user?.uid && listing?.donorId && listing.donorId === user.uid) {
    throw new Error('You cannot claim your own food listing.');
  }

  const pickupCode = `SAP-${Math.floor(100 + Math.random() * 900)}`;
  const reservation = {
    id: `res-${Date.now()}`,
    listingId: listing.id,
    listingTitle: listing.title,
    donorName: listing.donorName,
    neighborhood: listing.neighborhood,
    claimantId: user?.uid || 'local-user',
    claimantName: user?.displayName || user?.email?.split('@')[0] || 'Neighborhood Member',
    status: 'confirmed',
    pickupCode,
    createdAt: new Date().toISOString(),
  };

  try {
    if (user?.uid) {
      await addDoc(collection(db, COLLECTIONS.RESERVATIONS), {
        ...reservation,
        createdAt: serverTimestamp(),
      });
    }
  } catch {
    // Local fallback
  }

  await updateFoodListingStatus(listing.id, LISTING_STATUS.RESERVED);
  const next = [reservation, ...readReservations()];
  writeReservations(next);
  return reservation;
}

export async function updateReservationStatus(reservationId, status) {
  const current = readReservations();
  const target = current.find((item) => item.id === reservationId);
  const next = current.map((item) =>
    item.id === reservationId ? { ...item, status } : item
  );
  writeReservations(next);

  if (target) {
    if (status === 'picked_up') {
      await updateFoodListingStatus(target.listingId, LISTING_STATUS.COMPLETED);
    } else if (status === 'cancelled') {
      await updateFoodListingStatus(target.listingId, LISTING_STATUS.AVAILABLE);
    }
  }
  return next;
}
