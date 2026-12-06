import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { heading, pill, main, status, evening, toReceipt, receiptToOffer, a1, ellery, a2, a3, toDeparture } from './helpers';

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
  await page.goto('./');
  await toReceipt(page);
  await axe(page, 'Item 03 receipt');
  await receiptToOffer(page);
  await axe(page, 'offer');
});

test('axe: no violations through the night and Departure', async ({ page }) => {
  await page.goto('./?t=stage2');
  await heading(page, 'The person you left out');
  await axe(page, 'assignment 1');
  await page.getByRole('checkbox', { name: /M\. Haddad/ }).check();
  await page.getByRole('checkbox', { name: /D\. Okafor/ }).check();
  await page.getByRole('button', { name: 'Approve with your signature' }).click();
  await axe(page, 'assignment 1 refused');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Why should I believe you?' }).click();
  await page.getByRole('button', { name: /0402-notes/ }).click();
  await axe(page, '0402 notes dialog');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Continue to Assignment 2' }).click();
  await axe(page, 'assignment 2');
  await a2(page, '0379');
  await axe(page, 'assignment 3');
  await a3(page, true);
  await axe(page, 'voice note');
  await toDeparture(page);
  await axe(page, 'departure');
  await page.getByRole('radio', { name: /Confirm the allocation and board/ }).check();
  await page.getByRole('button', { name: 'Submit with your signature' }).click();
  await axe(page, 'departed');
  await page.getByRole('button', { name: 'Continue' }).click();
  await axe(page, 'morning');
});

test('the bell appears with the offer and lists departure moves; opening it marks them read; Esc closes it', async ({ page }) => {
  await page.goto('./?t=stage2');
  await heading(page, 'The person you left out');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  await page.getByRole('checkbox', { name: /M\. Haddad/ }).check();
  await page.getByRole('checkbox', { name: /D\. Okafor/ }).check();
  await page.getByRole('button', { name: 'Approve with your signature' }).click();
  await expect(page.locator('#toasts .toast')).toContainText('Intake 15 departure brought forward');
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText('Intake 15 departure brought forward');
  await expect(page.locator('#bell-panel')).toContainText('Service notice');
  await page.keyboard.press('Escape');
  await expect(page.locator('#bell')).toBeFocused();
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
});

test('the departure pill is spoken in words and takes the alert outline under 5 minutes', async ({ page }) => {
  await page.clock.install({ time: evening(20, 1) });
  await page.goto('./?t=stage2');
  await expect(pill(page)).not.toHaveClass(/urgent/);
  await expect(pill(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 20:30, brought forward from 23:59.');
  await page.clock.runFor(25 * 60_000 + 30_000);
  await expect(pill(page)).toHaveClass(/urgent/);
  await expect(pill(page)).not.toContainText(/:\d\d:\d\d/);
});

const phone = { viewport: { width: 390, height: 844 } };
async function noSideScroll(page: Page, label: string) {
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(w, label).toBeLessThanOrEqual(390);
  const header = await page.locator('header').boundingBox();
  const brand = await page.locator('.brand-mark').boundingBox(), tools = await page.locator('.header-tools').boundingBox();
  expect(Math.abs(brand!.y - tools!.y), `${label}: header on one row`).toBeLessThan(12);
  expect(header!.width).toBeLessThanOrEqual(390);
}

test.describe('phone, 390 × 844', () => {
  test.use(phone);
  test('Stage 1 fits with no sideways scroll; the header keeps one row', async ({ page }) => {
    await page.goto('./');
    await noSideScroll(page, 'posting');
    await expect(pill(page)).toContainText('Applications close 23:59');
    await toReceipt(page);
    await noSideScroll(page, 'receipt');
    await receiptToOffer(page);
    await noSideScroll(page, 'offer');
  });
  test('the night and Departure: the status row, the short departure label, the record behind a toggle', async ({ page }) => {
    await page.goto('./?t=stage2');
    await heading(page, 'The person you left out');
    await noSideScroll(page, 'a1');
    await expect(status(page)).toBeVisible();
    await expect(pill(page).locator('.dep-short')).toBeVisible();
    await expect(pill(page).locator('.dep-long').first()).toBeHidden();
    await expect(page.locator('#log')).toBeHidden();
    await page.getByRole('button', { name: 'Your record' }).click();
    await expect(page.locator('#log')).toBeVisible();
    await a1(page, ['D. Okafor']);
    await ellery(page);
    await noSideScroll(page, 'a2');
    await a2(page, '0352');
    await expect(main(page)).toContainText('Missed call');
    await noSideScroll(page, 'a3');
    await a3(page, false);
    await toDeparture(page);
    await noSideScroll(page, 'departure');
    await page.getByRole('radio', { name: /Revoke/ }).check();
    await page.locator('#submit-final').click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await noSideScroll(page, 'morning');
    await expect(main(page)).toContainText('The Interruption has not been rescheduled.');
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
