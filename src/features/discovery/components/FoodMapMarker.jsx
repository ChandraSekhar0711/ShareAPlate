'use client';

import { MapPin } from 'lucide-react';
import { LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';

export function FoodMapMarker({ listing, xPercent, yPercent, selected, onSelect }) {
  const isAvailable = listing.status === LISTING_STATUS.AVAILABLE;

  return (
    <button
      type="button"
      onClick={() => onSelect(listing)}
      style={{ left: `${xPercent}%`, top: `${yPercent}%` }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 group flex items-center justify-center focus:outline-none transition-transform duration-150 ${
        selected ? 'z-30 scale-110' : 'z-20 hover:scale-105'
      }`}
      aria-label={`${listing.title} in ${listing.neighborhood}`}
    >
      <span
        className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shadow-sm transition-colors ${
          selected
            ? 'bg-primary text-primary-foreground border-background'
            : isAvailable
              ? 'bg-background text-primary border-primary'
              : 'bg-muted text-muted-foreground border-border'
        }`}
      >
        <MapPin className="w-4 h-4" />
      </span>
      <span
        className={`pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded bg-background/95 border border-border text-[11px] font-medium text-foreground whitespace-nowrap shadow-xs ${
          selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
        } transition-opacity`}
      >
        {listing.neighborhood} · {listing.servings} srv
      </span>
    </button>
  );
}
