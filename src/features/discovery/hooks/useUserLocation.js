'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  requestBrowserLocation,
  searchLocationByQuery,
} from '../services/locationService';

const SESSION_STORAGE_KEY = 'shareaplate.discoveryLocation';

function readSavedLocation() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.lat === 'number' &&
      typeof parsed.lng === 'number'
    ) {
      return parsed;
    }
  } catch {
    // Ignore invalid session storage payloads
  }
  return null;
}

function saveLocation(loc) {
  if (typeof window === 'undefined') return;
  try {
    if (loc && typeof loc.lat === 'number' && typeof loc.lng === 'number') {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(loc));
    } else {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function useUserLocation({ autoDetect = false } = {}) {
  const [location, setLocationState] = useState(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [permissionState, setPermissionState] = useState('prompt');

  const setLocation = useCallback((nextLoc) => {
    setLocationState(nextLoc || null);
    saveLocation(nextLoc || null);
    if (nextLoc) {
      setError('');
    }
  }, []);

  const detectLocation = useCallback(async () => {
    setLocating(true);
    setError('');
    try {
      const detected = await requestBrowserLocation();
      setLocationState(detected);
      saveLocation(detected);
      setPermissionState('granted');
      return detected;
    } catch (err) {
      const code = err?.code;
      if (code === 'PERMISSION_DENIED') {
        setPermissionState('denied');
      } else if (code === 'UNSUPPORTED') {
        setPermissionState('unsupported');
      } else {
        setPermissionState('unavailable');
      }
      setError(err?.message || 'Unable to detect your location.');
      return null;
    } finally {
      setLocating(false);
    }
  }, []);

  const selectManualLocation = useCallback(
    async (queryOrLocation) => {
      if (
        queryOrLocation &&
        typeof queryOrLocation === 'object' &&
        typeof queryOrLocation.lat === 'number' &&
        typeof queryOrLocation.lng === 'number'
      ) {
        setLocation(queryOrLocation);
        return queryOrLocation;
      }

      setLocating(true);
      setError('');
      try {
        const matches = await searchLocationByQuery(queryOrLocation);
        if (!matches.length) {
          setError(
            'No matching neighborhood or address found. Try a broader city or postal code.'
          );
          return null;
        }
        const chosen = matches[0];
        setLocation(chosen);
        return chosen;
      } catch (err) {
        setError(err?.message || 'Unable to find that location.');
        return null;
      } finally {
        setLocating(false);
      }
    },
    [setLocation]
  );

  useEffect(() => {
    const saved = readSavedLocation();
    if (saved) {
      setLocationState(saved);
      if (saved.source === 'gps') {
        setPermissionState('granted');
      }
    }

    if (!autoDetect) {
      setLocating(false);
      return undefined;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setPermissionState('unsupported');
      if (!saved) {
        setError(
          'Geolocation is not supported in this browser. Search a neighborhood below.'
        );
      }
      setLocating(false);
      return undefined;
    }

    if (saved) {
      setLocating(false);
      return undefined;
    }

    let cancelled = false;

    const runAutoDetect = async () => {
      setLocating(true);
      try {
        if (navigator.permissions?.query) {
          const permPromise = navigator.permissions.query({ name: 'geolocation' });
          const status = await Promise.race([
            permPromise,
            new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
          ]);
          if (cancelled) return;
          if (status?.state === 'denied') {
            setPermissionState('denied');
            setError(
              'Location permission is currently blocked. Allow location access or enter your neighborhood below.'
            );
            setLocating(false);
            return;
          }
        }
      } catch {
        // Fallback to direct geolocation call
      }

      if (cancelled) return;
      await detectLocation();
    };

    runAutoDetect();

    return () => {
      cancelled = true;
    };
  }, [autoDetect, detectLocation]);

  return {
    location,
    setLocation,
    detectLocation,
    selectManualLocation,
    locating,
    error,
    permissionState,
  };
}
