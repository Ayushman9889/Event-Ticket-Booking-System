import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError, AUTH_EXPIRED_EVENT, tokenStore, toQuery } from './api';

const respond = (status: number, body?: unknown) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );

afterEach(() => vi.restoreAllMocks());

describe('toQuery', () => {
  it('skips empty values', () => {
    expect(toQuery({ q: 'jazz', category: '', minPrice: undefined, maxPrice: '50' })).toBe('?q=jazz&maxPrice=50');
    expect(toQuery({})).toBe('');
  });
});

describe('api client', () => {
  it('sends the bearer token and JSON body', async () => {
    tokenStore.set('abc');
    const fetchMock = respond(201, { id: 'b1' });

    await api.bookEvent('e1', 2);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/events/e1/book');
    expect(init).toMatchObject({ method: 'POST', body: JSON.stringify({ tickets: 2 }) });
    expect((init!.headers as Record<string, string>).Authorization).toBe('Bearer abc');
  });

  it('turns error envelopes into ApiError', async () => {
    respond(409, { error: { code: 'DUPLICATE_EVENT_CODE', message: 'Code taken', details: [{ field: 'code', message: 'x' }] } });
    const err = await api.createEvent({} as never).catch((e) => e);

    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 409, code: 'DUPLICATE_EVENT_CODE', message: 'Code taken' });
    expect(err.details).toHaveLength(1);
  });

  it('returns undefined for 204 responses', async () => {
    respond(204);
    await expect(api.deleteEvent('e1')).resolves.toBeUndefined();
  });

  it('announces an expired session on 401 when a token was sent', async () => {
    tokenStore.set('stale');
    respond(401, { error: { code: 'UNAUTHORIZED', message: 'Invalid or expired token' } });
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);

    await api.myBookings().catch(() => {});

    expect(listener).toHaveBeenCalled();
    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
  });

  it('reports network failures clearly', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(api.listEvents()).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });
});
