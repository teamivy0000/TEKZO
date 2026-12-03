/**
 * Roles are resolved ONLY on the backend from the users/{uid} document.
 * - admin:        business owner / administrator of a tenant (businessId). Platform-wide
 *                 super-admin tooling is a future extension.
 * - tech_partner: verified repair professional (future modules).
 * - customer:     appliance owner (future modules).
 */
export const USER_ROLES = ['admin', 'tech_partner', 'customer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface AuthIdentity {
  uid: string;
  email?: string;
  emailVerified: boolean;
}

export interface AuthUser extends AuthIdentity {
  role: UserRole;
  businessId: string | null;
}

export type TokenVerifier = (idToken: string) => Promise<AuthIdentity>;
