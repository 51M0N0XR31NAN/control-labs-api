import { UserRole } from './roles';

export interface AuthenticatedUser {
  id: string;
  email: string;
  rol: UserRole;
}

export interface JwtPayload {
  sub: string;
  email: string;
  rol: UserRole;
  iss: 'control-labs-api';
  aud: 'control-labs-client';
  iat: number;
  exp: number;
}

