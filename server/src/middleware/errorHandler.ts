import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../config/logger.js';
import type { ApiFailure } from '../types/api.js';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

// Express identifies error handlers by their 4-argument signature.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let failure: ApiFailure;
  let status = 500;

  if (err instanceof ApiError) {
    status = err.statusCode;
    failure = {
      success: false,
      error: { code: err.code, message: err.message, details: err.details },
    };
  } else if (err instanceof ZodError) {
    status = 400;
    failure = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    };
  } else if (
    typeof err === 'object' &&
    err !== null &&
    (err as { type?: string }).type === 'entity.parse.failed'
  ) {
    status = 400;
    failure = { success: false, error: { code: 'BAD_REQUEST', message: 'Malformed JSON body' } };
  } else {
    logger.error({ err }, 'Unhandled error');
    failure = {
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our side' },
    };
  }

  res.status(status).json(failure);
};
