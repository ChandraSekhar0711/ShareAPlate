'use client';

import { Crosshair } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useUserLocation } from '../hooks/useUserLocation';
import { encodeGeohash } from '../services/geohashService';

export function LocationPicker({ value, onChange }) {
  const { detectLocation, locating, error } = useUserLocation();

  const handleDetect = async () => {
    const detected = await detectLocation();
    if (detected && onChange) {
      onChange(detected);
    }
  };

  const hasValidCoords =
    value &&
    typeof value.lat === 'number' &&
    typeof value.lng === 'number' &&
    Boolean(value.name);
  const geohash = hasValidCoords ? encodeGeohash(value.lat, value.lng, 6) : '';

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Label>Neighborhood & Approximate Pickup Zone</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleDetect}
          disabled={locating}
          className="h-8 text-xs"
        >
          <Crosshair className="w-3.5 h-3.5 mr-1.5" />
          {locating ? 'Locating...' : 'Use GPS'}
        </Button>
      </div>

      {hasValidCoords ? (
        <p className="text-xs font-mono tabular-nums text-muted-foreground">
          Selected zone: {value.name} ({value.lat.toFixed(4)}, {value.lng.toFixed(4)}) · Geohash {geohash}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Click &ldquo;Use GPS&rdquo; to detect your current neighborhood and pickup coordinates.
        </p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
