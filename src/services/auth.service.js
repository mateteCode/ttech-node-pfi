import { generateToken } from '../config/jwt.config.js';

/**
 * Validates user credentials against configured environment credentials and returns a JWT.
 */
export async function loginService(email, password) {
  const validEmail = process.env.AUTH_EMAIL;
  const validPassword = process.env.AUTH_PASSWORD;

  if (!validEmail || !validPassword) {
    throw new Error(
      'Las credenciales de autenticación (AUTH_EMAIL / AUTH_PASSWORD) no están configuradas.'
    );
  }

  if (email !== validEmail || password !== validPassword) {
    return null;
  }

  return generateToken({ email, role: 'admin' });
}

