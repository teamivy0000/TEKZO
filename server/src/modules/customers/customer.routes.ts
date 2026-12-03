import { Router } from 'express';
import type { AuthMiddleware } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { CustomerController } from './customer.controller.js';
import {
  createCustomerSchema,
  customerIdParamSchema,
  listCustomersQuerySchema,
  updateCustomerSchema,
} from './customer.schema.js';
import type { CustomerService } from './customer.service.js';

/**
 * Reference module: copy this folder's structure when building new modules.
 * route -> validate -> controller -> service -> repository.
 */
export function createCustomerRoutes(service: CustomerService, auth: AuthMiddleware): Router {
  const router = Router();
  const controller = new CustomerController(service);

  // Every customer route requires a signed-in user with a business profile and the admin role.
  router.use(auth.requireProfile, auth.requireRole('admin'));

  router.get('/', validate({ query: listCustomersQuerySchema }), controller.list);
  router.get('/:id', validate({ params: customerIdParamSchema }), controller.getById);
  router.post('/', validate({ body: createCustomerSchema }), controller.create);
  router.put(
    '/:id',
    validate({ params: customerIdParamSchema, body: updateCustomerSchema }),
    controller.update,
  );
  router.delete('/:id', validate({ params: customerIdParamSchema }), controller.remove);

  return router;
}
