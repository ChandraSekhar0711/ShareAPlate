import { LISTING_STATUS } from '../constants/foodCategories';
import { isListingExpired } from './listingExpiry';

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

const COARSE_GEOHASH_REGEX = /^[0-9b-hjkmnp-z]{5}$/;

export function normalizeApproxGeohash(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().toLowerCase();
  if (trimmed.length >= 5) {
    const prefix = trimmed.slice(0, 5);
    return COARSE_GEOHASH_REGEX.test(prefix) ? prefix : null;
  }
  return null;
}

/**
 * Strips all private donor, pickup, contact, reservation, and exact-location fields,
 * returning only explicitly public listing preview fields safe for unauthenticated guests.
 * Only a coarse 5-character geohash cell (~4.9km x 4.9km) may be included for approximate distance.
 */
export function toPublicListingPreview(listing, { maskDonor = true } = {}) {
  if (!listing) return null;

  const approxGeohash = normalizeApproxGeohash(
    listing.approxGeohash || listing.geohash
  );

  const preview = {
    id: String(listing.id || ''),
    title: String(listing.title || '').trim(),
    description: String(listing.description || '').trim(),
    category: String(listing.category || 'prepared-meals'),
    servings: Number(listing.servings) || 1,
    weightLbs: Number(listing.weightLbs) || 0,
    neighborhood: String(listing.neighborhood || '').trim(),
    dietaryTags: Array.isArray(listing.dietaryTags)
      ? listing.dietaryTags.slice(0, 12).map((tag) => String(tag))
      : [],
    imageUrl: String(listing.imageUrl || '/images/food-homemade-pasta.jpg'),
    bestBefore: listing.bestBefore ? toIsoDate(listing.bestBefore) : null,
    status: String(listing.status || LISTING_STATUS.AVAILABLE),
    donorName: maskDonor
      ? 'Community Donor'
      : String(listing.donorName || 'Community Donor').trim(),
    donorVerified: maskDonor ? false : Boolean(listing.donorVerified),
    createdAt: toIsoDate(listing.createdAt),
  };

  if (approxGeohash) {
    preview.approxGeohash = approxGeohash;
  }

  return preview;
}

export function toGuestSafeListingPreview(listing) {
  return toPublicListingPreview(listing, { maskDonor: true });
}

export function matchesManualLocationQuery(
  listing,
  { city = '', area = '', pinCode = '' } = {}
) {
  if (!listing) return false;
  const neighborhood = String(listing.neighborhood || '').trim().toLowerCase();
  if (!neighborhood) return false;

  const tokens = [area, city, pinCode]
    .map((val) => String(val || '').trim().toLowerCase())
    .filter((val) => val.length >= 2);

  if (tokens.length === 0) return false;
  return tokens.some((token) => neighborhood.includes(token));
}

export function isActivePublicPreviewListing(listing, nowMs = Date.now()) {
  if (!listing) return false;
  if (listing.status !== LISTING_STATUS.AVAILABLE) return false;
  if (listing.activeReservationId || listing.claimedById) return false;
  return !isListingExpired(listing, nowMs);
}

export function buildMonthlyHistory(listings = [], now = new Date()) {
  const buckets = [];
  const lookup = {};
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const entry = { key, month, meals: 0, weightLbs: 0, weightKg: 0, co2Kg: 0 };
    buckets.push(entry);
    lookup[key] = entry;
  }

  const safeListings = Array.isArray(listings) ? listings : [];
  safeListings.forEach((item) => {
    const rawDate = item?.createdAt;
    const createdDate = rawDate
      ? typeof rawDate?.toDate === 'function'
        ? rawDate.toDate()
        : new Date(rawDate)
      : null;
    if (!createdDate || Number.isNaN(createdDate.getTime())) return;

    const key = `${createdDate.getFullYear()}-${String(
      createdDate.getMonth() + 1
    ).padStart(2, '0')}`;
    const bucket = lookup[key];
    if (!bucket) return;

    const servings = Number(item.servings) || 0;
    const weight = Number(item.weightLbs) || 0;
    bucket.meals += servings;
    bucket.weightLbs = Math.round((bucket.weightLbs + weight) * 10) / 10;
    bucket.weightKg = Math.round(bucket.weightLbs * 0.45359237 * 10) / 10;
    bucket.co2Kg = Math.round(bucket.weightLbs * 1.24);
  });

  return buckets.map(({ month, meals, weightLbs, weightKg, co2Kg }) => ({
    month,
    meals,
    weightLbs,
    weightKg,
    co2Kg,
  }));
}

export function buildPublicImpactSummary(listings = []) {
  const safeListings = Array.isArray(listings) ? listings : [];
  const totalListings = safeListings.length;
  const mealsShared = safeListings.reduce(
    (sum, item) => sum + (Number(item.servings) || 0),
    0
  );
  const totalWeight = safeListings.reduce(
    (sum, item) => sum + (Number(item.weightLbs) || 0),
    0
  );

  const uniqueMembers = new Set();
  const uniqueNeighborhoods = new Set();
  let availableListings = 0;
  let completedListings = 0;

  safeListings.forEach((item) => {
    if (item.donorId) uniqueMembers.add(item.donorId);
    if (item.claimedById) uniqueMembers.add(item.claimedById);
    if (item.donorName) {
      uniqueMembers.add(`name:${String(item.donorName).trim().toLowerCase()}`);
    }
    const hood = String(item.neighborhood || '').trim().toLowerCase();
    if (hood) uniqueNeighborhoods.add(hood);
    if (isActivePublicPreviewListing(item)) {
      availableListings += 1;
    }
    if (
      item.status === LISTING_STATUS.DELIVERED ||
      item.status === LISTING_STATUS.COMPLETED
    ) {
      completedListings += 1;
    }
  });

  // Prefer true UID count when available (signed-in/server); fall back to unique donor display names for sanitized public docs
  const hasUids = safeListings.some((item) => Boolean(item.donorId));
  const memberCount = hasUids
    ? Array.from(uniqueMembers).filter((k) => !String(k).startsWith('name:')).length
    : Array.from(uniqueMembers).filter((k) => String(k).startsWith('name:')).length;

  const foodRescuedKg =
    totalWeight > 0 ? Math.round(totalWeight * 0.45359237 * 10) / 10 : 0;

  return {
    mealsShared,
    totalListings,
    completedListings,
    activeNeighbors: memberCount,
    foodRescuedLbs: Math.round(totalWeight),
    foodRescuedKg,
    co2AvoidedKg: Math.round(totalWeight * 1.24),
    availableListings,
    activeNeighborhoods: uniqueNeighborhoods.size,
  };
}
