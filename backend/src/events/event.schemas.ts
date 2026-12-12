import { z } from 'zod';
import { hasAtMostTwoDecimals } from '../shared/money';
import { EVENT_CATEGORIES, EVENT_SORTS } from './event.types';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** Parses an ISO date string into a Date, reporting invalid values. */
const toDate = (value: string, ctx: z.RefinementCtx): Date => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    ctx.addIssue({ code: 'custom', message: 'Invalid date' });
    return z.NEVER;
  }
  return date;
};

const dateTime = z.string({ error: 'Date and time is required' }).transform(toDate);

const price = z
  .number({ error: 'Price must be a number' })
  .min(0, 'Price cannot be negative')
  .max(1_000_000, 'Price is too high')
  .refine(hasAtMostTwoDecimals, 'Price can have at most 2 decimal places');

const seats = z
  .number({ error: 'Seats must be a number' })
  .int('Seats must be a whole number')
  .min(0, 'Seats cannot be negative')
  .max(1_000_000, 'Too many seats');

const text = (label: string, max = 200) =>
  z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`).max(max);

export const createEventSchema = z.object({
  code: text('Event code', 40)
    .toUpperCase()
    .regex(/^[A-Z0-9-_]+$/, 'Event code may only contain letters, numbers, - and _'),
  name: text('Name'),
  description: z.string().trim().max(2000).default(''),
  venue: text('Venue'),
  category: z.enum(EVENT_CATEGORIES, { error: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}` }),
  startsAt: dateTime,
  price,
  seatsAvailable: seats,
  imageUrl: z.url('Image URL must be a valid URL').nullish(),
});

export const updateEventSchema = createEventSchema.partial().extend({
  description: z.string().trim().max(2000).optional(),
});

export const addSeatsSchema = z.object({
  seats: z
    .number({ error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .min(1, 'You must add at least 1 seat')
    .max(1_000_000),
});

const optionalText = z.string().trim().min(1).optional();
const queryNumber = z.coerce.number({ error: 'Must be a number' }).min(0).optional();

export const listQuerySchema = z.object({
  includePast: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

export const searchQuerySchema = listQuerySchema
  .extend({
    q: optionalText,
    name: optionalText,
    venue: optionalText,
    category: z.enum(EVENT_CATEGORIES).optional(),
    from: z.string().transform(toDate).optional(),
    // A date-only upper bound is inclusive of the whole day.
    to: z
      .string()
      .transform((v, ctx) => toDate(DATE_ONLY.test(v) ? `${v}T23:59:59.999Z` : v, ctx))
      .optional(),
    minPrice: queryNumber,
    maxPrice: queryNumber,
    sort: z.enum(EVENT_SORTS, { error: `sort must be one of: ${EVENT_SORTS.join(', ')}` }).default('date'),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice cannot be greater than maxPrice',
    path: ['minPrice'],
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: '"from" date must be before "to" date',
    path: ['from'],
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;
