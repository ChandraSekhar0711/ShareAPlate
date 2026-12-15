
'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
import { useReservations } from '../hooks/useReservations';

export function ClaimFoodButton({
  listing,
  onClaimed,
  size = 'sm',
  className = '',
  buttonDisabled = false,
}) {
  const { user, profile } = useAuth();
  const { claimFood } = useReservations();
  const [claiming, setClaiming] = useState(false);

  const currentUserId = user?.uid || profile?.uid;
  const isOwnListing = Boolean(
    currentUserId && listing?.donorId && currentUserId === listing.donorId
  );
  const isAvailable = listing.status === LISTING_STATUS.AVAILABLE;

  const isButtonDisabled = buttonDisabled || isOwnListing || claiming || !isAvailable;

  const handleClaim = async (e) => {
    e.stopPropagation();

    if (isButtonDisabled) return;

    setClaiming(true);

    try {
      const reservation = await claimFood(listing);
      toast.success(
        `Reserved "${listing.title}" — Pickup code ${reservation.pickupCode}`
      );

      if (onClaimed) onClaimed(reservation);
    } catch (err) {
      toast.error(err?.message || 'Unable to reserve this listing right now.');
    } finally {
      setClaiming(false);
    }
  };

  if (!isAvailable) {
    return (
      <Button
        size={size}
        variant="outline"
        disabled
        className={`whitespace-nowrap ${className}`}
      >
        <Check className="w-3.5 h-3.5 mr-1.5" />
        {listing.status === LISTING_STATUS.COMPLETED
          ? 'Completed'
          : 'Reserved'}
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
      {claiming ? 'Reserving...' : 'Claim Pickup'}
    </Button>
  );
}
