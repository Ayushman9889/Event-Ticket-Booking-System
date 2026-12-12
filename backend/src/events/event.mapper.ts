import { fromCents } from '../shared/money';
import type { EventDto, EventRecord } from './event.types';

export const toEventDto = (e: EventRecord): EventDto => ({
  id: e.id,
  code: e.code,
  name: e.name,
  description: e.description,
  venue: e.venue,
  category: e.category,
  startsAt: e.startsAt.toISOString(),
  price: fromCents(e.priceCents),
  seatsAvailable: e.seatsAvailable,
  imageUrl: e.imageUrl,
  createdAt: e.createdAt.toISOString(),
  updatedAt: e.updatedAt.toISOString(),
});
