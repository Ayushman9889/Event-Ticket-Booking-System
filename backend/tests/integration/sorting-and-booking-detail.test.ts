import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createEvent, createUser, daysFromNow, resetDb } from '../helpers/db';

const app = createApp();

describe('GET /api/events/search?sort=', () => {
  let auth: string;

  beforeEach(async () => {
    await resetDb();
    auth = (await createUser()).auth;
    await createEvent({ name: 'Bravo', priceCents: 3000, startsAt: daysFromNow(3) });
    await createEvent({ name: 'Alpha', priceCents: 5000, startsAt: daysFromNow(9) });
    await createEvent({ name: 'Charlie', priceCents: 1000, startsAt: daysFromNow(6) });
  });

  const names = async (sort?: string) =>
    (await request(app).get(`/api/events/search${sort ? `?sort=${sort}` : ''}`).set('Authorization', auth)).body.map(
      (e: { name: string }) => e.name,
    );

  it('defaults to soonest first', async () => {
    expect(await names()).toEqual(['Bravo', 'Charlie', 'Alpha']);
  });

  it('sorts by price ascending and descending', async () => {
    expect(await names('price-asc')).toEqual(['Charlie', 'Bravo', 'Alpha']);
    expect(await names('price-desc')).toEqual(['Alpha', 'Bravo', 'Charlie']);
  });

  it('sorts by name', async () => {
    expect(await names('name')).toEqual(['Alpha', 'Bravo', 'Charlie']);
  });

  it('rejects an unknown sort', async () => {
    const res = await request(app).get('/api/events/search?sort=random').set('Authorization', auth);
    expect(res.status).toBe(400);
  });
});

describe('GET /api/bookings/:id', () => {
  beforeEach(resetDb);

  it('returns the booking to its owner', async () => {
    const alice = await createUser();
    const event = await createEvent();
    const booking = (
      await request(app).post(`/api/events/${event.id}/book`).set('Authorization', alice.auth).send({ tickets: 2 })
    ).body;

    const res = await request(app).get(`/api/bookings/${booking.id}`).set('Authorization', alice.auth);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: booking.id, tickets: 2, event: { id: event.id } });
  });

  it("hides other users' bookings", async () => {
    const alice = await createUser();
    const bob = await createUser();
    const event = await createEvent();
    const booking = (
      await request(app).post(`/api/events/${event.id}/book`).set('Authorization', alice.auth).send({ tickets: 1 })
    ).body;

    const res = await request(app).get(`/api/bookings/${booking.id}`).set('Authorization', bob.auth);
    expect(res.status).toBe(404);
  });

  it('returns 404 for an unknown booking', async () => {
    const { auth } = await createUser();
    expect((await request(app).get('/api/bookings/nope').set('Authorization', auth)).status).toBe(404);
  });
});
