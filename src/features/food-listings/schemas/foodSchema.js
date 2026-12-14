import { z } from 'zod';

export const foodListingSchema = z.object({
  title: z.string().trim().min(3, 'Meal title must be at least 3 characters').max(100),
  description: z.string().trim().min(10, 'Add a short description (at least 10 characters)').max(600),
  category: z.string().min(1, 'Select a food category'),
  servings: z.coerce.number().int().min(1, 'Servings must be at least 1').max(200),
  weightLbs: z.coerce.number().min(0.5, 'Weight must be at least 0.5 lbs').max(500).optional(),
  bestBefore: z.string().min(1, 'Specify a best-before date and time'),
  pickupAddress: z.string().trim().min(3, 'Provide a neighborhood or pickup landmark'),
  neighborhood: z.string().trim().min(2, 'Provide a neighborhood name'),
  contactInfo: z.string().trim().min(5, 'Provide a contact phone or email'),
  dietaryTags: z.array(z.string()).default([]),
  imageUrl: z.string().optional(),
  coordinates: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .optional(),
});
