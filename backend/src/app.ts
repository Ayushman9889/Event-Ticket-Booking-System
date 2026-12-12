import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { adminRoutes } from './admin/admin.routes';
import { authRoutes } from './auth/auth.routes';
import { bookingRoutes } from './bookings/booking.routes';
import { env } from './config/env';
import { buildContainer, type Container } from './container';
import { eventRoutes } from './events/event.routes';
import { errorHandler, notFoundHandler } from './middleware/error-handler';

/**
 * Builds the Express application. Kept separate from `server.ts` so tests
 * can exercise the app with supertest without opening a port.
 */
export function createApp(container: Container = buildContainer()): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '100kb' }));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes(container.authService));
  app.use('/api/admin', adminRoutes(container.statsService, container.authService));
  app.use('/api', bookingRoutes(container.bookingService, container.authService));
  app.use('/api/events', eventRoutes(container.eventService, container.authService));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
