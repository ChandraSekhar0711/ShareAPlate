import { z } from 'zod';

export const coordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const phoneOrEmailSchema = z
  .string()
  .trim()
  .min(5, 'Provide a valid phone number or email address')
  .max(120, 'Contact information is too long');

export function sanitizeText(value = '') {
  return String(value).replace(/[<>]/g, '').trim();
}
