import type { Clock } from '../shared/clock';
import { fromCents } from '../shared/money';
import type { StatsRepository } from './stats.repository';
import type { SalesStats } from './stats.types';

const TOP_EVENTS = 5;
const round3 = (n: number) => Math.round(n * 1000) / 1000;

/** Sales analytics for the admin dashboard. */
export class StatsService {
  constructor(
    private readonly stats: StatsRepository,
    private readonly clock: Clock,
  ) {}

  async getSalesStats(): Promise<SalesStats> {
    const raw = await this.stats.collect(this.clock.now());
    return {
      totalEvents: raw.totalEvents,
      upcomingEvents: raw.upcomingEvents,
      confirmedBookings: raw.confirmedBookings,
      cancelledBookings: raw.cancelledBookings,
      ticketsSold: raw.ticketsSold,
      revenue: fromCents(raw.revenueCents),
      topEvents: [...raw.perEvent]
        .sort((a, b) => b.revenueCents - a.revenueCents)
        .slice(0, TOP_EVENTS)
        .map((e) => {
          const capacity = e.ticketsSold + e.seatsAvailable;
          return {
            id: e.id,
            name: e.name,
            ticketsSold: e.ticketsSold,
            revenue: fromCents(e.revenueCents),
            seatsAvailable: e.seatsAvailable,
            occupancy: capacity === 0 ? 0 : round3(e.ticketsSold / capacity),
          };
        }),
    };
  }
}
