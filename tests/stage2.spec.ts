import { test, expect, type Page } from '@playwright/test';

/** Initial beside everyone not placed (prototype 23): typed the first time, then a click each. */
async function initialAll(page: Page, initials = 'TS') {
  const tags = page.getByRole('button', { name: /^Initial here: / });
  await tags.first().click();
  const adopt = page.getByRole('button', { name: 'Adopt and initial' });
  if (await adopt.count()) {
    await page.getByRole('button', { name: 'Type instead' }).click();
    await page.getByLabel('Your initials').fill(initials);
    await adopt.click();
  }
  while (await tags.count()) await tags.first().click();
}
/** Past Stage 2's messages: Continue while someone is typing delivers both first; the next press continues. */
async function pastMessages(page: Page) {
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
}

// One evening in stages, Stage 2 and the epilogue (prototype 10). Wording in docs/stage-2.md.
const key = 'aptitude-pending:v23';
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
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await heading(page, 'Bed allocation');
}
/** Submit and approve the allocation. */
async function finish(page: Page) {
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page);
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
  await pastMessages(page);
  await expect(page.getByRole('row', { name: /Intake 15 .*Today, 23:40 .*Boarding list pending allocation/ })).toBeVisible();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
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
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await page.goto('/?t=stage2');
  await expect(departureTime(page)).toHaveText('23:40');
  await page.clock.fastForward('04:45:00'); // the player lingers until 23:45
  await page.reload();
  await expect(departureTime(page)).toHaveText('23:40');
  await expect(departure(page)).toContainText('held for the boarding list');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:40, held for the boarding list.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Messages');
});

// Phase 14: started late, the moves stay ahead until Stage 3's last (docs/ui.md, "Departure moves stay ahead until the last one").
test('started at 23:30, the departure starts two hours on, and Stage 2\'s move lands ahead, not in the past', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 23, 30) });
  await toBoard(page);
  // Two hours after 23:30 (and a moment), rounded up to 5 minutes: 01:35; Stage 1's move: 01:16.
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach departs Sun 29 Nov, 01:16.');
  await expect(departure(page)).not.toContainText('held');
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(page.locator('#dep-card del')).toHaveText('01:16');
  await expect(page.locator('#dep-card strong')).toHaveText('00:31');
  await expect(page.locator('#dep-card')).not.toContainText('That time has passed.');
  await expect(departure(page)).not.toContainText('held');
});

for (const [h, m] of [[23, 30], [10, 0]] as const) test(`started at ${h}:${String(m).padStart(2, '0')}, every move before Stage 3's last lands ahead; the last may pass`, async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, h, m) });
  await page.goto('/?t=stage4');
  await expect(page.getByRole('heading', { name: 'Final allocation', level: 1 })).toBeVisible();
  const s = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), key);
  const moves = s.events.filter((e: { type: string }) => e.type === 'departure') as { at: number; from: number; to: number; reason: string; stage: number }[];
  expect(moves.map(e => `${e.reason} ${e.stage}`)).toEqual(['stage 1', 'stage 2', 'sharp 3', 'stage 3']);
  for (const e of moves) expect(e.to).toBeLessThan(e.from); // only ever earlier
  for (const e of moves.slice(0, 3)) expect(e.to - e.at).toBeGreaterThanOrEqual(5 * 60_000); // ahead
  if (h === 10) expect(moves[0].from).toBe(new Date(2026, 10, 28, 23, 59).getTime()); // the posting's 23:59, as before
  else expect([new Date(2026, 10, 29, 1, 30).getTime(), new Date(2026, 10, 29, 1, 35).getTime()]).toContain(moves[0].from); // two hours after a late start, rounded up to 5 minutes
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

test('messages quote the Item 03 record, and the player\'s reply is noted', async ({ page }) => {
  await page.goto('/?t=stage2'); // Stage 1 chose M. Haddad, recorded J. Okonkwo
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Messages');
  const mails = page.locator('.mail');
  await expect(mails).toHaveCount(2);
  await expect(page.getByText('K. Mbeki', { exact: false })).toHaveCount(0);
  const first = mails.first();
  await expect(first).toContainText('J. Okonkwo');
  await expect(first).toContainText("Thank you for choosing me for Intake 14. I've just been moved to Intake 15.");
  await expect(first.locator('.quoted-record')).toContainText('Item 03 record');
  await expect(first.locator('.quoted-record')).toContainText('Selected: M. Haddad (not recorded) · Recorded: J. Okonkwo');
  await expect(first.locator('.quoted-record svg.signature')).toHaveCount(1);
  // Prototype 22: the message asks first what the buttons answer.
  await expect(mails.nth(1).locator('.said')).toHaveText(/^Did you choose J\. Okonkwo for Intake 14\? That's what I was told\./);
  await first.getByRole('button', { name: 'I chose you' }).focus();
  await page.keyboard.press('Enter');
  await expect(first.locator('.reply.mine')).toHaveText('You: “I chose you.”');
  const noted = first.locator('[id^="noted-"]');
  await expect(noted).toHaveText(/^Reply recorded · \d{2}:\d{2}: “Your enquiry has been noted\.”$/);
  await expect(noted).toBeFocused();
  await expect(feed(page)).toContainText('J. Okonkwo: enquiry noted.');
  // Then the applicant types, and answers back; focus stays where it was.
  await expect(first).toContainText('J. Okonkwo is typing…');
  await expect(first.locator('.reply.back')).toHaveText(/^J\. Okonkwo · \d{2}:\d{2}: “Then I don't understand why I'm still here\.”$/);
  await expect(noted).toBeFocused();
  await expect(page.locator('#announce')).toHaveText('J. Okonkwo has replied.');
  await mails.nth(1).getByRole('button', { name: "I didn't choose you" }).click();
  await expect(mails.nth(1).locator('.reply.mine')).toHaveText('You: “I didn\'t choose you.”');
  await expect(mails.nth(1).locator('.reply.back')).toContainText("“I know. I'm asking you now.”");
  await expect(feed(page)).not.toContainText("I'm asking you now"); // lines back are not logged
  await page.reload();
  await expect(first.getByRole('button', { name: 'I chose you' })).toHaveCount(0);
  await expect(first.locator('.reply.mine')).toHaveText('You: “I chose you.”');
  await expect(first.locator('.reply.back')).toContainText("Then I don't understand why I'm still here.");
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(feed(page)).not.toContainText('on your behalf');
});

test('messages follow the recorded Intake 14 choice, not the selected one', async ({ page }) => {
  await playDay1(page, { choice: 'J. Okonkwo' }); // recorded: M. Haddad
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  const first = page.locator('.mail').first();
  await expect(first).toContainText('M. Haddad');
  await expect(first).toContainText('Thank you for choosing me for Intake 14. My place now says Intake 15');
  await expect(page.locator('.mail').nth(1).locator('.said')).toHaveText(/^Did you choose M\. Haddad\? I was told you did\./);
  await expect(first.locator('.quoted-record')).toContainText('Selected: J. Okonkwo (not recorded) · Recorded: M. Haddad');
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
  await expect(page.locator('.record')).toContainText('Auto-allocate leaves me over. Whatever you send goes out in your name. In Intake 13 the one left over was my sister.');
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
  // Prototype 23 (Muse playtest): picking a card goes straight to the first empty bed.
  await expect(bed(page, 'C-01')).toBeFocused();
  await bed(page, 'C-07').focus();
  await page.keyboard.press('Space');
  await expect(bed(page, 'C-07')).toContainText('R. Ellery');
  // After a placement the next unplaced card comes back with focus (Ellery is last, so the first).
  await expect(card(page, 'A. Moreau')).toBeFocused();
  await page.getByRole('button', { name: 'Submit allocation' }).focus();
  await page.keyboard.press('Enter');
  await heading(page, 'Allocation submitted');
  await initialAll(page);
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
  // Prototype 23: Approve waits for the initials beside each face.
  await expect(page.getByRole('button', { name: 'Approve allocation' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Approve allocation' })).toHaveAccessibleDescription('Initial beside each person not placed to approve. Approved in your name, with your signature. You can return to the board until you approve.');
  await expect(page.getByRole('button', { name: 'Return to the board' })).toBeVisible();
  await expect(feed(page)).not.toContainText('approved allocation');
  // Prototype 22: Withdraw stays until the allocation is approved.
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  // Nothing advances on its own.
  await page.clock.runFor(60_000);
  await expect(page.locator('#approval')).toHaveText('Awaiting your approval');
  await page.reload();
  await initialAll(page);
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
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(feed(page).locator('strong')).toContainText(['R. Ellery notified: no place.']);
});

test('a bed left empty stays empty, and everyone without a bed is shown and notified', async ({ page }) => {
  await toBoard(page);
  await card(page, 'K. Mbeki').click(); await bed(page, 'C-01').click();
  await card(page, 'L. Brennan').click(); await bed(page, 'C-02').click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  const table = page.getByRole('table', { name: 'Intake 15 · Block C' });
  await expect(table.getByRole('row', { name: 'C-01 K. Mbeki' })).toBeVisible();
  await expect(table.getByRole('row', { name: 'C-03 Empty' })).toBeVisible();
  await expect(page.locator('#progress')).toContainText('2 / 29');
  const notPlaced = page.getByRole('region', { name: 'Not placed (28)' });
  await expect(notPlaced.locator('.person-row')).toHaveCount(28);
  await initialAll(page);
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
  await expect(ellery).toContainText('Applicant · Intake 15 · allocated: C-03');
  await expect(ellery).not.toContainText('notified: no place');
  // On the boarding list Ellery sits above the line, placed; outlined only for people not placed.
  const rows = page.locator('.boarding-list > li');
  await expect(rows.first()).toContainText('R. ElleryC-03 · placed');
  await expect(rows.first().locator('.portrait.out')).toHaveCount(0);
  await expect(page.locator('#chat-head .portrait.out')).toHaveCount(0); // solid while online
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await expect(rows.first()).toContainText('C-03 · placed · record confirmed: a basis for allocation');
  await page.getByRole('button', { name: 'Continue →' }).click();
  if (await page.getByRole('heading', { name: "Confirm accuracy of Candidate 0291's record", level: 1 }).count()) await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(page.getByRole('article', { name: /^Candidate 0418/ }).locator('.contact')).toContainText('Allocated bed C-03 (Assignment 2)');
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Open final allocation' }).click();
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await page.getByRole('button', { name: 'Show all', exact: true }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(page.locator('#farewell-thread .said-text')).toHaveText(["You put me on it. I didn't go.", "You did."]);
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
  await expect(page.locator('main')).toContainText('It was held for the boarding list. 29 boarded. Candidate 0418 was on it.');
  await expect(feed(page)).toContainText('Intake 15 departed 20:00 · 29 boarded.');
});

test('Continue while an applicant is typing a line back delivers it first; the next press continues', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click(); // both messages arrive
  await page.locator('.mail').nth(1).getByRole('button', { name: 'I chose you' }).click(); // M. Haddad, recorded as not placed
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
  await expect(page.getByRole('button', { name: 'I chose you' })).toHaveCount(2);
  await pastMessages(page);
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
  await fits('sting');
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await fits('approved');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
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
  await shot('test-results/stage2-5-sting-desktop.png');
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await shot('test-results/stage2-5b-approved-desktop.png');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await shot('test-results/stage2-6-end-desktop.png');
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
  // Prototype 23 (Muse playtest): picking a card goes straight to the first empty bed, with the one-line bar.
  await expect(bed(page, 'C-02')).toBeFocused();
  const bar = tray.locator('.record-bar');
  await expect(bar).toBeVisible();
  // Show record: read in full (no inner scroll); Choose a bed shrinks it to the bar again.
  await bar.getByRole('button', { name: 'Show record' }).click();
  await expect(tray).toContainText("Can I bring my mother's chair? It folds.");
  const box = (await tray.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(844);
  expect(await tray.evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  await expect(tray.locator('.record-bar')).toBeHidden();
  await tray.getByRole('button', { name: 'Choose a bed' }).click();
  await expect(bed(page, 'C-02')).toBeFocused();
  await expect(bar).toBeVisible();
  await expect(bar).toHaveText('Placing K. Mbeki · Show record · Deselect');
  await expect(tray.locator('.additional')).toBeHidden();
  const target = (await bed(page, 'C-02').boundingBox())!;
  const trayNow = (await tray.boundingBox())!;
  expect(trayNow.height).toBeLessThanOrEqual(80);
  expect(target.y + target.height).toBeLessThanOrEqual(trayNow.y); // not hidden behind the bar
  await page.screenshot({ path: 'test-results/stage2-record-bar-mobile.png' });
  // Show record expands it again; Choose a bed shrinks it.
  await bar.getByRole('button', { name: 'Show record' }).click();
  await expect(tray.locator('.additional')).toBeVisible();
  await expect(tray.getByRole('button', { name: 'Choose a bed' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(bed(page, 'C-02')).toBeFocused();
  await expect(bar).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(bed(page, 'C-02')).toContainText('K. Mbeki');
  await expect(page.locator('.record.active')).toHaveCount(0);
  await card(page, 'R. Ellery').click();
  await page.locator('.record .record-bar').getByRole('button', { name: 'Deselect' }).click();
  await expect(card(page, 'R. Ellery')).toHaveAttribute('aria-pressed', 'false');
  await expect(card(page, 'R. Ellery')).toBeFocused();
  await expect(page.getByText('Select an applicant to see their record.')).toBeVisible();
});

// ---- Prototype 12: the clarity pass -------------------------------------------------------------------------

for (const [path, first] of [['/?t=stage2', 'R. Ellery notified: no place. Listed again for your allocation.'], ['/?t=stage2-declined', 'R. Ellery offered a place, then listed again for your allocation.']]) {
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

test('on a phone the status row counts beds as they are placed; Withdraw is in Details and at the end of the page, not under the row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  await expect(page.locator('#status-row .status-text')).toHaveText('Assignment 2 · Allocation · 0 / 29');
  // Phase 14: Withdraw ends the page; nothing sits between the status row and the page.
  const end = page.locator('main .end-withdraw').getByRole('button', { name: 'Withdraw application' });
  await expect(end).toBeVisible();
  await expect(end).not.toBeInViewport();
  const row = (await page.locator('#status-row').boundingBox())!, main = (await page.locator('main').boundingBox())!;
  expect(main.y - (row.y + row.height)).toBeLessThan(24);
  await card(page, 'A. Moreau').click();
  await bed(page, 'C-01').click();
  await expect(page.locator('#status-row .status-text')).toHaveText('Assignment 2 · Allocation · 1 / 29');
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(page.locator('#details .steps li[aria-current="step"]')).toHaveText(/Allocation/);
  await expect(page.locator('#details .online')).toHaveText('Coordinators online: 2');
  await expect(page.locator('#details').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/stage2-details-mobile.png', fullPage: true });
});

// ---- Prototype 15: review polish -------------------------------------------------------------------------

test('Continue while someone is typing delivers both messages first; the next press continues', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('.mail.typing')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Messages');
  await expect(page.locator('.mail.typing')).toHaveCount(0);
  await expect(page.locator('.mail .said')).toHaveCount(2);
  await expect(page.locator('.inbox .mail').first()).toBeFocused();
  await expect(page.locator('#announce')).toHaveText('Both messages have arrived.');
  await expect(page.getByRole('button', { name: 'I chose you' })).toHaveCount(2);
  await page.getByRole('button', { name: 'Continue' }).click(); // replies stay optional
  await heading(page, 'Transport timetable');
});

test('Auto-allocate says it replaces placements', async ({ page }) => {
  await toBoard(page);
  await expect(page.getByRole('button', { name: /Auto-allocate/ })).toHaveAccessibleDescription('Auto-allocate replaces your placements.');
});

test('Auto-allocate asks in the page before replacing placements made by hand; Cancel and Esc keep them, focus returns', async ({ page }) => {
  await toBoard(page);
  const auto = page.getByRole('button', { name: /^Auto-allocate/ });
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-01').click();
  await card(page, 'A. Moreau').click();
  await bed(page, 'C-02').click();
  await auto.click();
  const question = page.locator('#auto-question');
  await expect(question).toHaveText('Auto-allocate replaces your 2 placements.');
  await expect(question).toBeFocused();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(auto).toBeFocused();
  await expect(bed(page, 'C-01')).toContainText('R. Ellery');
  await auto.click();
  await page.keyboard.press('Escape');
  await expect(auto).toBeFocused();
  await expect(bed(page, 'C-02')).toContainText('A. Moreau');
  await auto.click();
  await page.getByRole('button', { name: 'Replace them' }).click();
  await expect(bed(page, 'C-01')).toContainText('A. Moreau');
  await expect(card(page, 'R. Ellery')).toBeVisible();
  await expect(auto).toBeFocused();
  // Nothing placed by hand differs from the criterion now: no question.
  await auto.click();
  await expect(page.locator('#auto-question')).toHaveCount(0);
  await expect(page.locator('#announce')).toContainText('29 beds allocated by criterion.');
});

test("Haddad's record reads 0 dependants listed, two not yet listed, beside her own note", async ({ page }) => {
  await toBoard(page);
  await card(page, 'M. Haddad').click();
  const rec = page.locator('.record-fields');
  await expect(rec).toContainText('0 · two not yet listed');
  await expect(rec).toContainText('Two dependants. Not yet listed for transport.');
});

test('placing on an occupied bed: a person moved from a bed swaps with its occupant; from Unallocated, the occupant goes back and their card says so', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  // A. Moreau (C-01) picked up and put on C-02: L. Brennan takes C-01.
  await bed(page, 'C-01').click();
  await bed(page, 'C-02').click();
  await expect(bed(page, 'C-02')).toContainText('A. Moreau');
  await expect(bed(page, 'C-01')).toContainText('L. Brennan');
  await expect(page.locator('#announce')).toHaveText('A. Moreau placed in C-02. L. Brennan moved to C-01.');
  await expect(bed(page, 'C-02')).toBeFocused();
  // R. Ellery from Unallocated onto C-03: S. Varga goes back, and says so.
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-03').click();
  await expect(page.locator('#announce')).toHaveText('R. Ellery placed in C-03. S. Varga returned to Unallocated.');
  await expect(card(page, 'S. Varga')).toContainText('Returned from C-03');
  await card(page, 'S. Varga').click();
  await bed(page, 'C-04').click();
  await expect(page.locator('.pool')).not.toContainText('Returned from C-03'); // placed again, the tag goes
  await expect(card(page, 'T. Lindqvist')).toContainText('Returned from C-04');
});

// ---- Prototype 21: fixes from the first blind AI review (docs/playtest.md) ------------------------------------------

test('bed C-30 says why it cannot be allocated, by click or keyboard, and the selection stays', async ({ page }) => {
  await toBoard(page);
  await card(page, 'R. Ellery').click();
  const c30 = page.locator('.bed-grid [data-action="c30"]');
  await c30.click();
  await expect(page.locator('#c30-note')).toHaveText('Bed C-30 is your reserved place. It cannot be allocated from this board.');
  await expect(page.locator('#announce')).toHaveText('Bed C-30 is your reserved place. It cannot be allocated from this board.');
  await expect(card(page, 'R. Ellery')).toHaveAttribute('aria-pressed', 'true');
  await expect(feed(page)).not.toContainText('C-30');
  await c30.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#c30-note')).toBeVisible();
});

test('on the declined path bed C-30 is held for the coordinator, and says so', async ({ page }) => {
  await toBoard(page, '/?t=stage2-declined');
  await page.locator('.bed-grid [data-action="c30"]').click();
  await expect(page.locator('#c30-note')).toHaveText('Bed C-30 is held for the coordinator. It cannot be allocated from this board.');
});

test('the approval log line never changes: it still names who was left over once Assignment 3 begins', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await finish(page);
  await expect(feed(page)).toContainText('R. Ellery notified: no place.');
  await page.getByRole('button', { name: /Begin Assignment 3/ }).click();
  await expect(feed(page)).toContainText('R. Ellery notified: no place.');
  await expect(feed(page)).not.toContainText('applicants notified: no place.');
  await page.reload();
  await expect(feed(page)).toContainText('R. Ellery notified: no place.');
});


// ---- Prototype 22 --------------------------------------------------------------------------------------------

test('Return to the board withdraws the submission quietly: the board is as left, and the approval is of the new submission', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  // R. Ellery into C-29 (K. Mbeki returns to Unallocated); 0347 moves them back once.
  await card(page, 'R. Ellery').click(); await bed(page, 'C-29').click();
  await page.clock.runFor(5000);
  await expect(bed(page, 'C-29')).toContainText('Empty');
  await card(page, 'R. Ellery').click(); await bed(page, 'C-29').click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await heading(page, 'Allocation submitted');
  await expect(page.getByRole('region', { name: 'Not placed (1)' }).locator('strong')).toHaveText(['K. Mbeki']);
  const log = await feed(page).textContent(), bell = await page.locator('#bell').getAttribute('aria-label');
  const back = page.getByRole('button', { name: 'Return to the board' });
  await back.focus();
  await page.keyboard.press('Enter');
  await heading(page, 'Bed allocation');
  await expect(bed(page, 'C-29')).toContainText('R. Ellery');
  await expect(bed(page, 'C-01')).toContainText('A. Moreau');
  // Nothing logged, nothing notified.
  expect(await feed(page).textContent()).toBe(log);
  expect(await page.locator('#bell').getAttribute('aria-label')).toBe(bell);
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  // 0347's move does not repeat in this attempt, and a reload keeps the board.
  await page.clock.runFor(6000);
  await expect(bed(page, 'C-29')).toContainText('R. Ellery');
  await page.reload();
  await heading(page, 'Bed allocation');
  await expect(bed(page, 'C-29')).toContainText('R. Ellery');
  // Someone is always left over: give K. Mbeki C-29 instead, and approve.
  await card(page, 'K. Mbeki').click(); await bed(page, 'C-29').click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await expect(page.getByRole('region', { name: 'Not placed (1)' }).locator('strong')).toHaveText(['R. Ellery']);
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(feed(page).locator('strong')).toContainText(['R. Ellery notified: no place.']);
  await expect(page.getByRole('button', { name: 'Return to the board' })).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#approval')).toHaveText(/^Approved/);
});

test('Withdraw stays on the submitted allocation until it is approved, and resuming returns there', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await heading(page, 'Allocation submitted');
  await page.screenshot({ path: 'test-results/stage2-submitted-mobile.png', fullPage: true });
  await page.locator('.end-withdraw').getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await page.reload();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await heading(page, 'Allocation submitted');
  await expect(page.getByRole('button', { name: 'Approve allocation' })).toBeVisible();
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
});

test('the Assignment 3 panel says Day shift in the daytime', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 10, 0) });
  await toBoard(page);
  await finish(page);
  await expect(page.getByRole('region', { name: 'Assignment 3 begins now' })).toContainText('Day shift');
});

// ---- Prototype 23: initials beside each face ---------------------------------------------------------------

const initialHere = (page: Page, who: string) => page.getByRole('button', { name: `Initial here: ${who}` });

test('initials: typed the first time beside a face, then a click each; Approve waits for all of them', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  // Take C-29 and C-28 off the board: picked up, then deselected, they stay in Unallocated.
  for (const b of ['C-29', 'C-28']) {
    await bed(page, b).click();
    await page.locator('.record').getByRole('button', { name: 'Deselect' }).last().click();
  }
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await heading(page, 'Allocation submitted');
  const notPlaced = page.getByRole('region', { name: /^Not placed/ });
  const names = await notPlaced.locator('.person-name strong').allTextContents();
  expect(names.length).toBeGreaterThanOrEqual(2);
  const approve = page.getByRole('button', { name: 'Approve allocation' });
  await expect(approve).toBeDisabled();
  await expect(approve).toHaveAccessibleDescription('Initial beside each person not placed to approve. Approved in your name, with your signature. You can return to the board until you approve.');
  // The first: a pad under that row. Adopt waits for something drawn or typed.
  await initialHere(page, names[0]).click();
  await expect(initialHere(page, names[0])).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('img', { name: /^Initials pad/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Adopt and initial' })).toBeDisabled();
  await page.getByRole('button', { name: 'Type instead' }).click();
  await expect(page.getByLabel('Your initials')).toBeFocused();
  await expect(page.getByLabel('Your initials')).toHaveAttribute('maxlength', '4');
  await page.getByLabel('Your initials').fill('<b>');
  await page.getByRole('button', { name: 'Adopt and initial' }).click();
  // Escaped, kept as typed, with the time; focus moves on to the next Initial here.
  const row = notPlaced.locator('.initial-row').first();
  await expect(row.locator('.initial-tag')).toContainText('Initialled');
  await expect(row.getByRole('img', { name: 'Your initials: <b>' })).toBeVisible();
  await expect(row.locator('.initial-tag')).toContainText('19:00');
  await expect(initialHere(page, names[1])).toBeFocused();
  await expect(page.locator('#announce')).toHaveText(`Initialled beside ${names[0]}. Outlined.`);
  // Initialling outlines the face at once (phase 14), before any approval.
  await expect(row.locator('.portrait.out')).toHaveCount(1);
  await expect(notPlaced.locator('.initial-row').nth(1).locator('.portrait.out')).toHaveCount(0);
  await expect(approve).toBeDisabled();
  // Nothing is logged before approval.
  await expect(feed(page)).not.toContainText('initialled');
  // A reload in the middle keeps what was initialled; the next is a click, no pad.
  await page.reload();
  await expect(notPlaced.locator('.initial-tag')).toHaveCount(1);
  await initialHere(page, names[1]).click();
  await expect(page.getByRole('button', { name: 'Adopt and initial' })).toHaveCount(0);
  await expect(notPlaced.locator('.initial-tag')).toHaveCount(2);
  for (const n of names.slice(2)) await initialHere(page, n).click();
  await expect(approve).toBeEnabled();
  await expect(approve).toBeFocused();
  await expect(approve).toHaveAccessibleDescription('Approved in your name, with your signature. You can return to the board until you approve.');
  await approve.click();
  // The initials stay beside each outlined face; the log names who was initialled.
  await expect(notPlaced.locator('.portrait.out')).toHaveCount(names.length);
  await expect(notPlaced.locator('.initial-tag')).toHaveCount(names.length);
  await expect(feed(page)).toContainText(`${names.length > 3 ? `${names.length} applicants` : names.join(', ')} initialled by Coordinator 0418.`);
});

test('each face under Not placed carries the person\'s own line, in their words; initialling outlines it at once', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  // Take K. Mbeki (C-29) and M. Ferris (C-27) off the board.
  for (const b of ['C-29', 'C-27']) {
    await bed(page, b).click();
    await page.locator('.record').getByRole('button', { name: 'Deselect' }).last().click();
  }
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  const row = (who: string) => page.locator('.initial-row', { has: page.getByText(who, { exact: true }) });
  await expect(row('K. Mbeki').locator('.own-line')).toHaveText("Can I bring my mother's chair? It folds.");
  await expect(row('R. Ellery').locator('.own-line')).toHaveText('Someone will need to feed the bees.');
  await expect(row('M. Ferris').locator('.own-line')).toHaveCount(0); // nothing of their own on record: nothing shown
  await expect(row('K. Mbeki').locator('.portrait.out')).toHaveCount(0);
  await initialAll(page);
  for (const who of ['K. Mbeki', 'R. Ellery', 'M. Ferris']) await expect(row(who).locator('.portrait.out')).toHaveCount(1);
  // Return to the board: the faces are restored with the initials.
  await page.getByRole('button', { name: 'Return to the board' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await expect(page.locator('.not-placed .portrait.out')).toHaveCount(0);
});

test('initials: drawn by hand on the pad, adopted, and shown as an image', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialHere(page, 'R. Ellery').click();
  const pad = page.locator('#initials-pad');
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + 30, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + 70, { steps: 5 });
  await page.mouse.move(box.x + 140, box.y + 40, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByRole('button', { name: 'Clear' })).toBeVisible();
  await page.getByRole('button', { name: 'Adopt and initial' }).click();
  const tag = page.locator('.initial-tag');
  await expect(tag.getByRole('img', { name: 'Your initials' })).toBeVisible();
  expect(await tag.locator('path').count()).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(feed(page)).toContainText('R. Ellery initialled by Coordinator 0418.');
});

test('initials by keyboard only: Tab to the tag, type them, adopt, then Approve has focus', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).focus();
  await page.keyboard.press('Enter');
  await heading(page, 'Allocation submitted');
  await initialHere(page, 'R. Ellery').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Type instead' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Your initials')).toBeFocused();
  await page.keyboard.type('RJK');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Adopt and initial' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Approve allocation' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#approved-notice')).toBeFocused();
});

test('Return to the board discards that submission\'s initials; the adopted initials stay, and a replay asks only for the click', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page, 'AB');
  await page.getByRole('button', { name: 'Return to the board' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await expect(initialHere(page, 'R. Ellery')).toBeVisible(); // discarded with the submission
  await expect(page.getByRole('button', { name: 'Approve allocation' })).toBeDisabled();
  await initialHere(page, 'R. Ellery').click(); // already adopted: a click
  await expect(page.locator('.initial-tag').getByRole('img', { name: 'Your initials: AB' })).toBeVisible();
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await continueDeparture(page);
  await page.getByRole('button', { name: 'Replay Assignment 2 from its start' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialHere(page, 'R. Ellery').click();
  await expect(page.getByRole('button', { name: 'Adopt and initial' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Approve allocation' })).toBeEnabled();
});

test('initials on a phone: the pad is full width under the row, with no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialHere(page, 'R. Ellery').click();
  const region = page.locator('#initials-region');
  await region.scrollIntoViewIfNeeded();
  const r = (await region.boundingBox())!, row = (await page.locator('.initial-row').first().boundingBox())!;
  expect(r.width).toBeGreaterThan(row.width - 4);
  expect(r.y).toBeGreaterThan(row.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/stage2-initials-mobile.png' });
});

// ---- Muse playtest after prototype 22: placing by hand without long scrolls -----------------------------------

/** Place three people with Enter alone, starting from the first card. */
async function placeThreeByKeyboard(page: Page) {
  await card(page, 'A. Moreau').focus();
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Enter'); // pick the card: focus goes to the first empty bed
    await expect(page.locator(`[data-bed="${i}"]`)).toBeFocused();
    await expect(page.locator(`[data-bed="${i}"]`)).toBeInViewport();
    await page.keyboard.press('Enter'); // place: the next unplaced card comes back with focus
  }
  await expect(bed(page, 'C-01')).toContainText('A. Moreau');
  await expect(bed(page, 'C-02')).toContainText('L. Brennan');
  await expect(bed(page, 'C-03')).toContainText('S. Varga');
  await expect(card(page, 'T. Lindqvist')).toBeFocused();
  await expect(card(page, 'T. Lindqvist')).toBeInViewport();
}

test('desktop: Unallocated and the beds sit side by side, and three people are placed with the keyboard and no page scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await toBoard(page);
  const pool = (await page.locator('.pool').boundingBox())!, beds = (await page.locator('.beds').boundingBox())!;
  expect(beds.x).toBeGreaterThan(pool.x + pool.width - 1);
  expect(Math.abs(beds.y - pool.y)).toBeLessThan(2);
  await page.locator('.board').scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy(0, (document.querySelector('.board')!.getBoundingClientRect().top) - 80));
  const before = await page.evaluate(() => scrollY);
  await placeThreeByKeyboard(page);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await expect(page.locator('#progress')).toContainText('3 / 29');
  // Far down the bed column, it scrolls on its own; the page stays put.
  for (let i = 3; i < 22; i++) { await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); }
  await expect(bed(page, 'C-22')).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await page.screenshot({ path: 'test-results/stage2-board-desktop.png' });
});

test('phone: picking a card goes to the first empty bed with the one-line bar; three people placed with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  await card(page, 'A. Moreau').click();
  await expect(page.locator('[data-bed="0"]')).toBeFocused();
  await expect(page.locator('[data-bed="0"]')).toBeInViewport();
  await expect(page.locator('.record-bar')).toBeVisible();
  await expect(page.locator('.record-bar')).toContainText('Placing A. Moreau');
  await page.getByRole('button', { name: 'Show record' }).click();
  await expect(page.locator('.record-full')).toBeVisible();
  await page.locator('.record').getByRole('button', { name: 'Deselect' }).last().click();
  await placeThreeByKeyboard(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('a person picked up from a bed and moved keeps focus on the bed; 0347\'s move keeps focus where it was', async ({ page }) => {
  await page.clock.install();
  await toBoard(page);
  await card(page, 'A. Moreau').click();
  await page.keyboard.press('Enter');
  await bed(page, 'C-01').click(); // pick A. Moreau up again
  await bed(page, 'C-05').click();
  await expect(bed(page, 'C-05')).toContainText('A. Moreau');
  await expect(bed(page, 'C-05')).toBeFocused();
  await card(page, 'R. Ellery').click();
  await page.keyboard.press('Enter'); // Ellery in C-01
  await expect(card(page, 'L. Brennan')).toBeFocused();
  await page.clock.runFor(5000);
  await expect(page.getByText('Moved by Coordinator 0347').first()).toBeVisible();
  await expect(card(page, 'L. Brennan')).toBeFocused();
});
