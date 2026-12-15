'use client';

import { useMemo, useState } from 'react';
import { Crosshair, Minus, Plus } from 'lucide-react';
import { FoodMapMarker } from './FoodMapMarker';
import { formatDistance } from '../utils/distanceCalculator';

export function FoodMap({
  center,
  listings = [],
  radiusMiles = 3,
  selectedListing,
  onSelectListing,
}) {
  const [zoom, setZoom] = useState(1);

  const resolvedCenter = useMemo(() => {
    if (
      center &&
      typeof center.lat === 'number' &&
      typeof center.lng === 'number'
    ) {
      return center;
    }

    const withCoords = listings.filter(
      (item) =>
        typeof item?.coordinates?.lat === 'number' &&
        typeof item?.coordinates?.lng === 'number'
    );
    if (withCoords.length > 0) {
      const avgLat =
        withCoords.reduce((sum, item) => sum + item.coordinates.lat, 0) /
        withCoords.length;
      const avgLng =
        withCoords.reduce((sum, item) => sum + item.coordinates.lng, 0) /
        withCoords.length;
      return { name: 'All Neighborhoods', lat: avgLat, lng: avgLng };
    }

    return { name: 'Current Area', lat: 0, lng: 0 };
  }, [center, listings]);

  const positionedListings = useMemo(() => {
    const maxLatDelta = listings.reduce((max, item) => {
      const coords = item.coordinates || resolvedCenter;
      return Math.max(max, Math.abs(coords.lat - resolvedCenter.lat));
    }, 0);
    const maxLngDelta = listings.reduce((max, item) => {
      const coords = item.coordinates || resolvedCenter;
      return Math.max(max, Math.abs(coords.lng - resolvedCenter.lng));
    }, 0);

    // Fit projection cleanly around visible listings so pins never clump in the dead center
    const baseLatSpan = Math.max(maxLatDelta * 1.45, 0.011);
    const baseLngSpan = Math.max(maxLngDelta * 1.45, 0.014);
    const latSpan = baseLatSpan / zoom;
    const lngSpan = baseLngSpan / zoom;

    const placed = [];
    return listings.map((item) => {
      const coords = item.coordinates || resolvedCenter;
      let x = ((coords.lng - resolvedCenter.lng) / lngSpan) * 34 + 50;
      let y = (-(coords.lat - resolvedCenter.lat) / latSpan) * 32 + 50;

      // Gently nudge pins that land directly on the center dot or on top of another pin
      if (Math.hypot(x - 50, y - 50) < 9) {
        x += x >= 50 ? 9 : -9;
        y += y >= 50 ? 8 : -8;
      }

      for (const prev of placed) {
        const dist = Math.hypot(x - prev.x, y - prev.y);
        if (dist < 11) {
          const angle = Math.atan2(y - prev.y || 1, x - prev.x || 1);
          x += Math.cos(angle) * (11 - dist);
          y += Math.sin(angle) * (11 - dist);
        }
      }

      const clamped = {
        x: Math.min(86, Math.max(14, x)),
        y: Math.min(78, Math.max(20, y)),
      };
      placed.push(clamped);

      return { item, pos: clamped };
    });
  }, [listings, resolvedCenter, zoom]);

  return (
    <div className="relative w-full h-[340px] sm:h-[420px] rounded-xl border border-border bg-card overflow-hidden select-none">
      {/* Subtle neighborhood street grid */}
      <svg
        className="absolute inset-0 w-full h-full text-border/70"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id="neighborhood-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#neighborhood-grid)" />
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="currentColor" strokeWidth="1.25" strokeDasharray="6 6" />
        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="currentColor" strokeWidth="1.25" strokeDasharray="6 6" />
        <circle
          cx="50%"
          cy="50%"
          r={`${Math.min(44, 30 * zoom)}%`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
      </svg>

      {/* Top-left active zone label (kept clear of pins) */}
      <div className="absolute top-3 left-3 z-30 rounded-lg border border-border bg-background/95 backdrop-blur-xs px-2.5 py-1.5 text-xs flex items-center gap-2 max-w-[calc(100%-4.5rem)]">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
        <span className="font-medium text-foreground truncate">{resolvedCenter.name}</span>
      </div>

      {/* Clean center user location dot */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none flex items-center justify-center"
        title={`Center: ${resolvedCenter.name}`}
      >
        <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
          <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-background shadow-xs" />
        </span>
      </div>

      {/* Food listing pins */}
      {positionedListings.map(({ item, pos }) => (
        <FoodMapMarker
          key={item.id}
          listing={item}
          xPercent={pos.x}
          yPercent={pos.y}
          selected={selectedListing?.id === item.id}
          onSelect={onSelectListing}
        />
      ))}

      {/* Map controls */}
      <div className="absolute top-3 right-3 z-30 flex flex-col rounded-lg border border-border bg-background overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))))}
          className="w-9 h-9 flex items-center justify-center text-foreground hover:bg-muted border-b border-border"
          aria-label="Zoom in"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(1))))}
          className="w-9 h-9 flex items-center justify-center text-foreground hover:bg-muted border-b border-border"
          aria-label="Zoom out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          className="w-9 h-9 flex items-center justify-center text-foreground hover:bg-muted"
          aria-label="Reset map zoom"
        >
          <Crosshair className="w-4 h-4" />
        </button>
      </div>

      {/* Map legend */}
      <div className="absolute bottom-3 left-3 right-3 z-30 rounded-lg border border-border bg-background/95 backdrop-blur-xs px-3 py-2 text-xs text-muted-foreground flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="font-mono tabular-nums text-foreground">
          Radius {radiusMiles} mi
        </span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{listings.length} pins visible</span>
        {selectedListing && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-foreground font-medium truncate max-w-full">
              {selectedListing.title} ({formatDistance(selectedListing.distanceMiles)})
            </span>
          </>
        )}
      </div>
    </div>
  );
}
