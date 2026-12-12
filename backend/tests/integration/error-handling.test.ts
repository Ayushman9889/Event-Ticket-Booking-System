import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../src/app';
import { buildContainer } from '../../src/container';

describe('error handling', () => {
  it('returns 400 INVALID_JSON for a malformed body', async () => {
    const res = await request(createApp())
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('hides unexpected errors behind a generic 500', async () => {
    const container = buildContainer();
    vi.spyOn(container.authService, 'login').mockRejectedValue(new Error('db exploded'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(createApp(container))
      .post('/api/auth/login')
      .send({ email: 'a@b.co', password: 'whatever' });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } });
  });
});
