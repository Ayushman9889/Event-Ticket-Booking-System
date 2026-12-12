import { z } from 'zod';
import { ValidationError } from './errors';

/**
 * Parses untrusted input with a Zod schema, throwing a ValidationError with
 * per-field details on failure.
 */
export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || undefined,
      message: issue.message,
    }));
    throw new ValidationError(details[0]?.message ?? 'Invalid request', details);
  }
  return result.data;
}
