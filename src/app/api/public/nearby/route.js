import { NextResponse } from 'next/server';
import { getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import {
  clampSearchRadiusKm,
  MAX_SEARCH_RADIUS_KM,
} from '@/features/discovery/constants/discoveryConfig';
import { calculateDistanceKm, formatDistanceKm } from '@/features/discovery/utils/distanceCalculator';
import {
  isActivePublicPreviewListing,
  matchesManualLocationQuery,
  toGuestSafeListingPreview,
} from '@/features/food-listings/utils/publicListing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const AUTH_FAILURE_COOLDOWN_MS = 5 * 60 * 1000;
let adminAuthFailedAt = 0;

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

function isAdminAuthFailure(error) {
  const code = error?.code;
  const msg = String(error?.message || '');
  return (
    code === 16 ||
    code === '16' ||
    code === 7 ||
    code === '7' ||
    code === 'UNAUTHENTICATED' ||
    code === 'unauthenticated' ||
    code === 'PERMISSION_DENIED' ||
    code === 'permission-denied' ||
    msg.includes('16 UNAUTHENTICATED') ||
    msg.includes('7 PERMISSION_DENIED') ||
    msg.includes('invalid authentication credentials')
  );
}

function parseCoordinates(rawLat, rawLng) {
  if (rawLat === undefined || rawLat === null || rawLng === undefined || rawLng === null) {
    return null;
  }
  const lat = Number(rawLat);
  const lng = Number(rawLng);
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

function sanitizeText(value, maxLen = 100) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function roundApproximateDistance(distanceKm) {
  if (distanceKm === null || !Number.isFinite(distanceKm)) return null;
  // Round to nearest 0.1 km with a 0.2 km floor so guests see approximate distance only
  return Math.max(0.2, Math.round(distanceKm * 10) / 10);
}

export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { configured: false, error: 'Invalid request body.' },
      { status: 400 }
    );
  }

  const coords = parseCoordinates(body?.lat, body?.lng);
  const city = sanitizeText(body?.city, 80);
  const area = sanitizeText(body?.area, 100);
  const pinCode = sanitizeText(body?.pinCode, 20);
  const radiusKm = clampSearchRadiusKm(body?.radiusKm, MAX_SEARCH_RADIUS_KM);

  if (!coords && !city && !area && !pinCode) {
    return NextResponse.json(
      { configured: false, error: 'Provide coordinates or a location query.' },
      { status: 400 }
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  if (adminAuthFailedAt && Date.now() - adminAuthFailedAt < AUTH_FAILURE_COOLDOWN_MS) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const adminDb = getAdminDb();
    if (!adminDb) {
      return NextResponse.json({ configured: false }, { status: 200 });
    }

    const snap = await adminDb
      .collection('food_listings')
      .where('status', '==', 'available')
      .limit(200)
      .get();
    adminAuthFailedAt = 0;

    const nowMs = Date.now();
    const activeListings = snap.docs
      .map((docSnap) => {
        const data = docSnap.data() || {};
        return {
          id: docSnap.id,
          ...data,
          createdAt: toIsoDate(data.createdAt),
        };
      })
      .filter((item) => isActivePublicPreviewListing(item, nowMs));

    let bestListing = null;
    let bestDistanceKm = null;
    let matchType = null;

    if (coords) {
      const candidates = [];
      for (const item of activeListings) {
        const itemCoords = parseCoordinates(item.coordinates?.lat, item.coordinates?.lng);
        if (!itemCoords) continue;
        const dist = calculateDistanceKm(coords, itemCoords);
        if (dist !== null && dist <= radiusKm) {
          candidates.push({ item, dist });
        }
      }

      if (candidates.length > 0) {
        candidates.sort((a, b) => {
          if (a.dist !== b.dist) return a.dist - b.dist;
          return new Date(b.item.createdAt) - new Date(a.item.createdAt);
        });
        bestListing = candidates[0].item;
        bestDistanceKm = roundApproximateDistance(candidates[0].dist);
        matchType = 'coordinates';
      }
    }

    if (!bestListing && (city || area || pinCode)) {
      const textMatches = activeListings
        .filter((item) => matchesManualLocationQuery(item, { city, area, pinCode }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      if (textMatches.length > 0) {
        bestListing = textMatches[0];
        matchType = 'neighborhood';
      }
    }

    if (!bestListing) {
      return NextResponse.json(
        {
          configured: true,
          listing: null,
          distanceKm: null,
          distanceLabel: null,
          searchRadiusKm: radiusKm,
          matchType: null,
        },
        { status: 200 }
      );
    }

    const sanitized = toGuestSafeListingPreview(bestListing);
    // Do not expose even coarse geohash over the guest nearby API response
    delete sanitized.approxGeohash;

    const distanceLabel =
      bestDistanceKm !== null
        ? `~${formatDistanceKm(bestDistanceKm)} away`
        : 'In your area';

    return NextResponse.json(
      {
        configured: true,
        listing: sanitized,
        distanceKm: bestDistanceKm,
        distanceLabel,
        searchRadiusKm: radiusKm,
        matchType,
      },
      { status: 200 }
    );
  } catch (err) {
    if (isAdminAuthFailure(err)) {
      adminAuthFailedAt = Date.now();
    }
    return NextResponse.json({ configured: false }, { status: 200 });
  }
}
