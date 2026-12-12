import type { EventDto, EventRecord } from '../events/event.types';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface BookingRecord {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalCents: number;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt: Date | null;
  event: EventRecord;
}

export interface NewBooking {
  userId: string;
  eventId: string;
  tickets: number;
  totalCents: number;
  bookedAt: Date;
}

export interface BookingDto {
  id: string;
  tickets: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
  event: EventDto;
}
