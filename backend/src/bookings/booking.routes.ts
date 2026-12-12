import { Router } from 'express';
import type { AuthService } from '../auth/auth.service';
import { authenticate } from '../middleware/authenticate';
import { parseInput } from '../shared/validation';
import { toBookingDto } from './booking.mapper';
import { bookTicketsSchema } from './booking.schemas';
import type { BookingService } from './booking.service';

/** Mounted at /api. Every route requires authentication. */
export function bookingRoutes(bookings: BookingService, auth: AuthService): Router {
  const router = Router();
  const requireAuth = authenticate(auth);

  router.post('/events/:id/book', requireAuth, async (req, res) => {
    const { tickets } = parseInput(bookTicketsSchema, req.body);
    const booking = await bookings.book(req.user!.id, req.params.id as string, tickets);
    res.status(201).json(toBookingDto(booking));
  });

  router.get('/bookings/me', requireAuth, async (req, res) => {
    res.json((await bookings.listForUser(req.user!.id)).map(toBookingDto));
  });

  router.get('/bookings/:id', requireAuth, async (req, res) => {
    res.json(toBookingDto(await bookings.getForUser(req.user!.id, req.params.id as string)));
  });

  router.post('/bookings/:id/cancel', requireAuth, async (req, res) => {
    res.json(toBookingDto(await bookings.cancel(req.user!.id, req.params.id as string)));
  });

  return router;
}
