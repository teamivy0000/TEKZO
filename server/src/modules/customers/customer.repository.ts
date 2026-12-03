import { getDb } from '../../config/firebase.js';
import type { Customer, CustomerListOptions, CustomerListResult } from './customer.types.js';

export interface CustomerRepository {
  list(businessId: string, options: CustomerListOptions): Promise<CustomerListResult>;
  findById(businessId: string, id: string): Promise<Customer | null>;
  findByEmail(businessId: string, email: string): Promise<Customer | null>;
  create(customer: Customer): Promise<Customer>;
  update(customer: Customer): Promise<Customer>;
  delete(businessId: string, id: string): Promise<void>;
}

/**
 * Pure helper shared by every repository: search, filter, sort and paginate an array.
 *
 * Firestore has no substring search, so list() loads the tenant's customers (capped at
 * MAX_SCAN) and applies these steps in memory. This is simple and correct for small and
 * medium repair businesses. When a tenant outgrows it, move to cursor pagination plus a
 * search index (Algolia / Typesense) - only this repository needs to change.
 */
export function applyListOptions(all: Customer[], options: CustomerListOptions): CustomerListResult {
  const search = options.search?.toLowerCase();
  const city = options.city?.toLowerCase();

  const filtered = all.filter((c) => {
    if (options.status && c.status !== options.status) return false;
    if (city && c.city.toLowerCase() !== city) return false;
    if (search) {
      const haystack = [c.fullName, c.email, c.phone, c.alternatePhone ?? '', c.customerCode, c.pinCode]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  const direction = options.sortOrder === 'asc' ? 1 : -1;
  filtered.sort((a, b) => {
    const left = a[options.sortBy].toLowerCase();
    const right = b[options.sortBy].toLowerCase();
    return left < right ? -direction : left > right ? direction : 0;
  });

  const start = (options.page - 1) * options.pageSize;
  return { items: filtered.slice(start, start + options.pageSize), total: filtered.length };
}

const MAX_SCAN = 2000;

export class FirestoreCustomerRepository implements CustomerRepository {
  private collection() {
    return getDb().collection('customers');
  }

  async list(businessId: string, options: CustomerListOptions): Promise<CustomerListResult> {
    const snap = await this.collection().where('businessId', '==', businessId).limit(MAX_SCAN).get();
    const all = snap.docs.map((doc) => doc.data() as Customer);
    return applyListOptions(all, options);
  }

  async findById(businessId: string, id: string): Promise<Customer | null> {
    const snap = await this.collection().doc(id).get();
    if (!snap.exists) return null;
    const customer = snap.data() as Customer;
    // Tenant isolation: a customer of another business is reported as "not found".
    return customer.businessId === businessId ? customer : null;
  }

  async findByEmail(businessId: string, email: string): Promise<Customer | null> {
    const snap = await this.collection()
      .where('businessId', '==', businessId)
      .where('email', '==', email)
      .limit(1)
      .get();
    const doc = snap.docs[0];
    return doc ? (doc.data() as Customer) : null;
  }

  async create(customer: Customer): Promise<Customer> {
    await this.collection().doc(customer.id).set(customer);
    return customer;
  }

  async update(customer: Customer): Promise<Customer> {
    await this.collection().doc(customer.id).set(customer);
    return customer;
  }

  async delete(_businessId: string, id: string): Promise<void> {
    await this.collection().doc(id).delete();
  }
}

export const customerRepository: CustomerRepository = new FirestoreCustomerRepository();
