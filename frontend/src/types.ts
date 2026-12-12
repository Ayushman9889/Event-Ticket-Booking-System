export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export const CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'festival',
  'workshop',
  'other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface TicketEvent {
  id: string;
  code: string;
  name: string;
  description: string;
  venue: string;
  category: Category;
  startsAt: string;
  price: number;
  seatsAvailable: number;
  imageUrl: string | null;
}

export interface Booking {
  id: string;
  tickets: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
  event: TicketEvent;
}

export interface EventInput {
  code: string;
  name: string;
  description: string;
  venue: string;
  category: Category;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export type EventSort = 'date' | 'price-asc' | 'price-desc' | 'name';

export interface EventSearch {
  q?: string;
  sort?: EventSort | '';
  category?: Category | '';
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
}

export interface SalesStats {
  totalEvents: number;
  upcomingEvents: number;
  confirmedBookings: number;
  cancelledBookings: number;
  ticketsSold: number;
  revenue: number;
  topEvents: {
    id: string;
    name: string;
    ticketsSold: number;
    revenue: number;
    seatsAvailable: number;
    occupancy: number;
  }[];
}
