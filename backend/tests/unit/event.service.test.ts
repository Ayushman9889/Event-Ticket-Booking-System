import { describe, expect, it } from 'vitest';
import { EventService } from '../../src/events/event.service';
import { fixedClock, InMemoryEventRepository } from '../helpers/fakes';

const NOW = '2030-01-01T12:00:00Z';
const base = {
  code: 'GIG-1',
  name: 'Gig',
  description: '',
  venue: 'Club',
  category: 'concert' as const,
  startsAt: new Date('2030-02-01T20:00:00Z'),
  price: 12.34,
  seatsAvailable: 50,
};

const setup = () => {
  const repo = new InMemoryEventRepository();
  return { repo, service: new EventService(repo, fixedClock(NOW)) };
};

describe('EventService', () => {
  it('converts the price to cents on create', async () => {
    const { service } = setup();
    const event = await service.create(base);
    expect(event.priceCents).toBe(1234);
    expect(event.imageUrl).toBeNull();
  });

  it('rejects a duplicate code on create', async () => {
    const { service } = setup();
    await service.create(base);
    await expect(service.create({ ...base, name: 'Other' })).rejects.toMatchObject({
      code: 'DUPLICATE_EVENT_CODE',
    });
  });

  it('maps a database unique-constraint race to DUPLICATE_EVENT_CODE', async () => {
    const { repo, service } = setup();
    const { Prisma } = await import('@prisma/client');
    repo.create = async () => {
      throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: 'test',
      });
    };
    await expect(service.create(base)).rejects.toMatchObject({ code: 'DUPLICATE_EVENT_CODE' });
  });

  it('rethrows unexpected repository errors', async () => {
    const { repo, service } = setup();
    repo.create = async () => {
      throw new Error('disk full');
    };
    await expect(service.create(base)).rejects.toThrow('disk full');
  });

  it('rejects moving an event into the past', async () => {
    const { service } = setup();
    const event = await service.create(base);
    await expect(service.update(event.id, { startsAt: new Date('2029-12-31T00:00:00Z') })).rejects.toMatchObject({
      status: 400,
    });
  });

  it('lists only events after "now" by default', async () => {
    const { repo, service } = setup();
    repo.seed({ startsAt: new Date('2029-01-01T00:00:00Z') });
    const future = repo.seed({ startsAt: new Date('2031-01-01T00:00:00Z') });
    expect(await service.list()).toEqual([future]);
    expect(await service.list({ includePast: true })).toHaveLength(2);
  });

  it('adds seats to an existing event only', async () => {
    const { repo, service } = setup();
    const event = repo.seed({ seatsAvailable: 1 });
    expect((await service.addSeats(event.id, 9)).seatsAvailable).toBe(10);
    await expect(service.addSeats('missing', 1)).rejects.toMatchObject({ status: 404 });
  });
});
