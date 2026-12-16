/**
 * Builds an external Google Maps Directions URL for navigation without requiring an embedded Map SDK.
 */
export function buildExternalDirectionsUrl({
  coordinates,
  pickupAddress,
  neighborhood,
  travelMode = 'driving',
} = {}) {
  const hasValidCoords = Boolean(
    coordinates &&
      typeof coordinates.lat === 'number' &&
      typeof coordinates.lng === 'number' &&
      !Number.isNaN(coordinates.lat) &&
      !Number.isNaN(coordinates.lng) &&
      (coordinates.lat !== 0 || coordinates.lng !== 0)
  );

  const addressFallback = [pickupAddress, neighborhood]
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .join(', ');

  const destination = hasValidCoords
    ? `${coordinates.lat},${coordinates.lng}`
    : addressFallback;

  const params = new URLSearchParams({
    api: '1',
    travelmode: travelMode,
  });

  if (destination) {
    params.set('destination', destination);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function hasNavigableLocation({ coordinates, pickupAddress, neighborhood } = {}) {
  const hasValidCoords = Boolean(
    coordinates &&
      typeof coordinates.lat === 'number' &&
      typeof coordinates.lng === 'number' &&
      !Number.isNaN(coordinates.lat) &&
      !Number.isNaN(coordinates.lng) &&
      (coordinates.lat !== 0 || coordinates.lng !== 0)
  );
  const hasAddress = Boolean(
    String(pickupAddress || '').trim() || String(neighborhood || '').trim()
  );
  return hasValidCoords || hasAddress;
}
