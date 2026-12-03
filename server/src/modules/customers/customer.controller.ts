import type { RequestHandler } from 'express';
import { ApiError } from '../../utils/ApiError.js';
import { sendSuccess } from '../../utils/response.js';
import { getValidated } from '../../middleware/validate.js';
import type { CustomerService } from './customer.service.js';
import type { CreateCustomerInput, ListCustomersQuery, UpdateCustomerInput } from './customer.schema.js';

function tenantOf(req: Parameters<RequestHandler>[0]): string {
  const businessId = req.user?.businessId;
  if (!businessId) throw ApiError.forbidden('Your account is not linked to a business');
  return businessId;
}

export class CustomerController {
  constructor(private readonly service: CustomerService) {}

  list: RequestHandler = async (req, res, next) => {
    try {
      const query = getValidated<ListCustomersQuery>(res, 'query');
      const { items, total } = await this.service.list(tenantOf(req), query);
      sendSuccess(res, items, 200, {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      });
    } catch (error) {
      next(error);
    }
  };

  getById: RequestHandler = async (req, res, next) => {
    try {
      const { id } = getValidated<{ id: string }>(res, 'params');
      sendSuccess(res, await this.service.getById(tenantOf(req), id));
    } catch (error) {
      next(error);
    }
  };

  create: RequestHandler = async (req, res, next) => {
    try {
      const body = getValidated<CreateCustomerInput>(res, 'body');
      sendSuccess(res, await this.service.create(tenantOf(req), body), 201);
    } catch (error) {
      next(error);
    }
  };

  update: RequestHandler = async (req, res, next) => {
    try {
      const { id } = getValidated<{ id: string }>(res, 'params');
      const body = getValidated<UpdateCustomerInput>(res, 'body');
      sendSuccess(res, await this.service.update(tenantOf(req), id, body));
    } catch (error) {
      next(error);
    }
  };

  remove: RequestHandler = async (req, res, next) => {
    try {
      const { id } = getValidated<{ id: string }>(res, 'params');
      await this.service.delete(tenantOf(req), id);
      sendSuccess(res, { id });
    } catch (error) {
      next(error);
    }
  };
}
