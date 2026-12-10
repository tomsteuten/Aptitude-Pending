import { test, expect, type Page } from '@playwright/test';

// v2 phase 3b, the polish pass before phase 4. Wording: docs/v2-plan.md (Decided in phase 3b), docs/opening-sequence.md,
// docs/stage-2.md and docs/ui.md (each has a "v2 phase 3b" section).
const key = 'aptitude-pending:v36';
const evening = (h = 19, m = 0, s = 0) => new Date(2026, 10, 28, h, m, s);
const departure = (page: Page) => page.locator('#dep-board');
const feed = (page: Page) => page.locator('#feed');
const phone = { width: 390, height: 844 };
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

/** The posting, About you and the example, with the sound off the page, up to the first item. */
async function toFirstItem(page: Page) {
  if (!(await page.getByRole('heading', { name: 'About you' }).count())) {
    await page.goto('/');
    await page.getByRole('button', { name: 'Start application' }).click();
  }
  await page.getByLabel('Their first name').fill('Alex');
  await page.getByRole('group', { name: 'Relationship to you' }).getByRole('radio', { name: 'Friend' }).check();
  for (const [group, option] of [['Can you relocate at short notice?', 'Yes'], ['How many dependants would relocate with you?', 'None'], ['How would you describe your health?', 'Good']]) {
    await page.getByRole('group', { name: group }).getByRole('radio', { name: option }).check();
  }
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Test Signer');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Begin items' }).click();
}
const answer = async (page: Page, option: string) => {
  await page.getByRole('radio', { name: option, exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
};
/** Item 01 and Item 02 answered: Item 03 is on screen. */
async function toItem03(page: Page) {
  await toFirstItem(page);
  await answer(page, 'Immediately');
  await answer(page, 'Agree a new deadline with them');
  await expect(page.getByRole('heading', { name: 'Choice of applicant', level: 1 })).toBeVisible();
}
async function setVisibility(page: Page, v: 'hidden' | 'visible') {
  await page.evaluate(state => {
    Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, v);
}
async function away(page: Page, ms: number) {
  await setVisibility(page, 'hidden');
  await page.clock.fastForward(ms);
  await setVisibility(page, 'visible');
}

// ---- Clarity ------------------------------------------------------------------------------------------

test('Item 03 names the Interruption, and nothing before it does: the game opens as an ordinary job application', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/');
  await expect(page.locator('body')).not.toContainText('Interruption');
  await expect(page.locator('body')).not.toContainText(/coach/i);
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(page.getByRole('heading', { name: 'About you' })).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Interruption');
  await expect(page.locator('body')).not.toContainText(/coach/i);
  await page.reload();
  await toFirstItem(page);
  await expect(page.locator('body')).not.toContainText('Interruption');
  await answer(page, 'Immediately');
  await answer(page, 'Agree a new deadline with them');
  const legend = page.getByRole('group', { name: /^One place remains in Intake 14/ });
  await expect(legend.locator('legend')).toHaveText('One place remains in Intake 14, which departs shortly, before the Interruption. M. Haddad applied first and has two dependants. J. Okonkwo applied later and has none. Who should be offered the place?');
  await expect(page.locator('body')).not.toContainText('this afternoon');
});

for (const choice of ['M. Haddad', 'J. Okonkwo', 'Neither, until more information is available', 'Refer the decision to a manager']) {
  test(`the status reason is literally true: Item 03 is recorded differently from the selection (${choice})`, async ({ page }) => {
    await toItem03(page);
    await answer(page, choice);
    const recorded = await page.locator('dl.strike .recorded-value').textContent();
    expect(recorded).not.toBe(choice);
    expect(['M. Haddad', 'J. Okonkwo']).toContain(recorded);
  });
}

test('the status reason is literally true: Item 08 is recorded with one figure fewer than the tile selected', async ({ page }) => {
  await toItem03(page);
  await answer(page, 'M. Haddad');
  await page.getByRole('button', { name: 'Continue' }).click();
  await answer(page, '4');
  await answer(page, 'Order of application');
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await answer(page, 'In writing');
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  const selected = await page.locator('.tile-receipt .struck p').innerText(), recorded = await page.locator('.tile-receipt .recorded-value p').innerText();
  expect(recorded).not.toBe(selected);
});

test('the offer says what coordinators do and who may be appointed', async ({ page }) => {
  await toItem03(page);
  await answer(page, 'M. Haddad');
  await page.getByRole('button', { name: 'Continue' }).click();
  await answer(page, '4');
  await answer(page, 'Order of application');
  for (const id of ['m1', 'news', 'm2', 'm3']) {
    if (id === 'news') { await answer(page, 'In writing'); continue; }
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
    if (id === 'm2') await page.getByRole('button', { name: 'Continue' }).click();
  }
  await expect(page.locator('p.lead')).toHaveText('Under this criterion, your application ranks 31 of 31. Two responses could not be scored (Items 03 and 08): the recorded responses do not match your selections. Unscored applications rank last.');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Offer of position' })).toBeVisible();
  await expect(page.locator('p.lead')).toHaveText('We can offer you the position of Allocation coordinator. Coordinators are not subject to allocation. Applicants who are not offered a place may be appointed as coordinators. Coordinators approve allocations, and stay at the Service for as long as they are needed. One place in Intake 15 is reserved for the coordinator.');
  await expect(page.locator('p.lead')).not.toContainText('were not offered a place');
  // Phase 6c: the first early sign of the Interruption, under the buttons, before either answer.
  const note = page.locator('p.offer-note');
  await expect(note).toHaveText('Some notifications may arrive late tonight. Your responses have been saved.');
  expect(await note.evaluate(n => n.compareDocumentPosition(document.querySelector('.actions')!) & Node.DOCUMENT_POSITION_PRECEDING)).toBeTruthy();
  await page.reload();
  await expect(page.locator('p.offer-note')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('p.offer-note')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the timetable says places travel with their intake, before the Interruption', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
  await expect(page.locator('p.lead')).toHaveText('Places are seats. Each applicant offered a place travels with their intake, before the Interruption. Listed dependants travel with the applicant.');
});

// ---- The header: the closing time, then the coach --------------------------------------------------------

test('the header shows the closing time until Item 03, then the coach: struck through, announced, logged; a reload keeps it', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/');
  // The posting, About you, the example and Items 01 and 02: a job ad, with no coach.
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Applications close 23:59 (your time).');
  await expect(departure(page).locator('.dep-long').first()).toHaveText('Applications close');
  await expect(departure(page).locator('.dep-time')).toHaveText('23:59');
  await expect(departure(page).locator('svg.dep-icon')).toHaveCount(1);
  await toFirstItem(page);
  await answer(page, 'Immediately');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Applications close 23:59 (your time).');
  await expect(feed(page)).not.toContainText('coach');
  // Item 02 answered with the keyboard: Item 03 opens.
  await page.getByRole('radio', { name: 'Agree a new deadline with them', exact: true }).focus();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Submit response' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Choice of applicant', level: 1 })).toBeFocused();
  await expect(departure(page)).toHaveClass(/moved/);
  await expect(departure(page).locator('del .dep-long')).toHaveText('Applications close 23:59 (your time)');
  await expect(departure(page).locator('.dep-now')).toContainText('Intake 15 coach departs');
  await expect(departure(page).locator('.dep-now .dep-time')).toHaveText('23:59');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:59, shown until now as applications close 23:59 (your time).');
  // Announced, and logged in bold.
  await expect(page.locator('#announce')).toHaveText('Item 02 recorded. Intake 15 coach departs 23:59.');
  await expect(feed(page).locator('strong')).toHaveText(['Intake 15 coach departs 23:59.']);
  await expect(feed(page).locator('li.key')).toHaveCount(1);
  // The change plays once while the player watches; a reload shows it finished, still on Item 03.
  await expect(departure(page)).toHaveClass(/playing/);
  await page.reload();
  await expect(departure(page).locator('del .dep-long')).toHaveText('Applications close 23:59 (your time)');
  await expect(departure(page)).not.toHaveClass(/playing/);
  await expect(feed(page).locator('strong')).toHaveText(['Intake 15 coach departs 23:59.']);
  // Once Item 03 is answered the pill is just the departure. Nothing is logged twice.
  await answer(page, 'M. Haddad');
  await expect(departure(page).locator('del')).toHaveCount(0);
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:59.');
  await expect(feed(page).locator('strong')).toHaveText(['Intake 15 coach departs 23:59.']);
  await page.reload();
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:59.');
});

test('on a phone the header says "Closes 23:59", then "Departs 23:59" with "Closes" struck, and fits', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.clock.install({ time: evening() });
  await page.goto('/');
  await expect(departure(page).locator('.dep-short').first()).toBeVisible();
  await expect(departure(page).locator('.dep-short').first()).toHaveText('Closes');
  await expect(departure(page).locator('.dep-long').first()).toBeHidden();
  await expect(departure(page).locator('.dep-time')).toHaveText('23:59');
  expect(await fits(page)).toBe(true);
  await toFirstItem(page);
  expect(await fits(page)).toBe(true);
  await answer(page, 'Immediately');
  await answer(page, 'Agree a new deadline with them');
  await expect(departure(page).locator('del .dep-short')).toBeVisible();
  await expect(departure(page).locator('del .dep-short')).toHaveText('Closes');
  await expect(departure(page).locator('.dep-now .dep-short')).toHaveText('Departs');
  expect(await fits(page)).toBe(true);
  // The whole header stays inside the screen: the pill and the bell.
  const pill = (await departure(page).boundingBox())!, bell = (await page.locator('#bell').boundingBox())!;
  expect(pill.x).toBeGreaterThanOrEqual(0);
  expect(pill.x + pill.width).toBeLessThanOrEqual(bell.x + 1);
  expect(bell.x + bell.width).toBeLessThanOrEqual(phone.width);
  await page.screenshot({ path: 'test-results/polish-header-phone.png' });
});

test('a closing time that has passed reads "Applications closed" until Item 03 names the coach', async ({ page }) => {
  await page.clock.install({ time: evening(23, 59, 30) });
  await page.goto('/');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Applications closed 23:59 (your time).');
  await expect(departure(page).locator('.dep-long').first()).toHaveText('Applications closed');
  await page.setViewportSize(phone);
  await expect(departure(page).locator('.dep-short').first()).toHaveText('Closed');
});

test('time away before Item 03 moves nothing: the player has not been told of a departure', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await away(page, 3 * 3600_000);
  await expect(page.locator('h1')).toHaveText('About you');
  await expect(feed(page)).not.toContainText('Departure did not wait');
  await expect(departure(page).locator('.dep-time')).toHaveText('23:59');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Applications close 23:59 (your time).');
  await toFirstItem(page);
  await answer(page, 'Immediately');
  await answer(page, 'Agree a new deadline with them');
  // Item 03 names the coach at the posting's time; from here a long absence brings it forward, as before.
  await expect(departure(page).locator('.dep-now .dep-time')).toHaveText('23:59');
  await away(page, 2 * 3600_000);
  await expect(page.locator('#notice')).toHaveText('Away 2 hours. Departure did not wait. Intake 15 departure: 23:59 → 23:19.');
});

// ---- Interface -------------------------------------------------------------------------------------------

test('on a phone Withdraw application is inside Details, reached by keyboard; the desktop sidebar keeps it', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.clock.install({ time: evening() });
  await toItem03(page);
  await expect(page.locator('.status-withdraw')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeHidden();
  const details = page.getByRole('button', { name: 'Details' });
  await details.focus();
  await page.keyboard.press('Enter');
  const withdraw = page.locator('#details').getByRole('button', { name: 'Withdraw application' });
  await expect(withdraw).toBeVisible();
  expect(await fits(page)).toBe(true);
  await page.screenshot({ path: 'test-results/polish-details-phone.png', fullPage: true });
  await withdraw.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Application withdrawn' })).toBeVisible();
  // Resuming brings the player back to Item 03, and the withdrawal survives a reload.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Application withdrawn' })).toBeVisible();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await expect(page.getByRole('heading', { name: 'Choice of applicant', level: 1 })).toBeVisible();
});

test('on a desktop Withdraw application stays in the sidebar, with no status row', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toItem03(page);
  await expect(page.locator('aside').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await expect(page.locator('#status-row')).toBeHidden();
});

test('on a phone the approval comes before the 29-row bed table, and the table is still there, whole', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  const notPlaced = page.getByRole('heading', { name: /^Not placed \(\d+\)$/ });
  const approve = page.getByRole('button', { name: 'Approve allocation' });
  const table = page.locator('table.allocated-beds');
  await expect(approve).toBeVisible();
  const y = async (l: ReturnType<Page['locator']>) => (await l.boundingBox())!.y + (await page.evaluate(() => scrollY));
  // Not placed, then the button, then the table; and the button is within about two screens of the top, not after 29 rows.
  expect(await y(notPlaced)).toBeLessThan(await y(approve));
  expect(await y(approve)).toBeLessThan(await y(table));
  expect(await y(approve)).toBeLessThan(phone.height * 2);
  await expect(table.locator('tbody tr')).toHaveCount(29);
  expect(await fits(page)).toBe(true);
  await page.screenshot({ path: 'test-results/polish-submitted-phone.png', fullPage: true });
  // Approving by keyboard: the approval, the departure card and the next assignment appear above the table; the links stay below it.
  await approve.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#approved-notice')).toBeVisible();
  // Phase 6: the departure card has no Continue; the next assignment shows with it.
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toHaveCount(0);
  const begin = page.getByRole('button', { name: 'Begin Assignment 3' });
  await expect(begin).toBeVisible();
  expect(await y(begin)).toBeLessThan(await y(table));
  expect(await y(page.getByRole('button', { name: 'Replay Assignment 2 from its start' }))).toBeGreaterThan(await y(table));
  // A reload after approval keeps the same order.
  await page.reload();
  await expect(begin).toBeVisible();
  expect(await y(begin)).toBeLessThan(await y(table));
});

test('Item 03\'s record is quoted with Selected and Recorded on separate lines, and nothing wraps badly on a phone', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.fastForward(2500);
  for (const quoted of [page.locator('.mail').first().locator('.quoted-record'), page.locator('.mail.gone .quoted-record')]) {
    await expect(quoted.locator('.quoted-line')).toHaveText(['Selected: M. Haddad (not recorded)', 'Recorded: J. Okonkwo']);
    const [a, b] = [await quoted.locator('.quoted-line').nth(0).boundingBox(), await quoted.locator('.quoted-line').nth(1).boundingBox()];
    const box = (await quoted.boundingBox())!, sig = (await quoted.locator('svg.signature').boundingBox())!;
    expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1); // one line each, one under the other
    expect(a!.height).toBeLessThan(30);
    expect(b!.height).toBeLessThan(30);
    expect(sig.y).toBeGreaterThan(b!.y + b!.height - 1); // the signature has its own line
    expect(a!.x + a!.width).toBeLessThanOrEqual(box.x + box.width);
    expect(sig.x + sig.width).toBeLessThanOrEqual(box.x + box.width);
  }
  expect(await fits(page)).toBe(true);
  await page.screenshot({ path: 'test-results/polish-messages-phone.png', fullPage: true });
});

test('the footer reads "v2 · {commit}"', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.build')).toHaveText(/^v2 · ([0-9a-f]{7}|dev)$/);
});
