import jwt from 'jsonwebtoken';
import 'dotenv/config';

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET no está definido en las variables de entorno.');
  }
  return secret;
};

/**
 * Generates a signed JWT for an authenticated user payload.
 */
export function generateToken(payload) {
  return jwt.sign(payload, getSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
}

/**
 * Verifies a JWT string and returns the decoded payload.
 */
export function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

