import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createAdmin, createEvent, createUser, daysFromNow, prisma, resetDb } from '../helpers/db';

const app = createApp();

const newEvent = (overrides: Record<string, unknown> = {}) => ({
  code: 'ROCK-2027',
  name: 'Rock Night',
  description: 'An evening of loud guitars',
  venue: 'Arena One',
  category: 'concert',
  startsAt: daysFromNow(30).toISOString(),
  price: 49.99,
  seatsAvailable: 200,
  ...overrides,
});

let admin: string;
let user: string;

beforeEach(async () => {
  await resetDb();
  admin = (await createAdmin()).auth;
  user = (await createUser()).auth;
});

describe('authorization on /api/events', () => {
  it('requires authentication to list events', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it.each([
    ['POST', '/api/events'],
    ['PUT', '/api/events/some-id'],
    ['DELETE', '/api/events/some-id'],
    ['POST', '/api/events/some-id/add-seats'],
  ])('forbids regular users from %s %s', async (method, url) => {
    const res = await request(app)[method.toLowerCase() as 'post'](url).set('Authorization', user).send({});
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
});

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const res = await request(app).post('/api/events').set('Authorization', admin).send(newEvent());

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      code: 'ROCK-2027',
      name: 'Rock Night',
      venue: 'Arena One',
      category: 'concert',
      price: 49.99,
      seatsAvailable: 200,
    });
    expect(new Date(res.body.startsAt).toISOString()).toBe(newEvent().startsAt);
  });

  it('stores the price exactly (in cents) without floating point drift', async () => {
    await request(app).post('/api/events').set('Authorization', admin).send(newEvent({ price: 19.99 }));
    const stored = await prisma.event.findUniqueOrThrow({ where: { code: 'ROCK-2027' } });
    expect(stored.priceCents).toBe(1999);
  });

  it('normalises the event code to upper case', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', admin)
      .send(newEvent({ code: ' rock-2027 ' }));
    expect(res.body.code).toBe('ROCK-2027');
  });

  it('rejects a duplicate event code with a clear 409 error', async () => {
    await request(app).post('/api/events').set('Authorization', admin).send(newEvent());
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', admin)
      .send(newEvent({ code: 'rock-2027', name: 'Another' }));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    expect(res.body.error.message).toMatch(/ROCK-2027/);
    expect(await prisma.event.count()).toBe(1);
  });

  it.each([
    ['missing name', { name: '' }],
    ['missing code', { code: '' }],
    ['unknown category', { category: 'karaoke' }],
    ['negative price', { price: -1 }],
    ['price with more than 2 decimals', { price: 10.555 }],
    ['fractional seats', { seatsAvailable: 10.5 }],
    ['negative seats', { seatsAvailable: -5 }],
    ['invalid date', { startsAt: 'tomorrow-ish' }],
    ['a date in the past', { startsAt: daysFromNow(-1).toISOString() }],
  ])('rejects %s', async (_label, overrides) => {
    const res = await request(app).post('/api/events').set('Authorization', admin).send(newEvent(overrides));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await createEvent({ name: 'Later', startsAt: daysFromNow(20) });
    await createEvent({ name: 'Past', startsAt: daysFromNow(-2) });
    await createEvent({ name: 'Sooner', startsAt: daysFromNow(2) });

    const res = await request(app).get('/api/events').set('Authorization', user);

    expect(res.status).toBe(200);
    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['Sooner', 'Later']);
  });

  it('includes past events when includePast=true (for admin management)', async () => {
    await createEvent({ name: 'Past', startsAt: daysFromNow(-2) });
    await createEvent({ name: 'Future', startsAt: daysFromNow(2) });

    const res = await request(app).get('/api/events?includePast=true').set('Authorization', admin);
    expect(res.body).toHaveLength(2);
  });

  it('exposes price in currency units', async () => {
    await createEvent({ priceCents: 1250 });
    const res = await request(app).get('/api/events').set('Authorization', user);
    expect(res.body[0].price).toBe(12.5);
    expect(res.body[0]).not.toHaveProperty('priceCents');
  });
});

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await createEvent({ name: 'Jazz Evening', venue: 'Blue Note', category: 'concert', priceCents: 3000, startsAt: daysFromNow(5) });
    await createEvent({ name: 'Tech Summit', venue: 'Expo Center', category: 'conference', priceCents: 15000, startsAt: daysFromNow(15) });
    await createEvent({ name: 'Derby Day', venue: 'City Stadium', category: 'sports', priceCents: 6000, startsAt: daysFromNow(25) });
    await createEvent({ name: 'Old Jazz', venue: 'Blue Note', category: 'concert', priceCents: 3000, startsAt: daysFromNow(-5) });
  });

  const search = (query: string) => request(app).get(`/api/events/search?${query}`).set('Authorization', user);
  const names = (res: request.Response) => res.body.map((e: { name: string }) => e.name);

  it('searches by partial, case-insensitive name', async () => {
    expect(names(await search('name=jazz'))).toEqual(['Jazz Evening']);
  });

  it('searches by venue', async () => {
    expect(names(await search('venue=stadium'))).toEqual(['Derby Day']);
  });

  it('filters by category', async () => {
    expect(names(await search('category=conference'))).toEqual(['Tech Summit']);
  });

  it('filters by date range (inclusive)', async () => {
    const from = daysFromNow(10).toISOString();
    const to = daysFromNow(20).toISOString();
    expect(names(await search(`from=${from}&to=${to}`))).toEqual(['Tech Summit']);
  });

  it('treats a date-only "to" as the end of that day', async () => {
    const to = daysFromNow(15).toISOString().slice(0, 10);
    expect(names(await search(`to=${to}`))).toEqual(['Jazz Evening', 'Tech Summit']);
  });

  it('filters by price range in currency units', async () => {
    expect(names(await search('minPrice=50&maxPrice=100'))).toEqual(['Derby Day']);
  });

  it('supports a free-text q across name, venue and code', async () => {
    expect(names(await search('q=expo'))).toEqual(['Tech Summit']);
  });

  it('combines filters', async () => {
    expect(names(await search('category=concert&maxPrice=40'))).toEqual(['Jazz Evening']);
  });

  it('can include past events', async () => {
    expect(names(await search('name=jazz&includePast=true'))).toEqual(['Old Jazz', 'Jazz Evening']);
  });

  it('rejects an inverted price range', async () => {
    const res = await search('minPrice=100&maxPrice=10');
    expect(res.status).toBe(400);
  });

  it('rejects an invalid date', async () => {
    const res = await search('from=not-a-date');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/events/:id', () => {
  it('returns a single event', async () => {
    const event = await createEvent();
    const res = await request(app).get(`/api/events/${event.id}`).set('Authorization', user);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(event.id);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).get('/api/events/nope').set('Authorization', user);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/events/:id', () => {
  it('updates the given fields only', async () => {
    const event = await createEvent({ name: 'Old name', priceCents: 1000 });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', admin)
      .send({ name: 'New name', price: 15 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'New name', price: 15, venue: event.venue, code: event.code });
  });

  it('rejects changing the code to one used by another event', async () => {
    await createEvent({ code: 'TAKEN' });
    const event = await createEvent({ code: 'MINE' });
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({ code: 'taken' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });

  it('allows keeping the same code', async () => {
    const event = await createEvent({ code: 'MINE' });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', admin)
      .send({ code: 'MINE', name: 'Renamed' });
    expect(res.status).toBe(200);
  });

  it('validates fields', async () => {
    const event = await createEvent();
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({ price: -3 });
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).put('/api/events/nope').set('Authorization', admin).send({ name: 'X' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('deletes the event', async () => {
    const event = await createEvent();
    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', admin);

    expect(res.status).toBe(204);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).toBeNull();
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).delete('/api/events/nope').set('Authorization', admin);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('adds seats to the event', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', admin)
      .send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
  });

  it.each([[0], [-5], [2.5], ['ten']])('rejects an invalid seat count (%s)', async (seats) => {
    const event = await createEvent({ seatsAvailable: 10 });
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set('Authorization', admin).send({ seats });

    expect(res.status).toBe(400);
    const stored = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(stored.seatsAvailable).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).post('/api/events/nope/add-seats').set('Authorization', admin).send({ seats: 5 });
    expect(res.status).toBe(404);
  });
});
