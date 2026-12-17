import { calculateDistanceKm } from '../utils/distanceCalculator';
import {
  clampSearchRadiusKm,
  DEFAULT_SEARCH_RADIUS_KM,
} from '../constants/discoveryConfig';

const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export function encodeGeohash(latitude, longitude, precision = 7) {
  let latRange = [-90.0, 90.0];
  let lngRange = [-180.0, 180.0];
  let isEven = true;
  let bit = 0;
  let ch = 0;
  let hash = '';

  while (hash.length < precision) {
    if (isEven) {
      const mid = (lngRange[0] + lngRange[1]) / 2;
      if (longitude >= mid) {
        ch |= 1 << (4 - bit);
        lngRange[0] = mid;
      } else {
        lngRange[1] = mid;
      }
    } else {
      const mid = (latRange[0] + latRange[1]) / 2;
      if (latitude >= mid) {
        ch |= 1 << (4 - bit);
        latRange[0] = mid;
      } else {
        latRange[1] = mid;
      }
    }

    isEven = !isEven;
    if (bit < 4) {
      bit += 1;
    } else {
      hash += BASE32[ch];
      bit = 0;
      ch = 0;
    }
  }

  return hash;
}

export function decodeGeohashBounds(hash) {
  if (!hash) return null;
  let latRange = [-90.0, 90.0];
  let lngRange = [-180.0, 180.0];
  let isEven = true;

  for (let i = 0; i < hash.length; i += 1) {
    const idx = BASE32.indexOf(hash[i]);
    if (idx === -1) return null;
    for (let bit = 4; bit >= 0; bit -= 1) {
      const mask = 1 << bit;
      if (isEven) {
        const mid = (lngRange[0] + lngRange[1]) / 2;
        if (idx & mask) {
          lngRange[0] = mid;
        } else {
          lngRange[1] = mid;
        }
      } else {
        const mid = (latRange[0] + latRange[1]) / 2;
        if (idx & mask) {
          latRange[0] = mid;
        } else {
          latRange[1] = mid;
        }
      }
      isEven = !isEven;
    }
  }

  return {
    minLat: latRange[0],
    maxLat: latRange[1],
    minLng: lngRange[0],
    maxLng: lngRange[1],
    lat: (latRange[0] + latRange[1]) / 2,
    lng: (lngRange[0] + lngRange[1]) / 2,
  };
}

function normalizeLongitude(lng) {
  if (lng > 180) return lng - 360;
  if (lng < -180) return lng + 360;
  return lng;
}

/**
 * Returns the deduplicated list of 5-character geohash prefixes covering a
 * circle of `radiusKm` around (latitude, longitude).
 */
export function getGeohashSearchPrefixes(
  latitude,
  longitude,
  radiusKm = DEFAULT_SEARCH_RADIUS_KM
) {
  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    Number.isNaN(latitude) ||
    Number.isNaN(longitude)
  ) {
    return [];
  }

  const effectiveRadiusKm = clampSearchRadiusKm(radiusKm);
  const precision = 5;
  const centerHash = encodeGeohash(latitude, longitude, precision);
  const centerBounds = decodeGeohashBounds(centerHash);
  if (!centerBounds) return [centerHash];

  const cellLatSpan = centerBounds.maxLat - centerBounds.minLat;
  const cellLngSpan = centerBounds.maxLng - centerBounds.minLng;

  const latDelta = effectiveRadiusKm / 111.32;
  const cosLat = Math.max(0.05, Math.cos((latitude * Math.PI) / 180));
  const lngDelta = effectiveRadiusKm / (111.32 * cosLat);

  const minLat = Math.max(-89.9, latitude - latDelta);
  const maxLat = Math.min(89.9, latitude + latDelta);
  const minLng = longitude - lngDelta;
  const maxLng = longitude + lngDelta;

  const prefixes = new Set([centerHash]);

  for (let lat = minLat; lat <= maxLat + cellLatSpan * 0.5; lat += cellLatSpan * 0.85) {
    const sampleLat = Math.min(89.9, Math.max(-89.9, lat));
    for (let lng = minLng; lng <= maxLng + cellLngSpan * 0.5; lng += cellLngSpan * 0.85) {
      const sampleLng = normalizeLongitude(lng);
      const candidate = encodeGeohash(sampleLat, sampleLng, precision);
      if (prefixes.has(candidate)) continue;

      const bounds = decodeGeohashBounds(candidate);
      if (!bounds) continue;

      const closestLat = Math.min(Math.max(latitude, bounds.minLat), bounds.maxLat);
      const closestLng = Math.min(Math.max(longitude, bounds.minLng), bounds.maxLng);
      const distKm = calculateDistanceKm(
        { lat: latitude, lng: longitude },
        { lat: closestLat, lng: closestLng }
      );

      if (distKm === null || distKm <= effectiveRadiusKm + 0.5) {
        prefixes.add(candidate);
      }
    }
  }

  return Array.from(prefixes);
}

export function matchesGeohashPrefix(hashA, hashB, prefixLength = 5) {
  if (!hashA || !hashB) return false;
  return hashA.slice(0, prefixLength) === hashB.slice(0, prefixLength);
}
