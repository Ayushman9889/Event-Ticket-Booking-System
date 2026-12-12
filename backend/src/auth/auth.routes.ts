import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { parseInput } from '../shared/validation';
import { loginSchema, registerSchema } from './auth.schemas';
import type { AuthService } from './auth.service';

export function authRoutes(auth: AuthService): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    res.status(201).json(await auth.register(parseInput(registerSchema, req.body)));
  });

  router.post('/login', async (req, res) => {
    res.json(await auth.login(parseInput(loginSchema, req.body)));
  });

  router.get('/me', authenticate(auth), async (req, res) => {
    const token = req.headers.authorization!.split(' ')[1]!;
    res.json({ user: await auth.authenticate(token) });
  });

  return router;
}
