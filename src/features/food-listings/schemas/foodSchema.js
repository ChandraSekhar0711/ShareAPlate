import { z } from 'zod';
import { parseBestBeforeMs } from '../utils/listingExpiry';

export function isValidPickupCoordinates(coords) {
  if (!coords || typeof coords !== 'object') return false;
  const { lat, lng } = coords;
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
  if (lat === 0 && lng === 0) return false;
  return true;
}

export const pickupCoordinatesSchema = z
  .object(
    {
      lat: z.number({ invalid_type_error: 'Latitude must be a number' }).min(-90).max(90),
      lng: z.number({ invalid_type_error: 'Longitude must be a number' }).min(-180).max(180),
    },
    {
      required_error: 'Select a valid pickup location using GPS or neighborhood search.',
      invalid_type_error: 'Select a valid pickup location using GPS or neighborhood search.',
    }
  )
  .refine((coords) => isValidPickupCoordinates(coords), {
    message: 'Select a valid pickup location using GPS or neighborhood search before publishing.',
  });

export const foodListingSchema = z.object({
  title: z.string().trim().min(3, 'Meal title must be at least 3 characters').max(100),
  description: z.string().trim().min(10, 'Add a short description (at least 10 characters)').max(600),
  category: z.string().min(1, 'Select a food category'),
  servings: z.coerce.number().int().min(1, 'Servings must be at least 1').max(200),
  weightLbs: z.coerce.number().min(0.5, 'Weight must be at least 0.5 lbs').max(500).optional(),
  bestBefore: z
    .string()
    .min(1, 'Specify a best-before date and time')
    .refine(
      (val) => {
        const ms = parseBestBeforeMs(val);
        return ms !== null;
      },
      { message: 'Enter a valid best-before date and time' }
    )
    .refine(
      (val) => {
        const ms = parseBestBeforeMs(val);
        return ms !== null && ms > Date.now();
      },
      { message: 'Best-before date and time must be in the future' }
    ),
  pickupAddress: z.string().trim().min(3, 'Provide a neighborhood or pickup landmark'),
  pickupInstructions: z.string().trim().max(500).optional(),
  neighborhood: z.string().trim().min(2, 'Provide a neighborhood name'),
  contactInfo: z.string().trim().min(5, 'Provide a contact phone or email'),
  dietaryTags: z.array(z.string()).default([]),
  imageUrl: z.string().optional(),
  coordinates: pickupCoordinatesSchema,
});
