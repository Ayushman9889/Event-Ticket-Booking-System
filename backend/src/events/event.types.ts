export const EVENT_CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'festival',
  'workshop',
  'other',
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

/** Event as stored (money in cents). */
export interface EventRecord {
  id: string;
  code: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  startsAt: Date;
  priceCents: number;
  seatsAvailable: number;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Event as returned by the API (money in currency units). */
export interface EventDto {
  id: string;
  code: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EventData {
  code: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  startsAt: Date;
  priceCents: number;
  seatsAvailable: number;
  imageUrl: string | null;
}

export const EVENT_SORTS = ['date', 'price-asc', 'price-desc', 'name'] as const;
export type EventSort = (typeof EVENT_SORTS)[number];

export interface EventFilter {
  startsAfter?: Date;
  text?: string;
  name?: string;
  venue?: string;
  category?: string;
  from?: Date;
  to?: Date;
  minPriceCents?: number;
  maxPriceCents?: number;
}
