import { verifyToken } from '../config/jwt.config.js';

/**
 * Middleware that validates the Bearer JWT in the Authorization header.
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Acceso denegado. Token no proporcionado o formato inválido.',
    });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      error: 'Acceso denegado. Token no proporcionado.',
    });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    return next();
  } catch {
    return res.status(403).json({
      error: 'Token inválido o expirado.',
    });
  }
}

