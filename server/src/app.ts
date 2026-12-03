import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { pinoHttp } from 'pino-http';
import { corsOrigins, env } from './config/env.js';
import { logger } from './config/logger.js';
import { createAuthMiddleware, type AuthMiddleware } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { AuthService } from './modules/auth/auth.service.js';
import { customerRepository, type CustomerRepository } from './modules/customers/customer.repository.js';
import { CustomerService } from './modules/customers/customer.service.js';
import { userRepository, type UserRepository } from './modules/users/user.repository.js';
import { createV1Router } from './routes/index.js';

export interface AppDependencies {
  auth?: AuthMiddleware;
  users?: UserRepository;
  customers?: CustomerRepository;
}

/**
 * Builds the Express app. Dependencies are injectable so tests can supply in-memory
 * repositories and a fake token verifier (no Firebase, no network).
 */
export function createApp(deps: AppDependencies = {}): Express {
  const users = deps.users ?? userRepository;
  const customers = deps.customers ?? customerRepository;
  const auth = deps.auth ?? createAuthMiddleware(undefined, users);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser clients (no Origin header) and whitelisted origins.
        if (!origin || corsOrigins.includes(origin)) return callback(null, true);
        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    }),
  );
  app.use(pinoHttp({ logger, quietReqLogger: true }));
  app.use(express.json({ limit: '1mb' }));

  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    limit: env.RATE_LIMIT_MAX,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests, slow down' } },
  });
  app.use('/api', limiter);

  app.get('/health', (_req, res) => {
    res.json({ success: true, data: { status: 'ok', service: 'tekzo-api' } });
  });

  app.use(
    '/api/v1',
    createV1Router({
      auth,
      authService: new AuthService(users),
      customerService: new CustomerService(customers),
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
