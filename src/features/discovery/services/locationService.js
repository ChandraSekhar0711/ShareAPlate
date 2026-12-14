export const NEIGHBORHOOD_PRESETS = [
  { name: 'Downtown District', lat: 37.7749, lng: -122.4194 },
  { name: 'Maple Heights', lat: 37.7795, lng: -122.4235 },
  { name: 'University District', lat: 37.7689, lng: -122.4291 },
  { name: 'Riverside', lat: 37.7838, lng: -122.4095 },
  { name: 'Green Valley', lat: 37.7642, lng: -122.4148 },
];

export const DEFAULT_LOCATION = NEIGHBORHOOD_PRESETS[0];

export function requestBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !navigator?.geolocation) {
      reject(new Error('Geolocation is not supported in this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          name: 'Current Location',
          lat: Number(position.coords.latitude.toFixed(4)),
          lng: Number(position.coords.longitude.toFixed(4)),
        });
      },
      () => {
        reject(new Error('Location access was declined. Select a neighborhood preset instead.'));
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  });
}
