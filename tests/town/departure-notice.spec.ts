import { test, expect } from '@playwright/test';
import { start, walkTo, use, closePanel, openPhone, evening } from './helpers';
for (const width of [1280, 390]) test(`Departure notice clears reading surfaces at ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
  await page.clock.install({ time: evening() });
  await start(page, '?t=act2');
  await walkTo(page, /Allocation Centre/); await use(page, 'Go into the Allocation Centre');
  const p = page.locator('#panel'), card = page.locator('#dep-card');
  await p.getByRole('button', { name: 'Use the seat allocation terminal' }).click();
  await p.getByRole('button', { name: 'Sign here to approve the allocation' }).click();
  await p.getByRole('button', { name: 'Begin Assignment 3 →' }).click();
  await expect(card).toBeVisible();
  if (width === 390) {
    const a = (await page.locator('#hud-main').boundingBox())!, b = (await card.boundingBox())!;
    expect(b.y).toBeGreaterThanOrEqual(a.y + a.height + 8);
  }
  await page.locator('#btn-controls').click();
  await expect(card).not.toBeVisible();
  await expect(page.locator('#dep')).toContainText('22:55');
  await closePanel(page); await openPhone(page);
  await expect(card).not.toBeVisible();
  await p.getByRole('tab', { name: 'Coordinator log', exact: true }).click();
  await expect(p).toContainText('23:40 → 22:55');
});
