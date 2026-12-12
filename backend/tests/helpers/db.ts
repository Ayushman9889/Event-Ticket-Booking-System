import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../src/db/prisma';

/** Removes all rows so every test starts from a clean database. */
export async function resetDb(): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

let userSeq = 0;

/** Inserts a user directly and returns it with a valid bearer token. */
export async function createUser(overrides: { role?: 'USER' | 'ADMIN'; email?: string; password?: string } = {}) {
  userSeq += 1;
  const password = overrides.password ?? 'Password123';
  const user = await prisma.user.create({
    data: {
      name: `Test User ${userSeq}`,
      email: overrides.email ?? `user${userSeq}@example.com`,
      passwordHash: await bcrypt.hash(password, 4),
      role: overrides.role ?? 'USER',
    },
  });
  const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '1h' });
  return { user, token, auth: `Bearer ${token}` };
}

export const createAdmin = () => createUser({ role: 'ADMIN' });

/** A date `days` days from now (negative for the past). */
export const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

let eventSeq = 0;

/** Inserts an event directly in the database. */
export async function createEvent(
  overrides: Partial<{
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: Date;
    priceCents: number;
    seatsAvailable: number;
  }> = {},
) {
  eventSeq += 1;
  return prisma.event.create({
    data: {
      code: overrides.code ?? `EVT-${eventSeq}`,
      name: overrides.name ?? `Event ${eventSeq}`,
      venue: overrides.venue ?? 'Main Hall',
      category: overrides.category ?? 'concert',
      startsAt: overrides.startsAt ?? daysFromNow(10),
      priceCents: overrides.priceCents ?? 2500,
      seatsAvailable: overrides.seatsAvailable ?? 100,
    },
  });
}

export { prisma };
