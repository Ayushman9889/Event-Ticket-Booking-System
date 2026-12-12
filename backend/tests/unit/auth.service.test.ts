import { describe, expect, it } from 'vitest';
import { AuthService } from '../../src/auth/auth.service';
import { JwtTokenService } from '../../src/auth/token-service';
import type { PasswordHasher } from '../../src/auth/password-hasher';
import { InMemoryUserRepository } from '../helpers/fakes';

/** Transparent hasher keeps unit tests fast and deterministic. */
const plainHasher: PasswordHasher = {
  hash: async (p) => `hashed:${p}`,
  verify: async (p, h) => h === `hashed:${p}`,
};

const setup = () => {
  const users = new InMemoryUserRepository();
  const tokens = new JwtTokenService('unit-secret', '1h');
  return { users, tokens, service: new AuthService(users, plainHasher, tokens) };
};

describe('AuthService', () => {
  it('stores only the hashed password', async () => {
    const { users, service } = setup();
    await service.register({ name: 'A', email: 'a@x.io', password: 'password1' });
    expect(users.users[0]!.passwordHash).toBe('hashed:password1');
  });

  it('issues a token that resolves back to the same user', async () => {
    const { service } = setup();
    const { token, user } = await service.register({ name: 'A', email: 'a@x.io', password: 'password1' });
    expect(await service.authenticate(token)).toEqual(user);
  });

  it('rejects a token signed with another secret', async () => {
    const { service } = setup();
    const foreign = new JwtTokenService('other-secret', '1h').sign({ id: 'x', role: 'ADMIN' });
    await expect(service.authenticate(foreign)).rejects.toMatchObject({ status: 401 });
  });
});

describe('JwtTokenService', () => {
  it('returns null for garbage and expired tokens', async () => {
    const tokens = new JwtTokenService('s', '1h');
    expect(tokens.verify('garbage')).toBeNull();
    const expired = new JwtTokenService('s', '-1s').sign({ id: 'u', role: 'USER' });
    expect(tokens.verify(expired)).toBeNull();
  });

  it('round-trips the user id and role', () => {
    const tokens = new JwtTokenService('s', '1h');
    expect(tokens.verify(tokens.sign({ id: 'u1', role: 'ADMIN' }))).toEqual({ id: 'u1', role: 'ADMIN' });
  });
});
