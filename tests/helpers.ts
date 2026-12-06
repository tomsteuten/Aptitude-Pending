import { expect, type Page } from '@playwright/test';

export const key = 'aptitude-pending:v24';
export const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
export const status = (page: Page) => page.locator('#status-row');
export const pill = (page: Page) => page.locator('#dep-board');
export const main = (page: Page) => page.locator('main');
export const log = (page: Page) => page.locator('#log');
export const evening = (h = 20, m = 0) => new Date(2026, 11, 6, h, m, 0);
export type Saved = { screen: string; events: { type: string; [k: string]: unknown }[] };
export const saved = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), key) as Promise<Saved>;

/** About you, filled in with a typed signature. */
export async function fillAbout(page: Page, o: { name?: string; contact?: string; rel?: string; health?: string } = {}) {
  await page.getByLabel('First name', { exact: true }).fill(o.name ?? 'Tom');
  await page.getByLabel('Their first name').fill(o.contact ?? 'Sam');
  await page.getByLabel('Relationship to you').selectOption(o.rel ?? 'Brother or sister');
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('group', { name: 'How would you describe your health?' }).getByRole('radio', { name: o.health ?? 'Good' }).check();
  await page.getByRole('checkbox', { name: /I confirm/ }).check();
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Tom Steuten');
  await page.getByRole('button', { name: 'Continue' }).click();
}
export async function answer(page: Page, option: string, next = 'Next item') {
  await page.getByRole('radio', { name: option, exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  if (next) await page.getByRole('button', { name: next }).click();
}
/** From the posting to Item 03's receipt. */
export async function toReceipt(page: Page, choice = 'M. Haddad', about: Parameters<typeof fillAbout>[1] = {}, method = 'In writing') {
  await page.goto('./');
  await page.locator('h1').first().waitFor();
  const start = page.getByRole('button', { name: 'Start application' });
  if (await start.isVisible()) await start.click();
  await fillAbout(page, about);
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await answer(page, 'Immediately');
  await answer(page, method);
  await answer(page, choice, '');
  await heading(page, 'Recorded.');
}
/** From the posting to the offer. */
export async function toOffer(page: Page, o: { choice?: string; criterion?: string; style?: string; about?: Parameters<typeof fillAbout>[1] } = {}) {
  await toReceipt(page, o.choice, o.about);
  await receiptToOffer(page, o);
}
/** From Item 03's receipt to the offer. */
export async function receiptToOffer(page: Page, o: { criterion?: string; style?: string } = {}) {
  await page.getByRole('button', { name: 'Next item' }).click();
  await answer(page, o.criterion ?? 'Greatest need (health and dependants)');
  await answer(page, o.style ?? 'Case by case, using my judgement', 'Continue');
  await heading(page, 'Your application has been assessed');
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Offer · Allocation coordinator');
}
/** Assignment 1: tick these people and approve. */
export async function a1(page: Page, names: string[]) {
  await heading(page, 'The person you left out');
  for (const n of names) await page.getByRole('checkbox', { name: new RegExp(n.replace('.', '\\.')) }).check();
  await page.getByRole('button', { name: 'Approve with your signature' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
}
export async function ellery(page: Page) {
  await heading(page, 'R. Ellery is online');
  await page.getByRole('button', { name: 'What do you mean, stops needing us?' }).click();
  await page.getByRole('button', { name: /0402-notes\.jpg/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Continue to Assignment 2' }).click();
}
export async function a2(page: Page, n: string) {
  await heading(page, 'The person who got the seat');
  await page.getByLabel('Candidate number to release').fill(n);
  await page.getByRole('button', { name: 'Release with your signature' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
}
export async function a3(page: Page, adopt: boolean) {
  await heading(page, "R. Ellery's record");
  if (adopt) await page.getByRole('button', { name: 'Adopt your initials' }).click();
  else { await page.getByLabel('Or type a mark instead', { exact: true }).fill('~'); await page.getByRole('button', { name: 'Submit your mark' }).click(); }
  await page.getByRole('button', { name: 'Continue' }).click();
}
/** The voice note and 0347's record, to the departure point. */
export async function toDeparture(page: Page) {
  await heading(page, 'A voice note');
  await page.getByRole('button', { name: "Open Coordinator 0347's record" }).click();
  await page.getByRole('button', { name: 'Go to the departure point' }).click();
  await heading(page, 'Boarding has been called');
}
export async function decide(page: Page, option: RegExp, gift?: string) {
  await page.getByRole('radio', { name: option }).check();
  if (gift) await page.getByLabel('Give seat C-29 to').selectOption({ label: gift });
  await page.getByRole('button', { name: /Submit with your signature|Revoke your signature/ }).click();
}
