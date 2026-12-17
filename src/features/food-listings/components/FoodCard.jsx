'use client';

import { MapPin, Clock, CheckCircle2, Utensils, Eye } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { formatPickupWindow } from '@/lib/utils/dateUtils';
import { getCategoryLabel, LISTING_STATUS } from '../constants/foodCategories';
import { isListingExpired } from '../utils/listingExpiry';
import { ClaimFoodButton } from '@/features/reservations/components/ClaimFoodButton';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function FoodCard({
  listing,
  distanceLabel,
  selected = false,
  onSelect,
  onOpenDetails,
  onClaimed,
  donorId,
}) {
  const { user, profile } = useAuth();
  const currentUserId = user?.uid || profile?.uid;
  const effectiveDonorId = donorId ?? listing?.donorId;
  const isDonor = Boolean(
    currentUserId && effectiveDonorId && currentUserId === effectiveDonorId
  );
  const isClaimant = Boolean(
    currentUserId && listing?.claimedById && currentUserId === listing.claimedById
  );

  const expired = isListingExpired(listing);
  const effectiveStatus = expired ? LISTING_STATUS.EXPIRED : listing.status;

  const statusMeta = (() => {
    switch (effectiveStatus) {
      case LISTING_STATUS.AVAILABLE:
        return {
          label: 'Available',
          className:
            'bg-emerald-50/95 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/90 dark:text-emerald-200 dark:border-emerald-700/50',
        };
      case LISTING_STATUS.RESERVED:
        return {
          label: 'Reserved',
          className:
            'bg-amber-50/95 text-amber-800 border-amber-200/80 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-700/50',
        };
      case LISTING_STATUS.READY_FOR_PICKUP:
      case LISTING_STATUS.ON_DELIVERY:
        return {
          label: 'Ready for Pickup',
          className:
            'bg-sky-50/95 text-sky-800 border-sky-200/80 dark:bg-sky-950/90 dark:text-sky-200 dark:border-sky-700/50',
        };
      case LISTING_STATUS.PICKED_UP:
        return {
          label: 'Picked Up',
          className:
            'bg-indigo-50/95 text-indigo-800 border-indigo-200/80 dark:bg-indigo-950/90 dark:text-indigo-200 dark:border-indigo-700/50',
        };
      case LISTING_STATUS.DELIVERED:
      case LISTING_STATUS.COMPLETED:
        return {
          label: isClaimant ? 'Completed' : 'Delivered',
          className:
            'bg-emerald-50/95 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/90 dark:text-emerald-200 dark:border-emerald-700/50',
        };
      case LISTING_STATUS.EXPIRED:
        return {
          label: 'Expired',
          className:
            'bg-muted/95 text-muted-foreground border-border',
        };
      default:
        return {
          label: effectiveStatus || 'Available',
          className: 'bg-background/90 text-muted-foreground border-border',
        };
    }
  })();

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(listing);
    } else if (onOpenDetails) {
      onOpenDetails(listing);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      className={`group rounded-xl border bg-card shadow-xs overflow-hidden flex flex-col justify-between transition-all duration-200 cursor-pointer ${
        selected
          ? 'border-primary ring-2 ring-primary/25 shadow-sm'
          : 'border-border hover:border-foreground/20 hover:shadow-sm'
      }`}
    >
      <div>
        <div className="relative h-44 bg-muted overflow-hidden border-b border-border">
          <ImageWithFallback
            src={listing.imageUrl || '/images/food-homemade-pasta.jpg'}
            alt={listing.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2 pointer-events-none">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-medium backdrop-blur-xs ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>
            {distanceLabel && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-border/80 bg-background/95 text-foreground text-[11px] font-medium tabular-nums backdrop-blur-xs">
                <MapPin className="w-3 h-3 text-primary shrink-0" />
                {distanceLabel}
              </span>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">{getCategoryLabel(listing.category)}</span>
            <span className="inline-flex items-center gap-1 shrink-0 tabular-nums font-medium text-foreground/80">
              <Utensils className="w-3 h-3 text-muted-foreground" />
              {listing.servings} {Number(listing.servings) === 1 ? 'serving' : 'servings'}
            </span>
          </div>

          <h3 className="text-base font-semibold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-1">
            {listing.title}
          </h3>

          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {listing.description}
          </p>

          {listing.dietaryTags?.length > 0 && (
            <p className="text-xs text-muted-foreground truncate pt-0.5">
              {listing.dietaryTags.join(' · ')}
            </p>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3.5 border-t border-border/80 space-y-3 bg-muted/20">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-primary/80" />
            <span className="truncate">{listing.neighborhood}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums shrink-0">
            <Clock className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
            <span>
              {expired ? 'Expired ' : 'By '}
              {formatPickupWindow(listing.bestBefore)}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <span className="truncate font-medium text-foreground">
              {listing.donorName}
            </span>
            {listing.donorVerified && (
              <CheckCircle2
                className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                aria-label="Verified donor"
              />
            )}
          </div>

          <div
            className="flex items-center gap-2 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {onOpenDetails && (
              <button
                type="button"
                onClick={() => onOpenDetails(listing)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-border bg-background text-xs font-medium text-foreground hover:bg-muted transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Details</span>
              </button>
            )}
            <ClaimFoodButton
              listing={listing}
              onClaimed={onClaimed}
              buttonDisabled={isDonor}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
