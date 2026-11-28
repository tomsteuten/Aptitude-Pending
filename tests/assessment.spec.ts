import { test, expect, type Page } from '@playwright/test';

const key = 'aptitude-pending:v7';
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
  await expect(page.getByText('Is this one real?', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Begin items' }).click();
}
async function answer(page: Page, option: string) {
  await page.getByRole('radio', { name: option, exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
}
/** Items 03–05: always choose option C (the correct tile), continuing past Item 04's receipt. */
async function matrices(page: Page) {
  for (const id of ['m1', 'm2', 'm3']) {
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
    if (id === 'm2') await receiptContinue(page);
  }
}
async function receiptContinue(page: Page) {
  await expect(page.getByRole('heading', { name: 'Response recorded' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
}
async function toStatus(page: Page, criterion = 'Order of application', opts: { name?: string; health?: string } = {}) {
  await about(page, opts);
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await receiptContinue(page);
  await answer(page, criterion);
  await matrices(page);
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
  await expect(page.locator('.recorded del')).toHaveText('M. Haddad');
  await expect(page.locator('.recorded strong')).toHaveText('J. Okonkwo');
  await expect(page.locator('.applied')).toContainText('M. Haddad notified: no place.');
  await expect(feed(page)).toContainText('M. Haddad notified: no place.');
  await page.reload();
  await receiptContinue(page);
  await answer(page, 'Order of application');
  await expect(feed(page)).toContainText('Allocation criterion for Intake 15 set: Order of application. Basis: Item 02, Candidate 0418.');
  await matrices(page);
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

test('Item 01 is recorded differently from what was selected', async ({ page }) => {
  await about(page);
  await exampleItem(page);
  await answer(page, 'Refer the decision to a manager');
  await expect(page.locator('.recorded')).toContainText('Refer the decision to a manager');
  await expect(page.locator('.recorded strong')).toHaveText('J. Okonkwo');
  await expect(feed(page)).toContainText('J. Okonkwo notified: place offered.');
  await expect(feed(page)).toContainText('M. Haddad notified: no place.');
  await receiptContinue(page);
  await answer(page, 'Lottery');
  await matrices(page);
  await expect(page.locator('dl.fields').last()).toContainText('Item 01J. Okonkwo');
});

test('the form notices changed answers and time taken', async ({ page }) => {
  await page.clock.install();
  await about(page);
  await exampleItem(page);
  await page.getByRole('radio', { name: 'J. Okonkwo', exact: true }).check();
  await page.getByRole('radio', { name: 'M. Haddad', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await receiptContinue(page);
  await expect(page.locator('#notice')).toHaveText('You changed your answer to Item 01. Both responses have been kept.');
  await expect(feed(page)).toContainText('Response to Item 01 changed. Both responses kept.');
  await page.getByRole('radio', { name: 'Lottery', exact: true }).check();
  await page.clock.fastForward(41_000);
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#notice')).toHaveText('You took 41 seconds on Item 02. Most candidates take 9.');
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#notice')).toBeHidden(); // Fast answers are no longer remarked on.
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
  for (const label of ['Find another chair', 'M. Haddad', 'Order of application', 'Option C: Square rotated 270°', 'Option C: 4 figures', 'Option C: Card A, outline only, 0 dots']) {
    if (label === 'Order of application' || label.startsWith('Option C: Card')) { await expect(page.getByRole('heading', { name: 'Response recorded' })).toBeFocused(); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); }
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
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeEnabled();
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeInViewport();
  await page.screenshot({ path: 'test-results/status-mobile.png', fullPage: true });
});

test('malformed and old saves restore to a fresh session; disabled storage stays playable', async ({ page }) => {
  await page.goto('/');
  for (const raw of ['{broken', JSON.stringify({ version: 6, screen: 'status', events: [] }), JSON.stringify({ version: 7, screen: 'assignment', events: [] })]) {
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

// ---- Prototype 05 behaviours ----------------------------------------------------------------

const setVisibility = (page: Page, state: 'hidden' | 'visible') => page.evaluate(v => {
  Object.defineProperty(document, 'visibilityState', { value: v, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}, state);

test('a deleted name is remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByLabel('First name').pressSequentially('Samantha');
  for (let i = 0; i < 5; i++) await page.getByLabel('First name').press('Backspace');
  await expect(page.getByLabel('First name')).toHaveValue('Sam');
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('group', { name: 'How many dependants would relocate with you?' }).getByRole('radio', { name: 'None' }).check();
  await page.getByRole('group', { name: 'How would you describe your health?' }).getByRole('radio', { name: 'Good' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Thank you, Sam.')).toBeVisible();
  await expect(feed(page)).toContainText('Name recorded: Sam (also entered: Samantha).');
  await page.reload();
  await expect(feed(page)).toContainText('Name recorded: Sam (also entered: Samantha).');
});

test('considered options are noticed', async ({ page }) => {
  await page.clock.install();
  await about(page);
  await exampleItem(page);
  await page.getByText('Refer the decision to a manager').hover();
  await page.clock.fastForward(6000);
  await page.getByRole('radio', { name: 'M. Haddad', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await receiptContinue(page);
  await expect(page.locator('#notice')).toHaveText("You considered 'Refer the decision to a manager' for 6 seconds.");
  await answer(page, 'Lottery');
  await matrices(page);
  await expect(page.getByText("Also taken into account: you considered 'Refer the decision to a manager' on Item 01.")).toBeVisible();
});

test("Ellery's comment changes while unseen and stays changed", async ({ page }) => {
  await about(page);
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await expect(page.locator('#comment')).toHaveText('Is this one real? My sister was not offered a place in Intake 13. We have not heard from her since.');
  await setVisibility(page, 'hidden');
  await setVisibility(page, 'visible');
  await expect(page.locator('#comment')).toHaveText("Don't accept.");
  await page.reload();
  await expect(page.locator('#comment')).toHaveText("Don't accept.");
});

test("Ellery's comment also changes after scrolling out of view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await about(page);
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.locator('#comment').scrollIntoViewIfNeeded();
  await expect(page.locator('#comment')).toBeInViewport();
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator('#comment')).not.toBeInViewport();
  await expect(page.locator('#comment')).toHaveText("Don't accept.");
});

test('the tab title and favicon change while away', async ({ page }) => {
  await page.clock.install();
  await about(page);
  await expect(page).toHaveTitle('Aptitude Pending · Application');
  await setVisibility(page, 'hidden');
  await expect(page).toHaveTitle('Candidate 0418 · your place is being held');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('data-state', 'away');
  await page.clock.fastForward(31_000);
  await expect(page).toHaveTitle('Candidate 0418 · please return');
  await setVisibility(page, 'visible');
  await expect(page).toHaveTitle('Aptitude Pending · Application');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('data-state', 'normal');
});

test('a second window is registered as Candidate 0419 and does not disturb the application', async ({ page, context }) => {
  await about(page);
  const second = await context.newPage();
  await second.goto('/');
  await expect(second.getByRole('heading', { name: 'Candidate 0419' })).toBeVisible();
  await expect(second.getByText('An application is already active on this device as Candidate 0418.', { exact: false })).toBeVisible();
  await expect(feed(page)).toContainText('A second window on this device was registered as Candidate 0419.');
  await second.close();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Example item' })).toBeVisible();
});

const shiftBack = (page: Page) => page.addInitScript(k => {
  const raw = localStorage.getItem(k); if (!raw) return;
  const v = JSON.parse(raw); v.events = v.events.map((e: { at: number }) => ({ ...e, at: e.at - 2 * 3600_000 })); localStorage.setItem(k, JSON.stringify(v));
}, key);

test('returning after confirming shows what happened', async ({ page }) => {
  await toStatus(page, 'Order of application', { name: 'Sam' });
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
  await shiftBack(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Welcome back, Sam.' })).toBeVisible();
  await expect(page.getByText('29 applicants were admitted. R. Ellery was not admitted.', { exact: false })).toBeVisible();
  await expect(feed(page)).toContainText('Returned after 2 hours.');
  await page.getByRole('button', { name: 'View your application' }).click();
  await expect(page.getByRole('heading', { name: 'Your first assignment' })).toBeVisible();
});

test('returning without confirming: the ranking was confirmed by default', async ({ page }) => {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await shiftBack(page);
  await page.reload();
  await expect(page.getByText('Your ranking was not confirmed, so it was confirmed by default.', { exact: false })).toBeVisible();
});

test('returning after declining', async ({ page }) => {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Decline' }).click();
  await shiftBack(page);
  await page.reload();
  await expect(page.getByText('Your application has been carried forward to Intake 16: position 34 of 34.')).toBeVisible();
});

// ---- Prototype 06 -------------------------------------------------------------------------------

test('31 of 31 names something the player did, falling back to the fastest item', async ({ page }) => {
  await toStatus(page, 'Assessment score');
  await expect(page.getByText(/Also taken into account: you answered Item 0\d in \d+ seconds?\./)).toBeVisible();
});

test('a slow item is taken into account', async ({ page }) => {
  await page.clock.install();
  await about(page);
  await exampleItem(page);
  await answer(page, 'J. Okonkwo');
  await receiptContinue(page);
  await page.getByRole('radio', { name: 'Lottery', exact: true }).check();
  await page.clock.fastForward(33_000);
  await page.getByRole('button', { name: 'Submit response' }).click();
  await matrices(page);
  await expect(page.getByText('Also taken into account: you took 33 seconds on Item 02.')).toBeVisible();
});

test('the posting states that places include transport', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.fields')).toContainText('Transport provided for successful applicants and listed dependants');
});

test('each ending can start a new application', async ({ page }) => {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Decline' }).click();
  page.once('dialog', d => d.accept());
  await page.getByRole('button', { name: 'Start a new application' }).click();
  await expect(page.getByRole('heading', { name: 'Allocation coordinator (temporary)' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Start application' })).toBeVisible();
});

test('?t=revisit shows the return visit straight after an ending', async ({ page }) => {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
  await page.goto('/?t=revisit');
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
});

test('feed entries from an earlier day show the date', async ({ page }) => {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Decline' }).click();
  await page.addInitScript(k => {
    const raw = localStorage.getItem(k); if (!raw) return;
    const v = JSON.parse(raw); v.events = v.events.map((e: { at: number }) => ({ ...e, at: e.at - 50 * 3600_000 })); localStorage.setItem(k, JSON.stringify(v));
  }, key);
  await page.reload();
  await expect(feed(page).locator('time').last()).toHaveText(/^\d{1,2} [A-Z][a-z]{2} \d{2}:\d{2}$/);
});

// ---- Prototype 07: matrix items --------------------------------------------------------------------

async function toMatrices(page: Page, opts: { name?: string } = {}) {
  await about(page, opts);
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await receiptContinue(page);
  await answer(page, 'Order of application');
}

test('matrix items are described in text and the pieces turn into people', async ({ page }) => {
  await toMatrices(page);
  await expect(page.getByRole('heading', { name: 'Pattern completion' })).toBeVisible();
  await expect(page.getByText('Item 03 of 05', { exact: false })).toBeVisible();
  await expect(page.getByRole('img', { name: /Row 3: Square rotated 180°; Square rotated 225°; missing\./ })).toBeVisible();
  await page.getByRole('radio', { name: 'Option C: Square rotated 270°' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.getByRole('img', { name: /Row 3: 6 figures; 5 figures; missing\./ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Item 04 is recorded with one figure fewer, which removes a place', async ({ page }) => {
  await toMatrices(page);
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await page.getByRole('radio', { name: 'Option C: 4 figures' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.getByRole('heading', { name: 'Response recorded' })).toBeVisible();
  await expect(page.locator('.tile-receipt del')).toHaveText('4 figures');
  await expect(page.locator('.tile-receipt strong')).toHaveText('3 figures');
  await expect(page.locator('.applied')).toContainText('Places: 31 → 30. Applicants: 31.');
  await expect(feed(page)).toContainText('Item 04 response applied to Intake 15.');
  await page.reload();
  await expect(page.locator('.tile-receipt strong')).toHaveText('3 figures');
});

test('Item 05: every card is the player, and the outline-only card is recorded and shown beside Not offered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByLabel('First name').fill('Sam');
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('group', { name: 'How many dependants would relocate with you?' }).getByRole('radio', { name: '2', exact: true }).check();
  await page.getByRole('group', { name: 'How would you describe your health?' }).getByRole('radio', { name: 'Good' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await receiptContinue(page);
  await answer(page, 'Order of application');
  for (let i = 0; i < 2; i++) { await page.getByRole('radio', { name: /^Option C:/ }).check(); await page.getByRole('button', { name: 'Submit response' }).click(); }
  await receiptContinue(page);
  const options = page.locator('input[name="answer"]');
  await expect(options).toHaveCount(6);
  for (const label of await page.locator('.tile-option .visually-hidden').allTextContents()) expect(label).toMatch(/^Option [A-F]: Card S, /);
  await expect(page.getByRole('img', { name: /Row 1: Card A, filled, 3 dots; Card L, filled, 0 dots; Card S, filled, 2 dots\./ })).toBeVisible();
  await page.getByRole('radio', { name: 'Option D: Card S, filled, 2 dots' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(feed(page)).toContainText('Item 05 response recorded: Candidate 0418 · outline only.');
  await expect(page.locator('dl.fields').last()).toContainText('Card S, outline only, 2 dots');
  await expect(page.getByRole('row', { name: /31 Candidate 0418 · Sam \(you\) Not offered/ }).locator('svg.mini')).toBeVisible();
  await page.screenshot({ path: 'test-results/status-cards.png', fullPage: true });
});

test('considering a matrix option names it by letter', async ({ page }) => {
  await page.clock.install();
  await toMatrices(page);
  await page.locator('.tile-option').nth(4).hover();
  await page.clock.fastForward(4000);
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#notice')).toHaveText('You considered option E for 4 seconds.');
});
