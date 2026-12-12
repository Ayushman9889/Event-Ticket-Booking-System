import type { AuthUser } from '../auth/auth.types';

declare global {
  namespace Express {
    interface Request {
      /** Set by the `authenticate` middleware for protected routes. */
      user?: AuthUser;
    }
  }
}

export {};
