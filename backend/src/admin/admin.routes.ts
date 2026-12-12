import { Router } from 'express';
import type { AuthService } from '../auth/auth.service';
import { authenticate, requireAdmin } from '../middleware/authenticate';
import type { StatsService } from './stats.service';

export function adminRoutes(stats: StatsService, auth: AuthService): Router {
  const router = Router();
  router.use(authenticate(auth), requireAdmin);

  router.get('/stats', async (_req, res) => {
    res.json(await stats.getSalesStats());
  });

  return router;
}
