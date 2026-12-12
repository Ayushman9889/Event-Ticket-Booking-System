import type { PrismaClient } from '@prisma/client';
import { AuthService } from './auth/auth.service';
import { BcryptPasswordHasher } from './auth/password-hasher';
import { JwtTokenService } from './auth/token-service';
import { PrismaUserRepository } from './auth/user.repository';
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

  const eventService = new EventService(new PrismaEventRepository(db), clock);

  return { db, clock, authService, eventService };
}

export type Container = ReturnType<typeof buildContainer>;
