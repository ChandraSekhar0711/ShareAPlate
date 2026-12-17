'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GPS_MARKER_MOVE_THRESHOLD_KM,
  GPS_REFRESH_INTERVAL_MS,
} from '../constants/discoveryConfig';
import {
  requestBrowserLocation,
  searchLocationByQuery,
} from '../services/locationService';
import { calculateDistanceKm } from '../utils/distanceCalculator';

const SESSION_STORAGE_KEY = 'shareaplate.discoveryLocation';

function readSavedGpsLocation() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.source === 'gps' &&
      typeof parsed.lat === 'number' &&
      typeof parsed.lng === 'number' &&
      !Number.isNaN(parsed.lat) &&
      !Number.isNaN(parsed.lng)
    ) {
      return parsed;
    }
  } catch {
    // Ignore invalid session storage payloads
  }
  return null;
}

function saveGpsLocation(loc) {
  if (typeof window === 'undefined') return;
  try {
    if (
      loc &&
      loc.source === 'gps' &&
      typeof loc.lat === 'number' &&
      typeof loc.lng === 'number'
    ) {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(loc));
    } else if (!loc) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function useUserLocation({
  autoDetect = false,
  autoRefresh = false,
  refreshIntervalMs = GPS_REFRESH_INTERVAL_MS,
} = {}) {
  const [location, setLocationState] = useState(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [permissionState, setPermissionState] = useState('prompt');
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);

  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const locationRef = useRef(null);
  const permissionStateRef = useRef('prompt');
  const lastAttemptAtRef = useRef(0);

  locationRef.current = location;
  permissionStateRef.current = permissionState;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const setLocation = useCallback((nextLoc) => {
    setLocationState(nextLoc || null);
    locationRef.current = nextLoc || null;
    if (nextLoc?.source === 'gps') {
      saveGpsLocation(nextLoc);
    } else if (!nextLoc) {
      saveGpsLocation(null);
    }
    if (nextLoc) {
      setError('');
    }
  }, []);

  const detectLocation = useCallback(async ({ silent = false } = {}) => {
    if (inFlightRef.current) {
      return locationRef.current;
    }

    inFlightRef.current = true;
    lastAttemptAtRef.current = Date.now();

    if (!silent) {
      setLocating(true);
      setError('');
    }

    try {
      const detected = await requestBrowserLocation({
        previousLocation: locationRef.current,
      });

      if (!mountedRef.current) return null;

      setPermissionState('granted');
      permissionStateRef.current = 'granted';
      setError('');
      setLastUpdatedAt(Date.now());

      const prev = locationRef.current;
      const movedKm =
        prev?.source === 'gps' ? calculateDistanceKm(prev, detected) : null;

      const shouldUpdateCoordinates =
        !prev ||
        prev.source !== 'gps' ||
        movedKm === null ||
        movedKm >= GPS_MARKER_MOVE_THRESHOLD_KM ||
        prev.name !== detected.name;

      if (shouldUpdateCoordinates) {
        setLocationState(detected);
        locationRef.current = detected;
        saveGpsLocation(detected);
        return detected;
      }

      return prev;
    } catch (err) {
      if (!mountedRef.current) return null;

      const code = err?.code;
      let nextPerm = 'unavailable';
      if (code === 'PERMISSION_DENIED') {
        nextPerm = 'denied';
      } else if (code === 'UNSUPPORTED') {
        nextPerm = 'unsupported';
      }

      setPermissionState(nextPerm);
      permissionStateRef.current = nextPerm;

      if (!silent || nextPerm === 'denied' || nextPerm === 'unsupported' || !locationRef.current) {
        setError(err?.message || 'Unable to detect your location.');
      }

      return null;
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current && !silent) {
        setLocating(false);
      }
    }
  }, []);

  // Fallback-only manual area lookup when GPS permission is denied or unavailable.
  // Map clicks never invoke this; GPS remains the single source of truth when available.
  const selectManualLocation = useCallback(
    async (queryText) => {
      if (typeof queryText !== 'string' || !queryText.trim()) {
        return null;
      }

      setLocating(true);
      setError('');
      try {
        const matches = await searchLocationByQuery(queryText);
        if (!mountedRef.current) return null;

        if (!matches.length) {
          setError(
            'No matching neighborhood or address found. Try a broader city or postal code.'
          );
          return null;
        }
        const chosen = matches[0];
        setLocationState(chosen);
        locationRef.current = chosen;
        return chosen;
      } catch (err) {
        if (mountedRef.current) {
          setError(err?.message || 'Unable to find that location.');
        }
        return null;
      } finally {
        if (mountedRef.current) {
          setLocating(false);
        }
      }
    },
    []
  );

  // Initial GPS bootstrap + permissions listener
  useEffect(() => {
    const savedGps = readSavedGpsLocation();
    if (savedGps) {
      setLocationState(savedGps);
      locationRef.current = savedGps;
      setPermissionState('granted');
      permissionStateRef.current = 'granted';
    }

    if (!autoDetect) {
      setLocating(false);
      return undefined;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setPermissionState('unsupported');
      permissionStateRef.current = 'unsupported';
      setError(
        'Geolocation is not supported in this browser. Search a neighborhood below.'
      );
      setLocating(false);
      return undefined;
    }

    let cancelled = false;
    let permissionStatus = null;

    const bootstrapGps = async () => {
      if (!savedGps) {
        setLocating(true);
      }

      try {
        if (navigator.permissions?.query) {
          const status = await Promise.race([
            navigator.permissions.query({ name: 'geolocation' }),
            new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
          ]);
          if (cancelled) return;

          if (status) {
            permissionStatus = status;
            permissionStatus.onchange = () => {
              if (cancelled || !mountedRef.current) return;
              if (status.state === 'granted') {
                setPermissionState('granted');
                permissionStateRef.current = 'granted';
                setError('');
                detectLocation({ silent: Boolean(locationRef.current) });
              } else if (status.state === 'denied') {
                setPermissionState('denied');
                permissionStateRef.current = 'denied';
                setError(
                  'Location permission is currently blocked. Allow browser location access or enter your neighborhood below.'
                );
              } else {
                setPermissionState('prompt');
                permissionStateRef.current = 'prompt';
              }
            };

            if (status.state === 'denied') {
              setPermissionState('denied');
              permissionStateRef.current = 'denied';
              setError(
                'Location permission is currently blocked. Allow browser location access or enter your neighborhood below.'
              );
              setLocating(false);
              return;
            }
          }
        }
      } catch {
        // Fallback to direct geolocation call
      }

      if (cancelled) return;
      await detectLocation({ silent: Boolean(savedGps) });
      if (!cancelled && mountedRef.current) {
        setLocating(false);
      }
    };

    bootstrapGps();

    return () => {
      cancelled = true;
      if (permissionStatus) {
        permissionStatus.onchange = null;
      }
    };
  }, [autoDetect, detectLocation]);

  // Automatic 30-second GPS refresh while the app tab is active
  useEffect(() => {
    if (!autoRefresh) return undefined;
    if (typeof window === 'undefined' || !navigator?.geolocation) return undefined;

    const refreshIfEligible = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }
      if (
        permissionStateRef.current === 'denied' ||
        permissionStateRef.current === 'unsupported'
      ) {
        return;
      }
      // If user explicitly switched to fallback area only because GPS failed, still retry GPS if not denied
      detectLocation({ silent: true });
    };

    const intervalId = window.setInterval(refreshIfEligible, refreshIntervalMs);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const elapsed = Date.now() - lastAttemptAtRef.current;
        if (elapsed >= refreshIntervalMs) {
          refreshIfEligible();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoRefresh, refreshIntervalMs, detectLocation]);

  return {
    location,
    setLocation,
    detectLocation,
    selectManualLocation,
    locating,
    error,
    permissionState,
    lastUpdatedAt,
    isGpsActive: location?.source === 'gps',
  };
}
