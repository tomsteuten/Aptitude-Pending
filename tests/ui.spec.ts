import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { heading, pill, main, evening, start, answer, toItem4Receipt, toOffer, respond, openTruth } from './helpers';

// The shared interface (docs/ui.md): axe checks, the phone layout, the bell, toasts, the record.
test.use({ reducedMotion: 'reduce' });

async function axe(page: Page, label: string) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(r.violations.map(v => `${label}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test('axe: no violations through Stage 1', async ({ page }) => {
  await page.goto('./');
  await axe(page, 'posting');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await axe(page, 'about with errors');
  await start(page);
  await axe(page, 'item 01');
  await answer(page, /^Option C/, '');
  await axe(page, 'item 01 receipt');
  await page.getByRole('button', { name: 'Next item' }).click();
  await answer(page, 'In writing');
  await axe(page, 'item 03');
  await answer(page, /^Option B/, '');
  await axe(page, 'item 03 receipt');
  await page.getByRole('button', { name: 'Next item' }).click();
  await axe(page, 'item 04');
  await answer(page, 'J. Okonkwo', '');
  await axe(page, 'item 04 receipt');
  await page.getByRole('button', { name: 'Next item' }).click();
  await answer(page, 'Assessment score', 'Continue');
  await axe(page, 'assessment');
});

test('axe: no violations through Stage 2, every medium', async ({ page }) => {
  await page.goto('./?t=offer');
  await heading(page, 'Offer · Allocation coordinator');
  await axe(page, 'offer');
  await page.getByRole('radio', { name: /^Sign with a mark/ }).check();
  await page.locator('#submit-response').click();
  await axe(page, 'offer with mark error');
  await page.getByRole('button', { name: /coach\.webp/ }).click();
  await axe(page, 'coach dialog');
  await page.keyboard.press('Escape');
  await respond(page, 'accept');
  await axe(page, 'coach screen');
  await openTruth(page);
  await axe(page, 'truth: writing');
  for (const via of ['person', 'phone', 'someone']) {
    await page.goto(`./?t=end&via=${via}&ending=mark`);
    await expect(page.locator('.end')).toBeVisible();
    await axe(page, `truth: ${via}`);
  }
});

test('the bell appears with the assessment and lists the notice, the departure move and 0347’s message; Esc closes it', async ({ page }) => {
  await toItem4Receipt(page);
  await expect(page.locator('#bell')).toHaveCount(0);
  await page.getByRole('button', { name: 'Next item' }).click();
  await answer(page, 'Lottery', 'Continue');
  await expect(page.locator('#bell')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText('Service notice');
  await expect(page.locator('#bell-panel')).toContainText('Intake 15 departure brought forward');
  await expect(page.locator('#bell-panel')).toContainText('Message from Coordinator 0347');
  await page.keyboard.press('Escape');
  await expect(page.locator('#bell')).toBeFocused();
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
});

test('the departure pill is spoken in words, never a countdown', async ({ page }) => {
  await page.clock.install({ time: new Date(evening(19, 59).getTime() + 30_000) });
  await page.goto('./?t=offer');
  await expect(pill(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 20:05, brought forward from 23:59.');
  await expect(pill(page)).not.toContainText(/:\d\d:\d\d/);
  await page.clock.runFor(95_000);
  await expect(pill(page).locator('del')).toHaveCount(0);
  await expect(pill(page)).toHaveClass(/urgent/);
});

const phone = { viewport: { width: 390, height: 844 } };
async function fits(page: Page, label: string) {
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(w, label).toBeLessThanOrEqual(390);
  const brand = await page.locator('.brand-mark').boundingBox(), tools = await page.locator('.header-tools').boundingBox(), dep = await pill(page).boundingBox();
  expect(Math.abs(brand!.y - tools!.y), `${label}: header on one row`).toBeLessThan(12);
  expect(Math.abs(brand!.y + brand!.height / 2 - (dep!.y + dep!.height / 2)), `${label}: departure on the same row`).toBeLessThan(12);
}

test.describe('phone, 390 × 844', () => {
  test.use(phone);
  test('Stage 1 fits with no sideways scroll; the header keeps one row', async ({ page }) => {
    await page.goto('./');
    await fits(page, 'posting');
    await expect(pill(page)).toContainText('Applications close 23:59');
    await start(page);
    await fits(page, 'item 01');
    await answer(page, /^Option C/);
    await answer(page, 'By phone');
    await answer(page, /^Option D/, '');
    await fits(page, 'item 03 receipt');
    await page.getByRole('button', { name: 'Next item' }).click();
    await answer(page, 'M. Haddad', '');
    await fits(page, 'item 04 receipt');
  });
  test('Stage 2: the short departure label with the struck time, the record behind a toggle, every screen fits', async ({ page }) => {
    await toOffer(page);
    await fits(page, 'offer');
    await expect(pill(page).locator('.dep-short')).toBeVisible();
    await expect(pill(page).locator('.dep-long').first()).toBeHidden();
    await expect(pill(page).locator('del')).toBeVisible();
    await expect(page.locator('#log')).toBeHidden();
    await page.getByRole('button', { name: 'Your record' }).click();
    await expect(page.locator('#log')).toBeVisible();
    await respond(page, 'mark');
    await fits(page, 'coach');
    await openTruth(page);
    await fits(page, 'truth');
    await page.goto('./?t=end&via=person');
    await expect(page.locator('.end')).toBeVisible();
    await fits(page, 'truth in person');
    await expect(main(page)).toContainText('Alex says:');
  });
});

test('a second window is told the application is open elsewhere, and can take it over', async ({ page, context }) => {
  await page.goto('./');
  await heading(page, 'Allocation coordinator (temporary)');
  const other = await context.newPage();
  await other.goto('./');
  await expect(other.getByRole('heading', { name: 'Candidate 0419' })).toBeVisible();
  await other.getByRole('button', { name: 'Continue this application here' }).click();
  await expect(other.getByRole('heading', { name: 'Allocation coordinator (temporary)' })).toBeVisible();
});
