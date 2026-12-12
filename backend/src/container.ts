import type { PrismaClient } from '@prisma/client';
import { PrismaStatsRepository } from './admin/stats.repository';
import { StatsService } from './admin/stats.service';
import { AuthService } from './auth/auth.service';
import { BcryptPasswordHasher } from './auth/password-hasher';
import { JwtTokenService } from './auth/token-service';
import { PrismaUserRepository } from './auth/user.repository';
import { PrismaBookingRepository } from './bookings/booking.repository';
import { BookingService } from './bookings/booking.service';
import { env } from './config/env';
import { prisma } from './db/prisma';
import { PrismaEventRepository } from './events/event.repository';
import { EventService } from './events/event.service';
import { type Clock, systemClock } from './shared/clock';

/** Composition root: wires concrete implementations into services. */
export function buildContainer(options: { db?: PrismaClient; clock?: Clock } = {}) {
  const db = options.db ?? prisma;
  const clock = options.clock ?? systemClock;

  const authService = new AuthService(
    new PrismaUserRepository(db),
    new BcryptPasswordHasher(),
    new JwtTokenService(env.jwtSecret, env.jwtExpiresIn),
  );

  const eventRepository = new PrismaEventRepository(db);
  const eventService = new EventService(eventRepository, clock);
  const bookingService = new BookingService(new PrismaBookingRepository(db), eventRepository, clock);

  const statsService = new StatsService(new PrismaStatsRepository(db), clock);

  return { db, clock, authService, eventService, bookingService, statsService };
}

export type Container = ReturnType<typeof buildContainer>;
