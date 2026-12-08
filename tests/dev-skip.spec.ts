import { test, expect } from '@playwright/test';

// The playtest Skip button (public/dev-skip.js): only with ?dev, remembered for the tab, off again with ?nodev.
// The dev server drops the query on its redirect from /, so these open the base path directly.
test('Skip appears only with ?dev, answers the current screen and moves on', async ({ page }) => {
  await page.goto('/Aptitude-Pending/');
  await expect(page.getByRole('button', { name: 'Start application' })).toBeVisible();
  await expect(page.locator('#dev-skip')).toHaveCount(0);

  await page.goto('/Aptitude-Pending/?dev');
  const skip = page.locator('#dev-skip');
  await expect(skip).toHaveText('Skip ▸');
  await skip.click();
  await expect(page.getByRole('heading', { name: 'About you' })).toBeVisible();
  // About you: the radios and a typed signature are filled in, then Continue is pressed.
  await skip.click();
  await expect(page.getByRole('heading', { name: 'About you' })).toHaveCount(0);

  // Remembered for the tab without the parameter, until ?nodev.
  await page.goto('/Aptitude-Pending/');
  await expect(page.locator('#dev-skip')).toBeVisible();
  await page.goto('/Aptitude-Pending/?nodev');
  await expect(page.locator('#dev-skip')).toHaveCount(0);
});
