/**
 * event.validator.ts — Zod schemas for event creation requests.
 */

import { z } from 'zod';

export const createEventSchema = z.object({
  name: z.string().min(3, 'Event name must be at least 3 characters.').max(255),
  description: z.string().max(5000).optional(),
  location: z.string().min(3, 'Location must be at least 3 characters.').max(500),
  // event_date must be a valid ISO date string in the future.
  event_date: z
    .string()
    .datetime({ message: 'event_date must be a valid ISO 8601 datetime string.' })
    .refine((date) => new Date(date) > new Date(), {
      message: 'Event date must be in the future.',
    }),
  capacity: z
    .number()
    .int('Capacity must be a whole number.')
    .min(1, 'Capacity must be at least 1 seat.'),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
