export const DEFAULT_SEARCH_RADIUS_KM = 5;
export const MAX_SEARCH_RADIUS_KM = 7;
export const MIN_SEARCH_RADIUS_KM = 1;

export const RADIUS_OPTIONS_KM = [2, 5, 7];

export const GPS_REFRESH_INTERVAL_MS = 30000;
export const GPS_MARKER_MOVE_THRESHOLD_KM = 0.02;
export const NEARBY_REFETCH_THRESHOLD_KM = 0.1;

export function clampSearchRadiusKm(value, fallback = DEFAULT_SEARCH_RADIUS_KM) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return fallback;
  }
  return Math.min(MAX_SEARCH_RADIUS_KM, Math.max(MIN_SEARCH_RADIUS_KM, numeric));
}
