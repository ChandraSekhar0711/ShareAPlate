'use client';

import { useState } from 'react';
import { Check, CheckCircle2, ExternalLink, Navigation, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { buildExternalDirectionsUrl } from '@/features/discovery/utils/externalMapsUrl';
import { useReservations } from '../hooks/useReservations';

export function ClaimFoodButton({
  listing,
  onClaimed,
  size = 'sm',
  className = '',
  buttonDisabled = false,
}) {
  const { user, profile } = useAuth();
  const { reservations, claimFood, completeDelivery } = useReservations();
  const [busy, setBusy] = useState(false);

  const currentUserId = user?.uid || profile?.uid;
  const isOwnListing = Boolean(
    currentUserId && listing?.donorId && currentUserId === listing.donorId
  );

  const userReservation =
    reservations.find(
      (res) =>
        res.listingId === listing.id &&
        res.status !== RESERVATION_STATUS.CANCELLED &&
        (!currentUserId || res.claimantId === currentUserId)
    ) || null;

  const isClaimant = Boolean(
    currentUserId &&
      (listing?.claimedById === currentUserId ||
        userReservation?.claimantId === currentUserId)
  );

  const status = listing.status;
  const isAvailable = status === LISTING_STATUS.AVAILABLE;
  const isButtonDisabled = buttonDisabled || isOwnListing || busy || !isAvailable;

  const handleClaim = async (e) => {
    e.stopPropagation();
    if (isButtonDisabled) return;

    setBusy(true);
    try {
      const reservation = await claimFood(listing);
      toast.success(
        `Claimed "${listing.title}" (Code ${reservation.pickupCode}). The donor has been notified to confirm pickup.`
      );
      if (onClaimed) onClaimed(reservation);
    } catch (err) {
      toast.error(err?.message || 'Unable to claim this listing right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteDelivery = async (e) => {
    e.stopPropagation();
    if (busy) return;

    setBusy(true);
    try {
      await completeDelivery({
        reservationId: userReservation?.id || listing.activeReservationId || null,
        listingId: listing.id,
      });
      toast.success(`Delivery marked Completed for "${listing.title}".`);
      if (onClaimed) onClaimed();
    } catch (err) {
      toast.error(err?.message || 'Unable to complete delivery right now.');
    } finally {
      setBusy(false);
    }
  };

  if (status === LISTING_STATUS.ON_DELIVERY) {
    if (isClaimant) {
      return (
        <Button
          size={size}
          onClick={handleCompleteDelivery}
          disabled={busy}
          className={`whitespace-nowrap ${className}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
          {busy ? 'Completing...' : 'Mark Completed'}
        </Button>
      );
    }

    if (isOwnListing) {
      const mapsUrl = buildExternalDirectionsUrl({
        coordinates: listing.coordinates,
        pickupAddress: listing.pickupAddress,
        neighborhood: listing.neighborhood,
      });
      return (
        <Button
          asChild
          size={size}
          variant="secondary"
          className={`whitespace-nowrap ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
            <Navigation className="w-3.5 h-3.5 mr-1.5" />
            Get Directions
            <ExternalLink className="w-3 h-3 ml-1" />
          </a>
        </Button>
      );
    }

    return (
      <Button
        size={size}
        variant="outline"
        disabled
        className={`whitespace-nowrap ${className}`}
      >
        <Truck className="w-3.5 h-3.5 mr-1.5" />
        onDelivery
      </Button>
    );
  }

  if (status === LISTING_STATUS.DELIVERED || status === LISTING_STATUS.COMPLETED) {
    return (
      <Button
        size={size}
        variant="outline"
        disabled
        className={`whitespace-nowrap ${className}`}
      >
        <Check className="w-3.5 h-3.5 mr-1.5" />
        {isClaimant ? 'Completed' : 'Delivered'}
      </Button>
    );
  }

  if (!isAvailable) {
    return (
      <Button
        size={size}
        variant="outline"
        disabled
        className={`whitespace-nowrap ${className}`}
      >
        <Check className="w-3.5 h-3.5 mr-1.5" />
        Reserved
      </Button>
    );
  }

  return (
    <Button
      size={size}
      onClick={handleClaim}
      disabled={isButtonDisabled}
      title={isOwnListing ? 'You cannot claim your own listing' : undefined}
      className={`whitespace-nowrap ${className}`}
    >
      {busy ? 'Claiming...' : 'Claim Pickup'}
    </Button>
  );
}
