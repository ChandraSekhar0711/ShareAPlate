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
      console.log('Detected location:', detected);
      setLocation(detected);
    } catch (err) {
      setError(err?.message || 'Unable to detect location');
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
