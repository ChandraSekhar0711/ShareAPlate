'use client';

import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Hourglass,
  Navigation,
  PackageCheck,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import {
  isListingDelivered,
  isListingReadyForPickup,
  isReservationTerminal,
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { buildExternalDirectionsUrl } from '@/features/discovery/utils/externalMapsUrl';
import { isListingExpired } from '@/features/food-listings/utils/listingExpiry';
import { useReservations } from '../hooks/useReservations';

export function ClaimFoodButton({
  listing,
  onClaimed,
  size = 'sm',
  className = '',
  buttonDisabled = false,
}) {
  const { user, profile } = useAuth();
  const { requireAuth } = useAuthGate();
  const { reservations, claimFood, confirmReceived } = useReservations();
  const [busy, setBusy] = useState(false);

  const currentUserId = user?.uid || profile?.uid;
  const isOwnListing = Boolean(
    currentUserId && listing?.donorId && currentUserId === listing.donorId
  );

  // Match strictly the active non-terminal reservation for this listing when activeReservationId exists
  const userReservation = listing?.activeReservationId
    ? reservations.find(
        (res) =>
          res.id === listing.activeReservationId &&
          !isReservationTerminal(res.status) &&
          (!currentUserId || res.claimantId === currentUserId)
      ) || null
    : reservations.find(
        (res) =>
          res.listingId === listing.id &&
          !isReservationTerminal(res.status) &&
          (!currentUserId || res.claimantId === currentUserId)
      ) || null;

  const isActiveClaimant = Boolean(
    currentUserId &&
      listing?.status !== LISTING_STATUS.AVAILABLE &&
      (listing?.claimedById === currentUserId ||
        userReservation?.claimantId === currentUserId)
  );

  const status = listing.status;
  const expired = isListingExpired(listing);
  const isAvailable = status === LISTING_STATUS.AVAILABLE && !expired;
  const isButtonDisabled = buttonDisabled || isOwnListing || busy || !isAvailable;

  const handleClaim = async (e) => {
    e.stopPropagation();
    if (isButtonDisabled) return;

    const allowed = requireAuth(null, {
      redirectTo: listing?.id ? `/?listing=${encodeURIComponent(listing.id)}` : '/food',
      reason: 'Sign in to request a food pickup from this donor.',
    });
    if (!allowed) return;

    setBusy(true);
    try {
      const reservation = await claimFood(listing);
      toast.success(
        `Pickup requested for "${listing.title}" (Code ${reservation.pickupCode}). The donor has been notified to review your request.`
      );
      if (onClaimed) onClaimed(reservation);
    } catch (err) {
      const message = err?.message || 'Unable to claim this listing right now.';
      toast.error(message);
      if (message.toLowerCase().includes('expired') && onClaimed) {
        onClaimed();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReceived = async (e) => {
    e.stopPropagation();
    if (busy) return;

    const allowed = requireAuth(null, {
      redirectTo: '/my-claims',
      reason: 'Sign in to confirm receipt of your claimed food.',
    });
    if (!allowed) return;

    setBusy(true);
    try {
      await confirmReceived({
        reservationId: listing.activeReservationId || userReservation?.id || null,
        listingId: listing.id,
      });
      toast.success(
        `Confirmed receipt of "${listing.title}"! Status is now Completed.`
      );
      if (onClaimed) onClaimed();
    } catch (err) {
      toast.error(err?.message || 'Unable to confirm receipt right now.');
    } finally {
      setBusy(false);
    }
  };

  if (isListingReadyForPickup(status)) {
    if (isActiveClaimant && !isOwnListing) {
      const mapsUrl = buildExternalDirectionsUrl({
        coordinates: userReservation?.coordinates || listing.coordinates,
        pickupAddress: userReservation?.pickupAddress || listing.pickupAddress,
        neighborhood: userReservation?.neighborhood || listing.neighborhood,
      });
      const isLegacyOnDelivery =
        status === LISTING_STATUS.ON_DELIVERY ||
        userReservation?.status === RESERVATION_STATUS.ON_DELIVERY;

      return (
        <div
          className={`inline-flex flex-wrap items-center gap-2 ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          <Button asChild size={size} variant="secondary" className="whitespace-nowrap">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
              <Navigation className="w-3.5 h-3.5 mr-1.5" />
              Get Directions
              <ExternalLink className="w-3 h-3 ml-1" />
            </a>
          </Button>
          {isLegacyOnDelivery && (
            <Button
              size={size}
              onClick={handleConfirmReceived}
              disabled={busy}
              className="whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
              {busy ? 'Confirming...' : 'Confirm Received'}
            </Button>
          )}
        </div>
      );
    }

    return (
      <Button
        size={size}
        variant="outline"
        disabled
        className={`whitespace-nowrap ${className}`}
      >
        <PackageCheck className="w-3.5 h-3.5 mr-1.5" />
        Ready for Pickup
      </Button>
    );
  }

  if (status === LISTING_STATUS.PICKED_UP) {
    if (isActiveClaimant && !isOwnListing) {
      return (
        <Button
          size={size}
          variant="emerald"
          onClick={handleConfirmReceived}
          disabled={busy}
          className={`whitespace-nowrap ${className}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
          {busy ? 'Confirming...' : 'Confirm Received'}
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
        <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
        Picked Up
      </Button>
    );
  }

  if (isListingDelivered(status)) {
    return (
      <Button
        size={size}
        variant="outline"
        disabled
        className={`whitespace-nowrap ${className}`}
      >
        <Check className="w-3.5 h-3.5 mr-1.5" />
        {isActiveClaimant ? 'Completed' : 'Delivered'}
      </Button>
    );
  }

  if (expired) {
    return (
      <Button
        size={size}
        variant="outline"
        disabled
        className={`whitespace-nowrap ${className}`}
      >
        <Hourglass className="w-3.5 h-3.5 mr-1.5" />
        Expired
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
        <Clock className="w-3.5 h-3.5 mr-1.5" />
        {isActiveClaimant ? 'Pending Approval' : 'Reserved'}
      </Button>
    );
  }

  return (
    <Button
      size={size}
      variant="emerald"
      onClick={handleClaim}
      disabled={isButtonDisabled}
      title={isOwnListing ? 'You cannot claim your own listing' : undefined}
      className={`whitespace-nowrap ${className}`}
    >
      {busy ? 'Requesting...' : 'Claim Pickup'}
    </Button>
  );
}
