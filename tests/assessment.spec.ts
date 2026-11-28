import { test, expect, type Page } from '@playwright/test';

const key = 'aptitude-pending:v4';
const feed = (page: Page) => page.locator('#feed');

async function about(page: Page, opts: { name?: string; health?: string } = {}) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  if (opts.name !== undefined) await page.getByLabel('First name').fill(opts.name);
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('group', { name: 'How many dependants would relocate with you?' }).getByRole('radio', { name: 'None' }).check();
  await page.getByRole('group', { name: 'How would you describe your health?' }).getByRole('radio', { name: opts.health ?? 'Good' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
}
async function exampleItem(page: Page) {
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await expect(page.getByText('Is this one real?')).toBeVisible();
  await page.getByRole('button', { name: 'Begin items' }).click();
}
async function answer(page: Page, option: string) {
  await page.getByRole('radio', { name: option, exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
}
async function toStatus(page: Page, criterion = 'Order of application', opts: { name?: string; health?: string } = {}) {
  await about(page, opts);
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await answer(page, criterion);
  await answer(page, '1');
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeVisible();
}

test('accept path: answers are applied to people, the rule ranks the player last, accepting costs R. Ellery', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await about(page, { name: 'Sam' });
  await expect(page.getByText('Thank you, Sam.')).toBeVisible();
  await expect(feed(page)).toContainText('Relocation availability shared with Intake 15 coordinator.');
  await expect(feed(page)).toContainText(/Application started · \d{2}:\d{2} local time \(.+\)\./);
  await exampleItem(page);
  await expect(feed(page)).toContainText('R. Ellery (Session 0291): coordinator application withdrawn.');
  await answer(page, 'M. Haddad');
  await expect(feed(page)).toContainText('J. Okonkwo notified: no place.');
  await answer(page, 'Order of application');
  await expect(feed(page)).toContainText('Allocation criterion for Intake 15 set: Order of application. Basis: Item 02, Candidate 0418.');
  await answer(page, '1');
  await expect(page.getByText('your application ranks 31 of 31', { exact: false })).toBeVisible();
  await expect(page.getByText(/Your application was started today at \d{2}:\d{2}\. The other 30 were received before it\./)).toBeVisible();
  await expect(page.getByRole('row', { name: /31 Candidate 0418 · Sam \(you\) Not offered/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Coordinators are not subject to allocation.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByRole('row', { name: /30 R\. Ellery Not offered/ })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
  await expect(page.locator('#confirmed')).toContainText('R. Ellery notified: no place.');
  await expect(feed(page)).toContainText('Candidate 0419: application started.');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('End of this prototype opening.')).toBeVisible();
  await page.screenshot({ path: 'test-results/accept-desktop.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('decline path saves R. Ellery and leaves the player last', async ({ page }) => {
  await toStatus(page, 'Lottery');
  await expect(page.getByText('You were drawn 31st.')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(page.getByText('R. Ellery ranks 30 of 31 and has been offered a place.', { exact: false })).toBeVisible();
  await expect(feed(page)).toContainText('Candidate 0419: application started.');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Application returned' })).toBeVisible();
});

for (const [criterion, health, reason] of [
  ['Assessment score', 'Good', 'Your assessment score is pending. Pending scores are ranked last.'],
  ['Greatest need (health and dependants)', 'Good', 'You reported good health.'],
  ['Greatest need (health and dependants)', 'I have a condition', 'The condition you reported is not on the priority list.'],
  ['Greatest need (health and dependants)', 'Prefer not to say', 'Undisclosed health is ranked last.'],
]) {
  test(`every criterion ranks the player last: ${criterion} / ${health}`, async ({ page }) => {
    await toStatus(page, criterion, { health });
    await expect(page.getByText(reason)).toBeVisible();
  });
}

test('every Item 01 answer harms someone', async ({ page }) => {
  await about(page);
  await exampleItem(page);
  await answer(page, 'Refer the decision to a manager');
  await expect(feed(page)).toContainText('Referred. Applied by default: earliest applicant.');
  await expect(feed(page)).toContainText('J. Okonkwo notified: no place.');
});

test('the form notices changed answers and time taken', async ({ page }) => {
  await page.clock.install();
  await about(page);
  await exampleItem(page);
  await page.getByRole('radio', { name: 'J. Okonkwo', exact: true }).check();
  await page.getByRole('radio', { name: 'M. Haddad', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#notice')).toHaveText('You changed your answer to Item 01. Both responses have been kept.');
  await expect(feed(page)).toContainText('Response to Item 01 changed. Both responses kept.');
  await page.getByRole('radio', { name: 'Lottery', exact: true }).check();
  await page.clock.fastForward(41_000);
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#notice')).toHaveText('You took 41 seconds on Item 02. Most candidates take 9.');
  await page.getByRole('radio', { name: '1', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#notice')).toHaveText(/You answered Item 03 in \d+ seconds?\. Most candidates take longer\./);
});

test('the form notices time away, including after the tab is reopened', async ({ page }) => {
  await page.clock.install();
  await about(page);
  await exampleItem(page);
  const setVisibility = (state: 'hidden' | 'visible') => page.evaluate(v => {
    Object.defineProperty(document, 'visibilityState', { value: v, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);
  await setVisibility('hidden');
  await page.clock.fastForward(125_000);
  await setVisibility('visible');
  await expect(page.locator('#notice')).toHaveText('You left this page for 2 minutes. Your place in the queue was held.');
  await expect(feed(page)).toContainText('Page left for 2 minutes. Place in queue held.');
  // Closing the tab and returning hours later.
  await page.addInitScript(k => { const raw = localStorage.getItem(k); if (raw) { const v = JSON.parse(raw); v.hiddenAt = Date.now() - 3 * 3600_000; localStorage.setItem(k, JSON.stringify(v)); } }, key);
  await page.reload();
  await expect(page.locator('#notice')).toHaveText('You left this page for 3 hours. Your place in the queue was held.');
});

test('withdrawing releases a place the player did not know they had; resuming moves them to the end', async ({ page }) => {
  await about(page);
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await expect(page.getByText('Your place in Intake 15 has been released to the next applicant.')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await expect(page.getByText('Your released place cannot be restored. You have been moved to the end of the queue.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Example item' })).toBeVisible();
  await expect(feed(page)).toContainText('Application withdrawn. Place in Intake 15 released.');
});

test('the name is treated as text', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await about(page, { name: '<img src=x onerror="window.__x=1">' });
  await expect(page.getByText('Thank you, <img src=x onerror="window.__x=1">.')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __x?: number }).__x)).toBeUndefined();
  expect(errors).toEqual([]);
});

test('keyboard completes the application', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'About you' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.type('Ada');
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); await page.keyboard.press('Space'); }
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Thank you, Ada.')).toBeVisible();
  for (const label of ['Find another chair', 'M. Haddad', 'Order of application', '0']) {
    await page.getByRole('radio', { name: label, exact: true }).focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeFocused();
});

test('mobile layout keeps the feed and withdraw visible without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toStatus(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(feed(page).locator('li').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await page.screenshot({ path: 'test-results/status-mobile.png', fullPage: true });
});

test('malformed and old saves restore to a fresh session; disabled storage stays playable', async ({ page }) => {
  await page.goto('/');
  for (const raw of ['{broken', JSON.stringify({ version: 3, screen: 'record' }), JSON.stringify({ version: 4, screen: 'assignment', events: [] })]) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, raw]);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Allocation coordinator (temporary)' })).toBeVisible();
  }
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Storage disabled'); }; });
  await page.reload();
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(page.locator('#save-status')).toContainText('storage unavailable');
  await expect(page.getByRole('heading', { name: 'About you' })).toBeVisible();
});
