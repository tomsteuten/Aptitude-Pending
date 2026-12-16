// Helpers for the town edition's journeys (/town/). Most tests ask for reduced motion: *Walk there* is then instant,
// which is the accessible behaviour, so journeys stay quick. tests/town/movement.spec.ts walks for real.
import { expect, type Page } from '@playwright/test';

export const TOWN = '/Aptitude-Pending/town/';
/** An evening at 20:00 local time, so the departure (23:59, then earlier) is predictable. */
export const evening = (h = 20, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); if (d.getHours() < 4) d.setDate(d.getDate()); return d; };

export async function open(page: Page, query = '?fresh', { reduced = true, fixed = true }: { reduced?: boolean; fixed?: boolean } = {}) {
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
  if (fixed) await page.clock.setFixedTime(evening());
  await page.goto(TOWN + query);
}
export async function start(page: Page, query = '?fresh', opts?: { reduced?: boolean; fixed?: boolean }) {
  await open(page, query, opts);
  const go = page.getByRole('button', { name: /^(Start application|Continue)$/ });
  await go.click();
  await expect(page.locator('#title')).toBeHidden();
}
export const phone = (page: Page) => page.getByRole('dialog').filter({ has: page.locator('.panel-body') });
export async function openPhone(page: Page) {
  await page.locator('#btn-phone').click();
  await expect(page.locator('#panel')).toBeVisible();
}
export async function closePanel(page: Page) {
  await page.locator('#panel').getByRole('button', { name: 'Close', exact: true }).first().click();
  await expect(page.locator('#panel')).toBeHidden();
}
/** Walk to a place through the Places list (instant under reduced motion). */
export async function walkTo(page: Page, place: RegExp | string) {
  await page.locator('#btn-places').click();
  await page.locator('#places').getByRole('button', { name: place }).click();
  await expect(page.locator('#places')).toBeHidden();
}
/** Use whatever is in reach (the on-screen prompt button). */
export async function use(page: Page, label: RegExp | string) {
  const b = page.locator('#prompt button');
  await expect(b).toContainText(label);
  await b.click();
}
/** Read a conversation to its end (Continue …, then Close). */
export async function readTalk(page: Page) {
  const talk = page.locator('#talk');
  await expect(talk).toBeVisible();
  for (let i = 0; i < 12; i++) {
    const next = talk.getByRole('button', { name: /^(Continue|Close)$/ });
    if (!(await next.count())) return;
    const label = await next.textContent();
    await next.click();
    if (label === 'Close') break;
  }
  await expect(talk).toBeHidden();
}
export const state = (page: Page) => page.evaluate(() => (window as unknown as { __town: { state(): Record<string, unknown> } }).__town.state());
export const playerAt = (page: Page) => page.evaluate(() => (window as unknown as { __town: { player(): [number, number] } }).__town.player());

/** About you: first name, three details, emergency contact, relationship, typed signature. */
export async function aboutYou(page: Page, { name = 'Sam', contact = 'Alex', relationship = 'Friend' } = {}) {
  const p = page.locator('#panel');
  await p.getByLabel('Your first name').fill(name);
  await p.getByRole('group', { name: 'Can you relocate at short notice?' }).getByLabel('Yes').check();
  await p.getByRole('group', { name: 'How many dependants would relocate with you?' }).getByLabel('None').check();
  await p.getByRole('group', { name: 'How would you describe your health?' }).getByLabel('Good').check();
  await p.getByLabel('Their first name').fill(contact);
  await p.getByRole('group', { name: 'Relationship to you' }).getByLabel(relationship, { exact: true }).check();
  await p.getByRole('button', { name: 'Sign by typing your name' }).click();
  await p.getByLabel('Type your name to sign').fill(name || 'Sam');
  await p.getByRole('button', { name: 'Submit About you' }).click();
}
/** Answer the current item with the option at `index` and submit. */
export async function answer(page: Page, index = 0) {
  const p = page.locator('#panel');
  await p.locator('input[name="answer"]').nth(index).check();
  await p.getByRole('button', { name: 'Submit answer' }).click();
}
/** The whole application, from a fresh start to the offer answered. `choice` is Item 03's option; `news` Item 07's. */
export async function application(page: Page, { choice = 0, news = 0, accept = true as boolean | null, name = 'Sam', contact = 'Alex', relationship = 'Friend' } = {}) {
  await openPhone(page);
  const p = page.locator('#panel');
  await p.getByRole('button', { name: 'Start application' }).click();
  await aboutYou(page, { name, contact, relationship });
  await p.getByRole('button', { name: 'Continue to Item 01' }).click();
  await answer(page, 0); // 01
  await answer(page, 0); // 02
  await answer(page, choice); // 03
  await p.getByRole('button', { name: 'Continue to Item 04' }).click();
  await answer(page, 1); // 04
  await answer(page, 0); // 05
  await answer(page, 2); // 06
  await answer(page, news); // 07
  await answer(page, 2); // 08
  await p.getByRole('button', { name: 'See your result' }).click();
  await p.getByRole('button', { name: 'Continue' }).click();
  if (accept === null) return; // stop at the offer
  await p.getByRole('button', { name: accept ? 'Accept the offer' : 'Decline' }).click();
}
