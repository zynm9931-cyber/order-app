import { test, expect } from '@playwright/test';

// Student number: 202410655
const STUDENT_ID = '202410655';
const CUSTOMER = `C-${STUDENT_ID}`;

test.describe(`Orders API [${STUDENT_ID}]`, () => {

  test('valid request returns 201 with id, status and total', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: CUSTOMER, quantity: 2, unitPrice: 30 },
    });

    expect(response.status()).toBe(201);
    const order = await response.json();
    expect(order.id).toBeTruthy();
    expect(order.status).toBe('PAID');
    expect(order.customerId).toBe(CUSTOMER);
    expect(order.total).toBeCloseTo(60, 2); // 2 x 30, no discount
  });

  test('10% discount applies when the subtotal is above 100', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: CUSTOMER, quantity: 2, unitPrice: 60 }, // subtotal 120
    });

    expect(response.status()).toBe(201);
    const order = await response.json();
    expect(order.total).toBeCloseTo(108, 2); // 120 - 10%
  });

  test('no discount when the subtotal is exactly 100', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: CUSTOMER, quantity: 4, unitPrice: 25 }, // subtotal 100
    });

    expect(response.status()).toBe(201);
    const order = await response.json();
    // README: discount only when the subtotal is GREATER than 100
    expect(order.total).toBeCloseTo(100, 2);
  });

  test('empty customer id returns 400', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: '', quantity: 1, unitPrice: 10 },
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toContain('Customer id');
  });

  test('quantity of zero returns 400', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: CUSTOMER, quantity: 0, unitPrice: 10 },
    });

    // README: quantity must be greater than zero
    expect(response.status()).toBe(400);
    expect(await response.text()).toContain('Quantity');
  });

  test('unknown order id returns 404', async ({ request }) => {
    const response = await request.get('/api/orders/does-not-exist');

    expect(response.status()).toBe(404);
  });

  test('a created order can be read back', async ({ request }) => {
    const created = await request.post('/api/orders', {
      data: { customerId: CUSTOMER, quantity: 3, unitPrice: 10 },
    });
    expect(created.status()).toBe(201);
    const order = await created.json();

    const response = await request.get(`/api/orders/${order.id}`);

    expect(response.status()).toBe(200);
    const found = await response.json();
    expect(found.id).toBe(order.id);
    expect(found.customerId).toBe(CUSTOMER);
    expect(found.quantity).toBe(3);
    expect(found.total).toBeCloseTo(30, 2);
    expect(found.status).toBe('PAID');
  });
});
