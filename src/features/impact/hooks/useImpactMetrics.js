'use client';

import { useCallback, useEffect, useState } from 'react';
import { getImpactMetrics } from '../services/impactService';

export function useImpactMetrics() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getImpactMetrics();
    setMetrics(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { metrics, loading, refresh: load };
}
