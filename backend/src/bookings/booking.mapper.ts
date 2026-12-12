import { toEventDto } from '../events/event.mapper';
import { fromCents } from '../shared/money';
import type { BookingDto, BookingRecord } from './booking.types';

export const toBookingDto = (b: BookingRecord): BookingDto => ({
  id: b.id,
  tickets: b.tickets,
  totalPrice: fromCents(b.totalCents),
  status: b.status === 'CONFIRMED' ? 'confirmed' : 'cancelled',
  bookedAt: b.bookedAt.toISOString(),
  cancelledAt: b.cancelledAt ? b.cancelledAt.toISOString() : null,
  event: toEventDto(b.event),
});
