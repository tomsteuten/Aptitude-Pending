import { test, expect, type Page } from '@playwright/test';

const key = 'aptitude-pending:v22';
const feed = (page: Page) => page.locator('#feed');

/** Sign the declaration with the typed alternative. */
async function sign(page: Page, text = 'Test Signer') {
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill(text);
}
async function about(page: Page, opts: { name?: string; health?: string } = {}) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  if (opts.name !== undefined) await page.getByLabel('First name').fill(opts.name);
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('group', { name: 'How many dependants would relocate with you?' }).getByRole('radio', { name: 'None' }).check();
  await page.getByRole('group', { name: 'How would you describe your health?' }).getByRole('radio', { name: opts.health ?? 'Good' }).check();
  await sign(page);
  await page.getByRole('button', { name: 'Continue' }).click();
}
/** The example, then the two ordinary items before Item 03 (availability, workplace judgement). */
async function exampleItem(page: Page) {
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await expect(page.getByText('Is this one real?', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Begin items' }).click();
  await answer(page, 'Immediately');
  await answer(page, 'Agree a new deadline with them');
}
async function answer(page: Page, option: string) {
  await page.getByRole('radio', { name: option, exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
}
/** Item 04, the ordinary shift rota. */
const rota = (page: Page) => answer(page, '4');
/** Items 06–09: option C (the correct tile) on each matrix, the working-style item between, past Item 08's receipt. */
async function matrices(page: Page) {
  for (const id of ['m1', 'style', 'm2', 'm3']) {
    if (id === 'style') { await answer(page, 'Agreed with the team'); continue; }
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
    if (id === 'm2') await receiptContinue(page);
  }
}
/** Past the card announcing the departure move, at the end of a stage. */
async function continueDeparture(page: Page) {
  await expect(page.getByRole('heading', { name: "Intake 15's departure has been brought forward." })).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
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
  await rota(page);
  await answer(page, criterion);
  await matrices(page);
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeVisible();
}

test('accept path: answers are applied to people, the rule ranks the player last, accepting costs R. Ellery', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await about(page, { name: 'Sam' });
  await expect(page.getByText('Thank you, Sam.')).toBeVisible();
  await expect(feed(page)).toContainText('Relocation shared with Intake 15.');
  await expect(feed(page)).toContainText('Declaration signed.');
  await expect(feed(page)).toContainText(/Started · \d{2}:\d{2} local time \(.+\)\./);
  await exampleItem(page);
  await expect(feed(page)).toContainText('R. Ellery (0291): coordinator application withdrawn.');
  await answer(page, 'M. Haddad');
  await expect(page.locator('.recorded del')).toHaveText('M. Haddad');
  await expect(page.locator('.recorded strong')).toHaveText('J. Okonkwo');
  // Phase 14: the altered record reads as the Service's act, not a misclick.
  await expect(page.locator('.recorded-by')).toHaveText('Recorded by the Service, in your name.');
  await expect(page.locator('.applied')).toContainText('M. Haddad notified: no place.');
  await expect(feed(page)).toContainText('M. Haddad notified: no place.');
  await page.reload();
  await receiptContinue(page);
  await rota(page);
  await expect(feed(page)).toContainText('Item 04 recorded.');
  await answer(page, 'Order of application');
  await expect(feed(page)).toContainText('Intake 15 criterion: Order of application. Basis: Item 05.');
  await expect(feed(page)).toContainText('Availability (Item 01) shared with Transport.');
  await matrices(page);
  await expect(page.getByText('your application ranks 31 of 31', { exact: false })).toBeVisible();
  await expect(page.getByText(/Your application was started today at \d{2}:\d{2}\. The other 30 were received before it\./)).toBeVisible();
  await expect(page.getByRole('row', { name: /31 Candidate 0418 · Sam \(you\) Not offered/ })).toBeVisible();
  // K. Mbeki, where Mbeki is first seen: the one person in the ranking with a line of their own (phase 14).
  await expect(page.getByRole('row', { name: /^29 K\. Mbeki/ })).toContainText("“Can I bring my mother's chair? It folds.”");
  await expect(page.locator('table.ranking .own-line')).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Coordinators are not subject to allocation.', { exact: false })).toBeVisible();
  // Prototype 22: the offer links the ranking to the position, and the Service does not say "We" here.
  await expect(page.locator('main .lead')).toHaveText('Candidates ranked last are offered this position. The position of Allocation coordinator is offered to you. Coordinators are not subject to allocation. One place in Intake 15 is reserved for the coordinator.');
  await expect(page.locator('main')).not.toContainText(/\bWe\b/);
  // Phase 14: the offer names who accepting displaces, before the player chooses; their face solid.
  await expect(page.locator('#displaces')).toHaveText('Accepting takes that place from the 30 offered. R. Ellery, ranked 30th, would no longer be offered one.');
  await expect(page.locator('#displaces .portrait')).not.toHaveClass(/out/);
  await page.getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByRole('row', { name: /30 R\. Ellery Not offered/ })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
  await expect(page.locator('#confirmed')).toContainText('R. Ellery notified: no place.');
  await expect(feed(page)).toContainText('Candidate 0419: application started.');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  await page.reload();
  // The departure move is its own card in the click path, before the next stage is offered.
  await expect(page.locator('#dep-card')).toContainText('23:59');
  await expect(page.locator('#dep-card strong')).toHaveText('23:40');
  await expect(page.getByRole('button', { name: 'Begin Assignment 2' })).toHaveCount(0);
  await continueDeparture(page);
  await expect(page.locator('#cliffhanger')).toBeFocused();
  await page.reload();
  await expect(page.getByText('Assignment 2 begins now.', { exact: true })).toBeVisible();
  await expect(page.getByText("They'll ask you about me next.")).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Assignment 2 begins now' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin Assignment 2' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Request early shift' })).toHaveCount(0);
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

test('the application opens with ordinary items, numbered 01 to 09', async ({ page }) => {
  await about(page);
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Begin items' }).click();
  await expect(page.getByRole('heading', { name: 'Availability' })).toBeVisible();
  await expect(page.getByText('Item 01 of 09', { exact: false })).toBeVisible();
  await expect(page.locator('#progress')).toContainText('0 / 9');
  await answer(page, 'Within a week');
  await expect(feed(page)).toContainText('Item 01 recorded.');
  await expect(page.getByRole('heading', { name: 'Workplace judgement' })).toBeVisible();
  await answer(page, 'Tell your manager');
  await expect(page.getByRole('heading', { name: 'Choice of applicant' })).toBeVisible();
  await expect(page.getByText('Item 03 of 09', { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Choice of applicant' })).toBeVisible();
  await answer(page, 'M. Haddad');
  await receiptContinue(page);
  await expect(page.getByRole('heading', { name: 'Shift rota' })).toBeVisible();
  await rota(page);
  await expect(page.getByRole('heading', { name: 'Allocation criterion' })).toBeVisible();
  await answer(page, 'Lottery');
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.getByRole('heading', { name: 'Working style' })).toBeVisible();
  await expect(page.getByText('Item 07 of 09', { exact: false })).toBeVisible();
});

test('Item 03 is recorded differently from what was selected', async ({ page }) => {
  await about(page);
  await exampleItem(page);
  await answer(page, 'Refer the decision to a manager');
  await expect(page.locator('.recorded')).toContainText('Refer the decision to a manager');
  await expect(page.locator('.recorded strong')).toHaveText('J. Okonkwo');
  await expect(feed(page)).toContainText('J. Okonkwo notified: place offered.');
  await expect(feed(page)).toContainText('M. Haddad notified: no place.');
  await receiptContinue(page);
  await rota(page);
  await answer(page, 'Lottery');
  await matrices(page);
  await expect(page.locator('dl.fields').last()).toContainText('Item 03J. Okonkwo');
});

test('the form shows only one noticing note per stage; the rest are recorded silently', async ({ page }) => {
  await page.clock.install();
  await about(page);
  await exampleItem(page);
  await page.getByRole('radio', { name: 'J. Okonkwo', exact: true }).check();
  await page.getByRole('radio', { name: 'M. Haddad', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await receiptContinue(page);
  await expect(page.locator('#notice')).toHaveText('You changed your answer to Item 03. Both responses have been kept.');
  await expect(feed(page)).toContainText('Item 03 changed. Both kept.');
  await rota(page);
  await expect(page.locator('#notice')).toBeHidden();
  await page.getByRole('radio', { name: 'Lottery', exact: true }).check();
  await page.clock.fastForward(41_000);
  await page.getByRole('button', { name: 'Submit response' }).click();
  // A second note would qualify (41 seconds), but Stage 1 has had its one.
  await expect(page.locator('#notice')).toBeHidden();
  await page.getByRole('radio', { name: 'Option A', exact: false }).first().check();
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#notice')).toBeHidden();
  await expect(feed(page)).toContainText('Item 06 changed. Both kept.');
});

test('the form notices time taken when nothing else has been noticed', async ({ page }) => {
  const time = new Date(2026, 10, 28, 20);
  await page.clock.install({ time });
  await page.clock.pauseAt(time);
  await about(page);
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await receiptContinue(page);
  await page.getByRole('radio', { name: '4', exact: true }).check();
  await page.clock.fastForward(41_000);
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#notice')).toHaveText('You took 41 seconds on Item 04. Most candidates take 9.');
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
  await expect(feed(page)).toContainText('Away 2 minutes. Place held.');
  // Closing the tab and returning hours later.
  await page.addInitScript(k => { const raw = localStorage.getItem(k); if (raw) { const v = JSON.parse(raw); v.hiddenAt = Date.now() - 3 * 3600_000; localStorage.setItem(k, JSON.stringify(v)); } }, key);
  await page.reload();
  // Three hours is a long absence: it brings Intake 15's departure forward, and the game goes on.
  await expect(page.locator('#notice')).toHaveText('Away 3 hours. Departure did not wait. Intake 15 departure: 23:59 → 22:59.');
  await expect(feed(page)).toContainText('Away 3 hours. Departure did not wait.');
  await expect(feed(page).locator('strong')).toContainText(['Intake 15 departure: 23:59 → 22:59.']);
  await expect(page.locator('#dep-board')).toContainText('22:59');
  await expect(page.getByRole('radio', { name: 'M. Haddad', exact: true })).toBeVisible(); // still on Item 03
});

test('withdrawing releases a place the player did not know they had; resuming moves them to the end', async ({ page }) => {
  await about(page);
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await expect(page.getByText('Your place in Intake 15 has been released to the next applicant.')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await expect(page.getByText('Your released place cannot be restored. You have been moved to the end of the queue.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Example item' })).toBeVisible();
  await expect(feed(page)).toContainText('Withdrawn. Place released.');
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
  await expect(page.getByRole('button', { name: 'Sign by typing your name' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Type your name to sign')).toBeFocused();
  await page.keyboard.type('Ada Lovelace');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Draw instead' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Thank you, Ada.')).toBeVisible();
  for (const label of ['Find another chair', 'Immediately', 'Adjust your own plan', 'M. Haddad', '4', 'Order of application', 'Option C: Square rotated 270°', 'By clear rules I can follow', 'Option C: 4 figures', 'Option C: Card A, outline only, 0 dots']) {
    if (label === '4' || label.startsWith('Option C: Card')) {
      await expect(page.getByRole('heading', { name: 'Response recorded' })).toBeFocused();
      // Item 03's receipt has its version history before Continue.
      if (label === '4') await page.keyboard.press('Tab');
      await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    }
    await page.getByRole('radio', { name: label, exact: true }).focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeFocused();
});

test('on a phone a status row replaces the sidebar; Details opens it and Withdraw stays visible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toStatus(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('#status-row')).toHaveText(/Application · Outcome · 9 \/ 9\s*Details/);
  await expect(feed(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  const details = page.getByRole('button', { name: 'Details' });
  await expect(details).toHaveAttribute('aria-expanded', 'false');
  await details.focus();
  await page.keyboard.press('Enter');
  await expect(details).toHaveAttribute('aria-expanded', 'true');
  await expect(feed(page).locator('li').first()).toBeVisible();
  await expect(page.locator('#details .online')).toHaveText('Coordinators online: 3');
  await expect(page.locator('#details').getByRole('button', { name: 'Sound on' })).toBeVisible();
  await expect(page.locator('header .sound-toggle')).toBeHidden();
  await expect(page.locator('#dep-board .dep-short').first()).toBeVisible();
  await expect(page.locator('#dep-board .dep-long').first()).toBeHidden();
  await expect(page.locator('#dep-board .dep-time')).toHaveText('23:59');
  await details.click();
  await expect(feed(page)).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeInViewport();
  await page.screenshot({ path: 'test-results/status-mobile.png', fullPage: true });
});

test('malformed and old saves restore to a fresh session; disabled storage stays playable', async ({ page }) => {
  await page.goto('/');
  for (const raw of ['{broken', JSON.stringify({ version: 7, screen: 'status', events: [] }), JSON.stringify({ version: 8, screen: 'assignment', events: [] }), JSON.stringify({ version: 9, screen: 'd2-board', events: [] })]) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, raw]);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Allocation coordinator (temporary)' })).toBeVisible();
  }
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Storage disabled'); }; });
  await page.reload();
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(page.locator('main .storage')).toHaveText('Browser storage unavailable · keep this tab open');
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
  await sign(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Thank you, Sam.')).toBeVisible();
  await expect(feed(page)).toContainText('Name: Sam (also entered: Samantha).');
  await page.reload();
  await expect(feed(page)).toContainText('Name: Sam (also entered: Samantha).');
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
  await rota(page);
  await answer(page, 'Lottery');
  await matrices(page);
  await expect(page.getByText("Also taken into account: you considered 'Refer the decision to a manager' on Item 03.")).toBeVisible();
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
  await expect(feed(page)).toContainText('Second window registered as Candidate 0419.');
  await second.close();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Example item' })).toBeVisible();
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
  await rota(page);
  await page.getByRole('radio', { name: 'Lottery', exact: true }).check();
  await page.clock.fastForward(33_000);
  await page.getByRole('button', { name: 'Submit response' }).click();
  await matrices(page);
  await expect(page.getByText('Also taken into account: you took 33 seconds on Item 05.')).toBeVisible();
});

test('the posting states that places include transport', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.fields')).toContainText('Transport provided for successful applicants and listed dependants');
});

test('each ending can start a new application', async ({ page }) => {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Decline' }).click();
  await continueDeparture(page);
  await page.getByRole('button', { name: 'Start a new application' }).click();
  await page.getByRole('button', { name: 'Clear and start again' }).click();
  await expect(page.getByRole('heading', { name: 'Allocation coordinator (temporary)' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Start application' })).toBeVisible();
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
  await rota(page);
  await answer(page, 'Order of application');
}

test('matrix items are described in text and the pieces turn into people', async ({ page }) => {
  await toMatrices(page);
  await expect(page.getByRole('heading', { name: 'Pattern completion' })).toBeVisible();
  await expect(page.getByText('Item 06 of 09', { exact: false })).toBeVisible();
  await expect(page.getByRole('img', { name: /Row 3: Square rotated 180°; Square rotated 225°; missing\./ })).toBeVisible();
  await page.getByRole('radio', { name: 'Option C: Square rotated 270°' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await answer(page, 'Agreed with the team');
  await expect(page.getByRole('img', { name: /Row 3: 6 figures; 5 figures; missing\./ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Item 08 is recorded with one figure fewer, which removes a place', async ({ page }) => {
  await toMatrices(page);
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await answer(page, 'Agreed with the team');
  await page.getByRole('radio', { name: 'Option C: 4 figures' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.getByRole('heading', { name: 'Response recorded' })).toBeVisible();
  await expect(page.locator('.tile-receipt del')).toHaveText('4 figures');
  await expect(page.locator('.tile-receipt strong')).toHaveText('3 figures');
  await expect(page.locator('.recorded-by')).toHaveText('Recorded by the Service, in your name.');
  await expect(page.locator('.applied')).toContainText('Places: 31 → 30 · 31 applicants.');
  await expect(feed(page)).toContainText('Item 08 applied to Intake 15.');
  await page.reload();
  await expect(page.locator('.tile-receipt strong')).toHaveText('3 figures');
});

test('Item 09: every card is the player, and the outline-only card is recorded and shown beside Not offered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByLabel('First name').fill('Sam');
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('group', { name: 'How many dependants would relocate with you?' }).getByRole('radio', { name: '2', exact: true }).check();
  await page.getByRole('group', { name: 'How would you describe your health?' }).getByRole('radio', { name: 'Good' }).check();
  await sign(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await receiptContinue(page);
  await rota(page);
  await answer(page, 'Order of application');
  for (let i = 0; i < 2; i++) {
    await page.getByRole('radio', { name: /^Option C:/ }).check(); await page.getByRole('button', { name: 'Submit response' }).click();
    if (i === 0) await answer(page, 'Agreed with the team');
  }
  await receiptContinue(page);
  const options = page.locator('input[name="answer"]');
  await expect(options).toHaveCount(6);
  for (const label of await page.locator('.tile-option .visually-hidden').allTextContents()) expect(label).toMatch(/^Option [A-F]: Card S, /);
  await expect(page.getByRole('img', { name: /Row 1: Card A, filled, 3 dots; Card L, filled, 0 dots; Card S, filled, 2 dots\./ })).toBeVisible();
  await page.getByRole('radio', { name: 'Option D: Card S, filled, 2 dots' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(feed(page)).toContainText('Item 09 recorded: outline only.');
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

// ---- Prototype 08: Day 1 polish ------------------------------------------------------------------

test('the posting opens with the re-advertisement and the deadline', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hook')).toContainText('Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402');
  await expect(page.locator('.hook')).toContainText('Closing tonight, 23:59 (your time)');
  // Prototype 22: true at any hour.
  await expect(page.locator('.intro')).toContainText('if you are appointed, the role starts straight after.');
  await expect(page.locator('.intro')).not.toContainText('this evening');
});

test('a drawn signature is required, can be cleared, and reappears as Approved by', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('group', { name: 'How many dependants would relocate with you?' }).getByRole('radio', { name: 'None' }).check();
  await page.getByRole('group', { name: 'How would you describe your health?' }).getByRole('radio', { name: 'Good' }).check();
  const go = page.getByRole('button', { name: 'Continue' });
  await expect(go).toBeDisabled();
  const pad = page.getByRole('img', { name: /Signature pad/ });
  const draw = async () => {
    await pad.scrollIntoViewIfNeeded();
    const box = (await pad.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.1, box.y + box.height * 0.6);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(box.x + box.width * (0.1 + i * 0.06), box.y + box.height * (0.6 - Math.sin(i) * 0.25));
    await page.mouse.up();
  };
  await draw();
  await expect(go).toBeEnabled();
  await expect(pad.locator('path')).toHaveCount(1);
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(go).toBeDisabled();
  await draw();
  await page.reload();
  await expect(page.getByRole('img', { name: /Signature pad/ }).locator('path')).toHaveCount(1);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(feed(page)).toContainText('Declaration signed.');
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  const approved = page.locator('.approved');
  await expect(approved).toContainText('Approved by');
  await expect(approved.getByRole('img', { name: 'Your signature' }).locator('path')).toHaveCount(1);
});

test('a typed signature reappears on the receipt and on the confirmed ranking', async ({ page }) => {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await expect(page.locator('.approved')).toHaveCount(0);
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
  await expect(page.locator('.approved').getByRole('img', { name: 'Your signature' })).toContainText('Test Signer');
});

test('excluded people are drawn outlined and faded', async ({ page }) => {
  await about(page);
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await expect(page.locator('.people li').filter({ hasText: 'M. Haddad notified: no place.' }).locator('.portrait.out')).toHaveCount(1);
  await expect(page.locator('.people li').filter({ hasText: 'J. Okonkwo notified: place offered.' }).locator('.portrait.out')).toHaveCount(0);
  await receiptContinue(page);
  await rota(page);
  await answer(page, 'Order of application');
  await matrices(page);
  await expect(page.getByRole('row', { name: /^30 R\. Ellery Offered/ }).locator('.portrait.out')).toHaveCount(0);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByRole('row', { name: /30 R\. Ellery Not offered/ }).locator('.portrait.out')).toHaveCount(1);
  await expect(page.getByRole('row', { name: /^1 A\. Moreau/ }).locator('.portrait')).toHaveCount(1);
});

test("Ellery's circle on Item 08 is drawn and described", async ({ page }) => {
  await toMatrices(page);
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await answer(page, 'Agreed with the team');
  await expect(page.getByRole('img', { name: /Annotation on row 1, column 1: a circle drawn around one figure, with the words 'it's us'\./ })).toBeVisible();
  await expect(page.locator('.matrix .cell').first().locator('.annotation-note')).toHaveText("it's us");
});

test('sound is on by default from Start application, the player can turn it off, and the choice is remembered', async ({ page }) => {
  await page.goto('/');
  const toggle = () => page.locator('header .sound-toggle');
  await expect(toggle()).toHaveAccessibleName('Sound on');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(toggle()).toHaveAccessibleName('Sound on');
  await toggle().click();
  await expect(toggle()).toHaveAccessibleName('Sound off');
  await expect(toggle()).toBeFocused();
  await page.reload();
  await page.mouse.click(5, 300);
  await expect(toggle()).toHaveAccessibleName('Sound off');
  await toggle().click();
  await page.reload();
  await page.mouse.click(5, 300);
  await expect(toggle()).toHaveAccessibleName('Sound on');
});

test('declining ends Day 1 on the carried-forward cliffhanger', async ({ page }) => {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Decline' }).click();
  await continueDeparture(page);
  await expect(page.getByText('You have been asked to assist with Intake 15 now.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin Assignment 2' })).toBeVisible();
  await expect(page.locator('.message')).toContainText('Message from R. Ellery (0291)');
  // Prototype 22: Ellery acknowledges the refusal; the bell lists the line that was shown.
  await expect(page.locator('.message q')).toHaveText("You said no. So did I. They'll ask you about me anyway.");
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText("You said no. So did I. They'll ask you about me anyway.");
  await expect(page.locator('#bell-panel')).not.toContainText('about me next');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Start a new application' })).toBeVisible();
});

test('no footer, only a build stamp; the source carries a comment and the console a line from Ellery', async ({ page }) => {
  const lines: string[] = [];
  page.on('console', m => lines.push(m.text()));
  await page.goto('/');
  await expect(page.locator('footer')).toHaveCount(0);
  await expect(page.getByText('nothing is sent anywhere', { exact: false })).toHaveCount(0);
  await expect(page.locator('.build')).toHaveText(/^Prototype 27 · ([0-9a-f]{7}|dev)$/);
  expect(await page.content()).toContain('<!-- 0291: they read the console too -->');
  await expect.poll(() => lines.some(l => l === "0291: You looked. Most don't. Read everything they put in front of you.")).toBe(true);
});

test('Day 1 polish screens fit on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(await fits()).toBe(true);
  await toStatus(page);
  expect(await fits()).toBe(true);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Decline' }).click();
  expect(await fits()).toBe(true);
});

// ---- Phase 3: applicant photos ------------------------------------------------------------------

test('applicant photos load, and people without a place are shown as outline drawings', async ({ page }) => {
  const missing: string[] = [];
  page.on('response', r => { if (r.url().includes('/applicants/') && r.status() >= 400) missing.push(r.url()); });
  await toStatus(page);
  const imgs = page.locator('.portrait img');
  await expect(imgs.first()).toBeVisible();
  await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>('.portrait img')].every(i => i.complete && i.naturalWidth > 0));
  expect(await imgs.count()).toBeGreaterThan(3);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  const ellery = page.locator('.portrait.out[data-person="r-ellery"] img');
  await expect(ellery).toHaveAttribute('src', /applicants\/r-ellery-out\.webp$/);
  await expect(page.locator('.portrait:not(.out)[data-person="a-moreau"] img')).toHaveAttribute('src', /applicants\/a-moreau\.webp$/);
  expect(missing).toEqual([]);
});

// ---- Prototype 21: fixes from the first blind AI review (docs/playtest.md) ------------------------------------------

test('considered options count only deliberate attention: not touch, not a pointer resting where an option appeared', async ({ page }) => {
  await page.clock.install();
  await about(page);
  await exampleItem(page);
  // A finger passing over an option, and a mouse that has not moved since the page appeared, are not considering it.
  const refer = page.locator('.option', { hasText: 'Refer the decision to a manager' });
  await refer.dispatchEvent('pointerover', { pointerType: 'touch', bubbles: true });
  await page.clock.fastForward(6000);
  await refer.dispatchEvent('pointerover', { pointerType: 'mouse', bubbles: true });
  await page.clock.fastForward(6000);
  await page.getByRole('radio', { name: 'M. Haddad', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await receiptContinue(page);
  await expect(page.locator('#notice')).not.toContainText('considered');
  await expect(feed(page)).not.toContainText('considered');
});

test("Item 06 opens with Item 05's result, on a phone too, without opening Details", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await about(page);
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await receiptContinue(page);
  await rota(page);
  await answer(page, 'Lottery');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pattern');
  const note = page.locator('#criterion-applied');
  await expect(note).toHaveText('Item 05 applied. Intake 15 criterion: Lottery.');
  await expect(note).toBeInViewport();
  await page.reload();
  await expect(page.locator('#criterion-applied')).toHaveText('Item 05 applied. Intake 15 criterion: Lottery.');
});

test("Ellery's 'it's us' is readable on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await about(page);
  await exampleItem(page);
  await answer(page, 'M. Haddad');
  await receiptContinue(page);
  await rota(page);
  await answer(page, 'Lottery');
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await answer(page, 'Agreed with the team');
  const note = page.locator('.matrix .annotation-note');
  await expect(note).toHaveText("it's us");
  expect(await note.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(13);
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(fits).toBe(true);
});


// ---- Muse playtest after prototype 22: Start a new application confirms on the page ----------------------------

/** To the declined ending, where Start a new application is offered. */
async function toDeclined(page: Page) {
  await toStatus(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Decline' }).click();
  await continueDeparture(page);
}

test('Start a new application asks on the page, not with the browser; Cancel puts focus back', async ({ page }) => {
  const dialogs: string[] = [];
  page.on('dialog', d => { dialogs.push(d.message()); void d.dismiss(); });
  await toDeclined(page);
  const link = page.getByRole('button', { name: 'Start a new application' });
  await link.click();
  const panel = page.getByRole('group', { name: 'Start a new application? This clears everything saved in this browser.' });
  await expect(panel).toBeVisible();
  await expect(page.locator('#reset-question')).toBeFocused();
  await expect(panel.getByRole('button', { name: 'Clear and start again' })).toHaveClass(/primary/);
  await expect(link).toHaveCount(0); // the panel is where the button was
  await panel.getByRole('button', { name: 'Cancel' }).click();
  await expect(panel).toHaveCount(0);
  await expect(link).toBeFocused();
  // Nothing was cleared.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Start a new application' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start application' })).toHaveCount(0);
  expect(dialogs).toEqual([]);
});

test('Start a new application by keyboard: Esc closes it, and Clear and start again really clears the save', async ({ page }) => {
  page.on('dialog', () => { throw new Error('no browser dialogs'); });
  await toDeclined(page);
  const link = page.getByRole('button', { name: 'Start a new application' });
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#reset-question')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.reset-confirm')).toHaveCount(0);
  await expect(link).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Clear and start again' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Allocation coordinator (temporary)' })).toBeVisible();
  await page.reload();
  // After a reload the posting appears, not the ending.
  await expect(page.getByRole('button', { name: 'Start application' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start a new application' })).toHaveCount(0);
  const saved = await page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), key);
  expect(saved === null || (saved.screen === 'posting' && saved.events.length === 0)).toBe(true);
});

test('on a phone the Start a new application panel fits, with both buttons in reach', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toDeclined(page);
  await page.getByRole('button', { name: 'Start a new application' }).click();
  const panel = page.locator('.reset-confirm');
  await expect(panel).toBeInViewport();
  for (const name of ['Clear and start again', 'Cancel']) {
    const b = (await panel.getByRole('button', { name }).boundingBox())!;
    expect(b.x + b.width).toBeLessThanOrEqual(390);
    expect(b.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/reset-confirm-mobile.png' });
  await panel.getByRole('button', { name: 'Clear and start again' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Start application' })).toBeVisible();
});
