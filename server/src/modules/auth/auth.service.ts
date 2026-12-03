import { randomUUID } from 'node:crypto';
import { ApiError } from '../../utils/ApiError.js';
import type { AuthIdentity } from '../../types/auth.js';
import type { UserRepository } from '../users/user.repository.js';
import type { Business, UserProfile } from '../users/user.types.js';
import type { BootstrapInput } from './auth.schema.js';

export class AuthService {
  constructor(private readonly users: UserRepository) {}

  async getProfile(uid: string): Promise<UserProfile> {
    const profile = await this.users.findByUid(uid);
    if (!profile) {
      throw ApiError.notFound('Profile not set up yet. Complete onboarding first.');
    }
    return profile;
  }

  /** Creates the profile + business for a freshly registered Firebase user. */
  async bootstrap(identity: AuthIdentity, input: BootstrapInput): Promise<UserProfile> {
    const existing = await this.users.findByUid(identity.uid);
    if (existing) throw ApiError.conflict('This account is already set up');
    if (!identity.email) throw ApiError.badRequest('Account has no email address');

    const now = new Date().toISOString();
    const business: Business = {
      id: randomUUID(),
      name: input.businessName,
      ownerUid: identity.uid,
      city: input.city,
      state: input.state,
      createdAt: now,
      updatedAt: now,
    };
    const user: UserProfile = {
      uid: identity.uid,
      email: identity.email,
      displayName: input.displayName,
      role: 'admin',
      businessId: business.id,
      createdAt: now,
      updatedAt: now,
    };

    await this.users.createUserWithBusiness(user, business);
    return user;
  }
}
