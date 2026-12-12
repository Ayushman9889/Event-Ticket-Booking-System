import type { PrismaClient, User } from '@prisma/client';
import type { Role, UserRecord } from './auth.types';

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role?: Role;
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  create(data: NewUser): Promise<UserRecord>;
}

const toRecord = (u: User): UserRecord => ({
  id: u.id,
  name: u.name,
  email: u.email,
  passwordHash: u.passwordHash,
  role: u.role as Role,
});

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly db: PrismaClient) {}

  async findByEmail(email: string) {
    const user = await this.db.user.findUnique({ where: { email } });
    return user && toRecord(user);
  }

  async findById(id: string) {
    const user = await this.db.user.findUnique({ where: { id } });
    return user && toRecord(user);
  }

  async create(data: NewUser) {
    return toRecord(await this.db.user.create({ data }));
  }
}
