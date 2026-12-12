import type { Booking, TicketEvent } from '../types';

export type BookingBlocker = 'sold-out' | 'started';

/**
 * Whether an event can be booked right now. "Started" wins over "sold out"
 * because it is the more permanent state.
 */
export function getBookability(
  event: Pick<TicketEvent, 'startsAt' | 'seatsAvailable'>,
  now: Date = new Date(),
): { canBook: boolean; reason: BookingBlocker | null } {
  if (new Date(event.startsAt) <= now) return { canBook: false, reason: 'started' };
  if (event.seatsAvailable <= 0) return { canBook: false, reason: 'sold-out' };
  return { canBook: true, reason: null };
}

/** A booking can be cancelled while confirmed and before the event starts. */
export const canCancel = (booking: Booking, now: Date = new Date()): boolean =>
  booking.status === 'confirmed' && new Date(booking.event.startsAt) > now;

/** Threshold under which the UI warns that seats are running out. */
export const LOW_SEATS_THRESHOLD = 10;
