/**
 * event.validator.ts — Zod schemas for event / bus route creation requests.
 */

import { z } from 'zod';

export const createEventSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.').max(255),
  description: z.string().max(5000).optional(),
  location: z.string().min(3, 'Location must be at least 3 characters.').max(500),
  // event_date must be a valid ISO date string in the future.
  event_date: z
    .string()
    .datetime({ message: 'event_date must be a valid ISO 8601 datetime string.' })
    .refine((date) => new Date(date) > new Date(), {
      message: 'Departure / event date must be in the future.',
    }),
  capacity: z
    .number()
    .int('Capacity must be a whole number.')
    .min(1, 'Capacity must be at least 1 seat.'),
  // Optional bus / category metadata
  category: z.enum(['BUS', 'CONCERT', 'WORKSHOP', 'SEMINAR']).optional(),
  origin_city: z.string().max(120).optional(),
  destination_city: z.string().max(120).optional(),
  bus_type: z.string().max(120).optional(),
  boarding_point: z.string().max(255).optional(),
  dropping_point: z.string().max(255).optional(),
  price_inr: z.number().int().min(0).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
