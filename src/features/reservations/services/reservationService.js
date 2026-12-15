import {
  addDoc,
  collection,
  doc,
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
  const local = readReservations();
  if (!user?.uid) return local;

  try {
    const q = query(
      collection(db, COLLECTIONS.RESERVATIONS),
      where('claimantId', '==', user.uid),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return local;

    const remote = snap.docs
      .map(normalizeReservationDoc)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return [...remote, ...local.filter((l) => !remote.some((r) => r.id === l.id))];
  } catch {
    return local;
  }
}

export function subscribeReservations(userId, onData, onError) {
  if (!userId) {
    onData(readReservations());
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('claimantId', '==', userId),
    limit(50)
  );

  return onSnapshot(
    q,
    (snap) => {
      const local = readReservations();
      if (snap.empty) {
        onData(local);
        return;
      }
      const remote = snap.docs
        .map(normalizeReservationDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const merged = [
        ...remote,
        ...local.filter((l) => !remote.some((r) => r.id === l.id)),
      ];
      onData(merged);
    },
    (err) => {
      onData(readReservations());
      if (onError) onError(err);
    }
  );
}

export async function claimFoodListing(listing, user) {
  if (user?.uid && listing?.donorId && listing.donorId === user.uid) {
    throw new Error('You cannot claim your own food listing.');
  }

  const pickupCode = `SAP-${Math.floor(100 + Math.random() * 900)}`;
  const firestorePayload = {
    listingId: String(listing.id),
    listingTitle: String(listing.title || 'Community Meal'),
    donorName: String(listing.donorName || 'Community Donor'),
    claimantId: user?.uid || 'local-user',
    claimantName:
      user?.displayName || user?.email?.split('@')[0] || 'Neighborhood Member',
    pickupCode,
    status: 'confirmed',
  };

  let createdId = `res-${Date.now()}`;
  try {
    if (user?.uid) {
      const docRef = await addDoc(collection(db, COLLECTIONS.RESERVATIONS), {
        ...firestorePayload,
        createdAt: serverTimestamp(),
      });
      createdId = docRef.id;

      await createNotification({
        userId: user.uid,
        type: 'reservation',
        title: `Pickup confirmed for ${firestorePayload.listingTitle}`,
        message: `${firestorePayload.donorName} confirmed your pickup code ${pickupCode}.`,
      });
    }
  } catch {
    // Local fallback
  }

  const reservation = {
    id: createdId,
    ...firestorePayload,
    neighborhood: listing.neighborhood || '',
    createdAt: new Date().toISOString(),
  };

  await updateFoodListingStatus(listing.id, LISTING_STATUS.RESERVED);
  const next = [reservation, ...readReservations()];
  writeReservations(next);
  return reservation;
}

export async function updateReservationStatus(reservationId, status) {
  try {
    await updateDoc(doc(db, COLLECTIONS.RESERVATIONS, reservationId), { status });
  } catch {
    // Update local copy regardless
  }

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
