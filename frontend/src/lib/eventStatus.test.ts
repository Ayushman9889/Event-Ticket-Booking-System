import { describe, expect, it } from 'vitest';
import { inDays, makeBooking, makeEvent } from '../test/utils';
import { canCancel, getBookability } from './eventStatus';

describe('getBookability', () => {
  it('allows booking a future event with seats', () => {
    expect(getBookability(makeEvent())).toEqual({ canBook: true, reason: null });
  });

  it('blocks a sold-out event', () => {
    expect(getBookability(makeEvent({ seatsAvailable: 0 }))).toEqual({ canBook: false, reason: 'sold-out' });
  });

  it('blocks an event that has started (takes priority over sold out)', () => {
    const event = makeEvent({ startsAt: inDays(-1), seatsAvailable: 0 });
    expect(getBookability(event)).toEqual({ canBook: false, reason: 'started' });
  });

  it('uses the provided "now"', () => {
    const event = makeEvent({ startsAt: '2030-01-01T10:00:00Z' });
    expect(getBookability(event, new Date('2030-01-01T10:00:00Z')).canBook).toBe(false);
    expect(getBookability(event, new Date('2030-01-01T09:59:59Z')).canBook).toBe(true);
  });
});

describe('canCancel', () => {
  it('allows cancelling a confirmed booking for a future event', () => {
    expect(canCancel(makeBooking())).toBe(true);
  });

  it('does not allow cancelling a cancelled booking', () => {
    expect(canCancel(makeBooking({ status: 'cancelled' }))).toBe(false);
  });

  it('does not allow cancelling once the event has started', () => {
    expect(canCancel(makeBooking({ event: makeEvent({ startsAt: inDays(-1) }) }))).toBe(false);
  });
});
