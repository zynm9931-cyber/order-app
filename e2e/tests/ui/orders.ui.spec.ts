import { test, expect } from '@playwright/test';

test.describe('Orders UI - 202410655', () => {

  // TC01: Create an order successfully
  test('should place an order successfully', async ({ page }) => {

    await page.goto('/');

    await page.getByLabel('Customer ID').fill('C-202410655');
    await page.getByLabel('Quantity').fill('2');
    await page.getByLabel('Unit price').fill('30');

    await page.getByRole('button', { name: 'Place order' }).click();

    await expect(page.getByText(/Order PAID/)).toBeVisible();
  });

  // TC02: Reject an order with invalid quantity
  test('should reject an order with zero quantity', async ({ page }) => {

    await page.goto('/');

    await page.getByLabel('Customer ID').fill('C-202410655');
    await page.getByLabel('Quantity').fill('0');
    await page.getByLabel('Unit price').fill('30');

    await page.getByRole('button', { name: 'Place order' }).click();

    await expect(page.getByText(/Request rejected:/)).toBeVisible();
  });

});