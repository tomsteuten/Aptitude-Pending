import { test, expect, type Page } from '@playwright/test';

// One evening in stages, Stage 2 and the epilogue (prototype 10). Wording in docs/stage-2.md.
const key = 'aptitude-pending:v12';
const feed = (page: Page) => page.locator('#feed');
/** The header's departure pill. */
const departure = (page: Page) => page.locator('#dep-board');
const departureTime = (page: Page) => page.locator('#dep-board .dep-time');
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const setVisibility = (page: Page, v: 'hidden' | 'visible') => page.evaluate(state => {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}, v);
/** Leave the tab for `ms`, then come back. */
async function away(page: Page, ms: number) {
  await setVisibility(page, 'hidden');
  await page.clock.fastForward(ms);
  await setVisibility(page, 'visible');
}

/** A real Stage 1, accepting and confirming (or declining). */
async function playDay1(page: Page, opts: { name?: string; decline?: boolean; choice?: string; stopAtCard?: boolean } = {}) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  if (opts.name) await page.getByLabel('First name').fill(opts.name);
  for (const [group, option] of [['Can you relocate at short notice?', 'Yes'], ['How many dependants would relocate with you?', 'None'], ['How would you describe your health?', 'Good']]) {
    await page.getByRole('group', { name: group }).getByRole('radio', { name: option }).check();
  }
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Test Signer');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Begin items' }).click();
  const answer = async (option: string) => {
    await page.getByRole('radio', { name: option, exact: true }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
  };
  await answer('Immediately');
  await answer('Offer to help with their work');
  await answer(opts.choice ?? 'M. Haddad');
  await page.getByRole('button', { name: 'Continue' }).click();
  await answer('4');
  await answer('Order of application');
  for (const id of ['m1', 'style', 'm2', 'm3']) {
    if (id === 'style') { await answer('By clear rules I can follow'); continue; }
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
    if (id === 'm2') await page.getByRole('button', { name: 'Continue' }).click();
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  if (opts.decline) await page.getByRole('button', { name: 'Decline' }).click();
  else {
    await page.getByRole('button', { name: 'Accept' }).click();
    await page.getByRole('button', { name: 'Confirm ranking' }).click();
  }
  if (!opts.stopAtCard) await continueDeparture(page);
}
/** Past the card announcing the departure move, at the end of a stage. */
async function continueDeparture(page: Page) {
  await expect(page.getByRole('heading', { name: "Intake 15's departure has been brought forward." })).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
}

/** From the briefing (via ?t=stage2) to the allocation board. */
async function toBoard(page: Page, url = '/?t=stage2') {
  await page.goto(url);
  await heading(page, 'Intake 15 orientation');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await heading(page, 'Bed allocation');
}
/** Submit, wait for the approval, and acknowledge it. */
async function finish(page: Page) {
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  // The departure card shows once; a replay has already continued past it.
  const go = page.getByRole('button', { name: 'Continue', exact: true });
  if (await go.count()) await go.click();
  await expect(page.getByText('Assignment 3 begins now.')).toBeVisible();
}
const card = (page: Page, name: string) => page.locator('.pool').getByRole('button', { name: new RegExp(`^${name.replace('.', '\\.')}`) });
const bed = (page: Page, n: string) => page.locator('.bed-grid').getByRole('button', { name: new RegExp(`^${n}`) });

// ---- The stage framework ------------------------------------------------------------------------------

test('Stage 1 ends on "Assignment 2 begins now", which opens straight away', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await playDay1(page, { name: 'Sam' });
  await expect(page.getByRole('heading', { name: 'Assignment 2 begins now' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Request early shift' })).toHaveCount(0);
  await expect(page.getByText(/09:00/)).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await heading(page, 'Intake 15 orientation');
  await expect(page.getByText(/^Good (morning|afternoon|evening), Sam\.$/)).toBeVisible();
  await expect(feed(page)).toContainText('Assignment 2 started · Intake 15.');
  await expect(feed(page)).not.toContainText('Early shift');
  await expect(page.locator('#feed-title')).toHaveText('Coordinator log');
  await page.reload();
  await heading(page, 'Intake 15 orientation');
  expect(errors).toEqual([]);
});

test('?t=stage2 opens Stage 2 straight away with a filled-in Stage 1', async ({ page }) => {
  await page.goto('/?t=stage2');
  await heading(page, 'Intake 15 orientation');
  await expect(page.getByText('Your coordinator status is active. You will now allocate beds for Intake 15.')).toBeVisible();
  await expect(page.locator('dl.fields')).toContainText('30 · 1 reserved for you');
  await expect(page.locator('dl.fields')).toContainText('Order of application (your Item 05)');
  await expect(page.getByRole('heading', { name: 'This assignment' })).toBeVisible();
  await expect(feed(page)).toContainText('Ranking confirmed: 29 places offered.');
  await expect(feed(page)).toContainText('Intake 15 departure: 23:59 → 23:40.');
});

test('declined path: carried forward, asked to assist, and a place is still held for the coordinator', async ({ page }) => {
  await page.goto('/?t=stage2-declined');
  await expect(page.getByText('Your application has been carried forward to Intake 16 (position 34 of 34). While you wait, you have been asked to assist with Intake 15.')).toBeVisible();
  await expect(page.locator('dl.fields')).toContainText('30 · 1 held for the coordinator');
  await toBoard(page, '/?t=stage2-declined');
  await expect(page.locator('.bed.reserved')).toContainText('Held for the coordinator');
});

test('a real declined Stage 1 leads to the same assignment', async ({ page }) => {
  await playDay1(page, { decline: true, stopAtCard: true });
  await expect(page.locator('#dep-card')).toContainText('23:59');
  await expect(page.locator('#dep-card strong')).toHaveText('23:40');
  await continueDeparture(page);
  await expect(page.locator('#dep-card .actions')).toHaveCount(0);
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await expect(page.getByText('While you wait, you have been asked to assist with Intake 15.', { exact: false })).toBeVisible();
});

// ---- The deadline ---------------------------------------------------------------------------------------

test('the departure is labelled in words in the header, each move struck through and announced before the next stage', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await page.goto('/');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:59.');
  await expect(departure(page).locator('.dep-long').first()).toHaveText('Intake 15 coach departs');
  await expect(departureTime(page)).toHaveText('23:59');
  await expect(page.locator('aside')).not.toContainText('departure');
  await page.clock.runFor(10 * 60_000); // time passing changes nothing
  await expect(departureTime(page)).toHaveText('23:59');
  await expect(departure(page).locator('del')).toHaveCount(0);
  // Ending Stage 1 brings it forward: struck through and "brought forward" until the next stage begins.
  await playDay1(page, { stopAtCard: true });
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:40, brought forward from 23:59.');
  await expect(departure(page).locator('del')).toHaveText('23:59');
  await expect(departure(page)).toContainText('brought forward');
  await expect(page.locator('#dep-card')).toBeVisible();
  await page.reload();
  await expect(departure(page).locator('del')).toHaveText('23:59');
  await continueDeparture(page);
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await expect(departure(page).locator('del')).toHaveCount(0);
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:40.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('row', { name: /Intake 15 .*Today, 23:40 .*Boarding list pending allocation/ })).toBeVisible();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await expect(page.locator('#dep-card')).toContainText('23:40');
  await expect(page.locator('#dep-card strong')).toHaveText('22:55');
  await expect(page.getByText('Assignment 3 begins now.')).toHaveCount(0);
  await expect(departure(page).locator('del')).toHaveText('23:40');
  await expect(departureTime(page)).toHaveText('22:55');
  await expect(feed(page).locator('strong').first()).toHaveText('Intake 15 departure: 23:40 → 22:55.');
  await continueDeparture(page);
  await expect(page.locator('#cliffhanger')).toBeFocused();
  await expect(page.getByText('Assignment 3 begins now.')).toBeVisible();
});

test('a departure that has passed is held for the boarding list; nothing fails', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 23, 45) });
  await page.goto('/?t=stage2');
  await expect(departureTime(page)).toHaveText('23:40');
  await expect(departure(page)).toContainText('held for the boarding list');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:40, held for the boarding list.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Messages');
});

test('a long absence is noted on return and brings departure forward, but the game goes on', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await toBoard(page);
  await away(page, 2 * 3600_000);
  await expect(page.locator('#notice')).toHaveText('Away 2 hours. Departure did not wait. Intake 15 departure: 23:40 → 23:00.');
  await expect(feed(page)).toContainText('Away 2 hours. Departure did not wait.');
  await expect(feed(page)).toContainText('Intake 15 departure: 23:40 → 23:00.');
  await expect(departure(page)).toContainText('23:00');
  await heading(page, 'Bed allocation');
  // A short one is not.
  await away(page, 12_000);
  await expect(page.locator('#notice')).toHaveText('You left this page for 12 seconds. Your place in the queue was held.');
  await expect(departure(page)).toContainText('23:00');
  await page.reload();
  await expect(departure(page)).toContainText('23:00');
});

// ---- Attachments -----------------------------------------------------------------------------------------

test('site photos are attachments, opened on request in a dialog, with alt text', async ({ page }) => {
  await page.goto('/?t=stage2');
  const hall = page.getByRole('button', { name: /Site record · Registration hall · uploaded by Facilities/ });
  await expect(hall).toContainText('Registration hall, prepared for Intake 15.');
  const full = page.getByRole('img', { name: /registration hall.*One chair has been knocked out of line/ });
  await expect(full).toHaveCount(0);
  await hall.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Site record · Registration hall · uploaded by Facilities' });
  await expect(dialog).toBeVisible();
  await expect(full).toBeVisible();
  expect(await full.evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBeGreaterThan(0);
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Tab'); // focus stays inside the dialog
  expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(hall).toBeFocused();
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: /Site record · Departure point · uploaded by Transport/ }).click();
  await expect(page.getByRole('img', { name: /white coach.*destination board is blank/ })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await expect(page.getByRole('button', { name: /Site record · Block C · uploaded by Accommodation/ })).toBeVisible();
});

// ---- Messages --------------------------------------------------------------------------------------------

test('messages quote the Item 03 record, and the player\'s reply is noted', async ({ page }) => {
  await page.goto('/?t=stage2'); // Stage 1 chose M. Haddad, recorded J. Okonkwo
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Messages');
  const mails = page.locator('.mail');
  await expect(mails).toHaveCount(2);
  await expect(page.getByText('K. Mbeki', { exact: false })).toHaveCount(0);
  const first = mails.first();
  await expect(first).toContainText('J. Okonkwo');
  await expect(first).toContainText("Thank you for choosing me for Intake 14. Tonight I've been moved to Intake 15.");
  await expect(first.locator('.quoted-record')).toContainText('Item 03 record');
  await expect(first.locator('.quoted-record')).toContainText('Selected: M. Haddad (not recorded) · Recorded: J. Okonkwo');
  await expect(first.locator('.quoted-record svg.signature')).toHaveCount(1);
  await expect(mails.nth(1)).toContainText('I was told you chose J. Okonkwo for Intake 14.');
  await first.getByRole('button', { name: 'I chose you' }).focus();
  await page.keyboard.press('Enter');
  await expect(first.locator('.reply.mine')).toHaveText('You: “I chose you.”');
  await expect(first.locator('.reply').last()).toHaveText(/^Reply recorded · \d{2}:\d{2}: “Your enquiry has been noted\.”$/);
  await expect(first.locator('.reply').last()).toBeFocused();
  await expect(feed(page)).toContainText('J. Okonkwo: enquiry noted.');
  await mails.nth(1).getByRole('button', { name: "I didn't choose you" }).click();
  await expect(mails.nth(1).locator('.reply.mine')).toHaveText('You: “I didn\'t choose you.”');
  await page.reload();
  await expect(first.getByRole('button', { name: 'I chose you' })).toHaveCount(0);
  await expect(first.locator('.reply.mine')).toHaveText('You: “I chose you.”');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(feed(page)).not.toContainText('on your behalf');
});

test('messages follow the recorded Intake 14 choice, not the selected one', async ({ page }) => {
  await playDay1(page, { choice: 'J. Okonkwo' }); // recorded: M. Haddad
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  const first = page.locator('.mail').first();
  await expect(first).toContainText('M. Haddad');
  await expect(first).toContainText('Thank you for choosing me for Intake 14. Tonight my place says Intake 15');
  await expect(first.locator('.quoted-record')).toContainText('Selected: J. Okonkwo (not recorded) · Recorded: M. Haddad');
});

// ---- Timetable ------------------------------------------------------------------------------------------

test('the timetable shows tonight\'s departures, and a hidden manifest note', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 20, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Transport timetable');
  await expect(page.getByText('Places are seats.', { exact: false })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Departure' })).toBeVisible();
  await expect(page.getByRole('row', { name: /Intake 13 .*Sat 21 Nov, 05:40 .*Departed/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Intake 14 .*Today, 20:00 .*Departed · 29 boarded/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Intake 15 .*Today, 23:40 .*Boarding list pending allocation/ })).toBeVisible();
  await expect(page.locator('td.manifest').first()).toBeHidden();
  await expect(page.locator('td.manifest').first()).toHaveText('01');
});

// ---- The board ------------------------------------------------------------------------------------------

test('the board: select then place, pick up again, records, and reload', async ({ page }) => {
  await toBoard(page);
  await expect(page.getByRole('heading', { name: 'Unallocated (30)' })).toBeVisible();
  await expect(page.getByText('Select an applicant to see their record.')).toBeVisible();
  await card(page, 'M. Haddad').click();
  await expect(card(page, 'M. Haddad')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.record')).toContainText('Two dependants. Not yet listed for transport.');
  await bed(page, 'C-04').click();
  await expect(bed(page, 'C-04')).toContainText('M. Haddad');
  await expect(page.locator('#announce')).toHaveText('M. Haddad placed in C-04.');
  await expect(page.getByRole('heading', { name: 'Unallocated (29)' })).toBeVisible();
  await expect(page.locator('#progress')).toContainText('1 / 29');
  await page.reload();
  await expect(bed(page, 'C-04')).toContainText('M. Haddad');
  await bed(page, 'C-04').click(); // pick up
  await expect(bed(page, 'C-04')).toContainText('Empty');
  await expect(card(page, 'M. Haddad')).toHaveAttribute('aria-pressed', 'true');
  await card(page, 'M. Haddad').click(); // deselect
  await expect(card(page, 'M. Haddad')).toHaveAttribute('aria-pressed', 'false');
  // Placing on a taken bed returns its occupant.
  await card(page, 'A. Moreau').click(); await bed(page, 'C-01').click();
  await card(page, 'K. Mbeki').click(); await bed(page, 'C-01').click();
  await expect(page.locator('#announce')).toHaveText('K. Mbeki placed in C-01. A. Moreau returned to Unallocated.');
  await expect(card(page, 'A. Moreau')).toBeVisible();
});

test("Ellery's record carries a note, and viewing it is logged", async ({ page }) => {
  await toBoard(page);
  await expect(card(page, 'R. Ellery')).toContainText('Note');
  await card(page, 'R. Ellery').click();
  await expect(page.locator('.record')).toContainText('R. Ellery · Candidate 0291');
  await expect(page.locator('.record')).toContainText('30 of 30');
  await expect(page.locator('.record')).toContainText("Don't press Auto-allocate. It signs it as you. In Intake 13 the one left over was my sister.");
  await expect(feed(page)).toContainText('R. Ellery (0291): record viewed by Coordinator 0418.');
});

test('auto-allocate leaves R. Ellery as the last card, without a log line', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: 'Auto-allocate by criterion: Order of application' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (1)' })).toBeVisible();
  await expect(page.locator('.pool .card')).toHaveCount(1);
  await expect(card(page, 'R. Ellery')).toBeVisible();
  await expect(feed(page)).not.toContainText('Beds allocated by criterion');
  await expect(page.locator('#progress')).toContainText('29 / 29');
  await expect(page.locator('.bed.reserved')).toContainText('Reserved · Candidate 0418 · You');
  await page.getByRole('button', { name: 'Clear board' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (30)' })).toBeVisible();
});

test('cards can be dragged onto beds and back', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1400 }); // source and target both in view: scrolling mid-drag cancels it
  await toBoard(page);
  await card(page, 'K. Mbeki').dragTo(bed(page, 'C-02'));
  await expect(bed(page, 'C-02')).toContainText('K. Mbeki');
  await bed(page, 'C-02').dragTo(page.locator('.pool'));
  await expect(bed(page, 'C-02')).toContainText('Empty');
  await expect(card(page, 'K. Mbeki')).toBeVisible();
});

test('the board and the sting work by keyboard', async ({ page }) => {
  await page.clock.install();
  await toBoard(page);
  await card(page, 'R. Ellery').focus();
  await page.keyboard.press('Enter');
  await expect(card(page, 'R. Ellery')).toBeFocused();
  await bed(page, 'C-07').focus();
  await page.keyboard.press('Space');
  await expect(bed(page, 'C-07')).toContainText('R. Ellery');
  await expect(bed(page, 'C-07')).toBeFocused();
  await page.getByRole('button', { name: 'Submit allocation' }).focus();
  await page.keyboard.press('Enter');
  await heading(page, 'Allocation submitted');
  await page.clock.runFor(4100);
  await page.getByRole('button', { name: 'Acknowledge' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#acknowledged')).toBeFocused();
});

// ---- The sting ------------------------------------------------------------------------------------------

test('the sting: your allocation beside the recorded one, approved in your name, to acknowledge', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await toBoard(page);
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-01').click();
  await expect(page.getByText('Empty beds are filled by criterion when the allocation is submitted.')).toBeVisible();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await heading(page, 'Allocation submitted');
  await expect(page.locator('#approval')).toHaveText('Pending');
  await expect(feed(page)).not.toContainText('approved allocation');
  await expect(feed(page)).not.toContainText('Allocation submitted');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  await page.clock.runFor(4100);
  await expect(feed(page).locator('strong')).toContainText(['Coordinator 0418 approved allocation (auto).']);
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
  const table = page.getByRole('table', { name: 'Intake 15 · Block C' });
  await expect(table.getByRole('columnheader', { name: 'Your allocation' })).toBeVisible();
  await expect(table.getByRole('columnheader', { name: 'Recorded allocation' })).toBeVisible();
  await expect(table.getByRole('row', { name: /^C-01 R\. Ellery \(not recorded\) A\. Moreau Changed$/ })).toBeVisible();
  await expect(table.getByRole('row', { name: /^C-02 Empty \(not recorded\) L\. Brennan Changed$/ })).toBeVisible();
  await expect(page.locator('#differ')).toHaveText('29 of 29 beds recorded differently.');
  const left = table.getByRole('row', { name: /^Not placed/ });
  await expect(left).toContainText('R. Ellery');
  await expect(left.locator('.portrait.out')).toHaveCount(1);
  await expect(page.locator('#result')).toContainText('R. Ellery notified: no place.');
  await expect(page.locator('#result .approved')).toContainText('Approved by');
  // Nothing happens next until the player acknowledges it.
  await expect(page.getByText('Assignment 3 begins now.')).toHaveCount(0);
  await expect(departure(page)).toContainText('23:40');
  await page.reload();
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await expect(page.locator('#acknowledged')).toContainText(/Acknowledged · \d{2}:\d{2} · Coordinator 0418/);
  await expect(page.locator('#dep-card strong')).toHaveText('22:55');
  await continueDeparture(page);
  await expect(page.getByText('Assignment 3 begins now.')).toBeVisible();
  await expect(page.getByText('Assignment 3 is not yet available in this build.')).toBeVisible();
  await expect(feed(page)).toContainText('Recorded allocation acknowledged.');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Acknowledge' })).toHaveCount(0);
  await expect(page.locator('#acknowledged')).toBeVisible();
});

test('auto-allocating is recorded as submitted', async ({ page }) => {
  await page.clock.install();
  await toBoard(page);
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await expect(page.locator('#differ')).toHaveText('Recorded as submitted.');
  await expect(page.locator('table.compare .tag')).toHaveCount(0);
});

test('reloading before approval still completes it', async ({ page }) => {
  await page.clock.install();
  await toBoard(page);
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.reload();
  await expect(page.locator('#approval')).toHaveText('Pending');
  await page.clock.runFor(4100);
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
  await expect(page.getByRole('button', { name: 'Acknowledge' })).toBeVisible();
});

test('Stage 2 can be replayed; the earlier attempt stays in the log and departure moves only once', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await toBoard(page);
  await finish(page);
  await page.getByRole('button', { name: 'Replay Assignment 2 from its start' }).click();
  await heading(page, 'Intake 15 orientation');
  await expect(feed(page)).toContainText('Assignment 2 restarted. Previous allocation kept.');
  await expect(feed(page)).toContainText('Coordinator 0418 approved allocation (auto).');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.getByRole('button', { name: 'I chose you' })).toHaveCount(2);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (30)' })).toBeVisible();
  await finish(page);
  await expect(departure(page)).toContainText('22:55');
});

test('withdrawing in Stage 2 and resuming returns to the same screen', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(page.locator('#feed-title')).toHaveText('Coordinator log');
  await page.reload();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await heading(page, 'Bed allocation');
});

// ---- The epilogue ----------------------------------------------------------------------------------------

test('after an ending, returning from 09:00 the next morning shows what happened overnight', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 21, 0) });
  await toBoard(page);
  await finish(page);
  await away(page, 11 * 3600_000); // 08:0x: not yet
  await heading(page, 'Allocation submitted');
  await expect(page.locator('#notice')).toHaveCount(0);
  await expect(departure(page)).toContainText('22:55');
  await away(page, 3600_000); // past 09:00
  await heading(page, 'Overnight');
  await expect(page.getByText('Intake 15 departed at 05:40 · Sun 29 Nov. It was held for the boarding list. 29 boarded.')).toBeVisible();
  await expect(page.getByText('Candidate 0419 started the assessment at 06:12.')).toBeVisible();
  await expect(page.locator('.message')).toContainText('Message from R. Ellery (0291)');
  await expect(page.locator('.message q')).toHaveText("I wasn't on it. Neither were you. 0419 started at six.");
  await expect(feed(page).locator('strong').first()).toHaveText('Intake 15 departed 05:40 · 29 boarded.');
  await expect(feed(page)).toContainText('Candidate 0419: assessment started.');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 departed 05:40.');
  await page.reload();
  await heading(page, 'Overnight');
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Allocation submitted');
  await page.reload();
  await heading(page, 'Allocation submitted'); // shown once
});

test('?t=epilogue shows the next morning straight away, filling in an ending', async ({ page }) => {
  await page.goto('/?t=epilogue');
  await heading(page, 'Overnight');
  await expect(page.locator('.message q')).toHaveText("I wasn't on it. Neither were you. 0419 started at six.");
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Allocation submitted');
  await expect(page.locator('#acknowledged')).toBeVisible();
});

test('withdrawing is an ending: the next morning, Ellery has the place, and it cannot be resumed', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 22, 0) });
  await toBoard(page);
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await away(page, 12 * 3600_000);
  await heading(page, 'Overnight');
  await expect(page.locator('.message q')).toHaveText("They gave me your place. I didn't go. 0419 started at six.");
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Start a new application' })).toBeVisible();
});

// ---- Saves and layout ---------------------------------------------------------------------------------------

test('invalid Stage 2 saves start fresh', async ({ page }) => {
  await toBoard(page);
  const saved = await page.evaluate(k => localStorage.getItem(k)!, key);
  const v = JSON.parse(saved);
  for (const broken of [
    { ...v, board: [0, 0, ...v.board.slice(2)] }, // the same person in two beds
    { ...v, board: v.board.slice(1) }, // wrong number of beds
    { ...v, screen: 's2-end' }, // not submitted
    { ...v, screen: 'epilogue', epilogueFrom: 's2-end' }, // no ending
    { ...v, events: [...v.events, { type: 'departure', at: Date.now(), from: 1, to: 2, reason: 'stage', stage: 2 }] }, // departure moved later
    { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'offer' && e.type !== 'confirmed') }, // Stage 1 not finished
  ]) {
    await page.goto('/');
    // Write the broken save, then stop this page from saving over it on unload.
    await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(broken)]);
    await page.reload();
    await heading(page, 'Allocation coordinator (temporary)');
  }
  // The unmodified save still restores.
  await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, saved]);
  await page.reload();
  await heading(page, 'Bed allocation');
});

test('Stage 2 screens fit on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 30) });
  await page.goto('/?t=stage2');
  const fits = async (name: string) => {
    await page.evaluate(() => Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(() => null); })));
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, name).toBeLessThanOrEqual(390);
    await page.screenshot({ path: `test-results/stage2-${name}-mobile.png`, fullPage: true });
  };
  await expect(departure(page)).toBeVisible();
  await page.locator('.attachment').click();
  await fits('brief');
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(3000); // both applicants type, then write
  await page.locator('.mail').first().getByRole('button', { name: 'I chose you' }).click();
  await page.clock.runFor(1500);
  await fits('messages');
  await page.getByRole('button', { name: 'Continue' }).click();
  await fits('timetable');
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-01').click();
  await card(page, 'M. Haddad').click();
  await fits('board');
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
  await fits('sting');
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await fits('end');
  await page.goto('/?t=epilogue');
  await fits('epilogue');
});

test('desktop playthrough screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const shot = async (path: string) => { await page.evaluate(() => Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(() => null); }))); await page.screenshot({ path, fullPage: true }); };
  await page.clock.install({ time: new Date(2026, 10, 28, 20, 0) });
  await playDay1(page, { name: 'Sam' });
  await shot('test-results/stage2-0-stage1-end-desktop.png');
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await page.locator('.attachment').click();
  await shot('test-results/stage2-1-brief-desktop.png');
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(3000);
  await page.locator('.mail').first().getByRole('button', { name: 'I chose you' }).click();
  await page.clock.runFor(1500);
  await shot('test-results/stage2-2-messages-desktop.png');
  await page.getByRole('button', { name: 'Continue' }).click();
  await shot('test-results/stage2-3-timetable-desktop.png');
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  await bed(page, 'C-03').click(); // pick up C-03's occupant and give the bed to Ellery
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-03').click();
  await shot('test-results/stage2-4-board-desktop.png');
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
  await shot('test-results/stage2-5-sting-desktop.png');
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await shot('test-results/stage2-6-end-desktop.png');
  await away(page, 13 * 3600_000);
  await heading(page, 'Overnight');
  await shot('test-results/stage2-7-epilogue-desktop.png');
});

test('on a phone, selecting someone keeps the beds in place and pins their record to the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  await card(page, 'A. Moreau').click(); await bed(page, 'C-01').click(); // C-02 is now the first empty bed
  const bedsTop = () => page.locator('#beds-title').evaluate(el => el.getBoundingClientRect().top + scrollY);
  const before = await bedsTop();
  await card(page, 'K. Mbeki').scrollIntoViewIfNeeded();
  await card(page, 'K. Mbeki').click();
  expect(await bedsTop()).toBe(before);
  const tray = page.locator('.record.active');
  await expect(tray).toContainText("Can I bring my mother's chair? It folds.");
  const box = (await tray.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(844);
  expect(box.height).toBeLessThanOrEqual(844 * 0.45 + 1);
  await tray.getByRole('button', { name: 'Choose a bed' }).click();
  await expect(bed(page, 'C-02')).toBeFocused();
  const target = (await bed(page, 'C-02').boundingBox())!;
  const trayNow = (await tray.boundingBox())!;
  expect(target.y + target.height).toBeLessThanOrEqual(trayNow.y); // not hidden behind the tray
  await page.keyboard.press('Enter');
  await expect(bed(page, 'C-02')).toContainText('K. Mbeki');
  await expect(page.locator('.record.active')).toHaveCount(0);
  await card(page, 'R. Ellery').click();
  await page.locator('.record').getByRole('button', { name: 'Deselect' }).click();
  await expect(card(page, 'R. Ellery')).toHaveAttribute('aria-pressed', 'false');
  await expect(card(page, 'R. Ellery')).toBeFocused();
  await expect(page.getByText('Select an applicant to see their record.')).toBeVisible();
});

// ---- Prototype 12: the clarity pass -------------------------------------------------------------------------

for (const [path, first] of [['/?t=stage2', 'R. Ellery notified: no place.'], ['/?t=stage2-declined', 'Your application was returned to the pool.']]) {
  test(`the briefing opens with what the player has already seen: Since your application (${path})`, async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
    await page.goto(path);
    const recap = page.getByRole('region', { name: 'Since your application' });
    await expect(recap.getByRole('listitem')).toHaveText([first, 'Intake 15 departure brought forward to 23:40.']);
  });
}

test('playtest switches leave nothing unread', async ({ page }) => {
  await page.goto('/?t=stage2');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  await page.goto('/?t=epilogue');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
});

test('the departure card is reached and passed by keyboard, and survives a reload', async ({ page }) => {
  await playDay1(page, { stopAtCard: true });
  await page.reload();
  const go = page.getByRole('button', { name: 'Continue', exact: true });
  await go.focus();
  await expect(go).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cliffhanger')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Begin Assignment 2' })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Begin Assignment 2' })).toBeVisible();
});

test('on a phone the status row counts beds as they are placed, and Withdraw stays visible under it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  await expect(page.locator('#status-row .status-text')).toHaveText('Assignment 2 · Allocation · 0 / 29');
  await expect(page.locator('.status-withdraw').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await card(page, 'A. Moreau').click();
  await bed(page, 'C-01').click();
  await expect(page.locator('#status-row .status-text')).toHaveText('Assignment 2 · Allocation · 1 / 29');
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(page.locator('#details .steps li[aria-current="step"]')).toHaveText(/Allocation/);
  await expect(page.locator('#details .online')).toHaveText('Coordinators online: 2');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/stage2-details-mobile.png', fullPage: true });
});
