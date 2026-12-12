import type { PrismaClient } from '@prisma/client';
import type { RawStats } from './stats.types';

export interface StatsRepository {
  collect(now: Date): Promise<RawStats>;
}

export class PrismaStatsRepository implements StatsRepository {
  constructor(private readonly db: PrismaClient) {}

  async collect(now: Date): Promise<RawStats> {
    const [totalEvents, upcomingEvents, byStatus, byEvent] = await Promise.all([
      this.db.event.count(),
      this.db.event.count({ where: { startsAt: { gt: now } } }),
      this.db.booking.groupBy({ by: ['status'], _count: { _all: true }, _sum: { tickets: true, totalCents: true } }),
      this.db.booking.groupBy({
        by: ['eventId'],
        where: { status: 'CONFIRMED' },
        _sum: { tickets: true, totalCents: true },
      }),
    ]);

    const confirmed = byStatus.find((s) => s.status === 'CONFIRMED');
    const cancelled = byStatus.find((s) => s.status === 'CANCELLED');
    const events = await this.db.event.findMany({
      where: { id: { in: byEvent.map((e) => e.eventId) } },
      select: { id: true, name: true, seatsAvailable: true },
    });
    const eventById = new Map(events.map((e) => [e.id, e]));

    return {
      totalEvents,
      upcomingEvents,
      confirmedBookings: confirmed?._count._all ?? 0,
      cancelledBookings: cancelled?._count._all ?? 0,
      ticketsSold: confirmed?._sum.tickets ?? 0,
      revenueCents: confirmed?._sum.totalCents ?? 0,
      perEvent: byEvent.flatMap((row) => {
        const event = eventById.get(row.eventId);
        if (!event) return [];
        return [
          {
            id: event.id,
            name: event.name,
            seatsAvailable: event.seatsAvailable,
            ticketsSold: row._sum.tickets ?? 0,
            revenueCents: row._sum.totalCents ?? 0,
          },
        ];
      }),
    };
  }
}
