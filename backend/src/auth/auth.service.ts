import { ConflictError, UnauthorizedError } from '../shared/errors';
import type { LoginInput, RegisterInput } from './auth.schemas';
import type { AuthResult, PublicUser, UserRecord } from './auth.types';
import type { PasswordHasher } from './password-hasher';
import type { TokenService } from './token-service';
import type { UserRepository } from './user.repository';

export const toPublicUser = ({ id, name, email, role }: UserRecord): PublicUser => ({ id, name, email, role });

/** Registration, login and token-to-user resolution. */
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    if (await this.users.findByEmail(input.email)) {
      throw new ConflictError('An account with this email already exists', 'EMAIL_TAKEN');
    }
    // Public registration always creates regular users; admins are seeded.
    const user = await this.users.create({
      name: input.name,
      email: input.email,
      passwordHash: await this.hasher.hash(input.password),
      role: 'USER',
    });
    return this.issueToken(user);
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.users.findByEmail(input.email);
    // Same error for unknown email and wrong password to prevent user enumeration.
    if (!user || !(await this.hasher.verify(input.password, user.passwordHash))) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }
    return this.issueToken(user);
  }

  /** Resolves a bearer token to a live user, or throws 401. */
  async authenticate(token: string): Promise<PublicUser> {
    const principal = this.tokens.verify(token);
    if (!principal) throw new UnauthorizedError('Invalid or expired token');
    return this.getProfile(principal.id);
  }

  /** Loads the public profile of an authenticated user. */
  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedError('Invalid or expired token');
    return toPublicUser(user);
  }

  private issueToken(user: UserRecord): AuthResult {
    return { token: this.tokens.sign({ id: user.id, role: user.role }), user: toPublicUser(user) };
  }
}
