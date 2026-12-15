
'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
import { useReservations } from '../hooks/useReservations';

export function ClaimFoodButton({
  listing,
  onClaimed,
  size = 'sm',
  className = '',
  buttonDisabled = false
}) {
  const { claimFood } = useReservations();
  const [claiming, setClaiming] = useState(false);

  const isAvailable = listing.status === LISTING_STATUS.AVAILABLE;

  const isButtonDisabled = buttonDisabled || claiming || !isAvailable;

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
    } catch {
      toast.error('Unable to reserve this listing right now.');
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
      className={`whitespace-nowrap ${className}`}
    >
      {claiming ? 'Reserving...' : 'Claim Pickup'}
    </Button>
  );
}
