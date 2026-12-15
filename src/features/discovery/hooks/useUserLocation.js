'use client';

import { useState } from 'react';
import { DEFAULT_LOCATION, requestBrowserLocation } from '../services/locationService';

export function useUserLocation() {
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const detectLocation = async () => {
    setLocating(true);
    setError('');
    try {
      const detected = await requestBrowserLocation();
      setLocation(detected);
      return detected;
    } catch (err) {
      setError(err?.message || 'Unable to detect location');
      return null;
    } finally {
      setLocating(false);
    }
  };

  return {
    location,
    setLocation,
    detectLocation,
    locating,
    error,
  };
}
