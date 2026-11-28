import { loginService } from '../services/auth.service.js';

/**
 * Handles POST /auth/login - authenticates user credentials and returns a Bearer JWT.
 */
export async function login(req, res) {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      error: 'Se requieren email y password para iniciar sesión.',
    });
  }

  try {
    const token = await loginService(email, password);
    if (!token) {
      return res.status(401).json({
        error: 'Credenciales inválidas.',
      });
    }

    return res.status(200).json({
      message: 'Autenticación exitosa.',
      token,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Error interno al autenticar usuario.',
      details: error.message,
    });
  }
}

