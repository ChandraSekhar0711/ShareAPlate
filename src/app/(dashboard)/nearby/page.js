'use client';

import { useState } from 'react';
import { Crosshair, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserLocation } from '@/features/discovery/hooks/useUserLocation';
import { useNearbyFood } from '@/features/discovery/hooks/useNearbyFood';
import { FoodMap } from '@/features/discovery/components/FoodMap';
import { NearbyFoodList } from '@/features/discovery/components/NearbyFoodList';
import { Loading } from '@/components/common/Loading';

const RADIUS_OPTIONS = [1, 2, 3, 5];

export default function NearbyFoodPage() {
  const { location, detectLocation, locating, error } = useUserLocation();
  const [radiusMiles, setRadiusMiles] = useState(3);
  const { listings, loading, refresh } = useNearbyFood(location, radiusMiles);
  const [selectedListing, setSelectedListing] = useState(null);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Workspace / Nearby Discovery</p>
          <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
            Nearby Food Map
          </h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={detectLocation}
          disabled={locating}
          className="self-start sm:self-auto whitespace-nowrap"
        >
          <Crosshair className="w-4 h-4 mr-1.5" />
          {locating ? 'Locating...' : 'Use Current Location'}
        </Button>
      </header>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>
            {location?.name
              ? `Showing listings near ${location.name}`
              : 'Use Current Location to center the map on your GPS coordinates'}
          </span>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-muted self-start">
          {RADIUS_OPTIONS.map((radius) => (
            <button
              key={radius}
              type="button"
              onClick={() => setRadiusMiles(radius)}
              className={`px-3 py-1 text-xs font-medium rounded-md tabular-nums transition-colors ${
                radiusMiles === radius
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {radius} mi
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <Loading label="Loading nearby food map" rows={2} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full">
          <div className="min-w-0 w-full lg:col-span-7">
            <FoodMap
              center={location}
              listings={listings}
              radiusMiles={radiusMiles}
              selectedListing={selectedListing}
              onSelectListing={setSelectedListing}
            />
          </div>
          <div className="min-w-0 w-full lg:col-span-5">
            <NearbyFoodList
              listings={listings}
              selectedId={selectedListing?.id}
              onSelect={setSelectedListing}
              onClaimed={refresh}
            />
          </div>
        </div>
      )}
    </div>
  );
}
