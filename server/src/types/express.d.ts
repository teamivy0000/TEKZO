import type { AuthIdentity, AuthUser } from './auth.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Verified Firebase identity (set by authenticateToken). */
      identity?: AuthIdentity;
      /** Identity + backend-resolved role/business (set by requireProfile). */
      user?: AuthUser;
    }
  }
}

export {};
