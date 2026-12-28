'use client';

import { useState } from 'react';
import { CheckCircle2, Crosshair, MapPin, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUserLocation } from '../hooks/useUserLocation';
import { searchLocationByQuery } from '../services/locationService';
import { encodeGeohash } from '../services/geohashService';
import { isValidPickupCoordinates } from '@/features/food-listings/schemas/foodSchema';

export function LocationPicker({ value, onChange }) {
  const { detectLocation, locating, error: gpsError } = useUserLocation();
  const [searchText, setSearchText] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [matches, setMatches] = useState([]);

  const handleDetect = async () => {
    setSearchError('');
    setMatches([]);
    const detected = await detectLocation();
    if (detected && isValidPickupCoordinates(detected) && onChange) {
      onChange(detected);
    }
  };

  const handleSearch = async () => {
    const trimmed = searchText.trim();
    if (!trimmed) return;
    setSearching(true);
    setSearchError('');
    try {
      const results = await searchLocationByQuery(trimmed);
      const validResults = results.filter((item) => isValidPickupCoordinates(item));
      if (!validResults.length) {
        setMatches([]);
        setSearchError(
          'No matching location found. Try a neighborhood, street, city, or postal code.'
        );
        return;
      }
      setMatches(validResults);
      if (validResults.length === 1 && onChange) {
        onChange(validResults[0]);
        setMatches([]);
        setSearchText('');
      }
    } catch (err) {
      setSearchError(err?.message || 'Unable to look up that location.');
    } finally {
      setSearching(false);
    }
  };

  const handlePickMatch = (item) => {
    if (!isValidPickupCoordinates(item)) return;
    if (onChange) {
      onChange(item);
    }
    setMatches([]);
    setSearchText('');
    setSearchError('');
  };

  const hasValidCoords =
    isValidPickupCoordinates(value) && Boolean(String(value?.name || '').trim());
  const geohash = hasValidCoords ? encodeGeohash(value.lat, value.lng, 7) : '';
  const combinedError = searchError || gpsError;

  return (
    <div className="space-y-3 rounded-[18px] border border-border bg-secondary/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-xs font-semibold text-foreground">
          Neighborhood &amp; Pickup Coordinates *
        </Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleDetect}
          disabled={locating || searching}
          className="bg-card"
        >
          <Crosshair className="w-3.5 h-3.5 mr-1.5" />
          {locating ? 'Locating...' : 'Use GPS'}
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search pickup neighborhood, landmark, or city..."
            className="pl-10 h-10 text-sm bg-card"
            aria-label="Search pickup neighborhood or city"
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleSearch}
          disabled={searching || locating || !searchText.trim()}
          className="h-10 px-4 shrink-0"
        >
          {searching ? 'Searching...' : 'Find Area'}
        </Button>
      </div>

      {matches.length > 0 && (
        <div className="rounded-2xl border border-border bg-card divide-y divide-border overflow-hidden shadow-xs">
          {matches.map((item, idx) => (
            <button
              key={`${item.lat}-${item.lng}-${idx}`}
              type="button"
              onClick={() => handlePickMatch(item)}
              className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-secondary transition-colors flex items-start gap-2.5 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#3B82F6] shrink-0 mt-0.5" />
              <span className="min-w-0">
                <span className="font-semibold text-foreground block truncate">
                  {item.name}
                </span>
                {item.fullName && (
                  <span className="text-muted-foreground block truncate">
                    {item.fullName}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}

      {hasValidCoords ? (
        <p className="text-xs font-mono tabular-nums text-[#15803D] dark:text-emerald-400 inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>
            {value.name} ({value.lat.toFixed(4)}, {value.lng.toFixed(4)}) · Geohash{' '}
            {geohash}
          </span>
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Required: Click &ldquo;Use GPS&rdquo; or search your neighborhood to set pickup coordinates.
        </p>
      )}
      {combinedError && <p className="text-xs text-destructive">{combinedError}</p>}
    </div>
  );
}
