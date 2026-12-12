import { Router } from 'express';
import type { AuthService } from '../auth/auth.service';
import { authenticate, requireAdmin } from '../middleware/authenticate';
import { parseInput } from '../shared/validation';
import { toEventDto } from './event.mapper';
import {
  addSeatsSchema,
  createEventSchema,
  listQuerySchema,
  searchQuerySchema,
  updateEventSchema,
} from './event.schemas';
import type { EventService } from './event.service';

export function eventRoutes(events: EventService, auth: AuthService): Router {
  const router = Router();
  router.use(authenticate(auth));

  router.get('/', async (req, res) => {
    const query = parseInput(listQuerySchema, req.query);
    res.json((await events.list(query)).map(toEventDto));
  });

  router.get('/search', async (req, res) => {
    const query = parseInput(searchQuerySchema, req.query);
    res.json((await events.search(query)).map(toEventDto));
  });

  router.get('/:id', async (req, res) => {
    res.json(toEventDto(await events.get(req.params.id)));
  });

  router.post('/', requireAdmin, async (req, res) => {
    const event = await events.create(parseInput(createEventSchema, req.body));
    res.status(201).json(toEventDto(event));
  });

  router.put('/:id', requireAdmin, async (req, res) => {
    const event = await events.update(req.params.id, parseInput(updateEventSchema, req.body));
    res.json(toEventDto(event));
  });

  router.delete('/:id', requireAdmin, async (req, res) => {
    await events.delete(req.params.id);
    res.status(204).end();
  });

  router.post('/:id/add-seats', requireAdmin, async (req, res) => {
    const { seats } = parseInput(addSeatsSchema, req.body);
    res.json(toEventDto(await events.addSeats(req.params.id, seats)));
  });

  return router;
}
