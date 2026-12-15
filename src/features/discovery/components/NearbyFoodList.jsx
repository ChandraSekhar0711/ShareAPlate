'use client';

import { MapPin, Clock } from 'lucide-react';
import { formatDistance } from '../utils/distanceCalculator';
import { formatPickupWindow } from '@/lib/utils/dateUtils';
import { ClaimFoodButton } from '@/features/reservations/components/ClaimFoodButton';
import { EmptyState } from '@/components/common/EmptyState';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function NearbyFoodList({ listings, selectedId, onSelect, onClaimed }) {
  const { user, profile } = useAuth();
  const currentUserId = user?.uid || profile?.uid;

  if (!listings.length) {
    return (
      <EmptyState
        icon={MapPin}
        title="No listings in this radius"
        description="Increase the distance radius or choose a neighboring district to discover more fresh meals."
      />
    );
  }

  return (
    <div className="space-y-3 w-full">
      {listings.map((item) => {
        const selected = selectedId === item.id;
        const isDonor = Boolean(
          currentUserId && item?.donorId && currentUserId === item.donorId
        );
        return (
          <div
            key={item.id}
            onClick={() => onSelect && onSelect(item)}
            className={`w-full rounded-xl border p-4 transition-colors cursor-pointer space-y-3 ${
              selected
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-foreground/25'
            }`}
          >
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs text-muted-foreground tabular-nums">
                {item.neighborhood} · {formatDistance(item.distanceMiles)} · {item.servings} servings
              </p>
              <h3 className="text-sm font-semibold text-foreground leading-snug">
                {item.title}
              </h3>
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {item.description}
              </p>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5 tabular-nums min-w-0">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">By {formatPickupWindow(item.bestBefore)}</span>
              </p>
              <div className="shrink-0">
                <ClaimFoodButton
                  listing={item}
                  onClaimed={onClaimed}
                  size="sm"
                  buttonDisabled={isDonor}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
