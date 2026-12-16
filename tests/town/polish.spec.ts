import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { start, openPhone, closePanel, walkTo, use, playerAt, state, TOWN, readTalk } from './helpers';

for (const width of [1280, 390]) {
  test(`Controls and navigation help work by keyboard and tap at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
    await start(page);
    await expect(page.locator('.navigation-help')).toContainText('Places can walk you');
    await page.locator('[data-dismiss-help]').click();
    await page.goto(TOWN); // do not reapply ?fresh
    await page.getByRole('button', { name: 'Start application', exact: true }).click();
    await expect(page.locator('.navigation-help')).toHaveCount(0);
    await page.keyboard.press('?');
    const p = page.locator('#panel');
    await expect(p.getByRole('heading', { name: 'Getting around Northgate' })).toBeFocused();
    await expect(p).toContainText('Nothing fails on a timer.');
    await expect(p).toContainText('M opens a list of destinations.');
    const violations = (await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact ?? ''));
    expect(violations.map(v => v.id)).toEqual([]);
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('#panel'))).toBe(true);
    }
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('#panel'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(p).toBeHidden();
    await page.getByRole('button', { name: 'Controls', exact: true }).click();
    await expect(p).toContainText('Getting around Northgate');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(p.getByRole('button', { name: 'Close', exact: true })).toBeInViewport();
  });
}

test('A fresh application before 04:00 closes on the upcoming evening', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 15, 1, 15));
  await start(page, '?fresh', { fixed: false });
  const dep = (await state(page)).dep as number;
  const expected = new Date(2026, 11, 15, 23, 59).getTime();
  expect(dep).toBe(expected);
  await expect(page.locator('#dep')).toContainText('23:59');
});

test('Every completed keyboard step is saved, with no random save lottery', async ({ page }) => {
  // Simulate the branch of the former random saving that never saved a walked tile.
  await page.addInitScript(() => { Math.random = () => 0.9; });
  await start(page);
  const before = await playerAt(page);
  await page.keyboard.press('ArrowDown');
  await expect.poll(async () => (await state(page)).y).toBe(before[1] + 1);
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('aptitude-pending-town-v1')!).y)).toBe(before[1] + 1);
  await page.goto(TOWN);
  await page.getByRole('button', { name: 'Start application', exact: true }).click();
  expect(await playerAt(page)).toEqual([before[0], before[1] + 1]);
});

test('Opening the phone stops an in-progress Places walk, including after closing and reload', async ({ page }) => {
  await start(page, '?fresh', { reduced: false });
  await walkTo(page, /Allocation Centre/);
  await expect.poll(async () => (await playerAt(page))[0]).toBeGreaterThan(10);
  await page.keyboard.press('p');
  await expect(page.locator('#panel')).toBeVisible();
  const at = await playerAt(page);
  await page.waitForTimeout(700);
  expect(await playerAt(page)).toEqual(at);
  await closePanel(page);
  await page.waitForTimeout(400);
  expect(await playerAt(page)).toEqual(at);
  await page.goto(TOWN);
  await page.getByRole('button', { name: 'Start application', exact: true }).click();
  expect(await playerAt(page)).toEqual(at);
});

test('Town seat wording covers the decision, outcome and truth without rewriting a player name', async ({ page }) => {
  await start(page, '?t=act4&name=Bed');
  await walkTo(page, /Departure point/);
  await use(page, 'Open the final allocation');
  const p = page.locator('#panel');
  await expect(p).toContainText('Seats C-01 to C-29');
  await expect(p.getByRole('button', { name: /Give seat C-30/ })).toBeVisible();
  await expect(p).not.toContainText(/\bbeds\b/i);
  await p.getByRole('button', { name: 'Confirm final allocation' }).click();
  await expect(p).toContainText('Seat C-30: Candidate 0418 · Bed.');
  await start(page, '?t=truth&moved');
  await expect(p).toContainText('When you gave Ellery a seat');
  await expect(p).not.toContainText(/\ba bed\b/i);
});

test('Optional resident conversation keeps the record note and adds a human detail on phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, '?t=act2');
  // Kaur stands three tiles east of the place's arrival point.
  await walkTo(page, /Haddad's house/);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#prompt')).toContainText('F. Kaur');
  await use(page, /Talk to F. Kaur/);
  await page.locator('#talk').getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('#talk')).toContainText('I left the hall light on.');
  await expect(page.locator('#talk')).toBeInViewport();
  await readTalk(page);
});


test('Phone guidance never covers the player, and notifications never cover Controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await expect(page.locator('#toasts')).toContainText('A job near you');
  await page.locator('#btn-controls').click();
  await expect(page.locator('#toasts')).not.toBeVisible();
  await closePanel(page);
  await walkTo(page, /Haddad's house/);
  const hud = (await page.locator('#hud-main').boundingBox())!;
  const [, y] = await page.evaluate(() => (window as any).__town.onScreen());
  expect(y - 32).toBeGreaterThan(hud.y + hud.height + 20);
});


test('Every final allocation button has a 44px phone target', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, '?t=act4');
  await walkTo(page, /Departure point/); await use(page, 'Open the final allocation');
  for (const b of await page.locator('#panel button').all()) {
    if (!(await b.isVisible())) continue;
    expect((await b.boundingBox())!.height, await b.textContent()).toBeGreaterThanOrEqual(44);
  }
});
