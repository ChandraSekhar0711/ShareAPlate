
export const NEIGHBORHOOD_PRESETS = [
  { name: 'Downtown District', lat: 37.7749, lng: -122.4194 },
  { name: 'Maple Heights', lat: 37.7795, lng: -122.4235 },
  { name: 'University District', lat: 37.7689, lng: -122.4291 },
  { name: 'Riverside', lat: 37.7838, lng: -122.4095 },
  { name: 'Green Valley', lat: 37.7642, lng: -122.4148 },
];

export const DEFAULT_LOCATION = "";

export function requestBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (
      typeof window === 'undefined' ||
      !navigator.geolocation
    ) {
      reject(
        new Error('Geolocation is not supported in this browser.')
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(4));
        const lng = Number(position.coords.longitude.toFixed(4));

        let locationName = 'Unknown location';

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
          );

          if (!response.ok) {
            throw new Error(
              `Reverse geocoding failed: ${response.status}`
            );
          }

          const data = await response.json();
          console.log('Reverse geocoding data:', data);
          locationName =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.suburb ||
            data.address?.county ||
            data.display_name ||
            'Unknown location';

        } catch (error) {
          console.error('Reverse geocoding failed:', error);
        }

        resolve({
          name: locationName,
          lat,
          lng,
        });
      },

      (error) => {
        reject(
          new Error(
            error.code === 1
              ? 'Location access was declined. Select a neighborhood preset instead.'
              : 'Unable to retrieve your location. Select a neighborhood preset instead.'
          )
        );
      },

      {
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 60000,
      }
    );
  });
}
