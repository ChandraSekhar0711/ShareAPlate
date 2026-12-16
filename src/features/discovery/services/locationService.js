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

export function requestBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      const error = new Error('Geolocation is not supported in this browser.');
      error.code = 'UNSUPPORTED';
      reject(error);
      return;
    }

    let settled = false;
    const hardTimer = setTimeout(() => {
      if (settled) return;
      settled = true;
      const err = new Error(
        'Location detection timed out. Please try again or enter your neighborhood below.'
      );
      err.code = 'TIMEOUT';
      reject(err);
    }, 8000);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (settled) return;
        settled = true;
        clearTimeout(hardTimer);

        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));

        let locationName = 'Current Location';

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

        resolve({
          name: locationName,
          lat,
          lng,
          source: 'gps',
        });
      },
      (geoError) => {
        if (settled) return;
        settled = true;
        clearTimeout(hardTimer);

        let message =
          'Unable to retrieve your current location. Please try again or enter a neighborhood.';
        let code = 'UNAVAILABLE';
        if (geoError.code === 1) {
          message =
            'Location permission was denied. Enable browser location access or search your neighborhood below.';
          code = 'PERMISSION_DENIED';
        } else if (geoError.code === 3) {
          message =
            'Location request timed out. Try again or search your neighborhood below.';
          code = 'TIMEOUT';
        }
        const err = new Error(message);
        err.code = code;
        reject(err);
      },
      {
        enableHighAccuracy: false,
        timeout: 6500,
        maximumAge: 120000,
      }
    );
  });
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
