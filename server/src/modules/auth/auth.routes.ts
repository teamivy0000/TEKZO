import { Router } from 'express';
import type { AuthMiddleware } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { AuthController } from './auth.controller.js';
import { bootstrapSchema } from './auth.schema.js';
import type { AuthService } from './auth.service.js';

export function createAuthRoutes(service: AuthService, auth: AuthMiddleware): Router {
  const router = Router();
  const controller = new AuthController(service);

  // GET /api/v1/auth/me - current user's profile (404 until onboarding is done)
  router.get('/me', auth.authenticateToken, controller.me);
  // POST /api/v1/auth/bootstrap - first-login onboarding: creates profile + business
  router.post('/bootstrap', auth.authenticateToken, validate({ body: bootstrapSchema }), controller.bootstrap);

  return router;
}
