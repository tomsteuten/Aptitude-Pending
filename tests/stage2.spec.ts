import { test, expect, type Page } from '@playwright/test';
/** Past Stage 2's messages: Continue while the applicant is typing delivers their message first; the next press continues. */
async function pastMessages(page: Page) {
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
}

// One evening in stages, Stage 2 and the epilogue (prototype 10). Wording in docs/stage-2.md.
const key = 'aptitude-pending:v36';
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
  if (opts.name) await page.getByRole('textbox', { name: /^First name/ }).fill(opts.name);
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
  for (const id of ['m1', 'news', 'm2', 'm3']) {
    if (id === 'news') { await answer('In writing'); continue; }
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
/** The card announcing the departure move, at the end of a stage. Phase 6: it has no Continue; what follows shows with it. */
async function continueDeparture(page: Page) {
  await expect(page.getByRole('heading', { name: "Intake 15's departure has been brought forward." })).toBeVisible();
  await expect(page.locator('#dep-card .actions')).toHaveCount(0);
}

/** From the briefing (via ?t=stage2) to the allocation board. */
async function toBoard(page: Page, url = '/?t=stage2') {
  await page.goto(url);
  await heading(page, 'Intake 15 orientation');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await heading(page, 'Bed allocation');
}
/** Submit and approve the allocation. */
async function finish(page: Page) {
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.getByRole('button', { name: 'Approve allocation' }).click();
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
  // Until Item 03 the header is the posting's closing time: a real job ad doesn't mention a coach.
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Applications close 23:59 (your time).');
  await expect(departure(page).locator('.dep-long').first()).toHaveText('Applications close');
  await expect(departureTime(page)).toHaveText('23:59');
  await expect(page.locator('aside')).not.toContainText('departure');
  await page.clock.runFor(10 * 60_000); // time passing changes nothing
  await expect(departureTime(page)).toHaveText('23:59');
  await expect(departure(page).locator('del')).toHaveCount(0);
  await expect(departure(page)).not.toContainText('coach');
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
  await pastMessages(page);
  await expect(page.getByRole('row', { name: /Intake 15 .*Today, 23:40 .*Boarding list pending allocation/ })).toBeVisible();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(page.locator('#dep-card')).toContainText('23:40');
  await expect(page.locator('#dep-card strong')).toHaveText('22:55');
  await expect(departure(page).locator('del')).toHaveText('23:40');
  await expect(departureTime(page)).toHaveText('22:55');
  await expect(feed(page).locator('strong').first()).toHaveText('Intake 15 departure: 23:40 → 22:55.');
  await continueDeparture(page);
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
  await pastMessages(page);
  await page.getByRole('button', { name: /Site record · Departure point · uploaded by Transport/ }).click();
  await expect(page.getByRole('img', { name: /white coach.*destination board is blank/ })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await expect(page.getByRole('button', { name: /Site record · Block C · uploaded by Accommodation/ })).toBeVisible();
});

// ---- Messages --------------------------------------------------------------------------------------------

test('the one Item 03 person still here writes, quoting the record; the other\'s thread is a delivery report', async ({ page }) => {
  await page.goto('/?t=stage2'); // Stage 1 chose M. Haddad, recorded J. Okonkwo: J. Okonkwo boarded Intake 14, M. Haddad is still here
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Messages');
  await expect(page.getByText('One applicant has written to the Intake 15 coordinator.')).toBeVisible();
  const mails = page.locator('.mail');
  await expect(mails).toHaveCount(2);
  await expect(page.getByText('K. Mbeki', { exact: false })).toHaveCount(0);
  const first = mails.first();
  await expect(first).toContainText('M. Haddad');
  await expect(first).toContainText('I was told you chose J. Okonkwo for Intake 14. I have two children. Is there room for us in Intake 15? The phones keep cutting out here. Is it the same where you are?');
  await expect(first.locator('.quoted-record')).toContainText('Item 03 record');
  await expect(first.locator('.quoted-record')).toContainText('Selected: M. Haddad (not recorded)');
  await expect(first.locator('.quoted-record')).toContainText('Recorded: J. Okonkwo');
  await expect(first.locator('.quoted-record svg.signature')).toHaveCount(1);
  // J. Okonkwo is gone: the copy of the record sent to them was never delivered. No typing, no Seen, no reply.
  const gone = mails.nth(1);
  await expect(gone).toHaveClass(/gone/);
  await expect(gone.locator('.mail-from')).toContainText('J. Okonkwo');
  await expect(gone.locator('.mail-from')).toContainText('Intake 14');
  await expect(gone.locator('.quoted-record')).toContainText('Selected: M. Haddad (not recorded)');
  await expect(gone.locator('.quoted-record')).toContainText('Recorded: J. Okonkwo');
  await expect(gone.locator('.report-title')).toHaveText('Not delivered');
  await expect(gone.locator('.report-rows li')).toHaveText([/^\d{2}:\d{2} · Sent\. The network did not respond\.$/, /^\d{2}:\d{2} · Retried\. Number not connected\.$/]);
  await expect(gone.getByRole('button')).toHaveText(['Try again']);
  await expect(gone).not.toContainText('Seen');
  await expect(gone.locator('.portrait.out')).toHaveCount(0); // solid: they had a place
  await first.getByRole('button', { name: 'I chose you' }).focus();
  await page.keyboard.press('Enter');
  await expect(first.locator('.reply.mine')).toHaveText('You: “I chose you.”');
  const noted = first.locator('[id^="noted-"]');
  await expect(noted).toHaveText(/^Reply recorded · \d{2}:\d{2}: “Your enquiry has been noted\.”$/);
  await expect(noted).toBeFocused();
  await expect(feed(page)).toContainText('M. Haddad: enquiry noted.');
  // Then the applicant types, and answers back; focus stays where it was.
  await expect(first).toContainText('M. Haddad is typing…');
  await expect(first.locator('.reply.back')).toHaveText(/^M\. Haddad · \d{2}:\d{2}: “That isn't what the record says\. It has your signature on it\.”$/);
  await expect(noted).toBeFocused();
  await expect(page.locator('#announce')).toHaveText('M. Haddad has replied.');
  await expect(feed(page)).not.toContainText('signature on it'); // lines back are not logged
  await expect(feed(page)).not.toContainText('J. Okonkwo: enquiry noted.');
  await page.reload();
  await expect(first.getByRole('button', { name: 'I chose you' })).toHaveCount(0);
  await expect(first.locator('.reply.mine')).toHaveText('You: “I chose you.”');
  await expect(first.locator('.reply.back')).toContainText("That isn't what the record says.");
  await expect(gone.locator('.report-title')).toHaveText('Not delivered');
  // The message that arrived is in the bell, and the one that could not be delivered, both read.
  await page.getByRole('button', { name: /^Notifications/ }).click();
  await expect(page.locator('#bell-panel')).toContainText('Message from M. Haddad');
  await expect(page.locator('#bell-panel li').filter({ hasText: 'J. Okonkwo' })).toContainText(/^\s*Message not delivered\s*J\. Okonkwo/);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(feed(page)).not.toContainText('on your behalf');
});

test('the person the player chose is the one still here; after Neither, M. Haddad is', async ({ page }) => {
  await playDay1(page, { choice: 'J. Okonkwo' }); // recorded: M. Haddad, who boarded Intake 14
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  const first = page.locator('.mail').first();
  await expect(first).toContainText('J. Okonkwo');
  await expect(first).toContainText("I was told you chose M. Haddad. That's fair, M. Haddad has children. Am I on the list for Intake 15? The phones keep cutting out here. Is it the same where you are?");
  await expect(first.locator('.quoted-record')).toContainText('Selected: J. Okonkwo (not recorded)');
  await expect(first.locator('.quoted-record')).toContainText('Recorded: M. Haddad');
  await first.getByRole('button', { name: "I didn't choose you" }).click();
  await expect(first.locator('.reply.back')).toContainText("“I understand. I'd still like a bed tonight.”");
  await expect(page.locator('.mail.gone .mail-from')).toContainText('M. Haddad');
  // Phase 6d: M. Haddad's copy is the one not delivered.
  await expect(page.locator('.mail.gone .report-rows li').last()).toContainText('Retried. Number not connected.');
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel li').filter({ hasText: 'Message not delivered' })).toContainText('M. Haddad');
});

test('after Neither, J. Okonkwo is recorded and M. Haddad writes', async ({ page }) => {
  await playDay1(page, { choice: 'Neither, until more information is available' });
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('.mail').first()).toContainText('I was told you chose J. Okonkwo for Intake 14.');
  await expect(page.locator('.mail.gone .mail-from')).toContainText('J. Okonkwo');
});

// ---- Timetable ------------------------------------------------------------------------------------------

test('the timetable shows tonight\'s departures, and a hidden manifest note', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 20, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await heading(page, 'Transport timetable');
  await expect(page.getByText('Places are seats.', { exact: false })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Departure' })).toBeVisible();
  await expect(page.getByRole('row', { name: /Intake 13 .*Sat 21 Nov, 05:40 .*Departed/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Intake 14 .*Today, 20:00 .*Departed · 30 boarded/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Intake 15 .*Today, 23:40 .*Boarding list pending allocation/ })).toBeVisible();
  await expect(page.locator('td.manifest').first()).toBeHidden();
  await expect(page.locator('td.manifest').first()).toHaveText('01');
});

// ---- The board ------------------------------------------------------------------------------------------

test('the board opens filled by the criterion, with R. Ellery left over; nothing is logged for it', async ({ page }) => {
  await toBoard(page);
  await expect(page.getByText('Your criterion has filled the board: Order of application (your Item 05). Change any placement before you submit: select an applicant, then a bed. You can also drag them, or select a placed applicant\'s bed to pick them up.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Unallocated (1)' })).toBeVisible();
  await expect(page.locator('.pool .card')).toHaveCount(1);
  await expect(card(page, 'R. Ellery')).toBeVisible();
  await expect(page.locator('#progress')).toContainText('29 / 29');
  await expect(bed(page, 'C-01')).toContainText('A. Moreau');
  await expect(bed(page, 'C-13')).toContainText('G. Whitlock');
  await expect(bed(page, 'C-14')).toContainText('I. Szabo');
  await expect(bed(page, 'C-29')).toContainText('K. Mbeki');
  // The Item 03 people are not on Intake 15 (v2).
  await expect(page.locator('#board-region')).not.toContainText('Haddad');
  await expect(page.locator('#board-region')).not.toContainText('Okonkwo');
  await expect(page.locator('.bed.reserved')).toContainText('Reserved · Candidate 0418 · You');
  await expect(feed(page)).not.toContainText('allocated by criterion');
  await expect(feed(page)).not.toContainText('Auto');
});

test('the board: pick up, select then place, records, and reload', async ({ page }) => {
  await toBoard(page);
  await expect(page.getByText('Select an applicant to see their record.')).toBeVisible();
  await bed(page, 'C-04').click(); // pick up
  await expect(bed(page, 'C-04')).toContainText('Empty');
  await expect(card(page, 'T. Lindqvist')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#announce')).toHaveText('T. Lindqvist picked up from C-04. Choose a bed.');
  await expect(page.locator('.record')).toContainText('4 of 30');
  await expect(page.getByRole('heading', { name: 'Unallocated (2)' })).toBeVisible();
  await expect(page.locator('#progress')).toContainText('28 / 29');
  await page.reload();
  await expect(bed(page, 'C-04')).toContainText('Empty');
  await expect(card(page, 'T. Lindqvist')).toHaveAttribute('aria-pressed', 'false');
  await card(page, 'T. Lindqvist').click();
  await expect(card(page, 'T. Lindqvist')).toHaveAttribute('aria-pressed', 'true');
  await card(page, 'T. Lindqvist').click(); // deselect
  await expect(card(page, 'T. Lindqvist')).toHaveAttribute('aria-pressed', 'false');
  await card(page, 'T. Lindqvist').click();
  await bed(page, 'C-04').click();
  await expect(bed(page, 'C-04')).toContainText('T. Lindqvist');
  await expect(page.locator('#announce')).toHaveText('T. Lindqvist placed in C-04.');
  await expect(page.getByRole('heading', { name: 'Unallocated (1)' })).toBeVisible();
  // Placing on a taken bed returns its occupant.
  await bed(page, 'C-01').click(); // A. Moreau picked up
  await bed(page, 'C-02').click();
  await expect(page.locator('#announce')).toHaveText('A. Moreau placed in C-02. L. Brennan returned to Unallocated.');
  await expect(card(page, 'L. Brennan')).toBeVisible();
  await expect(bed(page, 'C-01')).toContainText('Empty');
});

test("Ellery's record carries a note, and viewing it is logged", async ({ page }) => {
  await toBoard(page);
  await expect(card(page, 'R. Ellery')).toContainText('Note');
  await card(page, 'R. Ellery').click();
  await expect(page.locator('.record')).toContainText('R. Ellery · Candidate 0291');
  await expect(page.locator('.record')).toContainText('30 of 30');
  await expect(page.locator('.record')).toContainText("Your rule leaves me over. Whatever you send goes out in your name. In Intake 13 my sister had a place. We haven't heard from her since.");
  await expect(feed(page)).toContainText('R. Ellery (0291): record viewed by Coordinator 0418.');
});

test('Clear board empties it, and Auto-allocate puts the criterion back, without a log line', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: 'Clear board' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (30)' })).toBeVisible();
  await expect(page.locator('#progress')).toContainText('0 / 29');
  await page.getByRole('button', { name: 'Auto-allocate by criterion: Order of application' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (1)' })).toBeVisible();
  await expect(card(page, 'R. Ellery')).toBeVisible();
  await expect(feed(page)).not.toContainText('Beds allocated by criterion');
  await expect(page.locator('#progress')).toContainText('29 / 29');
});

test('cards can be dragged onto beds and back', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1400 }); // source and target both in view: scrolling mid-drag cancels it
  await toBoard(page);
  await bed(page, 'C-02').dragTo(page.locator('.pool'));
  await expect(bed(page, 'C-02')).toContainText('Empty');
  await expect(card(page, 'L. Brennan')).toBeVisible();
  await card(page, 'L. Brennan').dragTo(bed(page, 'C-02'));
  await expect(bed(page, 'C-02')).toContainText('L. Brennan');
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
  await page.getByRole('button', { name: 'Approve allocation' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#approved-notice')).toBeFocused();
});

// ---- The sting ------------------------------------------------------------------------------------------

test('the sting: the allocation is recorded exactly as submitted, and the player approves it in their own name', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await toBoard(page);
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  await bed(page, 'C-03').click(); // pick up C-03's occupant; their bed goes to Ellery
  const out = (await page.locator('.record .person strong').textContent())!;
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-03').click();
  await expect(page.getByText('Empty beds stay empty. Anyone without a bed is notified: no place when you approve the allocation.')).toBeVisible();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await heading(page, 'Allocation submitted');
  await expect(page.locator('#approval')).toHaveText('Awaiting your approval');
  const tracker = page.getByRole('region', { name: 'Approval' });
  await expect(tracker.locator('[aria-current="step"]')).toContainText('Under review');
  await expect(tracker.locator('.reviewer')).toContainText('Reviewer: Coordinator 0418 · You');
  await expect(tracker.locator('.sign-tag')).toHaveText('Sign here');
  await expect(page.locator('main')).toContainText('Recorded as submitted.');
  const table = page.getByRole('table', { name: 'Intake 15 · Block C' });
  await expect(table.getByRole('columnheader')).toHaveText(['Bed', 'Recorded allocation']);
  await expect(table.getByRole('row', { name: 'C-03 R. Ellery' })).toBeVisible();
  await expect(page.getByText('Your allocation')).toHaveCount(0);
  await expect(page.locator('main del')).toHaveCount(0); // nothing differs
  const notPlaced = page.getByRole('region', { name: 'Not placed (1)' });
  await expect(notPlaced.locator('strong')).toHaveText([out]);
  await expect(notPlaced.locator('.portrait.out')).toHaveCount(0); // not yet
  await expect(notPlaced).toContainText('Approving this allocation notifies each of them: no place.');
  await expect(page.getByRole('button', { name: 'Approve allocation' })).toHaveAccessibleDescription('Approved in your name, with your signature.');
  await expect(feed(page)).not.toContainText('approved allocation');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  // Nothing advances on its own.
  await page.clock.runFor(60_000);
  await expect(page.locator('#approval')).toHaveText('Awaiting your approval');
  await page.reload();
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(page.locator('#approved-notice')).toHaveText('Approved · 19:01 · Coordinator 0418');
  await expect(page.locator('#approval')).toHaveText('Approved · 19:01 · Coordinator 0418');
  await expect(tracker.locator('[aria-current="step"]')).toContainText('Approved');
  await expect(tracker.locator('.sign-tag.filled svg.signature')).toHaveCount(1);
  await expect(notPlaced.locator('.portrait.out')).toHaveCount(1); // outlined means out
  await expect(notPlaced).toContainText('notified: no place · 19:01');
  await expect(feed(page).locator('strong')).toContainText([`${out} notified: no place.`, 'Coordinator 0418 approved allocation.']); // newest first
  await expect(feed(page)).not.toContainText('(auto)');
  await expect(page.locator('#dep-card strong')).toHaveText('22:55');
  await continueDeparture(page);
  await expect(page.getByText('Assignment 3 begins now.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin Assignment 3' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Approve allocation' })).toHaveCount(0);
  await expect(page.locator('#approved-notice')).toBeVisible();
});

test('auto-allocating is recorded as submitted, and the player approves leaving R. Ellery over', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await expect(page.locator('main')).toContainText('Recorded as submitted.');
  await expect(page.getByRole('region', { name: 'Not placed (1)' }).locator('strong')).toHaveText(['R. Ellery']);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(feed(page).locator('strong')).toContainText(['R. Ellery notified: no place.']);
});

test('a bed left empty stays empty, and everyone without a bed is shown and notified', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: 'Clear board' }).click();
  await card(page, 'K. Mbeki').click(); await bed(page, 'C-01').click();
  await card(page, 'L. Brennan').click(); await bed(page, 'C-02').click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  const table = page.getByRole('table', { name: 'Intake 15 · Block C' });
  await expect(table.getByRole('row', { name: 'C-01 K. Mbeki' })).toBeVisible();
  await expect(table.getByRole('row', { name: 'C-03 Empty' })).toBeVisible();
  await expect(page.locator('#progress')).toContainText('2 / 29');
  const notPlaced = page.getByRole('region', { name: 'Not placed (28)' });
  await expect(notPlaced.locator('.person-row')).toHaveCount(28);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(notPlaced.locator('.portrait.out')).toHaveCount(28);
  await expect(feed(page).locator('strong')).toContainText(['28 applicants notified: no place.']);
});

test('giving R. Ellery a bed sticks: Stage 3 and the next morning say so', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 20, 0) });
  await toBoard(page);
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  await bed(page, 'C-03').click();
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-03').click();
  await finish(page); // submitted at once, before Coordinator 0347 can move Ellery
  await page.getByRole('button', { name: 'Begin Assignment 3' }).click();
  await expect(page.getByRole('region', { name: 'Since your last assignment' })).toContainText('Coordinator 0418 approved allocation.');
  await page.getByRole('button', { name: 'Begin' }).click();
  const ellery = page.getByRole('article', { name: /^Candidate 0291/ });
  await ellery.getByRole('button', { name: 'Open record' }).click();
  await expect(ellery).toContainText('Applicant · Intake 15 · allocated: C-03');
  await expect(ellery).not.toContainText('notified: no place');
  await page.getByRole('button', { name: 'Continue to record check' }).click();
  await expect(page.getByRole('article', { name: 'Candidate 0291 · R. Ellery' })).toContainText('Applicant · Intake 15 · allocated: C-03');
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(page.getByRole('article', { name: 'Candidate 0418' }).locator('.contact')).toContainText('Allocated bed C-03 (Assignment 2)');
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await page.getByRole('button', { name: 'Open final allocation' }).click();
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Open it' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
  // 28 of the 29 beds went; Ellery did not take theirs; the player kept bed C-30 in reserve and stayed (v2).
  await expect(page.locator('main')).toContainText('It was held for the boarding list. 28 boarded. Bed C-30 stayed reserved for the coordinator.');
  await expect(page.locator('#ellery-message q')).toHaveText("You put me on it. I didn't go. Neither did you. 0419 took over at six.");
  await expect(feed(page)).toContainText('Intake 15 departed 05:40 · 28 boarded.');
});

test('Continue while an applicant is typing a line back delivers it first; the next press continues', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click(); // the message arrives
  await page.locator('.mail').first().getByRole('button', { name: 'I chose you' }).click(); // M. Haddad, still here
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Messages');
  await expect(page.locator('.reply.back')).toHaveText(/^M\. Haddad · 19:00: “That isn't what the record says\. It has your signature on it\.”$/);
  await expect(page.locator('.reply.back')).toBeFocused();
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Transport timetable');
});

test('Stage 2 can be replayed; the earlier attempt stays in the log and departure moves only once', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await toBoard(page);
  await finish(page);
  await page.getByRole('button', { name: 'Replay Assignment 2 from its start' }).click();
  await heading(page, 'Intake 15 orientation');
  await expect(feed(page)).toContainText('Assignment 2 restarted. Previous allocation kept.');
  await expect(feed(page)).toContainText('Coordinator 0418 approved allocation.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.getByRole('button', { name: 'I chose you' })).toHaveCount(1);
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (1)' })).toBeVisible(); // filled again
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

// ---- Saves and layout ---------------------------------------------------------------------------------------

test('invalid Stage 2 saves start fresh', async ({ page }) => {
  await toBoard(page);
  const saved = await page.evaluate(k => localStorage.getItem(k)!, key);
  const v = JSON.parse(saved);
  for (const broken of [
    { ...v, board: [0, 0, ...v.board.slice(2)] }, // the same person in two beds
    { ...v, board: v.board.slice(1) }, // wrong number of beds
    { ...v, screen: 's2-end' }, // not submitted
    { ...v, events: [...v.events, { type: 'answered', at: Date.now(), from: 0 }] }, // a line back with no reply
    { ...v, events: [...v.events, { type: 'acknowledged', at: Date.now() }] }, // a removed event
    { ...v, events: [...v.events, { type: 'delivered', at: Date.now(), from: 1 }] }, // a message from J. Okonkwo, who boarded Intake 14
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
  await page.clock.runFor(3000); // the applicant types, then writes
  await page.locator('.mail').first().getByRole('button', { name: 'I chose you' }).click();
  await page.clock.runFor(1500);
  await fits('messages');
  await page.getByRole('button', { name: 'Continue' }).click();
  await fits('timetable');
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-01').click();
  await card(page, 'A. Moreau').click();
  await fits('board');
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await fits('sting');
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await fits('approved');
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
  await shot('test-results/stage2-4a-board-filled-desktop.png');
  await bed(page, 'C-03').click(); // pick up C-03's occupant and give the bed to Ellery
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-03').click();
  await shot('test-results/stage2-4-board-desktop.png');
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await shot('test-results/stage2-5-sting-desktop.png');
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await shot('test-results/stage2-5b-approved-desktop.png');
});

test('on a phone, selecting someone keeps the beds in place and pins their record to the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  // The board opens filled: take K. Mbeki and L. Brennan out, so C-02 is the first empty bed.
  for (const b of ['C-29', 'C-02']) { await bed(page, b).click(); await page.locator('.record').getByRole('button', { name: 'Deselect' }).click(); }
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

test('the departure card comes with Begin: one press leaves the stage, by keyboard, and it survives a reload', async ({ page }) => {
  await playDay1(page, { stopAtCard: true });
  await page.reload();
  // Phase 6: the card has no Continue of its own.
  await expect(page.locator('#dep-card')).toContainText("Intake 15's departure has been brought forward.");
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toHaveCount(0);
  const begin = page.getByRole('button', { name: 'Begin Assignment 2' });
  await begin.focus();
  await expect(begin).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Intake 15 orientation', level: 1 })).toBeVisible();
});

test('on a phone the status row counts beds as they are placed, and Withdraw is in Details', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  await expect(page.locator('#status-row .status-text')).toHaveText('Assignment 2 · Allocation · 29 / 29');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeHidden();
  await bed(page, 'C-01').click(); // picked up
  await expect(page.locator('#status-row .status-text')).toHaveText('Assignment 2 · Allocation · 28 / 29');
  await bed(page, 'C-01').click(); // put back
  await expect(page.locator('#status-row .status-text')).toHaveText('Assignment 2 · Allocation · 29 / 29');
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(page.locator('#details .steps li[aria-current="step"]')).toHaveText(/Allocation/);
  await expect(page.locator('#details .online')).toHaveText('Coordinators online: 2');
  await expect(page.locator('#details').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/stage2-details-mobile.png', fullPage: true });
});

// ---- Prototype 15: review polish -------------------------------------------------------------------------

test('Continue while the applicant is typing delivers their message first; the next press continues', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('.mail.typing')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Messages');
  await expect(page.locator('.mail.typing')).toHaveCount(0);
  await expect(page.locator('.mail .said')).toHaveCount(1);
  await expect(page.locator('.inbox .mail').first()).toBeFocused();
  await expect(page.locator('#announce')).toHaveText('Their message has arrived.');
  await expect(page.getByRole('button', { name: 'I chose you' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Continue' }).click(); // replies stay optional
  await heading(page, 'Transport timetable');
});

test('Auto-allocate says it replaces placements', async ({ page }) => {
  await toBoard(page);
  await expect(page.getByRole('button', { name: /Auto-allocate/ })).toHaveAccessibleDescription("Auto-allocate puts your criterion's allocation back, replacing your changes.");
});

// ---- v2 phase 6d: the signs of the Interruption ------------------------------------------------------------

const hhmmAt = (ms: number) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
/** Item 03's time and Intake 14's departure, from the save. */
async function stage2Times(page: Page) {
  const s = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), key) as { events: { type: string; at: number; item?: string }[] };
  const sent = s.events.find(e => e.type === 'applied' && e.item === 'choice')!.at;
  const stage = s.events.find(e => e.type === 'stage')!.at;
  return { sent: hhmmAt(sent), departed: hhmmAt(Math.min(sent + 4 * 60_000, stage)) };
}

test('phase 6d: the undelivered thread is a delivery report, and Try again adds a row by keyboard, kept after a reload', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 22, 13) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(1700);
  const { sent, departed } = await stage2Times(page);
  // M. Haddad's message: sent when Intake 14 left, delivered when it appeared.
  await expect(page.locator('.mail:not(.gone) > .mail-body > .receipt')).toHaveText(`Sent ${departed} · Delivered 22:13 · Seen`);
  const gone = page.locator('.mail.gone');
  await expect(gone.getByRole('heading', { name: 'Not delivered' })).toBeVisible();
  const rows = gone.locator('.report-rows li');
  await expect(rows).toHaveText([`${sent} · Sent. The network did not respond.`, `${departed} · Retried. Number not connected.`]);
  const retry = gone.locator('#retry');
  await expect(retry).toHaveText('Try again');
  await retry.focus();
  await page.keyboard.press('Enter');
  await expect(retry).toHaveText('Sending…');
  await page.keyboard.press('Enter'); // ignored while sending
  await page.clock.runFor(2100);
  await expect(rows).toHaveCount(3);
  await expect(rows.last()).toHaveText(/^22:1\d · Retried\. Number not connected\.$/);
  await expect(retry).toHaveText('Try again');
  await expect(retry).toBeFocused();
  await expect(page.locator('#announce')).toHaveText(/^Retried 22:1\d\. Number not connected\.$/);
  await page.keyboard.press('Enter');
  await page.clock.runFor(2100);
  await expect(rows).toHaveCount(4);
  await expect(feed(page)).not.toContainText('Retried'); // nothing is logged
  await expect(feed(page)).not.toContainText('not connected');
  await page.reload();
  await expect(page.locator('.mail.gone .report-rows li')).toHaveCount(4);
  // The bell lists it, already read, without a toast.
  await expect(page.locator('.toast', { hasText: 'not delivered' })).toHaveCount(0);
  await page.locator('#bell').click();
  const item = page.locator('#bell-panel li').filter({ hasText: 'Message not delivered' });
  await expect(item).toContainText('J. Okonkwo');
  await expect(item).not.toContainText('Unread');
});

test('phase 6d: the delivery report fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  const retry = page.locator('.mail.gone').getByRole('button', { name: 'Try again' });
  await retry.scrollIntoViewIfNeeded();
  await expect(retry).toBeVisible();
  expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('phase 6d: applicants note the failures in their own words; every record lists Colesworths Plus household data', async ({ page }) => {
  await toBoard(page);
  await bed(page, 'C-12').click(); // F. Kaur, picked up
  const rec = page.locator('section.record');
  await expect(rec).toContainText('F. Kaur');
  await expect(rec.locator('dl')).toContainText('Household dataColesworths Plus');
  await expect(rec.locator('.additional')).toHaveText("Please write to me. My phone hasn't worked since this afternoon.");
  // The field sits after Dependants listed.
  await expect(rec.locator('dt')).toHaveText(['Rank under your criterion', 'Dependants listed', 'Household data', 'Additional information']);
  await rec.getByRole('button', { name: 'Deselect' }).click();
  await card(page, 'F. Kaur').click();
  await bed(page, 'C-12').click();
  await bed(page, 'C-19').click(); // Y. Tanaka
  await expect(rec.locator('.additional')).toHaveText('Colesworths cancelled my delivery. Will there be food on the coach?');
  await card(page, 'R. Ellery').click();
  await expect(rec.locator('dl')).toContainText('Household dataColesworths Plus');
});

test('phase 6d: Choose a bed highlights the beds it points at, and still moves focus', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 21, 0) });
  await toBoard(page);
  await card(page, 'R. Ellery').click(); // every bed is full: all of them answer
  await page.getByRole('button', { name: 'Choose a bed ↓' }).click();
  await expect(page.locator('.bed.beckon')).toHaveCount(29);
  await expect(bed(page, 'C-01')).toBeFocused();
  await page.clock.runFor(1700);
  await expect(page.locator('.bed.beckon')).toHaveCount(0);
  // With an empty bed, only it answers; under reduced motion it shows without animating.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Deselect' }).click();
  await bed(page, 'C-05').click(); // picked up: C-05 is empty
  await page.getByRole('button', { name: 'Choose a bed ↓' }).click();
  await expect(page.locator('.bed.beckon')).toHaveCount(1);
  await expect(bed(page, 'C-05')).toBeFocused();
  expect(await page.locator('.bed.beckon').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});

test('phase 6d: the timetable says the departure boards are not in use', async ({ page }) => {
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await heading(page, 'Transport timetable');
  await expect(page.getByText('Departure boards are not in use. Listen for announcements.')).toBeVisible();
});

test('phase 6d: the approval log names who it left over, in Stage 2, in Stage 3 and after a reload', async ({ page }) => {
  await toBoard(page);
  await bed(page, 'C-01').click(); // A. Moreau picked up
  await page.getByRole('button', { name: 'Deselect' }).click();
  await finish(page);
  const line = 'A. Moreau, R. Ellery notified: no place.';
  await expect(feed(page)).toContainText(line);
  await page.getByRole('button', { name: 'Begin Assignment 3' }).click();
  await heading(page, 'Night shift');
  await expect(feed(page)).toContainText(line);
  await expect(feed(page)).not.toContainText('30 applicants notified');
  await page.reload();
  await expect(feed(page)).toContainText(line);
  await expect(feed(page)).not.toContainText('30 applicants notified');
});
