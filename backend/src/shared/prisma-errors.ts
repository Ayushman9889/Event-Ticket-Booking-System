import { Prisma } from '@prisma/client';

/** True when a Prisma error is a unique-constraint violation. */
export const isUniqueViolation = (err: unknown): boolean =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
