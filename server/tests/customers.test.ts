import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  bearer,
  createTestContext,
  seedUser,
  validCustomer,
  type TestContext,
} from './utils/testApp.js';

let ctx: TestContext;

beforeEach(() => {
  ctx = createTestContext();
  seedUser(ctx, 'owner1', 'admin', 'biz1');
  seedUser(ctx, 'owner2', 'admin', 'biz2');
  seedUser(ctx, 'partner1', 'tech_partner', 'biz1');
});

const create = (body: object = validCustomer, uid = 'owner1') =>
  request(ctx.app).post('/api/v1/customers').set(bearer(uid)).send(body);

describe('authentication & authorisation', () => {
  it('rejects requests without a token (401)', async () => {
    const res = await request(ctx.app).get('/api/v1/customers');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects an invalid token (401)', async () => {
    const res = await request(ctx.app).get('/api/v1/customers').set('Authorization', 'Bearer nope');
    expect(res.status).toBe(401);
  });

  it('rejects a signed-in user without a profile (403)', async () => {
    const res = await request(ctx.app).get('/api/v1/customers').set(bearer('ghost'));
    expect(res.status).toBe(403);
  });

  it('rejects non-admin roles (403)', async () => {
    const res = await request(ctx.app).get('/api/v1/customers').set(bearer('partner1'));
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('ignores a role sent by the client', async () => {
    const res = await request(ctx.app)
      .get('/api/v1/customers')
      .set({ ...bearer('partner1'), 'X-Role': 'admin' });
    expect(res.status).toBe(403);
  });
});

describe('POST /customers', () => {
  it('creates a customer (201) and normalises input', async () => {
    const res = await create({ ...validCustomer, email: 'RAVI@Example.com', phone: '+91 98765-43210' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      email: 'ravi@example.com',
      phone: '9876543210',
      alternatePhone: null,
      businessId: 'biz1',
      status: 'active',
    });
    expect(res.body.data.id).toBeTruthy();
    expect(res.body.data.customerCode).toMatch(/^CUS-/);
  });

  it('rejects invalid input (400) with field details', async () => {
    const res = await create({ ...validCustomer, email: 'bad', phone: '123', pinCode: '12' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const paths = res.body.error.details.map((d: { path: string }) => d.path);
    expect(paths).toEqual(expect.arrayContaining(['email', 'phone', 'pinCode']));
  });

  it('rejects a duplicate email within the same business (409)', async () => {
    await create();
    const res = await create();
    expect(res.status).toBe(409);
  });

  it('allows the same email in a different business', async () => {
    await create();
    const res = await create(validCustomer, 'owner2');
    expect(res.status).toBe(201);
  });

  it('cannot set businessId or id from the body', async () => {
    const res = await create({ ...validCustomer, businessId: 'biz2', id: 'hacked' });
    expect(res.status).toBe(201);
    expect(res.body.data.businessId).toBe('biz1');
    expect(res.body.data.id).not.toBe('hacked');
  });
});

describe('GET /customers', () => {
  beforeEach(async () => {
    await create({ ...validCustomer, fullName: 'Asha Rao', email: 'asha@example.com', city: 'Hyderabad' });
    await create({ ...validCustomer, fullName: 'Bala Singh', email: 'bala@example.com', city: 'Warangal', status: 'inactive' });
    await create({ ...validCustomer, fullName: 'Chitra Devi', email: 'chitra@example.com', city: 'Hyderabad' });
    await create({ ...validCustomer, email: 'other@example.com' }, 'owner2');
  });

  it('lists only the caller\'s business customers with pagination meta', async () => {
    const res = await request(ctx.app).get('/api/v1/customers').set(bearer('owner1'));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);
    expect(res.body.meta).toEqual({ page: 1, pageSize: 10, total: 3, totalPages: 1 });
  });

  it('paginates', async () => {
    const res = await request(ctx.app)
      .get('/api/v1/customers?page=2&pageSize=2&sortBy=fullName&sortOrder=asc')
      .set(bearer('owner1'));
    expect(res.body.data.map((c: { fullName: string }) => c.fullName)).toEqual(['Chitra Devi']);
    expect(res.body.meta.totalPages).toBe(2);
  });

  it('searches, filters and sorts', async () => {
    const search = await request(ctx.app).get('/api/v1/customers?search=bala').set(bearer('owner1'));
    expect(search.body.data).toHaveLength(1);

    const status = await request(ctx.app).get('/api/v1/customers?status=inactive').set(bearer('owner1'));
    expect(status.body.data[0].fullName).toBe('Bala Singh');

    const city = await request(ctx.app).get('/api/v1/customers?city=hyderabad&sortBy=fullName&sortOrder=desc').set(bearer('owner1'));
    expect(city.body.data.map((c: { fullName: string }) => c.fullName)).toEqual(['Chitra Devi', 'Asha Rao']);
  });

  it('rejects invalid query params (400)', async () => {
    const res = await request(ctx.app).get('/api/v1/customers?pageSize=1000').set(bearer('owner1'));
    expect(res.status).toBe(400);
  });
});

describe('GET /customers/:id', () => {
  it('returns a customer', async () => {
    const created = await create();
    const res = await request(ctx.app).get(`/api/v1/customers/${created.body.data.id}`).set(bearer('owner1'));
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('ravi@example.com');
  });

  it('returns 404 for a missing customer', async () => {
    const res = await request(ctx.app).get('/api/v1/customers/missing').set(bearer('owner1'));
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('hides customers belonging to another business (404)', async () => {
    const created = await create();
    const res = await request(ctx.app).get(`/api/v1/customers/${created.body.data.id}`).set(bearer('owner2'));
    expect(res.status).toBe(404);
  });
});

describe('PUT /customers/:id', () => {
  it('updates a customer and keeps immutable fields', async () => {
    const created = await create();
    const { id, customerCode, createdAt } = created.body.data;
    const res = await request(ctx.app)
      .put(`/api/v1/customers/${id}`)
      .set(bearer('owner1'))
      .send({ ...validCustomer, fullName: 'Ravi K', city: 'Secunderabad', status: 'blocked' });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ id, customerCode, createdAt, fullName: 'Ravi K', status: 'blocked' });
  });

  it('rejects invalid input (400)', async () => {
    const created = await create();
    const res = await request(ctx.app)
      .put(`/api/v1/customers/${created.body.data.id}`)
      .set(bearer('owner1'))
      .send({ ...validCustomer, fullName: '' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for a missing customer', async () => {
    const res = await request(ctx.app).put('/api/v1/customers/missing').set(bearer('owner1')).send(validCustomer);
    expect(res.status).toBe(404);
  });

  it('cannot update another business\'s customer (404)', async () => {
    const created = await create();
    const res = await request(ctx.app)
      .put(`/api/v1/customers/${created.body.data.id}`)
      .set(bearer('owner2'))
      .send(validCustomer);
    expect(res.status).toBe(404);
  });

  it('rejects changing the email to one that is already used (409)', async () => {
    await create();
    const second = await create({ ...validCustomer, email: 'second@example.com' });
    const res = await request(ctx.app)
      .put(`/api/v1/customers/${second.body.data.id}`)
      .set(bearer('owner1'))
      .send(validCustomer);
    expect(res.status).toBe(409);
  });
});

describe('DELETE /customers/:id', () => {
  it('deletes a customer', async () => {
    const created = await create();
    const id = created.body.data.id;
    const res = await request(ctx.app).delete(`/api/v1/customers/${id}`).set(bearer('owner1'));
    expect(res.status).toBe(200);
    const after = await request(ctx.app).get(`/api/v1/customers/${id}`).set(bearer('owner1'));
    expect(after.status).toBe(404);
  });

  it('returns 404 for a missing customer', async () => {
    const res = await request(ctx.app).delete('/api/v1/customers/missing').set(bearer('owner1'));
    expect(res.status).toBe(404);
  });

  it('cannot delete another business\'s customer (404)', async () => {
    const created = await create();
    const res = await request(ctx.app).delete(`/api/v1/customers/${created.body.data.id}`).set(bearer('owner2'));
    expect(res.status).toBe(404);
    expect(ctx.customers.customers.size).toBe(1);
  });
});

describe('error responses', () => {
  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(ctx.app).get('/api/v1/nope').set(bearer('owner1'));
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/customers')
      .set(bearer('owner1'))
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
  });

  it('returns 501 for placeholder modules', async () => {
    const res = await request(ctx.app).get('/api/v1/bookings').set(bearer('owner1'));
    expect(res.status).toBe(501);
  });
});
