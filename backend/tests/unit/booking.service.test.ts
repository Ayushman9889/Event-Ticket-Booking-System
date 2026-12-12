import { beforeEach, describe, expect, it } from 'vitest';
import { BookingService } from '../../src/bookings/booking.service';
import { fixedClock, InMemoryBookingRepository, InMemoryEventRepository } from '../helpers/fakes';

const NOW = '2030-01-01T12:00:00Z';

describe('BookingService', () => {
  let events: InMemoryEventRepository;
  let bookings: InMemoryBookingRepository;
  let service: BookingService;

  beforeEach(() => {
    events = new InMemoryEventRepository();
    bookings = new InMemoryBookingRepository(events);
    service = new BookingService(bookings, events, fixedClock(NOW));
  });

  describe('book', () => {
    it('computes the total from the current ticket price', async () => {
      const event = events.seed({ priceCents: 1999 });
      const booking = await service.book('u1', event.id, 3);
      expect(booking.totalCents).toBe(5997);
      expect(booking.bookedAt.toISOString()).toBe(new Date(NOW).toISOString());
    });

    it('reports a sold-out event clearly', async () => {
      const event = events.seed({ seatsAvailable: 0 });
      await expect(service.book('u1', event.id, 1)).rejects.toMatchObject({
        code: 'NOT_ENOUGH_SEATS',
        message: 'This event is sold out',
      });
    });

    it('tells the user how many seats are left', async () => {
      const event = events.seed({ seatsAvailable: 2 });
      await expect(service.book('u1', event.id, 5)).rejects.toThrow('Only 2 seat(s) left');
    });

    it('rejects an event starting exactly now', async () => {
      const event = events.seed({ startsAt: new Date(NOW) });
      await expect(service.book('u1', event.id, 1)).rejects.toMatchObject({ code: 'EVENT_STARTED' });
    });

    it('surfaces a lost race on the atomic reservation as NOT_ENOUGH_SEATS', async () => {
      const event = events.seed({ seatsAvailable: 5 });
      bookings.createIfSeatsAvailable = async () => {
        event.seatsAvailable = 1; // another request won the seats
        return null;
      };
      await expect(service.book('u1', event.id, 3)).rejects.toThrow('Only 1 seat(s) left');
    });

    it('throws NotFound for an unknown event', async () => {
      await expect(service.book('u1', 'missing', 1)).rejects.toMatchObject({ status: 404 });
    });
  });

  describe('cancel', () => {
    it('returns seats and stamps the cancellation time', async () => {
      const event = events.seed({ seatsAvailable: 10 });
      const booking = await service.book('u1', event.id, 4);

      const cancelled = await service.cancel('u1', booking.id);

      expect(cancelled.status).toBe('CANCELLED');
      expect(cancelled.cancelledAt?.toISOString()).toBe(new Date(NOW).toISOString());
      expect(event.seatsAvailable).toBe(10);
    });

    it('only allows the owner to cancel', async () => {
      const event = events.seed();
      const booking = await service.book('u1', event.id, 1);
      await expect(service.cancel('u2', booking.id)).rejects.toMatchObject({ status: 403 });
    });

    it('rejects a second cancellation', async () => {
      const event = events.seed();
      const booking = await service.book('u1', event.id, 1);
      await service.cancel('u1', booking.id);
      await expect(service.cancel('u1', booking.id)).rejects.toMatchObject({ code: 'ALREADY_CANCELLED' });
    });

    it('treats a lost race on the atomic cancel as already cancelled', async () => {
      const event = events.seed();
      const booking = await service.book('u1', event.id, 1);
      bookings.cancelIfConfirmed = async () => null;
      await expect(service.cancel('u1', booking.id)).rejects.toMatchObject({ code: 'ALREADY_CANCELLED' });
    });

    it('rejects cancelling once the event has started', async () => {
      const event = events.seed({ startsAt: new Date('2030-01-02T00:00:00Z') });
      const booking = await service.book('u1', event.id, 1);
      const later = new BookingService(bookings, events, fixedClock('2030-01-02T00:00:00Z'));
      await expect(later.cancel('u1', booking.id)).rejects.toMatchObject({ code: 'EVENT_STARTED' });
    });

    it('throws NotFound for an unknown booking', async () => {
      await expect(service.cancel('u1', 'missing')).rejects.toMatchObject({ status: 404 });
    });
  });
});
