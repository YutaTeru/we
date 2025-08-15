import { test, expect } from '@playwright/test';

test.skip('smoke: landing -> library (no auth)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Go to Library' }).click();
  // Protected area should redirect to sign-in
  await expect(page).toHaveURL(/sign-in/);
});
