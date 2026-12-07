import jwt, {
  JwtPayload as JsonWebTokenPayload,
  SignOptions
} from 'jsonwebtoken';

import { AuthenticatedUser } from './authenticated-user';
import { USER_ROLES, UserRole } from './roles';

const JWT_ISSUER = 'control-labs-api';
const JWT_AUDIENCE = 'control-labs-client';

const getJwtSecret = (): Buffer => {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error(
      'JWT_SECRET debe estar configurado con al menos 32 bytes.'
    );
  }

  return Buffer.from(secret, 'utf8');
};

export const TOKEN_LIFETIME_SECONDS = 900;

export const signAccessToken = (
  user: AuthenticatedUser
): string => {
  const options: SignOptions = {
    algorithm: 'HS256',
    expiresIn: TOKEN_LIFETIME_SECONDS,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
    subject: user.id
  };

  return jwt.sign(
    {
      email: user.email,
      rol: user.rol
    },
    getJwtSecret(),
    options
  );
};

export const verifyAccessToken = (token: string): AuthenticatedUser => {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE
  }) as JsonWebTokenPayload;

  if (
    typeof payload.sub !== 'string' ||
    typeof payload.email !== 'string' ||
    typeof payload.rol !== 'string' ||
    !USER_ROLES.includes(payload.rol as UserRole)
  ) {
    throw new Error('El JWT no contiene una identidad válida.');
  }

  return {
    id: payload.sub,
    email: payload.email,
    rol: payload.rol as UserRole
  };
};
