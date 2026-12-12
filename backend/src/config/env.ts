import 'dotenv/config';

/** Centralised, typed access to environment configuration. */
export const env = {
  get port(): number {
    return Number(process.env.PORT ?? 4000);
  },
  get jwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET environment variable is required');
    return secret;
  },
  get jwtExpiresIn(): string {
    return process.env.JWT_EXPIRES_IN ?? '1d';
  },
  get corsOrigin(): string {
    return process.env.CORS_ORIGIN ?? 'http://localhost:5173';
  },
};
