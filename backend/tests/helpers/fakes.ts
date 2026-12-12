import type { UserRecord } from '../../src/auth/auth.types';
import type { NewUser, UserRepository } from '../../src/auth/user.repository';
import type { BookingRepository } from '../../src/bookings/booking.repository';
import type { BookingRecord, NewBooking } from '../../src/bookings/booking.types';
import type { EventRepository } from '../../src/events/event.repository';
import type { EventData, EventFilter, EventRecord } from '../../src/events/event.types';

/** Minimal in-memory test doubles for unit-testing services without a DB. */
let seq = 0;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

export class InMemoryUserRepository implements UserRepository {
  users: UserRecord[] = [];
  async findByEmail(email: string) {
    return this.users.find((u) => u.email === email) ?? null;
  }
  async findById(id: string) {
    return this.users.find((u) => u.id === id) ?? null;
  }
  async create(data: NewUser) {
    const user: UserRecord = { id: nextId('user'), role: 'USER', ...data };
    this.users.push(user);
    return user;
  }
}

export class InMemoryEventRepository implements EventRepository {
  events: EventRecord[] = [];

  seed(overrides: Partial<EventRecord> = {}): EventRecord {
    const event: EventRecord = {
      id: nextId('event'),
      code: nextId('CODE'),
      name: 'Event',
      description: '',
      venue: 'Venue',
      category: 'concert',
      startsAt: new Date('2030-01-01T20:00:00Z'),
      priceCents: 1000,
      seatsAvailable: 10,
      imageUrl: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    };
    this.events.push(event);
    return event;
  }
  async findMany(filter: EventFilter) {
    return this.events.filter((e) => !filter.startsAfter || e.startsAt > filter.startsAfter);
  }
  async findById(id: string) {
    return this.events.find((e) => e.id === id) ?? null;
  }
  async findByCode(code: string) {
    return this.events.find((e) => e.code === code) ?? null;
  }
  async create(data: EventData) {
    return this.seed(data);
  }
  async update(id: string, data: Partial<EventData>) {
    const event = (await this.findById(id))!;
    Object.assign(event, data);
    return event;
  }
  async delete(id: string) {
    this.events = this.events.filter((e) => e.id !== id);
  }
  async addSeats(id: string, seats: number) {
    const event = (await this.findById(id))!;
    event.seatsAvailable += seats;
    return event;
  }
}

export class InMemoryBookingRepository implements BookingRepository {
  bookings: BookingRecord[] = [];
  constructor(private readonly events: InMemoryEventRepository) {}

  async createIfSeatsAvailable(data: NewBooking) {
    const event = (await this.events.findById(data.eventId))!;
    if (event.seatsAvailable < data.tickets) return null;
    event.seatsAvailable -= data.tickets;
    const booking: BookingRecord = { id: nextId('booking'), status: 'CONFIRMED', cancelledAt: null, event, ...data };
    this.bookings.push(booking);
    return booking;
  }
  async findById(id: string) {
    return this.bookings.find((b) => b.id === id) ?? null;
  }
  async findByUser(userId: string) {
    return this.bookings.filter((b) => b.userId === userId);
  }
  async cancelIfConfirmed(id: string, at: Date) {
    const booking = (await this.findById(id))!;
    if (booking.status !== 'CONFIRMED') return null;
    booking.status = 'CANCELLED';
    booking.cancelledAt = at;
    booking.event.seatsAvailable += booking.tickets;
    return booking;
  }
}

/** A clock fixed at a given instant. */
export const fixedClock = (iso: string) => ({ now: () => new Date(iso) });
