import { expect, type Page } from '@playwright/test';
/** Phase 6b: on the next morning, make the one call and close the morning news, so the last line, *View your application* and
 * the playtest box are on the page. Uses the page clock for the call's timers (installed here if the test has not). */
export async function throughTheEnding(page: Page) {
  try { await page.clock.install(); } catch { /* already installed by the test */ }
  await page.getByRole('button', { name: /^Call / }).click();
  await page.clock.runFor(10_000); // the operator recording, rings included, is 9 s
  await expect(page.getByRole('dialog', { name: 'Northgate Today' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Northgate Today' })).toHaveCount(0);
}
