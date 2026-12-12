import jwt, { type SignOptions } from 'jsonwebtoken';
import type { AuthUser, Role } from './auth.types';

export interface TokenService {
  sign(user: AuthUser): string;
  /** Returns the principal, or null if the token is invalid or expired. */
  verify(token: string): AuthUser | null;
}

export class JwtTokenService implements TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  sign(user: AuthUser): string {
    return jwt.sign({ sub: user.id, role: user.role }, this.secret, {
      expiresIn: this.expiresIn as SignOptions['expiresIn'],
    });
  }

  verify(token: string): AuthUser | null {
    try {
      const payload = jwt.verify(token, this.secret);
      if (typeof payload === 'string' || !payload.sub) return null;
      return { id: payload.sub, role: payload.role as Role };
    } catch {
      return null;
    }
  }
}
