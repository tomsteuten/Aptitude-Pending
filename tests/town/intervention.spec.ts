import { test, expect } from '@playwright/test';
import { start, walkTo, use, state, TOWN, evening } from './helpers';

for (const reload of [false, true]) test(`0347's intervention completes before approval${reload ? ', even after reload' : ''}`, async ({ page }) => {
  await page.clock.install({ time: evening() });
  if (reload) await page.setViewportSize({ width: 390, height: 844 });
  await start(page, '?t=act2');
  const p = page.locator('#panel');
  await walkTo(page, /Allocation Centre/); await use(page, 'Go into the Allocation Centre');
  await p.getByRole('button', { name: 'Use the seat allocation terminal' }).click();
  await p.getByRole('button', { name: /Select R. Ellery/ }).click();
  await p.getByRole('button', { name: 'Give C-01 to R. Ellery' }).click();
  const sign = p.getByRole('button', { name: 'Sign here to approve the allocation' });
  await expect(sign).toBeDisabled();
  if (reload) {
    await page.goto(TOWN); await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await walkTo(page, /Allocation Centre/); await use(page, 'Go into the Allocation Centre');
    await p.getByRole('button', { name: 'Use the seat allocation terminal' }).click();
  }
  await page.clock.runFor(1900);
  await expect(p.locator('.not-placed')).toContainText('R. Ellery');
  await expect(sign).toBeEnabled();
  // The player's second placement still sticks. The approval freezes exactly that list.
  await p.getByRole('button', { name: /Select R. Ellery/ }).click();
  await p.getByRole('button', { name: 'Give C-01 to R. Ellery' }).click();
  await sign.click();
  await expect(p).toContainText('A. Moreau');
  const seats = (await state(page)).seats;
  await page.clock.runFor(2200);
  expect((await state(page)).seats).toEqual(seats);
  expect((await state(page)).log.filter((l: {text: string}) => l.text.includes('moved R. Ellery'))).toHaveLength(1);
});
