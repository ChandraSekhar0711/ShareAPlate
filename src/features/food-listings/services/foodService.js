import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  endAt,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  startAt,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import {
  encodeGeohash,
  getGeohashSearchPrefixes,
} from '@/features/discovery/services/geohashService';
import { calculateDistanceKm } from '@/features/discovery/utils/distanceCalculator';
import {
  canTransitionListingStatus,
  getListingStatusLabel,
  LISTING_STATUS,
} from '../constants/foodCategories';

function toIsoDate(value) {
  if (!value) return new Date().toISOString();
  if (typeof value?.toDate === 'function') {
    return value.toDate().toISOString();
  }
  if (typeof value === 'number') {
    return new Date(value).toISOString();
  }
  return String(value);
}

function normalizeListingDoc(item) {
  const data = item.data();
  return {
    id: item.id,
    ...data,
    createdAt: toIsoDate(data.createdAt),
  };
}

function sortByNewest(items) {
  return [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function fetchFoodListings() {
  const q = query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(200));
  const snap = await getDocs(q);
  if (snap.empty) return [];
  return sortByNewest(snap.docs.map(normalizeListingDoc));
}

export async function fetchNearbyAvailableListings(userLocation, radiusKm = 7) {
  if (
    !userLocation ||
    typeof userLocation.lat !== 'number' ||
    typeof userLocation.lng !== 'number'
  ) {
    return [];
  }

  const prefixes = getGeohashSearchPrefixes(
    userLocation.lat,
    userLocation.lng,
    radiusKm
  );
  if (!prefixes.length) return [];

  const snapshots = await Promise.all(
    prefixes.map((prefix) =>
      getDocs(
        query(
          collection(db, COLLECTIONS.FOOD_LISTINGS),
          orderBy('geohash'),
          startAt(prefix),
          endAt(`${prefix}\uf8ff`),
          limit(80)
        )
      )
    )
  );

  const deduped = new Map();
  snapshots.forEach((snap) => {
    snap.docs.forEach((docSnap) => {
      if (!deduped.has(docSnap.id)) {
        deduped.set(docSnap.id, normalizeListingDoc(docSnap));
      }
    });
  });

  const nearby = [];
  deduped.forEach((listing) => {
    if (listing.status !== LISTING_STATUS.AVAILABLE) return;
    const coords = listing.coordinates;
    if (
      !coords ||
      typeof coords.lat !== 'number' ||
      typeof coords.lng !== 'number'
    ) {
      return;
    }

    const distanceKm = calculateDistanceKm(userLocation, coords);
    if (distanceKm === null || distanceKm > radiusKm) return;

    nearby.push({
      ...listing,
      distanceKm,
    });
  });

  return nearby.sort((a, b) => {
    if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

export async function fetchListingsByDonor(donorId) {
  if (!donorId) return [];
  const q = query(
    collection(db, COLLECTIONS.FOOD_LISTINGS),
    where('donorId', '==', donorId),
    limit(100)
  );
  const snap = await getDocs(q);
  if (snap.empty) return [];
  return sortByNewest(snap.docs.map(normalizeListingDoc));
}

export function subscribeListingsByDonor(donorId, onData, onError) {
  if (!donorId) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, COLLECTIONS.FOOD_LISTINGS),
    where('donorId', '==', donorId),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      onData(sortByNewest(snap.docs.map(normalizeListingDoc)));
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to donor listings:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

export async function fetchListingsByIds(listingIds = []) {
  const uniqueIds = Array.from(new Set(listingIds.filter(Boolean)));
  if (!uniqueIds.length) return {};

  const entries = await Promise.all(
    uniqueIds.map(async (id) => {
      try {
        const snap = await getDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, id));
        if (!snap.exists()) return [id, null];
        return [id, normalizeListingDoc(snap)];
      } catch {
        return [id, null];
      }
    })
  );

  return Object.fromEntries(entries.filter(([, val]) => Boolean(val)));
}

export function subscribeFoodListings(onData, onError) {
  const q = query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      onData(sortByNewest(snap.docs.map(normalizeListingDoc)));
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to food listings:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

export async function createFoodListing(payload, currentUser) {
  if (!currentUser?.uid) {
    throw new Error('You must be signed in to post a food listing.');
  }

  const coords = {
    lat: Number(payload.coordinates?.lat) || 0,
    lng: Number(payload.coordinates?.lng) || 0,
  };
  const servings = Number(payload.servings) || 1;
  const weightLbs =
    Number(payload.weightLbs) || Math.max(1, Math.round(servings * 0.75 * 10) / 10);

  const firestoreRecord = {
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    category: String(payload.category || 'prepared-meals'),
    servings,
    weightLbs,
    bestBefore: payload.bestBefore || new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    pickupAddress: String(payload.pickupAddress || '').trim(),
    pickupInstructions: String(payload.pickupInstructions || '').trim(),
    neighborhood: String(payload.neighborhood || '').trim(),
    coordinates: coords,
    geohash: encodeGeohash(coords.lat, coords.lng, 7),
    dietaryTags: Array.isArray(payload.dietaryTags) ? payload.dietaryTags : [],
    imageUrl: payload.imageUrl || '/images/food-homemade-pasta.jpg',
    status: LISTING_STATUS.AVAILABLE,
    donorId: currentUser.uid,
    donorName:
      currentUser.displayName ||
      currentUser.email?.split('@')[0] ||
      'Neighborhood Donor',
    contactInfo: String(payload.contactInfo || currentUser.email || '').trim(),
  };

  const docRef = await addDoc(collection(db, COLLECTIONS.FOOD_LISTINGS), {
    ...firestoreRecord,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...firestoreRecord,
    createdAt: new Date().toISOString(),
  };
}

export async function updateFoodListingStatus(
  listingId,
  nextStatus,
  { extraFields = {}, skipTransitionCheck = false } = {}
) {
  if (!listingId) {
    throw new Error('Listing ID is required.');
  }

  const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, listingId);

  if (!skipTransitionCheck) {
    const snap = await getDoc(listingRef);
    if (!snap.exists()) {
      throw new Error('Food listing not found.');
    }
    const currentStatus = snap.data()?.status || LISTING_STATUS.AVAILABLE;
    if (!canTransitionListingStatus(currentStatus, nextStatus)) {
      throw new Error(
        `Invalid status transition from "${getListingStatusLabel(currentStatus)}" to "${getListingStatusLabel(nextStatus)}".`
      );
    }
  }

  await updateDoc(listingRef, {
    status: nextStatus,
    ...extraFields,
  });
}

export async function deleteFoodListing(listingId) {
  if (!listingId) return;
  await deleteDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, listingId));
}
