// Example Playwright journey. Replace with your real "employee submits,
// approver approves" test. We do not unit-test components — they are
// validated through journeys like this one.

import { test, expect } from '@playwright/test';

test('home page loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /clearpay/i })).toBeVisible();
});
