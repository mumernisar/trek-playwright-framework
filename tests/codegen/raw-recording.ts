import { test, expect } from '@playwright/test';

test.use({
  storageState: '.auth/new-admin.json'
});

test('test', async ({ page }) => {
  await page.goto('http://localhost:3003/dashboard');
  await page.getByRole('button', { name: 'New Trip Plan a new trip from' }).click();
  await page.getByRole('textbox', { name: 'e.g. Summer in Japan' }).click();
  await page.getByRole('textbox', { name: 'e.g. Summer in Japan' }).fill('Skardu Weekend');
  await page.getByRole('button', { name: 'Create New Trip' }).click();
});