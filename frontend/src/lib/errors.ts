import { ApiError } from './api';

/** Human-readable message for any thrown value. */
export const errorMessage = (err: unknown): string =>
  err instanceof ApiError || err instanceof Error ? err.message : 'Something went wrong';

/** Maps API validation details to a { field: message } object. */
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError) || !err.details) return {};
  return Object.fromEntries(err.details.filter((d) => d.field).map((d) => [d.field!, d.message]));
}
