import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { buildContainer } from '../../src/container';
import { createAdmin, createEvent, createUser, daysFromNow, prisma, resetDb } from '../helpers/db';

/** A controllable clock so we can move time past an event's start. */
const clock = { current: null as Date | null, now: () => clock.current ?? new Date() };
const app = createApp(buildContainer({ clock }));

let alice: Awaited<ReturnType<typeof createUser>>;
let bob: Awaited<ReturnType<typeof createUser>>;

beforeEach(async () => {
  clock.current = null;
  await resetDb();
  alice = await createUser();
  bob = await createUser();
});

const book = (eventId: string, body: unknown, auth = alice.auth) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', auth).send(body as object);

const seatsOf = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

describe('POST /api/events/:id/book', () => {
  it('books tickets, records the booking and decreases seats', async () => {
    const event = await createEvent({ priceCents: 2550, seatsAvailable: 10 });
    const res = await book(event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      tickets: 2,
      totalPrice: 51,
      status: 'confirmed',
      bookedAt: expect.any(String),
      cancelledAt: null,
      event: { id: event.id, name: event.name },
    });
    expect(await seatsOf(event.id)).toBe(8);

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: res.body.id } });
    expect(stored).toMatchObject({ userId: alice.user.id, eventId: event.id, tickets: 2, totalCents: 5100 });
  });

  it('locks in the ticket price at the time of booking', async () => {
    const event = await createEvent({ priceCents: 1000 });
    const res = await book(event.id, { tickets: 3 });
    await prisma.event.update({ where: { id: event.id }, data: { priceCents: 9900 } });

    const mine = await request(app).get('/api/bookings/me').set('Authorization', alice.auth);
    expect(res.body.totalPrice).toBe(30);
    expect(mine.body[0].totalPrice).toBe(30);
  });

  it('allows booking every remaining seat', async () => {
    const event = await createEvent({ seatsAvailable: 4 });
    const res = await book(event.id, { tickets: 4 });
    expect(res.status).toBe(201);
    expect(await seatsOf(event.id)).toBe(0);
  });

  it.each([
    ['zero tickets', { tickets: 0 }],
    ['negative tickets', { tickets: -2 }],
    ['fractional tickets', { tickets: 1.5 }],
    ['a string', { tickets: '2' }],
    ['a missing ticket count', {}],
  ])('rejects %s and leaves seats unchanged', async (_label, body) => {
    const event = await createEvent({ seatsAvailable: 10 });
    const res = await book(event.id, body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toMatch(/ticket/i);
    expect(await seatsOf(event.id)).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('rejects more tickets than seats available', async () => {
    const event = await createEvent({ seatsAvailable: 3 });
    const res = await book(event.id, { tickets: 4 });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
    expect(res.body.error.message).toMatch(/3/);
    expect(await seatsOf(event.id)).toBe(3);
  });

  it('rejects booking a sold-out event', async () => {
    const event = await createEvent({ seatsAvailable: 0 });
    const res = await book(event.id, { tickets: 1 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
  });

  it('rejects booking an event that has already started', async () => {
    const event = await createEvent({ startsAt: daysFromNow(-1), seatsAvailable: 10 });
    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('rejects booking at the exact start time', async () => {
    const event = await createEvent({ startsAt: daysFromNow(1) });
    clock.current = event.startsAt;
    const res = await book(event.id, { tickets: 1 });
    expect(res.body.error.code).toBe('EVENT_STARTED');
  });

  it('returns 404 for an unknown event', async () => {
    const res = await book('does-not-exist', { tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await createEvent();
    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('never oversells under concurrent requests', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const results = await Promise.all(Array.from({ length: 6 }, () => book(event.id, { tickets: 3 })));

    const succeeded = results.filter((r) => r.status === 201).length;
    expect(succeeded).toBe(3);
    expect(results.filter((r) => r.status === 422)).toHaveLength(3);
    expect(await seatsOf(event.id)).toBe(1);
  });
});

describe('GET /api/bookings/me', () => {
  it("lists only the current user's bookings, newest first, with event details", async () => {
    const first = await createEvent({ name: 'First' });
    const second = await createEvent({ name: 'Second' });
    await book(first.id, { tickets: 1 });
    await book(second.id, { tickets: 2 });
    await book(first.id, { tickets: 5 }, bob.auth);

    const res = await request(app).get('/api/bookings/me').set('Authorization', alice.auth);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((b: { event: { name: string } }) => b.event.name)).toEqual(['Second', 'First']);
    expect(res.body[0].event).toMatchObject({ venue: second.venue, startsAt: second.startsAt.toISOString() });
  });

  it('returns an empty list when the user has no bookings', async () => {
    const res = await request(app).get('/api/bookings/me').set('Authorization', alice.auth);
    expect(res.body).toEqual([]);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  const cancel = (bookingId: string, auth = alice.auth) =>
    request(app).post(`/api/bookings/${bookingId}/cancel`).set('Authorization', auth);

  it('cancels the booking and returns its tickets to the event', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 4 })).body;

    const res = await cancel(booking.id);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: booking.id, status: 'cancelled', cancelledAt: expect.any(String) });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('keeps the cancelled booking in the user history', async () => {
    const event = await createEvent();
    const booking = (await book(event.id, { tickets: 1 })).body;
    await cancel(booking.id);

    const mine = await request(app).get('/api/bookings/me').set('Authorization', alice.auth);
    expect(mine.body).toHaveLength(1);
    expect(mine.body[0].status).toBe('cancelled');
  });

  it('forbids cancelling someone else’s booking', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 2 })).body;

    const res = await cancel(booking.id, bob.auth);

    expect(res.status).toBe(403);
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('does not let admins cancel other users’ bookings either', async () => {
    const event = await createEvent();
    const booking = (await book(event.id, { tickets: 2 })).body;
    const admin = await createAdmin();
    expect((await cancel(booking.id, admin.auth)).status).toBe(403);
  });

  it('rejects cancelling the same booking twice without double-returning seats', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 3 })).body;
    await cancel(booking.id);

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_CANCELLED');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('handles concurrent double-cancel safely', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 3 })).body;

    const results = await Promise.all([cancel(booking.id), cancel(booking.id), cancel(booking.id)]);

    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('rejects cancelling once the event has started', async () => {
    const event = await createEvent({ startsAt: daysFromNow(2), seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 2 })).body;
    clock.current = daysFromNow(3);

    const res = await cancel(booking.id);

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('returns 404 for an unknown booking', async () => {
    const res = await cancel('does-not-exist');
    expect(res.status).toBe(404);
  });
});
