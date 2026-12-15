'use client';

import { Crosshair, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NEIGHBORHOOD_PRESETS } from '../services/locationService';
import { useUserLocation } from '../hooks/useUserLocation';
import { encodeGeohash } from '../services/geohashService';

export function LocationPicker({ value, onChange }) {
  const { detectLocation, locating, error } = useUserLocation();

  const handleDetect = async () => {
    await detectLocation();
    if (navigator?.geolocation) {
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
            console.log('Reverse geocoding data:', data);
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

          onChange({
            name: locationName,
            lat,
            lng,
          });
        },


        () => { }
      );
      // navigator.geolocation.getCurrentPosition(
      //   (pos) => {
      //     onChange({
      //       name: location.name || 'Current Location',
      //       lat: Number(pos.coords.latitude.toFixed(4)),
      //       lng: Number(pos.coords.longitude.toFixed(4)),
      //     });
      //   },
      //   () => {}
      // );
    }
  };

  const geohash = value ? encodeGeohash(value.lat, value.lng, 6) : '';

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

      {/* <div className="flex flex-wrap gap-2">
        {NEIGHBORHOOD_PRESETS.map((preset) => {
          const active = value?.name === preset.name;
          return (
            <button
              key={preset.name}
              type="button"
              onClick={() => onChange(preset)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${active
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
            >
              <MapPin className="w-3 h-3" />
              <span>{preset.name}</span>
            </button>
          );
        })}
      </div> */}

      {value && (
        <p className="text-xs font-mono tabular-nums text-muted-foreground">
          Selected zone: {value.name} ({value.lat.toFixed(4)}, {value.lng.toFixed(4)}) · Geohash {geohash}
        </p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
