import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';

interface RequestSchemas {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

/**
 * Validates request parts with Zod. Parsed (and coerced / stripped) values are stored on
 * res.locals.validated so controllers never read raw, unvalidated input.
 * (Express 5 makes req.query read-only, so we do not overwrite it.)
 */
export function validate(schemas: RequestSchemas): RequestHandler {
  return (req, res, next) => {
    try {
      const validated: { body?: unknown; params?: unknown; query?: unknown } = {};
      if (schemas.body) validated.body = schemas.body.parse(req.body);
      if (schemas.params) validated.params = schemas.params.parse(req.params);
      if (schemas.query) validated.query = schemas.query.parse(req.query);
      res.locals.validated = validated;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function getValidated<T>(
  res: { locals: Record<string, unknown> },
  part: 'body' | 'params' | 'query',
): T {
  const validated = res.locals.validated as Record<string, unknown> | undefined;
  return validated?.[part] as T;
}
