export const DEFAULT_LOCATION = '';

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
              ? 'Location access was declined. Please enable location permissions and try again.'
              : 'Unable to retrieve your location. Please try again.'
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
