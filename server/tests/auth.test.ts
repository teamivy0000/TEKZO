import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, createTestContext, type TestContext } from './utils/testApp.js';

let ctx: TestContext;
beforeEach(() => {
  ctx = createTestContext();
});

const payload = { displayName: 'Suresh', businessName: 'Suresh Appliance Care' };

describe('auth onboarding', () => {
  it('requires a token', async () => {
    const res = await request(ctx.app).post('/api/v1/auth/bootstrap').send(payload);
    expect(res.status).toBe(401);
  });

  it('GET /me is 404 before onboarding', async () => {
    const res = await request(ctx.app).get('/api/v1/auth/me').set(bearer('new1'));
    expect(res.status).toBe(404);
  });

  it('bootstrap creates an admin profile + business; role cannot be chosen by the client', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/bootstrap')
      .set(bearer('new1'))
      .send({ ...payload, role: 'tech_partner' });
    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('admin');
    expect(res.body.data.businessId).toBeTruthy();
    expect(ctx.users.businesses.size).toBe(1);

    const me = await request(ctx.app).get('/api/v1/auth/me').set(bearer('new1'));
    expect(me.status).toBe(200);
    expect(me.body.data.displayName).toBe('Suresh');
  });

  it('bootstrap twice is a conflict (409)', async () => {
    await request(ctx.app).post('/api/v1/auth/bootstrap').set(bearer('new1')).send(payload);
    const res = await request(ctx.app).post('/api/v1/auth/bootstrap').set(bearer('new1')).send(payload);
    expect(res.status).toBe(409);
  });

  it('validates input', async () => {
    const res = await request(ctx.app).post('/api/v1/auth/bootstrap').set(bearer('new1')).send({ displayName: 'x' });
    expect(res.status).toBe(400);
  });
});
