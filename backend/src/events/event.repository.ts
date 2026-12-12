import type { Prisma, PrismaClient } from '@prisma/client';
import type { EventData, EventFilter, EventRecord, EventSort } from './event.types';

export interface EventRepository {
  findMany(filter: EventFilter, sort?: EventSort): Promise<EventRecord[]>;
  findById(id: string): Promise<EventRecord | null>;
  findByCode(code: string): Promise<EventRecord | null>;
  create(data: EventData): Promise<EventRecord>;
  update(id: string, data: Partial<EventData>): Promise<EventRecord>;
  delete(id: string): Promise<void>;
  addSeats(id: string, seats: number): Promise<EventRecord>;
}

export class PrismaEventRepository implements EventRepository {
  constructor(private readonly db: PrismaClient) {}

  findMany(filter: EventFilter, sort: EventSort = 'date'): Promise<EventRecord[]> {
    return this.db.event.findMany({ where: toWhere(filter), orderBy: ORDER_BY[sort] });
  }

  findById(id: string) {
    return this.db.event.findUnique({ where: { id } });
  }

  findByCode(code: string) {
    return this.db.event.findUnique({ where: { code } });
  }

  create(data: EventData) {
    return this.db.event.create({ data });
  }

  update(id: string, data: Partial<EventData>) {
    return this.db.event.update({ where: { id }, data });
  }

  async delete(id: string) {
    await this.db.event.delete({ where: { id } });
  }

  addSeats(id: string, seats: number) {
    return this.db.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } });
  }
}

const ORDER_BY: Record<EventSort, Prisma.EventOrderByWithRelationInput[]> = {
  date: [{ startsAt: 'asc' }],
  'price-asc': [{ priceCents: 'asc' }, { startsAt: 'asc' }],
  'price-desc': [{ priceCents: 'desc' }, { startsAt: 'asc' }],
  name: [{ name: 'asc' }],
};

/** Translates a domain filter into a Prisma where clause. */
function toWhere(f: EventFilter): Prisma.EventWhereInput {
  const and: Prisma.EventWhereInput[] = [];
  if (f.startsAfter) and.push({ startsAt: { gt: f.startsAfter } });
  if (f.from) and.push({ startsAt: { gte: f.from } });
  if (f.to) and.push({ startsAt: { lte: f.to } });
  if (f.name) and.push({ name: { contains: f.name } });
  if (f.venue) and.push({ venue: { contains: f.venue } });
  if (f.category) and.push({ category: f.category });
  if (f.minPriceCents !== undefined) and.push({ priceCents: { gte: f.minPriceCents } });
  if (f.maxPriceCents !== undefined) and.push({ priceCents: { lte: f.maxPriceCents } });
  if (f.text) {
    and.push({
      OR: [
        { name: { contains: f.text } },
        { venue: { contains: f.text } },
        { code: { contains: f.text.toUpperCase() } },
      ],
    });
  }
  return { AND: and };
}
