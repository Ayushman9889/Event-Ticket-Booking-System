import type { EventRepository } from '../events/event.repository';
import type { Clock } from '../shared/clock';
import { BusinessRuleError, ConflictError, ForbiddenError, NotFoundError } from '../shared/errors';
import type { BookingRepository } from './booking.repository';
import type { BookingRecord } from './booking.types';

const notEnoughSeats = (available: number) =>
  new BusinessRuleError(
    'NOT_ENOUGH_SEATS',
    available === 0 ? 'This event is sold out' : `Only ${available} seat(s) left for this event`,
  );

const alreadyCancelled = () => new ConflictError('This booking has already been cancelled', 'ALREADY_CANCELLED');

/** Booking and cancellation business rules. */
export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  async book(userId: string, eventId: string, tickets: number): Promise<BookingRecord> {
    const event = await this.events.findById(eventId);
    if (!event) throw new NotFoundError('Event not found');

    const now = this.clock.now();
    if (event.startsAt <= now) {
      throw new BusinessRuleError('EVENT_STARTED', 'This event has already started and can no longer be booked');
    }
    if (tickets > event.seatsAvailable) throw notEnoughSeats(event.seatsAvailable);

    const booking = await this.bookings.createIfSeatsAvailable({
      userId,
      eventId,
      tickets,
      // Price is captured now so later price changes don't affect the booking.
      totalCents: event.priceCents * tickets,
      bookedAt: now,
    });
    if (!booking) {
      // Someone else took the seats between our read and the atomic reserve.
      const latest = await this.events.findById(eventId);
      throw notEnoughSeats(latest?.seatsAvailable ?? 0);
    }
    return booking;
  }

  /** A single booking, visible only to its owner (others get 404, not 403, to avoid leaking ids). */
  async getForUser(userId: string, bookingId: string): Promise<BookingRecord> {
    const booking = await this.bookings.findById(bookingId);
    if (!booking || booking.userId !== userId) throw new NotFoundError('Booking not found');
    return booking;
  }

  listForUser(userId: string): Promise<BookingRecord[]> {
    return this.bookings.findByUser(userId);
  }

  async cancel(userId: string, bookingId: string): Promise<BookingRecord> {
    const booking = await this.bookings.findById(bookingId);
    if (!booking) throw new NotFoundError('Booking not found');
    if (booking.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings');
    if (booking.status === 'CANCELLED') throw alreadyCancelled();

    const now = this.clock.now();
    if (booking.event.startsAt <= now) {
      throw new BusinessRuleError('EVENT_STARTED', 'Bookings cannot be cancelled after the event has started');
    }

    const cancelled = await this.bookings.cancelIfConfirmed(bookingId, now);
    if (!cancelled) throw alreadyCancelled();
    return cancelled;
  }
}
