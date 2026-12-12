export interface EventSales {
  id: string;
  name: string;
  ticketsSold: number;
  revenue: number;
  seatsAvailable: number;
  /** Share of total capacity sold, 0..1 */
  occupancy: number;
}

export interface SalesStats {
  totalEvents: number;
  upcomingEvents: number;
  confirmedBookings: number;
  cancelledBookings: number;
  ticketsSold: number;
  revenue: number;
  topEvents: EventSales[];
}

/** Raw aggregates, in cents, as read from storage. */
export interface RawStats {
  totalEvents: number;
  upcomingEvents: number;
  confirmedBookings: number;
  cancelledBookings: number;
  ticketsSold: number;
  revenueCents: number;
  perEvent: { id: string; name: string; ticketsSold: number; revenueCents: number; seatsAvailable: number }[];
}
