import { Router } from 'express';
import type { AuthMiddleware } from '../middleware/auth.js';
import { createAuthRoutes } from '../modules/auth/auth.routes.js';
import type { AuthService } from '../modules/auth/auth.service.js';
import { createCustomerRoutes } from '../modules/customers/customer.routes.js';
import type { CustomerService } from '../modules/customers/customer.service.js';
import { createPlaceholderRouter } from '../utils/placeholderRouter.js';

export interface RouteDependencies {
  auth: AuthMiddleware;
  authService: AuthService;
  customerService: CustomerService;
}

/** Mounted at /api/v1 */
export function createV1Router({ auth, authService, customerService }: RouteDependencies): Router {
  const router = Router();

  // Implemented
  router.use('/auth', createAuthRoutes(authService, auth));
  router.use('/customers', createCustomerRoutes(customerService, auth));

  // Placeholders - respond 501 until the module is built (see docs/API.md)
  const placeholders = [
    'bookings',
    'service-requests',
    'job-cards',
    'tech-partners',
    'payments',
    'reviews',
  ] as const;
  for (const name of placeholders) {
    router.use(`/${name}`, auth.requireProfile, createPlaceholderRouter(name));
  }

  return router;
}
