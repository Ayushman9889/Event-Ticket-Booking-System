import type { Booking, Event, PrismaClient } from '@prisma/client';
import type { BookingRecord, BookingStatus, NewBooking } from './booking.types';

export interface BookingRepository {
  /**
   * Atomically reserves seats and records the booking.
   * Returns null (and changes nothing) if not enough seats remain.
   */
  createIfSeatsAvailable(data: NewBooking): Promise<BookingRecord | null>;
  findById(id: string): Promise<BookingRecord | null>;
  findByUser(userId: string): Promise<BookingRecord[]>;
  /**
   * Atomically marks a confirmed booking as cancelled and returns its seats.
   * Returns null (and changes nothing) if it was already cancelled.
   */
  cancelIfConfirmed(id: string, at: Date): Promise<BookingRecord | null>;
}

const toRecord = (b: Booking & { event: Event }): BookingRecord => ({
  ...b,
  status: b.status as BookingStatus,
});

export class PrismaBookingRepository implements BookingRepository {
  constructor(private readonly db: PrismaClient) {}

  createIfSeatsAvailable(data: NewBooking) {
    return this.db.$transaction(async (tx) => {
      // Conditional decrement: succeeds only if enough seats remain, so two
      // concurrent bookings can never oversell the event.
      const reserved = await tx.event.updateMany({
        where: { id: data.eventId, seatsAvailable: { gte: data.tickets } },
        data: { seatsAvailable: { decrement: data.tickets } },
      });
      if (reserved.count === 0) return null;

      const booking = await tx.booking.create({ data: { ...data, status: 'CONFIRMED' }, include: { event: true } });
      return toRecord(booking);
    });
  }

  async findById(id: string) {
    const booking = await this.db.booking.findUnique({ where: { id }, include: { event: true } });
    return booking && toRecord(booking);
  }

  async findByUser(userId: string) {
    const bookings = await this.db.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
    });
    return bookings.map(toRecord);
  }

  cancelIfConfirmed(id: string, at: Date) {
    return this.db.$transaction(async (tx) => {
      // Only a CONFIRMED booking can flip to CANCELLED: prevents double refunds.
      const flipped = await tx.booking.updateMany({
        where: { id, status: 'CONFIRMED' },
        data: { status: 'CANCELLED', cancelledAt: at },
      });
      if (flipped.count === 0) return null;

      const booking = await tx.booking.findUniqueOrThrow({ where: { id } });
      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });
      return toRecord(await tx.booking.findUniqueOrThrow({ where: { id }, include: { event: true } }));
    });
  }
}
