'use client';

import { useState } from 'react';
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

  const projectToPercent = (coords) => {
    const latSpan = (0.032 / zoom) * Math.max(0.6, radiusMiles / 2.5);
    const lngSpan = (0.044 / zoom) * Math.max(0.6, radiusMiles / 2.5);
    const dx = ((coords.lng - center.lng) / lngSpan) * 42 + 50;
    const dy = (-(coords.lat - center.lat) / latSpan) * 42 + 50;
    return {
      x: Math.min(90, Math.max(10, dx)),
      y: Math.min(88, Math.max(12, dy)),
    };
  };

  return (
    <div className="relative w-full h-[420px] rounded-xl border border-border bg-card overflow-hidden select-none">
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
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
        <circle
          cx="50%"
          cy="50%"
          r={`${Math.min(44, 24 * zoom)}%`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>

      {/* Center user location pin */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center pointer-events-none"
        title={`Center: ${center.name}`}
      >
        <span className="w-4 h-4 rounded-full bg-foreground border-2 border-background shadow-sm" />
        <span className="mt-1 px-2 py-0.5 rounded bg-background/90 border border-border text-[10px] font-medium text-muted-foreground whitespace-nowrap">
          {center.name}
        </span>
      </div>

      {/* Food listing pins */}
      {listings.map((item) => {
        const pos = projectToPercent(item.coordinates || center);
        return (
          <FoodMapMarker
            key={item.id}
            listing={item}
            xPercent={pos.x}
            yPercent={pos.y}
            selected={selectedListing?.id === item.id}
            onSelect={onSelectListing}
          />
        );
      })}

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
      <div className="absolute bottom-3 left-3 z-30 rounded-lg border border-border bg-background/95 px-3 py-2 text-xs text-muted-foreground flex items-center gap-3">
        <span className="font-mono tabular-nums text-foreground">
          Radius {radiusMiles} mi
        </span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{listings.length} pins visible</span>
        {selectedListing && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-foreground font-medium truncate max-w-[180px]">
              {selectedListing.title} ({formatDistance(selectedListing.distanceMiles)})
            </span>
          </>
        )}
      </div>
    </div>
  );
}
