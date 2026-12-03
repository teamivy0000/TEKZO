import type { Express } from 'express';
import { createApp } from '../../src/app.js';
import { createAuthMiddleware } from '../../src/middleware/auth.js';
import { applyListOptions, type CustomerRepository } from '../../src/modules/customers/customer.repository.js';
import type { UserRepository } from '../../src/modules/users/user.repository.js';
import type { Business, UserProfile } from '../../src/modules/users/user.types.js';
import type { Customer } from '../../src/modules/customers/customer.types.js';
import type { TokenVerifier, UserRole } from '../../src/types/auth.js';

export class InMemoryUserRepository implements UserRepository {
  users = new Map<string, UserProfile>();
  businesses = new Map<string, Business>();

  async findByUid(uid: string) {
    return this.users.get(uid) ?? null;
  }
  async createUserWithBusiness(user: UserProfile, business: Business) {
    this.users.set(user.uid, user);
    this.businesses.set(business.id, business);
  }
}

export class InMemoryCustomerRepository implements CustomerRepository {
  customers = new Map<string, Customer>();

  async list(businessId: string, options: Parameters<CustomerRepository['list']>[1]) {
    const all = [...this.customers.values()].filter((c) => c.businessId === businessId);
    return applyListOptions(all, options);
  }
  async findById(businessId: string, id: string) {
    const customer = this.customers.get(id);
    return customer && customer.businessId === businessId ? customer : null;
  }
  async findByEmail(businessId: string, email: string) {
    return [...this.customers.values()].find((c) => c.businessId === businessId && c.email === email) ?? null;
  }
  async create(customer: Customer) {
    this.customers.set(customer.id, customer);
    return customer;
  }
  async update(customer: Customer) {
    this.customers.set(customer.id, customer);
    return customer;
  }
  async delete(_businessId: string, id: string) {
    this.customers.delete(id);
  }
}

/** Test tokens look like "token:<uid>". Anything else is rejected as invalid. */
export const fakeVerifier: TokenVerifier = async (token) => {
  if (!token.startsWith('token:')) throw new Error('invalid token');
  const uid = token.slice('token:'.length);
  return { uid, email: `${uid}@example.com`, emailVerified: true };
};

export const bearer = (uid: string) => ({ Authorization: `Bearer token:${uid}` });

export interface TestContext {
  app: Express;
  users: InMemoryUserRepository;
  customers: InMemoryCustomerRepository;
}

export function createTestContext(): TestContext {
  const users = new InMemoryUserRepository();
  const customers = new InMemoryCustomerRepository();
  const auth = createAuthMiddleware(fakeVerifier, users, { requireVerifiedEmail: false });
  const app = createApp({ auth, users, customers });
  return { app, users, customers };
}

export function seedUser(ctx: TestContext, uid: string, role: UserRole, businessId: string | null) {
  const now = new Date().toISOString();
  ctx.users.users.set(uid, {
    uid,
    email: `${uid}@example.com`,
    displayName: uid,
    role,
    businessId,
    createdAt: now,
    updatedAt: now,
  });
}

export const validCustomer = {
  fullName: 'Ravi Kumar',
  email: 'ravi@example.com',
  phone: '9876543210',
  alternatePhone: '',
  address: '12-3-45 Banjara Hills',
  city: 'Hyderabad',
  state: 'Telangana',
  pinCode: '500034',
  status: 'active',
};
