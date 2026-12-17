'use client';

import { MapPin, Clock, Lock, Scale, UserCheck, X } from 'lucide-react';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { formatPickupWindow, formatRelativeTime } from '@/lib/utils/dateUtils';
import {
  getCategoryLabel,
  getListingStatusLabel,
  isListingDelivered,
  isListingReadyForPickup,
  isReservationAccepted,
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '../constants/foodCategories';
import { isListingExpired } from '../utils/listingExpiry';
import { ClaimFoodButton } from '@/features/reservations/components/ClaimFoodButton';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function FoodDetails({ listing, onClose, onClaimed }) {
  const { user, profile } = useAuth();
  const { reservations } = useReservations();

  if (!listing) return null;

  const currentUserId = user?.uid || profile?.uid;
  const isDonor = Boolean(
    currentUserId && listing?.donorId && currentUserId === listing.donorId
  );

  const activeUserReservation = listing?.activeReservationId
    ? reservations.find(
        (res) =>
          res.id === listing.activeReservationId &&
          res.claimantId === currentUserId
      ) || null
    : null;

  const isAcceptedClaimant = Boolean(
    currentUserId &&
      !isDonor &&
      (listing?.claimedById === currentUserId ||
        activeUserReservation?.claimantId === currentUserId) &&
      (isListingReadyForPickup(listing.status) ||
        listing.status === LISTING_STATUS.PICKED_UP ||
        isListingDelivered(listing.status) ||
        (activeUserReservation &&
          (isReservationAccepted(activeUserReservation.status) ||
            activeUserReservation.status === RESERVATION_STATUS.PICKED_UP ||
            activeUserReservation.status === RESERVATION_STATUS.COMPLETED)))
  );

  const expired = isListingExpired(listing);
  const effectiveStatus = expired ? LISTING_STATUS.EXPIRED : listing.status;

  const canSeePrivatePickupDetails = isDonor || isAcceptedClaimant;
  const revealedAddress =
    activeUserReservation?.pickupAddress || listing.pickupAddress || '';
  const revealedInstructions =
    activeUserReservation?.pickupInstructions || listing.pickupInstructions || '';
  const revealedContact =
    activeUserReservation?.donorContact || listing.contactInfo || '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={listing.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-border bg-background overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-60 bg-muted border-b border-border">
          <ImageWithFallback
            src={listing.imageUrl || '/images/food-homemade-pasta.jpg'}
            alt={listing.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-md bg-background/90 border border-border flex items-center justify-center text-foreground hover:bg-background"
            aria-label="Close details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground">
              {getCategoryLabel(listing.category)} · {getListingStatusLabel(effectiveStatus)} · Posted {formatRelativeTime(listing.createdAt)}
            </p>
            <h2 className="font-display text-2xl font-semibold text-foreground">
              {listing.title}
            </h2>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">{listing.description}</p>

          <div className="grid sm:grid-cols-2 gap-4 py-4 border-y border-border text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-medium text-foreground">{listing.neighborhood}</p>
                {canSeePrivatePickupDetails ? (
                  <>
                    {revealedAddress && (
                      <p className="text-xs text-foreground">{revealedAddress}</p>
                    )}
                    {revealedInstructions && revealedInstructions !== revealedAddress && (
                      <p className="text-xs text-muted-foreground">
                        Instructions: {revealedInstructions}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>Exact pickup address unlocks after donor acceptance</span>
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground">
                  {expired ? 'Expired On' : 'Best Before'}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {formatPickupWindow(listing.bestBefore)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Scale className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground tabular-nums">
                  {listing.servings} Servings · {listing.weightLbs || 3} lbs
                </p>
                <p className="text-xs text-muted-foreground">
                  {listing.dietaryTags?.length
                    ? listing.dietaryTags.join(' · ')
                    : 'Standard preparation'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground">{listing.donorName}</p>
                {canSeePrivatePickupDetails ? (
                  <p className="text-xs text-muted-foreground">
                    Contact: {revealedContact || 'Available via donor profile'}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Contact shared once pickup request is accepted
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Close
            </button>
            <ClaimFoodButton
              listing={listing}
              size="default"
              buttonDisabled={isDonor}
              onClaimed={(res) => {
                if (onClaimed) onClaimed(res);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
