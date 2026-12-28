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
  setDoc,
  startAt,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import {
  decodeGeohashBounds,
  encodeGeohash,
  getGeohashSearchPrefixes,
} from '@/features/discovery/services/geohashService';
import {
  calculateDistanceKm,
  formatDistanceKm,
} from '@/features/discovery/utils/distanceCalculator';
import {
  clampSearchRadiusKm,
  DEFAULT_SEARCH_RADIUS_KM,
  MAX_SEARCH_RADIUS_KM,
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
import {
  buildMonthlyHistory,
  buildPublicImpactSummary,
  isActivePublicPreviewListing,
  matchesManualLocationQuery,
  normalizeApproxGeohash,
  toGuestSafeListingPreview,
  toPublicListingPreview,
} from '../utils/publicListing';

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

function toSafePublicImageUrl(url) {
  const str = String(url || '').trim();
  if (!str || str.length > 2048) return '/images/food-homemade-pasta.jpg';
  if (str.startsWith('/') || str.startsWith('https://') || str.startsWith('http://')) {
    return str;
  }
  return '/images/food-homemade-pasta.jpg';
}

async function syncPublicListingMirror(listingId, data) {
  if (!listingId || !data) return false;
  try {
    const sanitized = toPublicListingPreview({ id: listingId, ...data }, { maskDonor: true });
    const bestBeforeIso = sanitized.bestBefore;
    const approxGeohash = normalizeApproxGeohash(
      sanitized.approxGeohash || data.geohash
    );
    const title = String(sanitized.title || 'Community Meal').trim().slice(0, 160) || 'Community Meal';
    const description =
      String(sanitized.description || 'Shared community meal').trim().slice(0, 2000) ||
      'Shared community meal';
    const neighborhood = String(sanitized.neighborhood || '').trim().slice(0, 120);
    const category = String(sanitized.category || 'prepared-meals').trim().slice(0, 64) || 'prepared-meals';
    const servings = Number(sanitized.servings) > 0 ? Number(sanitized.servings) : 1;
    const weightLbs = Number(sanitized.weightLbs) >= 0 ? Number(sanitized.weightLbs) : 0;

    const payload = {
      title,
      description,
      category,
      servings,
      weightLbs,
      neighborhood,
      dietaryTags: Array.isArray(sanitized.dietaryTags)
        ? sanitized.dietaryTags.slice(0, 12).map((t) => String(t))
        : [],
      imageUrl: toSafePublicImageUrl(sanitized.imageUrl),
      bestBefore: bestBeforeIso,
      bestBeforeTimestamp:
        data.bestBeforeTimestamp ||
        (bestBeforeIso ? Timestamp.fromDate(new Date(bestBeforeIso)) : null),
      status: sanitized.status,
      donorName: 'Community Donor',
      donorVerified: false,
      ...(approxGeohash ? { approxGeohash } : {}),
      createdAt: data.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, COLLECTIONS.PUBLIC_LISTINGS, listingId), payload, {
      merge: true,
    });
    return true;
  } catch {
    // Non-blocking mirror sync so older deployed rule sets never break primary writes
    return false;
  }
}

async function deletePublicListingMirror(listingId) {
  if (!listingId) return;
  try {
    await deleteDoc(doc(db, COLLECTIONS.PUBLIC_LISTINGS, listingId));
  } catch {
    // Non-blocking cleanup
  }
}

const GUEST_PREVIEW_CACHE_TTL_MS = 15 * 1000;
let guestPreviewCache = { timestamp: 0, promise: null };

export function invalidateGuestHomepageCache() {
  guestPreviewCache = { timestamp: 0, promise: null };
}

function sanitizeMonthlyHistory(entries = []) {
  if (!Array.isArray(entries)) return [];
  return entries.slice(-12).map((entry) => ({
    month: String(entry?.month || '').slice(0, 12),
    meals: Number(entry?.meals) || 0,
    weightLbs: Math.round((Number(entry?.weightLbs) || 0) * 10) / 10,
    weightKg: Math.round((Number(entry?.weightKg) || 0) * 10) / 10,
    co2Kg: Math.round(Number(entry?.co2Kg) || 0),
  }));
}

export async function syncPublicCommunityStats() {
  try {
    const snap = await getDocs(query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(200)));
    const docs = snap.empty ? [] : snap.docs.map(normalizeListingDoc);
    const summary = buildPublicImpactSummary(docs);
    const monthlyHistory = sanitizeMonthlyHistory(buildMonthlyHistory(docs));
    const corePayload = {
      mealsShared: Number(summary.mealsShared) || 0,
      totalListings: Number(summary.totalListings) || 0,
      completedListings: Number(summary.completedListings) || 0,
      activeNeighbors: Number(summary.activeNeighbors) || 0,
      foodRescuedLbs: Number(summary.foodRescuedLbs) || 0,
      foodRescuedKg: Number(summary.foodRescuedKg) || 0,
      co2AvoidedKg: Number(summary.co2AvoidedKg) || 0,
      availableListings: Number(summary.availableListings) || 0,
      activeNeighborhoods: Number(summary.activeNeighborhoods) || 0,
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, COLLECTIONS.PUBLIC_STATS, 'community'), {
        ...corePayload,
        monthlyHistory,
      });
    } catch (writeErr) {
      if (writeErr?.code === 'permission-denied') {
        // Fallback for projects still running the earlier 10-field public_stats rule
        await setDoc(doc(db, COLLECTIONS.PUBLIC_STATS, 'community'), corePayload);
      } else {
        throw writeErr;
      }
    }

    invalidateGuestHomepageCache();
    return { synced: true, stats: summary, monthlyHistory };
  } catch (err) {
    // Non-blocking aggregate sync so older deployed rule sets never break primary writes
    return { synced: false, code: err?.code || 'unknown' };
  }
}

export async function syncPublicListingMirrorsForUser(user, profile = null) {
  if (!user?.uid) return { synced: 0 };
  try {
    const isAdmin = profile?.role === 'admin';
    const q = isAdmin
      ? query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(100))
      : query(
          collection(db, COLLECTIONS.FOOD_LISTINGS),
          where('donorId', '==', user.uid),
          limit(100)
        );
    const snap = await getDocs(q);
    if (snap.empty) return { synced: 0 };

    const results = await Promise.all(
      snap.docs.map((docSnap) => syncPublicListingMirror(docSnap.id, docSnap.data()))
    );
    const syncedCount = results.filter(Boolean).length;
    if (syncedCount > 0) invalidateGuestHomepageCache();
    return { synced: syncedCount };
  } catch {
    return { synced: 0 };
  }
}

/**
 * Fetches explicitly sanitized preview data and whole aggregate community metrics
 * for unauthenticated visitors:
 * 1) Prefers trusted server endpoint (/api/public/preview) when Admin SDK is configured.
 * 2) Otherwise reads aggregate-only `public_stats/community` + sanitized `public_listings`.
 * 3) Falls back cleanly to projecting `food_listings` (stripping all private fields)
 *    only while a project has not yet migrated or deployed strict rules.
 */
export async function fetchGuestHomepageData() {
  const now = Date.now();
  if (
    guestPreviewCache.promise &&
    now - guestPreviewCache.timestamp < GUEST_PREVIEW_CACHE_TTL_MS
  ) {
    return guestPreviewCache.promise;
  }

  const requestPromise = (async () => {
    try {
      const res = await fetch('/api/public/preview', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.configured) {
          return {
            available: true,
            reason: null,
            previewListing: data.previewListing
              ? toPublicListingPreview(data.previewListing)
              : null,
            stats: data.stats || buildPublicImpactSummary([]),
            monthlyHistory: Array.isArray(data.monthlyHistory)
              ? data.monthlyHistory
              : [],
          };
        }
      }
    } catch {
      // Continue to public Firestore projection
    }

    let publicStatsDoc = null;
    let publicStatsHistory = [];
    let publicStatsPermDenied = false;
    let publicListingsPermDenied = false;

    try {
      const statsSnap = await getDoc(doc(db, COLLECTIONS.PUBLIC_STATS, 'community'));
      if (statsSnap.exists()) {
        const raw = statsSnap.data() || {};
        publicStatsDoc = {
          mealsShared: Number(raw.mealsShared) || 0,
          totalListings: Number(raw.totalListings) || 0,
          completedListings: Number(raw.completedListings) || 0,
          activeNeighbors: Number(raw.activeNeighbors) || 0,
          foodRescuedLbs: Number(raw.foodRescuedLbs) || 0,
          foodRescuedKg: Number(raw.foodRescuedKg) || 0,
          co2AvoidedKg: Number(raw.co2AvoidedKg) || 0,
          availableListings: Number(raw.availableListings) || 0,
          activeNeighborhoods: Number(raw.activeNeighborhoods) || 0,
        };
        if (Array.isArray(raw.monthlyHistory) && raw.monthlyHistory.length > 0) {
          publicStatsHistory = sanitizeMonthlyHistory(raw.monthlyHistory);
        }
      }
    } catch (err) {
      if (err?.code === 'permission-denied') publicStatsPermDenied = true;
    }

    try {
      const q = query(collection(db, COLLECTIONS.PUBLIC_LISTINGS), limit(100));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const docs = sortByNewest(snap.docs.map(normalizeListingDoc));
        const activeRaw = docs.find((item) => isActivePublicPreviewListing(item));
        return {
          available: true,
          reason: null,
          previewListing: activeRaw ? toPublicListingPreview(activeRaw) : null,
          stats: publicStatsDoc || buildPublicImpactSummary(docs),
          monthlyHistory:
            publicStatsHistory.length > 0
              ? publicStatsHistory
              : buildMonthlyHistory(docs),
        };
      }
    } catch (err) {
      if (err?.code === 'permission-denied') publicListingsPermDenied = true;
    }

    if (publicStatsDoc) {
      return {
        available: true,
        reason: null,
        previewListing: null,
        stats: publicStatsDoc,
        monthlyHistory: publicStatsHistory,
      };
    }

    try {
      const q = query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(100));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const rawDocs = sortByNewest(snap.docs.map(normalizeListingDoc));
        const activeRaw = rawDocs.find((item) => isActivePublicPreviewListing(item));
        return {
          available: true,
          reason: null,
          previewListing: activeRaw ? toPublicListingPreview(activeRaw) : null,
          stats: buildPublicImpactSummary(rawDocs),
          monthlyHistory: buildMonthlyHistory(rawDocs),
        };
      }
    } catch {
      // Expected permission-denied once hardened Firestore rules block guest reads on food_listings
    }

    return {
      available: false,
      reason:
        publicStatsPermDenied && publicListingsPermDenied
          ? 'permission-denied'
          : 'not-synced',
      previewListing: null,
      stats: buildPublicImpactSummary([]),
      monthlyHistory: [],
    };
  })();

  guestPreviewCache = { timestamp: now, promise: requestPromise };
  requestPromise.catch(() => {
    if (guestPreviewCache.promise === requestPromise) {
      guestPreviewCache = { timestamp: 0, promise: null };
    }
  });
  return requestPromise;
}

function getValidCoords(point) {
  if (!point) return null;
  const lat = Number(point.lat);
  const lng = Number(point.lng);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180 ||
    (lat === 0 && lng === 0)
  ) {
    return null;
  }
  return { lat, lng };
}

function selectClosestGuestListing(
  docs,
  { coords, city = '', area = '', pinCode = '', radiusKm = MAX_SEARCH_RADIUS_KM }
) {
  const nowMs = Date.now();
  const active = (Array.isArray(docs) ? docs : []).filter((item) =>
    isActivePublicPreviewListing(item, nowMs)
  );

  if (coords) {
    const candidates = [];
    for (const item of active) {
      const exactCoords = getValidCoords(item.coordinates);
      let distanceKm = null;
      let withinRadius = false;

      if (exactCoords) {
        distanceKm = calculateDistanceKm(coords, exactCoords);
        withinRadius = distanceKm !== null && distanceKm <= radiusKm;
      } else {
        const coarseHash = normalizeApproxGeohash(item.approxGeohash || item.geohash);
        const bounds = coarseHash ? decodeGeohashBounds(coarseHash) : null;
        if (bounds) {
          const closestLat = Math.min(Math.max(coords.lat, bounds.minLat), bounds.maxLat);
          const closestLng = Math.min(Math.max(coords.lng, bounds.minLng), bounds.maxLng);
          const cellEdgeDist = calculateDistanceKm(coords, {
            lat: closestLat,
            lng: closestLng,
          });
          distanceKm = calculateDistanceKm(coords, {
            lat: bounds.lat,
            lng: bounds.lng,
          });
          withinRadius = cellEdgeDist !== null && cellEdgeDist <= radiusKm;
        }
      }

      if (withinRadius && distanceKm !== null) {
        candidates.push({ item, dist: distanceKm });
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => {
        if (a.dist !== b.dist) return a.dist - b.dist;
        return new Date(b.item.createdAt) - new Date(a.item.createdAt);
      });
      const approxDist = Math.max(0.2, Math.round(candidates[0].dist * 10) / 10);
      const preview = toGuestSafeListingPreview(candidates[0].item);
      delete preview.approxGeohash;
      return {
        listing: preview,
        distanceKm: approxDist,
        distanceLabel: `~${formatDistanceKm(approxDist)} away`,
        matchType: 'coordinates',
      };
    }
  }

  if (city || area || pinCode) {
    const matches = active
      .filter((item) => matchesManualLocationQuery(item, { city, area, pinCode }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (matches.length > 0) {
      const preview = toGuestSafeListingPreview(matches[0]);
      delete preview.approxGeohash;
      return {
        listing: preview,
        distanceKm: null,
        distanceLabel: 'In your area',
        matchType: 'neighborhood',
      };
    }
  }

  return {
    listing: null,
    distanceKm: null,
    distanceLabel: null,
    matchType: null,
  };
}

/**
 * Discovers at most ONE publicly safe nearby food listing for unauthenticated guests.
 * Visitor coordinates are sent only in memory via POST (never in URLs or browser storage).
 */
export async function fetchGuestNearbyListing({
  coords = null,
  city = '',
  area = '',
  pinCode = '',
  radiusKm = MAX_SEARCH_RADIUS_KM,
} = {}) {
  const validCoords = getValidCoords(coords);
  const safeCity = String(city || '').trim().slice(0, 80);
  const safeArea = String(area || '').trim().slice(0, 100);
  const safePinCode = String(pinCode || '').trim().slice(0, 20);
  const effectiveRadiusKm = clampSearchRadiusKm(radiusKm, MAX_SEARCH_RADIUS_KM);

  if (!validCoords && !safeCity && !safeArea && !safePinCode) {
    return {
      available: true,
      listing: null,
      distanceKm: null,
      distanceLabel: null,
      searchRadiusKm: effectiveRadiusKm,
      matchType: null,
    };
  }

  // 1) Prefer trusted server endpoint (/api/public/nearby) using POST body so coordinates stay out of URLs
  try {
    const res = await fetch('/api/public/nearby', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        ...(validCoords ? { lat: validCoords.lat, lng: validCoords.lng } : {}),
        city: safeCity,
        area: safeArea,
        pinCode: safePinCode,
        radiusKm: effectiveRadiusKm,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.configured) {
        const sanitized = data.listing
          ? toGuestSafeListingPreview(data.listing)
          : null;
        if (sanitized) delete sanitized.approxGeohash;
        return {
          available: true,
          listing: sanitized,
          distanceKm: data.distanceKm ?? null,
          distanceLabel: data.distanceLabel ?? null,
          searchRadiusKm: data.searchRadiusKm ?? effectiveRadiusKm,
          matchType: data.matchType ?? null,
        };
      }
    }
  } catch {
    // Fall back to sanitized public_listings query
  }

  // 2) Public sanitized projection (`public_listings` with coarse 5-char approxGeohash)
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.PUBLIC_LISTINGS), limit(100))
    );
    const docs = snap.empty ? [] : sortByNewest(snap.docs.map(normalizeListingDoc));
    const best = selectClosestGuestListing(docs, {
      coords: validCoords,
      city: safeCity,
      area: safeArea,
      pinCode: safePinCode,
      radiusKm: effectiveRadiusKm,
    });
    return {
      available: true,
      ...best,
      searchRadiusKm: effectiveRadiusKm,
    };
  } catch {
    // Expected permission-denied if updated public_listings rules are not yet deployed
  }

  // 3) Legacy fallback only if the project's Firestore rules still permit guest reads on food_listings
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(100))
    );
    const docs = snap.empty ? [] : sortByNewest(snap.docs.map(normalizeListingDoc));
    const best = selectClosestGuestListing(docs, {
      coords: validCoords,
      city: safeCity,
      area: safeArea,
      pinCode: safePinCode,
      radiusKm: effectiveRadiusKm,
    });
    return {
      available: true,
      ...best,
      searchRadiusKm: effectiveRadiusKm,
    };
  } catch {
    // Expected permission-denied under hardened Firestore rules
  }

  return {
    available: false,
    listing: null,
    distanceKm: null,
    distanceLabel: null,
    searchRadiusKm: effectiveRadiusKm,
    matchType: null,
  };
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

  await syncPublicListingMirror(docRef.id, firestoreRecord);
  await syncPublicCommunityStats();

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

  try {
    await updateDoc(doc(db, COLLECTIONS.PUBLIC_LISTINGS, listingId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking mirror sync
  }
  await syncPublicCommunityStats();
}

export async function updateFoodListingDetails(
  listingId,
  payload,
  currentUser,
  { repost = false } = {}
) {
  if (!listingId) {
    throw new Error('Listing ID is required.');
  }
  if (!currentUser?.uid) {
    throw new Error('You must be signed in to update a food listing.');
  }

  const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, listingId);
  const snap = await getDoc(listingRef);
  if (!snap.exists()) {
    throw new Error('Food listing not found.');
  }

  const existing = snap.data();
  if (existing.donorId !== currentUser.uid) {
    throw new Error('Only the donor who created this listing can edit it.');
  }

  const isEditableState =
    existing.status === LISTING_STATUS.AVAILABLE ||
    existing.status === LISTING_STATUS.EXPIRED;
  if (!isEditableState) {
    throw new Error(
      'Listings with an active or completed reservation cannot be edited.'
    );
  }

  const title = String(payload.title ?? existing.title ?? '').trim().slice(0, 160);
  if (title.length < 3) {
    throw new Error('Meal title must be at least 3 characters.');
  }

  const description = String(payload.description ?? existing.description ?? '')
    .trim()
    .slice(0, 2000);
  if (description.length < 10) {
    throw new Error('Description must be at least 10 characters.');
  }

  const category = String(payload.category ?? existing.category ?? 'prepared-meals')
    .trim()
    .slice(0, 64);
  const servings = Math.max(
    1,
    Math.min(200, Math.round(Number(payload.servings ?? existing.servings ?? 1)))
  );
  const weightLbs = Math.max(
    0,
    Math.min(500, Math.round(Number(payload.weightLbs ?? existing.weightLbs ?? 0) * 10) / 10)
  );
  const dietaryTags = Array.isArray(payload.dietaryTags)
    ? payload.dietaryTags.slice(0, 12).map((tag) => String(tag).trim()).filter(Boolean)
    : Array.isArray(existing.dietaryTags)
      ? existing.dietaryTags
      : [];
  const pickupInstructions = String(
    payload.pickupInstructions ?? existing.pickupInstructions ?? ''
  )
    .trim()
    .slice(0, 500);

  const rawBestBefore = payload.bestBefore ?? existing.bestBefore;
  const bestBeforeIso = normalizeBestBeforeIso(rawBestBefore);
  if (!bestBeforeIso || new Date(bestBeforeIso).getTime() <= Date.now()) {
    throw new Error('Best-before date and time must be in the future.');
  }
  const bestBeforeTimestamp = Timestamp.fromDate(new Date(bestBeforeIso));

  let nextCoords = existing.coordinates;
  let nextGeohash = existing.geohash;
  let nextNeighborhood = String(payload.neighborhood ?? existing.neighborhood ?? '')
    .trim()
    .slice(0, 120);

  if (payload.coordinates) {
    const candidate = {
      lat: Number(payload.coordinates.lat),
      lng: Number(payload.coordinates.lng),
    };
    if (!isValidPickupCoordinates(candidate)) {
      throw new Error('Please provide valid pickup coordinates.');
    }
    nextCoords = candidate;
    nextGeohash = encodeGeohash(candidate.lat, candidate.lng, 7);
  }

  const updates = {
    title,
    description,
    category,
    servings,
    weightLbs,
    dietaryTags,
    pickupInstructions,
    bestBefore: bestBeforeIso,
    bestBeforeTimestamp,
    neighborhood: nextNeighborhood,
    coordinates: nextCoords,
    geohash: nextGeohash,
    updatedAt: serverTimestamp(),
  };

  if (repost) {
    updates.status = LISTING_STATUS.AVAILABLE;
    updates.activeReservationId = null;
    updates.activeReservationExpiresAt = null;
    updates.claimedById = null;
    updates.claimedByName = null;
    updates.pickupCode = null;
    updates.pickupConfirmed = false;
  }

  await updateDoc(listingRef, updates);

  const merged = {
    ...existing,
    ...updates,
    status: repost ? LISTING_STATUS.AVAILABLE : existing.status,
  };
  await syncPublicListingMirror(listingId, merged);
  await syncPublicCommunityStats();

  return {
    id: listingId,
    ...merged,
    createdAt: toIsoDate(existing.createdAt),
  };
}

export async function repostExpiredListing(
  listingId,
  payload,
  currentUser
) {
  return updateFoodListingDetails(listingId, payload, currentUser, {
    repost: true,
  });
}

export async function deleteFoodListing(listingId) {
  if (!listingId) return;
  await deletePublicListingMirror(listingId);
  await deleteDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, listingId));
  await syncPublicCommunityStats();
}
