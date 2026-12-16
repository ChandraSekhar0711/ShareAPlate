'use client';

import { MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { formatPickupWindow } from '@/lib/utils/dateUtils';
import { getCategoryLabel, LISTING_STATUS } from '../constants/foodCategories';
import { ClaimFoodButton } from '@/features/reservations/components/ClaimFoodButton';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function FoodCard({ listing, distanceLabel, onSelect, onClaimed, donorId }) {
  const isAvailable = listing.status === LISTING_STATUS.AVAILABLE;
  const { user, profile } = useAuth();
  const currentUserId = user?.uid || profile?.uid;
  const effectiveDonorId = donorId ?? listing?.donorId;
  const isDonor = Boolean(
    currentUserId && effectiveDonorId && currentUserId === effectiveDonorId
  );
  const isClaimant = Boolean(
    currentUserId && listing?.claimedById && currentUserId === listing.claimedById
  );

  const statusMeta = (() => {
    switch (listing.status) {
      case LISTING_STATUS.AVAILABLE:
        return {
          label: 'Available',
          className: 'text-emerald-600 dark:text-emerald-400',
        };
      case LISTING_STATUS.RESERVED:
        return {
          label: 'Reserved',
          className: 'text-amber-600 dark:text-amber-400',
        };
      case LISTING_STATUS.READY_FOR_PICKUP:
      case LISTING_STATUS.ON_DELIVERY:
        return {
          label: 'Ready for Pickup',
          className: 'text-sky-600 dark:text-sky-400',
        };
      case LISTING_STATUS.PICKED_UP:
        return {
          label: 'Picked Up',
          className: 'text-indigo-600 dark:text-indigo-400',
        };
      case LISTING_STATUS.DELIVERED:
      case LISTING_STATUS.COMPLETED:
        return {
          label: isClaimant ? 'Completed' : 'Delivered',
          className: 'text-emerald-600 dark:text-emerald-400',
        };
      default:
        return {
          label: listing.status || 'Available',
          className: 'text-muted-foreground',
        };
    }
  })();

  return (
    <article
      onClick={() => onSelect && onSelect(listing)}
      className="group rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between transition-colors hover:border-foreground/25 cursor-pointer"
    >
      <div>
        <div className="relative h-48 bg-muted overflow-hidden border-b border-border">
          <ImageWithFallback
            src={listing.imageUrl || '/images/food-homemade-pasta.jpg'}
            alt={listing.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              {getCategoryLabel(listing.category)} · {listing.servings} servings
            </span>
            <span className={`font-medium ${statusMeta.className}`}>
              {statusMeta.label}
            </span>
          </div>

          <h3 className="text-base font-semibold text-foreground leading-snug group-hover:text-primary transition-colors">
            {listing.title}
          </h3>

          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {listing.description}
          </p>

          {listing.dietaryTags?.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {listing.dietaryTags.join(' · ')}
            </p>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-border space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>
              {listing.neighborhood}
              {distanceLabel ? ` (${distanceLabel})` : ''}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>By {formatPickupWindow(listing.bestBefore)}</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <span className="truncate font-medium text-foreground">{listing.donorName}</span>
            {listing.donorVerified && (
              <CheckCircle2
                className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                aria-label="Verified donor"
              />
            )}
          </div>
          
          <ClaimFoodButton listing={listing} onClaimed={onClaimed} buttonDisabled={isDonor} />
        </div>
      </div>
    </article>
  );
}
