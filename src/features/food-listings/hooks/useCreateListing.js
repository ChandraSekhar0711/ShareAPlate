'use client';

import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { createFoodListing } from '../services/foodService';
import { foodListingSchema } from '../schemas/foodSchema';

export function useCreateListing() {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submitListing = async (rawValues) => {
    setError('');
    const parsed = foodListingSchema.safeParse(rawValues);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message || 'Please review the form fields.';
      setError(message);
      return { success: false, error: message };
    }

    setSubmitting(true);
    try {
      const created = await createFoodListing(parsed.data, user);
      return { success: true, data: created };
    } catch (err) {
      const message = err?.message || 'Failed to publish food listing.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setSubmitting(false);
    }
  };

  return { submitListing, submitting, error };
}
