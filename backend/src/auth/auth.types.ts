export type Role = 'USER' | 'ADMIN';

/** The authenticated principal attached to a request. */
export interface AuthUser {
  id: string;
  role: Role;
}

/** User fields that are safe to send to clients. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface UserRecord extends PublicUser {
  passwordHash: string;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}
