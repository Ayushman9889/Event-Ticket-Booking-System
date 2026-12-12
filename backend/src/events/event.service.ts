import type { Clock } from '../shared/clock';
import { ConflictError, NotFoundError, ValidationError } from '../shared/errors';
import { toCents } from '../shared/money';
import { isUniqueViolation } from '../shared/prisma-errors';
import type { EventRepository } from './event.repository';
import type { CreateEventInput, SearchQuery, UpdateEventInput } from './event.schemas';
import type { EventData, EventFilter, EventRecord } from './event.types';

const duplicateCode = (code: string) =>
  new ConflictError(`An event with code "${code}" already exists`, 'DUPLICATE_EVENT_CODE');

/** Event catalogue management and querying. */
export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  list({ includePast = false } = {}): Promise<EventRecord[]> {
    return this.events.findMany(includePast ? {} : { startsAfter: this.clock.now() });
  }

  search(query: SearchQuery): Promise<EventRecord[]> {
    const filter: EventFilter = {
      startsAfter: query.includePast ? undefined : this.clock.now(),
      text: query.q,
      name: query.name,
      venue: query.venue,
      category: query.category,
      from: query.from,
      to: query.to,
      minPriceCents: query.minPrice === undefined ? undefined : toCents(query.minPrice),
      maxPriceCents: query.maxPrice === undefined ? undefined : toCents(query.maxPrice),
    };
    return this.events.findMany(filter, query.sort);
  }

  async get(id: string): Promise<EventRecord> {
    const event = await this.events.findById(id);
    if (!event) throw new NotFoundError('Event not found');
    return event;
  }

  async create(input: CreateEventInput): Promise<EventRecord> {
    this.assertInFuture(input.startsAt);
    await this.assertCodeAvailable(input.code);
    const { price, imageUrl, ...rest } = input;
    return this.withDuplicateGuard(input.code, () =>
      this.events.create({ ...rest, priceCents: toCents(price), imageUrl: imageUrl ?? null }),
    );
  }

  async update(id: string, input: UpdateEventInput): Promise<EventRecord> {
    const existing = await this.get(id);
    if (input.startsAt) this.assertInFuture(input.startsAt);
    if (input.code && input.code !== existing.code) await this.assertCodeAvailable(input.code);

    const { price, ...rest } = input;
    const data: Partial<EventData> = { ...rest };
    if (price !== undefined) data.priceCents = toCents(price);
    return this.withDuplicateGuard(input.code ?? existing.code, () => this.events.update(id, data));
  }

  async delete(id: string): Promise<void> {
    await this.get(id);
    await this.events.delete(id);
  }

  async addSeats(id: string, seats: number): Promise<EventRecord> {
    await this.get(id);
    return this.events.addSeats(id, seats);
  }

  private assertInFuture(date: Date): void {
    if (date <= this.clock.now()) {
      throw new ValidationError('Event date must be in the future', [
        { field: 'startsAt', message: 'Event date must be in the future' },
      ]);
    }
  }

  private async assertCodeAvailable(code: string): Promise<void> {
    if (await this.events.findByCode(code)) throw duplicateCode(code);
  }

  /** Converts a DB unique-constraint race into the same domain error. */
  private async withDuplicateGuard<T>(code: string, action: () => Promise<T>): Promise<T> {
    try {
      return await action();
    } catch (err) {
      if (isUniqueViolation(err)) throw duplicateCode(code);
      throw err;
    }
  }
}
