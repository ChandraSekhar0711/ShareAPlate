import { calculateDistanceKm } from '../utils/distanceCalculator';

export const DEFAULT_LOCATION = '';

async function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function getCurrentPositionOnce(options) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const hardTimeoutMs = (options?.timeout || 6500) + 1500;
    const hardTimer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject({ code: 3, message: 'Location detection timed out.' });
    }, hardTimeoutMs);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (settled) return;
        settled = true;
        clearTimeout(hardTimer);
        resolve(position);
      },
      (geoError) => {
        if (settled) return;
        settled = true;
        clearTimeout(hardTimer);
        reject(geoError);
      },
      options
    );
  });
}

function mapGeolocationError(geoError) {
  let message =
    'Unable to retrieve your current location. Please try again or enter a neighborhood.';
  let code = 'UNAVAILABLE';
  if (geoError?.code === 1) {
    message =
      'Location permission was denied. Enable browser location access or search your neighborhood below.';
    code = 'PERMISSION_DENIED';
  } else if (geoError?.code === 3) {
    message =
      'Location request timed out. Try again or search your neighborhood below.';
    code = 'TIMEOUT';
  }
  const err = new Error(message);
  err.code = code;
  return err;
}

export async function requestBrowserLocation({ previousLocation = null } = {}) {
  if (typeof window === 'undefined' || !navigator.geolocation) {
    const error = new Error('Geolocation is not supported in this browser.');
    error.code = 'UNSUPPORTED';
    throw error;
  }

  let position;
  try {
    position = await getCurrentPositionOnce({
      enableHighAccuracy: true,
      timeout: 7000,
      maximumAge: 15000,
    });
  } catch (primaryErr) {
    if (primaryErr?.code === 1) {
      throw mapGeolocationError(primaryErr);
    }
    // Fallback to standard network/Wi-Fi accuracy on desktop or indoor browsers
    try {
      position = await getCurrentPositionOnce({
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 25000,
      });
    } catch (fallbackErr) {
      throw mapGeolocationError(fallbackErr);
    }
  }

  const lat = Number(position.coords.latitude.toFixed(5));
  const lng = Number(position.coords.longitude.toFixed(5));

  const movedKm =
    previousLocation?.source === 'gps'
      ? calculateDistanceKm(previousLocation, { lat, lng })
      : null;

  let locationName =
    movedKm !== null &&
    movedKm < 0.15 &&
    previousLocation?.name &&
    previousLocation.name !== 'Current Location'
      ? previousLocation.name
      : 'Current Location';

  if (locationName === 'Current Location') {
    try {
      const response = await fetchWithTimeout(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
        {},
        2500
      );

      if (response.ok) {
        const data = await response.json();
        locationName =
          data.address?.neighbourhood ||
          data.address?.suburb ||
          data.address?.city ||
          data.address?.town ||
          data.address?.village ||
          data.address?.county ||
          data.display_name ||
          'Current Location';
      }
    } catch (err) {
      console.warn('Reverse geocoding skipped:', err?.message || err);
    }
  }

  return {
    name: locationName,
    lat,
    lng,
    accuracy: Number.isFinite(position.coords.accuracy)
      ? Math.round(position.coords.accuracy)
      : null,
    source: 'gps',
    updatedAt: new Date().toISOString(),
  };
}

export async function searchLocationByQuery(queryText) {
  const trimmed = String(queryText || '').trim();
  if (!trimmed) return [];

  const response = await fetchWithTimeout(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(trimmed)}`,
    {},
    5000
  );

  if (!response.ok) {
    throw new Error(
      'Could not look up that location. Please try another neighborhood or city.'
    );
  }

  const results = await response.json();
  if (!Array.isArray(results)) return [];

  return results
    .map((item) => {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
      const parts = String(item.display_name || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const shortName = parts.slice(0, 2).join(', ') || trimmed;
      return {
        name: shortName,
        fullName: item.display_name || shortName,
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        source: 'manual',
      };
    })
    .filter(Boolean);
}
