import { LISTING_STATUS } from '../constants/foodCategories';

/**
 * Safely parses a listing's `bestBefore` / `bestBeforeTimestamp` field
 * (ISO string, naive datetime-local string, Firestore Timestamp, Date, or epoch ms).
 * Returns epoch milliseconds, or `null` when missing or invalid.
 */
export function parseBestBeforeMs(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value?.toDate === 'function') {
    const d = value.toDate();
    const ms = d instanceof Date ? d.getTime() : NaN;
    return Number.isFinite(ms) ? ms : null;
  }

  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const ms = value.seconds * 1000 + Math.floor((Number(value.nanoseconds) || 0) / 1e6);
    return Number.isFinite(ms) ? ms : null;
  }

  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : null;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const ms = new Date(trimmed).getTime();
    return Number.isFinite(ms) ? ms : null;
  }

  return null;
}

export function normalizeBestBeforeIso(value) {
  const ms = parseBestBeforeMs(value);
  if (ms === null) return null;
  return new Date(ms).toISOString();
}

export function toDatetimeLocalValue(dateOrMs = Date.now()) {
  const date = dateOrMs instanceof Date ? dateOrMs : new Date(dateOrMs);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/**
 * Returns true if the listing is explicitly marked `expired` OR is still
 * `available` while its `bestBefore` timestamp has passed.
 * Never classifies reserved, ready_for_pickup, picked_up, or delivered listings as expired.
 */
export function isListingExpired(listing, nowMs = Date.now()) {
  if (!listing) return false;
  if (listing.status === LISTING_STATUS.EXPIRED) return true;
  if (listing.status !== LISTING_STATUS.AVAILABLE) return false;

  const bestBeforeMs = parseBestBeforeMs(
    listing.bestBefore ?? listing.bestBeforeTimestamp
  );
  if (bestBeforeMs === null) return false;
  return bestBeforeMs <= nowMs;
}

export function getEffectiveListingStatus(listing, nowMs = Date.now()) {
  if (!listing) return LISTING_STATUS.AVAILABLE;
  if (isListingExpired(listing, nowMs)) return LISTING_STATUS.EXPIRED;
  return listing.status || LISTING_STATUS.AVAILABLE;
}

export function isListingClaimable(listing, nowMs = Date.now()) {
  if (!listing || listing.status !== LISTING_STATUS.AVAILABLE) return false;
  if (listing.activeReservationId || listing.claimedById) return false;
  const bestBeforeMs = parseBestBeforeMs(
    listing.bestBefore ?? listing.bestBeforeTimestamp
  );
  if (bestBeforeMs === null) return false;
  return bestBeforeMs > nowMs;
}
