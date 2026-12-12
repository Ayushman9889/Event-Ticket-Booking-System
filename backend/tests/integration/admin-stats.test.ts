import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createAdmin, createEvent, createUser, daysFromNow, resetDb } from '../helpers/db';

const app = createApp();

describe('GET /api/admin/stats', () => {
  let admin: string;
  let user: Awaited<ReturnType<typeof createUser>>;

  beforeEach(async () => {
    await resetDb();
    admin = (await createAdmin()).auth;
    user = await createUser();
  });

  const book = (eventId: string, tickets: number) =>
    request(app).post(`/api/events/${eventId}/book`).set('Authorization', user.auth).send({ tickets });

  it('is admin only', async () => {
    expect((await request(app).get('/api/admin/stats')).status).toBe(401);
    expect((await request(app).get('/api/admin/stats').set('Authorization', user.auth)).status).toBe(403);
  });

  it('returns zeroed stats for an empty catalogue', async () => {
    const res = await request(app).get('/api/admin/stats').set('Authorization', admin);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      totalEvents: 0,
      upcomingEvents: 0,
      confirmedBookings: 0,
      cancelledBookings: 0,
      ticketsSold: 0,
      revenue: 0,
      topEvents: [],
    });
  });

  it('aggregates revenue and tickets from confirmed bookings only', async () => {
    const gig = await createEvent({ name: 'Gig', priceCents: 1000, seatsAvailable: 10 });
    const talk = await createEvent({ name: 'Talk', priceCents: 2500, seatsAvailable: 4 });
    await createEvent({ name: 'Old', startsAt: daysFromNow(-3) });

    await book(gig.id, 3);
    await book(talk.id, 2);
    const toCancel = (await book(gig.id, 1)).body;
    await request(app).post(`/api/bookings/${toCancel.id}/cancel`).set('Authorization', user.auth);

    const res = await request(app).get('/api/admin/stats').set('Authorization', admin);

    expect(res.body).toMatchObject({
      totalEvents: 3,
      upcomingEvents: 2,
      confirmedBookings: 2,
      cancelledBookings: 1,
      ticketsSold: 5,
      revenue: 80,
    });
  });

  it('ranks top events by revenue with occupancy', async () => {
    const gig = await createEvent({ name: 'Gig', priceCents: 1000, seatsAvailable: 10 });
    const talk = await createEvent({ name: 'Talk', priceCents: 2500, seatsAvailable: 4 });
    await book(gig.id, 3);
    await book(talk.id, 2);

    const res = await request(app).get('/api/admin/stats').set('Authorization', admin);

    expect(res.body.topEvents).toEqual([
      { id: talk.id, name: 'Talk', ticketsSold: 2, revenue: 50, seatsAvailable: 2, occupancy: 0.5 },
      { id: gig.id, name: 'Gig', ticketsSold: 3, revenue: 30, seatsAvailable: 7, occupancy: 0.3 },
    ]);
  });
});
