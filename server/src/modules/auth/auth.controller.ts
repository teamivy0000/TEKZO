import type { RequestHandler } from 'express';
import { ApiError } from '../../utils/ApiError.js';
import { sendSuccess } from '../../utils/response.js';
import { getValidated } from '../../middleware/validate.js';
import type { AuthService } from './auth.service.js';
import type { BootstrapInput } from './auth.schema.js';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  me: RequestHandler = async (req, res, next) => {
    try {
      if (!req.identity) throw ApiError.unauthorized();
      const profile = await this.service.getProfile(req.identity.uid);
      sendSuccess(res, profile);
    } catch (error) {
      next(error);
    }
  };

  bootstrap: RequestHandler = async (req, res, next) => {
    try {
      if (!req.identity) throw ApiError.unauthorized();
      const input = getValidated<BootstrapInput>(res, 'body');
      const profile = await this.service.bootstrap(req.identity, input);
      sendSuccess(res, profile, 201);
    } catch (error) {
      next(error);
    }
  };
}
