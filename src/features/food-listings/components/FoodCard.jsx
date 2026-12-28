'use client';

import { MapPin, Clock, CheckCircle2, Eye } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatPickupWindow } from '@/lib/utils/dateUtils';
import { getCategoryLabel, LISTING_STATUS } from '../constants/foodCategories';
import { isListingExpired } from '../utils/listingExpiry';
import { ClaimFoodButton } from '@/features/reservations/components/ClaimFoodButton';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';

export function FoodCard({
  listing,
  distanceLabel,
  selected = false,
  onSelect,
  onOpenDetails,
  onClaimed,
  donorId,
  isGuestPreview = false,
}) {
  const { user, profile } = useAuth();
  const { requireAuth } = useAuthGate();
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
  const statusLabel =
    effectiveStatus === LISTING_STATUS.DELIVERED ||
    effectiveStatus === LISTING_STATUS.COMPLETED
      ? isClaimant
        ? 'Completed'
        : 'Delivered'
      : undefined;

  const handleCardClick = () => {
    requireAuth(
      () => {
        if (onSelect) {
          onSelect(listing);
        } else if (onOpenDetails) {
          onOpenDetails(listing);
        }
      },
      {
        redirectTo: `/?listing=${encodeURIComponent(listing.id)}`,
        reason: 'Sign in to view full food details and request pickup.',
      }
    );
  };

  return (
    <article
      onClick={handleCardClick}
      className={`group rounded-[20px] border bg-card shadow-soft overflow-hidden flex flex-col justify-between transition-all duration-200 cursor-pointer ${
        selected
          ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20 shadow-soft-lg'
          : 'border-border hover:border-foreground/18 hover:shadow-soft-lg'
      }`}
    >
      <div>
        <div className="relative h-48 bg-muted overflow-hidden">
          <ImageWithFallback
            src={listing.imageUrl || '/images/food-homemade-pasta.jpg'}
            alt={listing.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2 pointer-events-none">
            <StatusBadge status={effectiveStatus} label={statusLabel} />
            {distanceLabel && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-border/80 bg-card/95 text-foreground text-[11px] font-medium tabular-nums backdrop-blur-xs shadow-2xs">
                <MapPin className="w-3 h-3 text-[#3B82F6] shrink-0" />
                {distanceLabel}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-2.5">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5 truncate tabular-nums">
            <span className="truncate">{getCategoryLabel(listing.category)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-foreground/80 shrink-0">
              {listing.servings} {Number(listing.servings) === 1 ? 'serving' : 'servings'}
            </span>
          </p>

          <h3 className="font-display text-[17px] font-semibold text-foreground leading-snug group-hover:text-[#16A34A] transition-colors line-clamp-1">
            {listing.title}
          </h3>

          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {listing.description}
          </p>

          {listing.dietaryTags?.length > 0 && (
            <p className="text-xs text-muted-foreground/90 truncate pt-0.5">
              {listing.dietaryTags.join(' · ')}
            </p>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-4 border-t border-border/70 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <span className="truncate font-medium text-foreground">
              {isGuestPreview ? 'Community donor' : listing.donorName}
            </span>
            {!isGuestPreview && listing.donorVerified && (
              <CheckCircle2
                className="w-3.5 h-3.5 text-[#16A34A] shrink-0"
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
                onClick={() =>
                  requireAuth(() => onOpenDetails(listing), {
                    redirectTo: `/?listing=${encodeURIComponent(listing.id)}`,
                    reason: 'Sign in to view full food details and request pickup.',
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-border bg-card text-xs font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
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
