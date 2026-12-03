import { randomUUID } from 'node:crypto';
import { ApiError } from '../../utils/ApiError.js';
import { generateCode } from '../../utils/ids.js';
import type { CustomerRepository } from './customer.repository.js';
import type { CreateCustomerInput, ListCustomersQuery, UpdateCustomerInput } from './customer.schema.js';
import type { Customer, CustomerListResult } from './customer.types.js';

export class CustomerService {
  constructor(private readonly repository: CustomerRepository) {}

  list(businessId: string, query: ListCustomersQuery): Promise<CustomerListResult> {
    return this.repository.list(businessId, query);
  }

  async getById(businessId: string, id: string): Promise<Customer> {
    const customer = await this.repository.findById(businessId, id);
    if (!customer) throw ApiError.notFound('Customer not found');
    return customer;
  }

  async create(businessId: string, input: CreateCustomerInput): Promise<Customer> {
    await this.assertEmailAvailable(businessId, input.email);
    const now = new Date().toISOString();
    const customer: Customer = {
      id: randomUUID(),
      customerCode: generateCode('CUS'),
      businessId,
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    return this.repository.create(customer);
  }

  async update(businessId: string, id: string, input: UpdateCustomerInput): Promise<Customer> {
    const existing = await this.getById(businessId, id);
    if (input.email !== existing.email) {
      await this.assertEmailAvailable(businessId, input.email, id);
    }
    const updated: Customer = {
      ...existing,
      ...input,
      // Immutable fields can never be changed through the API.
      id: existing.id,
      customerCode: existing.customerCode,
      businessId: existing.businessId,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };
    return this.repository.update(updated);
  }

  async delete(businessId: string, id: string): Promise<void> {
    await this.getById(businessId, id);
    await this.repository.delete(businessId, id);
  }

  private async assertEmailAvailable(businessId: string, email: string, ignoreId?: string) {
    const duplicate = await this.repository.findByEmail(businessId, email);
    if (duplicate && duplicate.id !== ignoreId) {
      throw ApiError.conflict('A customer with this email already exists');
    }
  }
}
