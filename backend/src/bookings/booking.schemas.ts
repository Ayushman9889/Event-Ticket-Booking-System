import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z
    .number({ error: 'Number of tickets is required and must be a number' })
    .int('Number of tickets must be a whole number')
    .min(1, 'You must book at least 1 ticket')
    .max(10_000, 'Too many tickets requested'),
});
