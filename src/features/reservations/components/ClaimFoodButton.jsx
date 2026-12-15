'use client';

import { useState } from 'react';
import { Check, Navigation } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
import { DirectionsModal } from '@/features/discovery/components/DirectionsModal';
import { useReservations } from '../hooks/useReservations';

export function ClaimFoodButton({
  listing,
  onClaimed,
  size = 'sm',
  className = '',
  buttonDisabled = false,
}) {
  const { user, profile } = useAuth();
  const { reservations, claimFood } = useReservations();
  const [claiming, setClaiming] = useState(false);
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [confirmedReservation, setConfirmedReservation] = useState(null);

  const currentUserId = user?.uid || profile?.uid;
  const isOwnListing = Boolean(
    currentUserId && listing?.donorId && currentUserId === listing.donorId
  );
  const isAvailable = listing.status === LISTING_STATUS.AVAILABLE;

  const activeUserReservation =
    confirmedReservation ||
    reservations.find(
      (res) =>
        res.listingId === listing.id &&
        res.status === 'confirmed' &&
        (!currentUserId || res.claimantId === currentUserId)
    ) ||
    null;

  const isButtonDisabled = buttonDisabled || isOwnListing || claiming || !isAvailable;

  const destinationInfo = {
    title: listing.title || activeUserReservation?.listingTitle || 'Confirmed Pickup',
    pickupCode: activeUserReservation?.pickupCode || '',
    pickupAddress: listing.pickupAddress || activeUserReservation?.pickupAddress || '',
    neighborhood: listing.neighborhood || activeUserReservation?.neighborhood || '',
    coordinates: listing.coordinates || activeUserReservation?.coordinates || null,
  };

  const handleClaim = async (e) => {
    e.stopPropagation();

    if (isButtonDisabled) return;

    setClaiming(true);

    try {
      const reservation = await claimFood(listing);
      setConfirmedReservation(reservation);
      toast.success(
        `Pickup confirmed for "${listing.title}" — Code ${reservation.pickupCode}`,
        {
          action: {
            label: 'Get Directions',
            onClick: () => setDirectionsOpen(true),
          },
        }
      );

      if (onClaimed) onClaimed(reservation);
    } catch (err) {
      toast.error(err?.message || 'Unable to reserve this listing right now.');
    } finally {
      setClaiming(false);
    }
  };

  const handleOpenDirections = (e) => {
    e.stopPropagation();
    setDirectionsOpen(true);
  };

  const effectiveStatus = confirmedReservation
    ? LISTING_STATUS.RESERVED
    : listing.status;

  if (effectiveStatus !== LISTING_STATUS.AVAILABLE) {
    return (
      <>
        <div
          className={`inline-flex items-center gap-2 ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {activeUserReservation && effectiveStatus === LISTING_STATUS.RESERVED && (
            <Button
              size={size}
              variant="secondary"
              onClick={handleOpenDirections}
              className="whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5 mr-1.5" />
              Get Directions
            </Button>
          )}
          <Button
            size={size}
            variant="outline"
            disabled
            className="whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5 mr-1.5" />
            {effectiveStatus === LISTING_STATUS.COMPLETED
              ? 'Completed'
              : 'Reserved'}
          </Button>
        </div>

        <DirectionsModal
          open={directionsOpen}
          onClose={() => setDirectionsOpen(false)}
          destinationInfo={destinationInfo}
        />
      </>
    );
  }

  return (
    <>
      <Button
        size={size}
        onClick={handleClaim}
        disabled={isButtonDisabled}
        title={isOwnListing ? 'You cannot claim your own listing' : undefined}
        className={`whitespace-nowrap ${className}`}
      >
        {claiming ? 'Reserving...' : 'Claim Pickup'}
      </Button>

      <DirectionsModal
        open={directionsOpen}
        onClose={() => setDirectionsOpen(false)}
        destinationInfo={destinationInfo}
      />
    </>
  );
}
