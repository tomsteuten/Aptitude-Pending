// Fixes from the independent review (PROGRESS.md, M7): each finding gets a test that fails without its fix.
import { test, expect, type Page } from '@playwright/test';
import { start, openPhone, walkTo, use, state, application } from './helpers';

const labels = (page: Page) => page.evaluate(() => (window as unknown as { __town: { labels(): string[] } }).__town.labels());

test('Coordinator 0347 is never offered as someone to talk to, and the Centre door stays usable', async ({ page }) => {
  await start(page, '?t=act2');
  await walkTo(page, /Allocation Centre/);
  for (let i = 0; i < 8; i++) {
    await expect(page.locator('#prompt')).not.toContainText('0347');
    await page.waitForTimeout(250);
  }
  await page.keyboard.press('ArrowUp');
  await use(page, 'Go into the Allocation Centre');
  await expect(page.locator('#panel')).toBeVisible();
});

test('Act 4: arriving at the departure point offers the final allocation first, and the task says so', async ({ page }) => {
  await start(page, '?t=act4');
  await expect(page.locator('#hud-main')).toContainText('Open the final allocation at the departure point');
  await walkTo(page, /Departure point/);
  await expect(page.locator('#prompt')).toContainText('Open the final allocation');
  await page.keyboard.press('e');
  await expect(page.locator('#panel')).toContainText('Final allocation');
});

test('Desktop: the phone opens below the header, so the departure pill stays in sight', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await start(page, '?t=act2');
  await openPhone(page);
  const dep = (await page.locator('#dep').boundingBox())!;
  const frame = (await page.locator('#panel .panel-frame').boundingBox())!;
  expect(frame.y).toBeGreaterThanOrEqual(dep.y + dep.height);
  await expect(page.locator('#dep')).toBeVisible();
});

test('Desktop: toasts sit beside the open phone, not over it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await start(page);
  await page.locator('#btn-places').click();
  await page.keyboard.press('Escape');
  await openPhone(page);
  await page.locator('#btn-where').click({ force: true }).catch(() => {});
  await page.evaluate(() => { const b = document.createElement('div'); b.className = 'toast'; b.textContent = 'test'; document.querySelector('#toasts')!.prepend(b); });
  const t = (await page.locator('#toasts .toast').first().boundingBox())!;
  const frame = (await page.locator('#panel .panel-frame').boundingBox())!;
  expect(t.x + t.width).toBeLessThanOrEqual(frame.x);
});

test('Toasts from an earlier act are gone in the next', async ({ page }) => {
  await start(page);
  await application(page, { accept: null });
  // A toast from a few seconds ago, still showing when the offer is accepted.
  await page.evaluate(() => { const t = document.createElement('div'); t.className = 'toast'; t.dataset.at = String(Date.now() - 4000); t.textContent = 'An Act 1 toast'; document.querySelector('#toasts')!.prepend(t); });
  await page.locator('#panel').getByRole('button', { name: 'Accept the offer' }).click();
  expect((await state(page)).act).toBe(2);
  await expect(page.locator('#toasts')).not.toContainText('An Act 1 toast');
});

test('Phone: the Places list is above any toast', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await expect(page.locator('#toasts')).toContainText('A job near you');
  await page.locator('#btn-places').click();
  const last = page.locator('#places').getByRole('button', { name: /Harbour Bank/ });
  await last.click(); // would be intercepted if a toast were on top
  await expect(page.locator('#places')).toBeHidden();
});

test('Northgate Today: tabbing into the roll hands it to the reader; the focused button is on screen', async ({ page }) => {
  await start(page, '?t=morning', { reduced: false });
  await openPhone(page);
  const p = page.locator('#panel');
  await p.getByRole('tab', { name: /Messages/ }).click();
  await p.getByRole('button', { name: /Missed call/ }).first().click();
  await p.getByRole('button', { name: /^Call / }).click();
  await p.getByRole('button', { name: 'Read Northgate Today' }).click();
  await expect(page.locator('#roll')).toHaveClass(/rolling/);
  await expect(page.locator('#toasts')).not.toBeVisible();
  await page.waitForTimeout(500);
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
  await expect(page.locator('#roll')).toHaveClass(/done/);
  const focused = await page.evaluate(() => { const r = document.activeElement!.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
  expect(focused).toBe(true);
});

test('In person: the contact at the door is labelled with their name only, before the truth', async ({ page }) => {
  await start(page, '?t=act4&news=2');
  await walkTo(page, /Departure point/);
  await use(page, 'Open the final allocation');
  await page.locator('#panel').getByRole('button', { name: 'Confirm final allocation' }).click();
  await page.locator('#panel').getByRole('button', { name: 'Walk there' }).click();
  const l = await labels(page);
  expect(l).toContain('Alex');
  expect(l.join(' ')).not.toContain('0347');
});

test('Dialogs hold focus: Tab wraps inside the phone, and Escape closes it even from outside', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(String(e)));
  await start(page);
  await openPhone(page);
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('#panel'))).toBe(true);
  }
  await page.locator('#hud-main').evaluate(el => (el as HTMLElement).focus());
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel')).toBeHidden();
  // In the truth Escape does nothing, quietly.
  await start(page, '?t=truth');
  await page.locator('#hud-main').evaluate(el => (el as HTMLElement).focus());
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel')).toBeVisible();
  expect(errors).toEqual([]);
});

test('About you: errors are focused and scrolled into view', async ({ page }) => {
  await start(page);
  await openPhone(page);
  const p = page.locator('#panel');
  await p.getByRole('button', { name: 'Start application' }).click();
  await p.getByRole('button', { name: 'Submit About you' }).click();
  await expect(page.locator('#about-errors')).toBeFocused();
  await expect(page.locator('#about-errors')).toBeInViewport();
});

test('Endings say their headline once', async ({ page }) => {
  await start(page, '?t=act4');
  await walkTo(page, /Departure point/);
  await use(page, 'Open the final allocation');
  const p = page.locator('#panel');
  await p.getByRole('button', { name: 'Confirm final allocation' }).click();
  const head = (await p.getByRole('heading', { level: 2 }).textContent())!.trim();
  const paras = await p.locator('p').allTextContents();
  expect(paras.filter(t => t.trim().replace(/\.$/, '') === head.replace(/\.$/, ''))).toEqual([]);
});

test('Phone: the objectives’ buttons are at least 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, '?t=act2');
  for (const b of await page.locator('#hud-main button').all()) {
    if (!(await b.isVisible())) continue;
    const box = (await b.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
});

test('The truth act: “Go home” is ticked once you are home', async ({ page }) => {
  await start(page, '?t=act4');
  await walkTo(page, /Departure point/);
  await use(page, 'Open the final allocation');
  await page.locator('#panel').getByRole('button', { name: 'Confirm final allocation' }).click();
  await page.locator('#panel').getByRole('button', { name: 'Walk there' }).click();
  await expect(page.locator('#hud-main li').filter({ hasText: 'Go home' })).toHaveClass(/done/);
  expect((await state(page)).act).toBe(5);
});
