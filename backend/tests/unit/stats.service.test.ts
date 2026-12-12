import { describe, expect, it } from 'vitest';
import { StatsService } from '../../src/admin/stats.service';
import type { RawStats } from '../../src/admin/stats.types';
import { fixedClock } from '../helpers/fakes';

const raw = (perEvent: RawStats['perEvent']): RawStats => ({
  totalEvents: perEvent.length,
  upcomingEvents: perEvent.length,
  confirmedBookings: 0,
  cancelledBookings: 0,
  ticketsSold: 0,
  revenueCents: 0,
  perEvent,
});

const service = (data: RawStats) => new StatsService({ collect: async () => data }, fixedClock('2030-01-01T00:00:00Z'));

describe('StatsService', () => {
  it('keeps only the top 5 events by revenue', async () => {
    const perEvent = Array.from({ length: 7 }, (_, i) => ({
      id: `e${i}`,
      name: `E${i}`,
      ticketsSold: 1,
      revenueCents: i * 100,
      seatsAvailable: 1,
    }));
    const stats = await service(raw(perEvent)).getSalesStats();
    expect(stats.topEvents.map((e) => e.id)).toEqual(['e6', 'e5', 'e4', 'e3', 'e2']);
  });

  it('reports zero occupancy when an event has no capacity', async () => {
    const stats = await service(
      raw([{ id: 'e', name: 'E', ticketsSold: 0, revenueCents: 0, seatsAvailable: 0 }]),
    ).getSalesStats();
    expect(stats.topEvents[0]!.occupancy).toBe(0);
  });
});
