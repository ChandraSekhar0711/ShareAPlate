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
  Timestamp,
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
  clampSearchRadiusKm,
  DEFAULT_SEARCH_RADIUS_KM,
} from '@/features/discovery/constants/discoveryConfig';
import {
  canTransitionListingStatus,
  getListingStatusLabel,
  LISTING_STATUS,
} from '../constants/foodCategories';
import { isValidPickupCoordinates } from '../schemas/foodSchema';
import {
  normalizeBestBeforeIso,
  parseBestBeforeMs,
} from '../utils/listingExpiry';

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

function isListingActiveForDiscovery(listing, nowMs = Date.now()) {
  if (!listing || listing.status !== LISTING_STATUS.AVAILABLE) return false;
  if (listing.activeReservationId || listing.claimedById) return false;

  const bestBeforeMs = parseBestBeforeMs(
    listing.bestBefore ?? listing.bestBeforeTimestamp
  );
  if (bestBeforeMs === null) {
    console.warn(
      '[Discovery] Skipping listing with missing or invalid bestBefore:',
      listing.id,
      listing.bestBefore ?? null
    );
    return false;
  }

  return bestBeforeMs > nowMs;
}

export async function fetchNearbyAvailableListings(
  userLocation,
  radiusKm = DEFAULT_SEARCH_RADIUS_KM
) {
  if (
    !userLocation ||
    typeof userLocation.lat !== 'number' ||
    typeof userLocation.lng !== 'number' ||
    Number.isNaN(userLocation.lat) ||
    Number.isNaN(userLocation.lng)
  ) {
    return [];
  }

  const effectiveRadiusKm = clampSearchRadiusKm(radiusKm);
  const prefixes = getGeohashSearchPrefixes(
    userLocation.lat,
    userLocation.lng,
    effectiveRadiusKm
  );
  if (!prefixes.length) return [];

  const runGeohashRangeQuery = (prefix, withStatusFilter) => {
    const constraints = withStatusFilter
      ? [
          where('status', '==', LISTING_STATUS.AVAILABLE),
          orderBy('geohash'),
          startAt(prefix),
          endAt(`${prefix}\uf8ff`),
          limit(80),
        ]
      : [
          orderBy('geohash'),
          startAt(prefix),
          endAt(`${prefix}\uf8ff`),
          limit(80),
        ];
    return getDocs(query(collection(db, COLLECTIONS.FOOD_LISTINGS), ...constraints));
  };

  let snapshots;
  try {
    snapshots = await Promise.all(
      prefixes.map((prefix) => runGeohashRangeQuery(prefix, true))
    );
  } catch (err) {
    const msg = String(err?.message || '');
    const isMissingIndex =
      err?.code === 'failed-precondition' || msg.includes('requires an index');
    if (!isMissingIndex) {
      throw err;
    }
    snapshots = await Promise.all(
      prefixes.map((prefix) => runGeohashRangeQuery(prefix, false))
    );
  }

  const deduped = new Map();
  snapshots.forEach((snap) => {
    snap.docs.forEach((docSnap) => {
      if (!deduped.has(docSnap.id)) {
        deduped.set(docSnap.id, normalizeListingDoc(docSnap));
      }
    });
  });

  const nowMs = Date.now();
  const nearby = [];
  deduped.forEach((listing) => {
    if (!isListingActiveForDiscovery(listing, nowMs)) return;

    const coords = listing.coordinates;
    if (
      !coords ||
      typeof coords.lat !== 'number' ||
      typeof coords.lng !== 'number' ||
      Number.isNaN(coords.lat) ||
      Number.isNaN(coords.lng) ||
      (coords.lat === 0 && coords.lng === 0)
    ) {
      return;
    }

    const distanceKm = calculateDistanceKm(userLocation, coords);
    if (distanceKm === null || distanceKm > effectiveRadiusKm) return;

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

  const rawLat = payload.coordinates?.lat;
  const rawLng = payload.coordinates?.lng;
  const coords = {
    lat: typeof rawLat === 'number' ? rawLat : Number(rawLat),
    lng: typeof rawLng === 'number' ? rawLng : Number(rawLng),
  };

  if (!isValidPickupCoordinates(coords)) {
    throw new Error(
      'Valid pickup coordinates are required. Please select your pickup location using GPS or neighborhood search.'
    );
  }
  const servings = Number(payload.servings) || 1;
  const weightLbs =
    Number(payload.weightLbs) || Math.max(1, Math.round(servings * 0.75 * 10) / 10);

  const bestBeforeIso = normalizeBestBeforeIso(payload.bestBefore);
  if (!bestBeforeIso || new Date(bestBeforeIso).getTime() <= Date.now()) {
    throw new Error('Best-before date and time must be a valid future timestamp.');
  }
  const bestBeforeTimestamp = Timestamp.fromDate(new Date(bestBeforeIso));

  const firestoreRecord = {
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    category: String(payload.category || 'prepared-meals'),
    servings,
    weightLbs,
    bestBefore: bestBeforeIso,
    bestBeforeTimestamp,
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
