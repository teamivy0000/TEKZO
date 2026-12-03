import { Router } from 'express';
import { ApiError } from './ApiError.js';

/**
 * Router for modules that are planned but not implemented yet.
 * Replace the call site with a real router when you build the module.
 */
export function createPlaceholderRouter(moduleName: string): Router {
  const router = Router();
  router.use((_req, _res, next) => {
    next(ApiError.notImplemented(`The ${moduleName} module is a placeholder and is not implemented yet.`));
  });
  return router;
}
