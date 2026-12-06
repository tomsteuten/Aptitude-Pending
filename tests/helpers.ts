import { expect, type Page } from '@playwright/test';

export const key = 'aptitude-pending:v30';
export const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
export const pill = (page: Page) => page.locator('#dep-board');
export const main = (page: Page) => page.locator('main');
export const log = (page: Page) => page.locator('#log');
export const evening = (h = 20, m = 0) => new Date(2026, 11, 6, h, m, 0);
export type Saved = { screen: string; events: { type: string; [k: string]: unknown }[] };
export const saved = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), key) as Promise<Saved>;

export type AboutOptions = { name?: string; contact?: string; rel?: string };
/** About you, filled in with a typed signature. */
export async function fillAbout(page: Page, o: AboutOptions = {}) {
  await page.getByLabel('First name', { exact: true }).fill(o.name ?? 'Tom');
  await page.getByLabel('Their first name').fill(o.contact ?? 'Sam');
  await page.getByLabel('Relationship to you').selectOption(o.rel ?? 'Brother or sister');
  await page.getByRole('checkbox', { name: /I confirm/ }).check();
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Tom Steuten');
  await page.getByRole('button', { name: 'Continue' }).click();
}
/** Choose an answer (a radio's accessible name, or a tile "Option C"), submit it, and go on. */
export async function answer(page: Page, option: string | RegExp, next = 'Next item') {
  await page.getByRole('radio', { name: option, exact: typeof option === 'string' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  if (next) await page.getByRole('button', { name: next }).click();
}
export interface Play { about?: AboutOptions; i1?: RegExp; via?: string; i3?: RegExp; choice?: string; rule?: string }
/** From the posting to the example item's end (Item 01 shown). */
export async function start(page: Page, about: AboutOptions = {}) {
  await page.goto('./');
  await page.locator('h1').first().waitFor();
  const button = page.getByRole('button', { name: 'Start application' });
  if (await button.isVisible()) await button.click();
  await fillAbout(page, about);
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Pattern');
}
/** From the posting to Item 04's receipt. */
export async function toItem4Receipt(page: Page, o: Play = {}) {
  await start(page, o.about);
  await answer(page, o.i1 ?? /^Option C/);
  await answer(page, o.via ?? 'In writing');
  await answer(page, o.i3 ?? /^Option B/);
  await answer(page, o.choice ?? 'M. Haddad', '');
  await expect(page.getByRole('heading', { name: 'Recorded.', level: 2 })).toBeVisible();
}
/** From the posting to the offer. */
export async function toOffer(page: Page, o: Play = {}) {
  await toItem4Receipt(page, o);
  await page.getByRole('button', { name: 'Next item' }).click();
  await answer(page, o.rule ?? 'Greatest need', 'Continue');
  await heading(page, 'Your application has been assessed');
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Offer · Allocation coordinator');
}
/** Choose a response at the offer and submit it. */
export async function respond(page: Page, option: 'accept' | 'mark' | 'decline', typedMark = '~') {
  const name = { accept: /^Accept, with your signature on file/, mark: /^Sign with a mark of your own/, decline: /^Decline/ }[option];
  await page.getByRole('radio', { name }).check();
  if (option === 'mark') await page.getByRole('textbox', { name: 'Or type a mark instead' }).fill(typedMark);
  await page.locator('#submit-response').click();
}
/** From the coach screen to the truth. */
export async function openTruth(page: Page) {
  await page.locator('[data-action="truth"]').click();
  await expect(page.locator('.end')).toBeVisible();
}
