import type { RequestHandler } from 'express';
import type { AuthService } from '../auth/auth.service';
import { ForbiddenError, UnauthorizedError } from '../shared/errors';

/** Requires a valid `Authorization: Bearer <jwt>` header and sets `req.user`. */
export const authenticate =
  (auth: AuthService): RequestHandler =>
  async (req, _res, next) => {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedError();

    const user = await auth.authenticate(token);
    req.user = { id: user.id, role: user.role };
    next();
  };

/** Must run after `authenticate`. Allows only admins through. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'ADMIN') throw new ForbiddenError('Admin access required');
  next();
};
