import type { RequestHandler } from 'express';
import { getAdminAuth } from '../config/firebase.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import type { AuthIdentity, TokenVerifier, UserRole } from '../types/auth.js';
import { userRepository, type UserRepository } from '../modules/users/user.repository.js';

/** Default verifier: validates a Firebase ID token with the Admin SDK. */
export const firebaseTokenVerifier: TokenVerifier = async (idToken) => {
  const decoded = await getAdminAuth().verifyIdToken(idToken);
  return {
    uid: decoded.uid,
    email: decoded.email,
    emailVerified: decoded.email_verified ?? false,
  };
};

export interface AuthMiddleware {
  /** Verifies the bearer token only. Used by onboarding (profile may not exist yet). */
  authenticateToken: RequestHandler;
  /** Verifies the token AND loads role/business from the backend. Use for business routes. */
  requireProfile: RequestHandler;
  /** Role-based access control. Must run after requireProfile. */
  requireRole: (...roles: UserRole[]) => RequestHandler;
}

export function createAuthMiddleware(
  verifier: TokenVerifier = firebaseTokenVerifier,
  users: UserRepository = userRepository,
  options: { requireVerifiedEmail: boolean } = { requireVerifiedEmail: env.REQUIRE_VERIFIED_EMAIL },
): AuthMiddleware {
  const authenticateToken: RequestHandler = async (req, _res, next) => {
    try {
      const header = req.headers.authorization;
      if (!header?.startsWith('Bearer ')) {
        throw ApiError.unauthorized('Missing or malformed Authorization header');
      }
      const token = header.slice('Bearer '.length).trim();
      if (!token) throw ApiError.unauthorized('Missing bearer token');

      let identity: AuthIdentity;
      try {
        identity = await verifier(token);
      } catch {
        throw ApiError.unauthorized('Invalid or expired token');
      }
      if (options.requireVerifiedEmail && !identity.emailVerified) {
        throw ApiError.forbidden('Please verify your email address to continue');
      }
      req.identity = identity;
      next();
    } catch (error) {
      next(error);
    }
  };

  const requireProfile: RequestHandler = (req, res, next) => {
    authenticateToken(req, res, async (authError?: unknown) => {
      if (authError) return next(authError);
      try {
        const identity = req.identity;
        if (!identity) throw ApiError.unauthorized();
        // Role and tenant come from OUR database, never from the client.
        const profile = await users.findByUid(identity.uid);
        if (!profile) {
          throw ApiError.forbidden('Account setup is incomplete. Complete onboarding first.');
        }
        req.user = { ...identity, role: profile.role, businessId: profile.businessId };
        next();
      } catch (error) {
        next(error);
      }
    });
  };

  const requireRole =
    (...roles: UserRole[]): RequestHandler =>
    (req, _res, next) => {
      if (!req.user) return next(ApiError.unauthorized());
      if (!roles.includes(req.user.role)) return next(ApiError.forbidden());
      next();
    };

  return { authenticateToken, requireProfile, requireRole };
}
