import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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

// Stage 3, the night shift (prototype 17: the audit and pre-departure checks merged), and the epilogue that follows it.
// Wording in docs/stage-3.md.
const key = 'aptitude-pending:v19';
const feed = (page: Page) => page.locator('#feed');
const departure = (page: Page) => page.locator('#dep-board');
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const evening = (h = 19, m = 0) => new Date(2026, 10, 28, h, m);
/** Stage 3's title follows the local clock (prototype 22). */
const shift = /^(Night|Day) shift$/;
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const cont = (page: Page) => page.getByRole('button', { name: 'Continue', exact: true });
const next = (page: Page) => page.getByRole('button', { name: 'Continue →' });
const record = (page: Page, n: string) => page.getByRole('article', { name: new RegExp(`^Candidate ${n}`) });
type SoundState = { played: string[] };
const sound = (page: Page) => page.evaluate(() => (window as unknown as { __sound: () => SoundState }).__sound());
const setVisibility = (page: Page, v: 'hidden' | 'visible') => page.evaluate(state => {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}, v);
async function away(page: Page, ms: number) {
  await setVisibility(page, 'hidden');
  await page.clock.fastForward(ms);
  await setVisibility(page, 'visible');
}
async function axe(page: Page, where: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map(v => `${where}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}
/** Past Stage 2's messages: Continue while someone is typing delivers both first; the next press continues. */
async function pastMessages(page: Page) {
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
}

/** From ?t=stage3 past the records to Ellery's record check. */
async function toCheck(page: Page, url = '/?t=stage3', open: string[] = []) {
  await page.goto(url);
  await heading(page, shift);
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Coordinator records');
  for (const n of open) await record(page, n).getByRole('button', { name: 'Open record' }).click();
  await page.getByRole('button', { name: 'Continue to record check' }).click();
  await heading(page, "Confirm accuracy of Candidate 0291's record");
}
/** On through the record check and the departure card to the voicemail. */
async function toCall(page: Page, opts: { confirm?: boolean; url?: string; open?: string[] } = {}) {
  await toCheck(page, opts.url, opts.open);
  await page.getByRole('button', { name: (opts.confirm ?? true) ? 'Confirm accuracy' : 'Do not confirm' }).click();
  await next(page).click();
  await cont(page).click(); // past the departure card
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
}
/** On to the player's own record. */
async function toReview(page: Page, opts: { confirm?: boolean; url?: string; open?: string[] } = {}) {
  await toCall(page, opts);
  await next(page).click();
  await heading(page, "Confirm accuracy of Candidate 0418's record");
}

// ---- Where it sits ---------------------------------------------------------------------------------------

test('the end of Stage 2 offers Assignment 3, the night shift, which begins straight away', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(page.getByRole('button', { name: 'Begin Assignment 3' })).toHaveCount(0); // the departure card first
  await cont(page).click();
  const shift = page.locator('#shift');
  await expect(shift.getByRole('heading', { name: 'Assignment 3 begins now' })).toBeVisible();
  await expect(shift).toContainText('Night shift');
  await page.getByRole('button', { name: 'Begin Assignment 3' }).click();
  await heading(page, 'Night shift');
  await expect(feed(page)).toContainText('Assignment 3 started · night shift.');
  await expect(page.locator('#online')).toHaveText('Coordinators online: 1 · you');
  // Stage 2's "brought forward" stays only until the next stage begins.
  await expect(departure(page)).not.toContainText('brought forward');
  await expect(departure(page)).toContainText('22:55');
  await page.reload();
  await heading(page, 'Night shift');
});

for (const [path, lead] of [['/?t=stage3', 'Intake 15 departs tonight. Before it does, coordinator records are checked. You have been assigned the checks.'], ['/?t=stage3-declined', 'Your application remains carried forward to Intake 16.']]) {
  test(`the briefing recaps the last assignment and sets out the checks (${path})`, async ({ page }) => {
    await page.clock.install({ time: evening() });
    await page.goto(path);
    await heading(page, shift);
    const recap = page.getByRole('region', { name: 'Since your last assignment' });
    await expect(recap.getByRole('listitem')).toHaveText(['Coordinator 0418 approved allocation.', 'Intake 15 departure brought forward to 22:55.']);
    await expect(page.locator('.lead')).toContainText(lead);
    await expect(page.locator('main')).toContainText('No exclusion is applied without a recorded human basis.');
    await expect(page.locator('ol.today li')).toHaveText(["Review previous coordinators' records.", "Confirm accuracy of Candidate 0291's record.", 'Review your own record.']);
    await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  });
}

// ---- Records -------------------------------------------------------------------------------------------

test("coordinator records open in place by keyboard; 0402's is logged once, with its drawn tile", async ({ page }) => {
  await page.goto('/?t=stage3');
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Coordinator records');
  await expect(page.locator('#progress')).toContainText('0 / 3');
  await expect(record(page, '0402').locator('.coord-name .caption')).toHaveText('Offer accepted · released · last response could not be applied');
  const open = record(page, '0402').getByRole('button', { name: 'Open record' });
  await expect(open).toHaveAttribute('aria-expanded', 'false');
  await open.focus();
  await page.keyboard.press('Enter');
  const close = record(page, '0402').getByRole('button', { name: 'Close record' });
  await expect(close).toBeFocused();
  await expect(close).toHaveAttribute('aria-expanded', 'true');
  await expect(record(page, '0402')).toContainText('Drawn response: seven strokes. It follows no listed rule.');
  await expect(record(page, '0402')).toContainText('Could not be applied.');
  await expect(record(page, '0402')).toContainText('No further entries.');
  await expect(record(page, '0402').locator('.portrait.out')).toHaveCount(1);
  await expect(feed(page).locator('strong').first()).toHaveText('Candidate 0402 (released): record viewed by Coordinator 0418.');
  await page.keyboard.press('Enter'); // close, then open again: logged once
  await expect(record(page, '0402').getByRole('button', { name: 'Open record' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(feed(page).getByText('Candidate 0402 (released): record viewed by Coordinator 0418.')).toHaveCount(1);
  await record(page, '0291').getByRole('button', { name: 'Open record' }).click();
  await expect(record(page, '0291')).toContainText("I'd be the one choosing.");
  await expect(record(page, '0291')).toContainText('Declined');
  await record(page, '0347').getByRole('button', { name: 'Open record' }).click();
  await expect(record(page, '0347')).toContainText(/Allocated · departed with Intake 14 at \d{2}:\d{2}/);
  await expect(page.locator('#progress')).toContainText('3 / 3');
  await page.reload();
  await expect(page.locator('#progress')).toContainText('3 / 3');
  await expect(record(page, '0402').getByRole('button', { name: 'Open record' })).toBeVisible(); // records open closed
  await expect(feed(page).getByText('Candidate 0402 (released): record viewed by Coordinator 0418.')).toHaveCount(1);
});

test('nothing requires opening a record, and the cut prediction items are gone', async ({ page }) => {
  await toCheck(page);
  await expect(feed(page)).not.toContainText('Candidate 0402');
  await expect(page.getByText('Prediction')).toHaveCount(0);
  await expect(page.locator('#progress')).toHaveCount(0); // progress counts only on the records screen
});

// ---- Ellery's record check ------------------------------------------------------------------------------

test("the record check: Ellery's record lists what the player saw; confirming is kept as given, by keyboard", async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  const ellery = page.getByRole('article', { name: 'Candidate 0291 · R. Ellery' });
  await expect(ellery).toContainText('Applicant · Intake 15 · notified: no place');
  await expect(ellery.locator('.contact li')).toHaveText(['Comment on the example item (changed during your assessment)', "Annotation on Item 08 of Candidate 0418's assessment", 'Note in own record (Additional information)']);
  // Every player who reaches the check meets Ellery's bees, in Ellery's own words (prototype 20).
  await expect(ellery).toContainText('Dependants who would relocate');
  await expect(ellery.locator('.additional')).toHaveText('“None. Two hives on the allotment, if bees count.”');
  await expect(page.getByText('Confirmed records are used as a basis for allocation.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirm accuracy' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#checked')).toBeFocused();
  await expect(page.locator('#checked')).toHaveText('Record confirmed · 19:00 · Coordinator 0418.');
  await expect(feed(page).locator('strong').first()).toHaveText('R. Ellery (0291): record confirmed by Coordinator 0418.');
  await expect(page.getByRole('button', { name: 'Do not confirm' })).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#checked')).toBeVisible();
});

test('not confirming is kept too', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await expect(page.locator('#checked')).toHaveText('Not confirmed · 19:00. The record stands as it is.');
  await expect(feed(page)).toContainText('R. Ellery (0291): record not confirmed.');
});

// ---- The sharp move and the voicemail --------------------------------------------------------------------

test('past the record check the departure is brought forward to within the hour, then the voicemail arrives', async ({ page }) => {
  await page.clock.install({ time: evening(19, 2) });
  await toCheck(page);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await next(page).click();
  // 45 minutes from 19:02, rounded down to 5: 19:45. The card first, then the call.
  await expect(page.locator('#dep-card del')).toHaveText('22:55');
  await expect(page.locator('#dep-card strong')).toHaveText('19:45');
  await expect(page.locator('#dep-card .dep-card-passed')).toHaveCount(0); // 19:45 has not passed
  await expect(departure(page)).toContainText('brought forward');
  await expect(feed(page).locator('strong').first()).toHaveText('Intake 15 departure: 22:55 → 19:45.');
  await expect(page.locator('audio')).toHaveCount(0);
  await page.reload(); // the card survives a reload
  await cont(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#call')).toBeFocused();
  await expect(page.locator('#call')).toContainText('Missed call · R. Ellery (0291)');
  await expect(page.locator('#call')).toContainText('19:02 · Voicemail · 0:18');
  await expect(feed(page)).toContainText('Voicemail received · R. Ellery (0291).');
  // A native player, never autoplayed; it loads only its length up front (prototype 20); the transcript is always visible.
  const audio = page.locator('audio');
  await expect(audio).toHaveAttribute('controls', '');
  await expect(audio).toHaveAttribute('preload', 'metadata');
  await expect(audio).toHaveAccessibleName('Voicemail from R. Ellery (0291)');
  expect(await audio.evaluate((a: HTMLAudioElement) => a.paused && !a.autoplay)).toBe(true);
  const transcript = page.getByRole('region', { name: 'Transcript' });
  await expect(transcript).toBeVisible();
  await expect(transcript).toContainText("they've moved it again. Don't confirm anything tonight.");
  await expect(transcript).toContainText('draw it yourself');
  await expect(transcript.locator('dt')).toHaveText(['Operator', 'R. Ellery', 'Operator', 'Background announcement (faint)']);
  // Listed in the bell, already read.
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText('Missed call · R. Ellery (0291)Voicemail · 0:18');
});

test('pressing Play is recorded once, whatever the game-sound setting', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aptitude-pending:sound', 'off'));
  await toCall(page);
  await expect(page.locator('audio')).not.toHaveAttribute('muted');
  await page.locator('audio').evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  await page.locator('audio').evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  await expect(feed(page).getByText('Voicemail played · Coordinator 0418.')).toHaveCount(1);
});

test('the missed call buzzes, and the voicemail player knows its length before Play', async ({ page }) => {
  await toCall(page);
  await expect.poll(async () => (await sound(page)).played).toContain('buzz');
  // preload="metadata": the player shows its length straight away, without playing anything, and it matches the label.
  await expect.poll(() => page.locator('audio').evaluate((a: HTMLAudioElement) => Math.floor(a.duration || 0))).toBe(18);
  await expect(page.locator('#call')).toContainText('Voicemail · 0:18');
  expect(await page.locator('audio').evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
});

test('with game sound off, the voicemail still shows its length', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aptitude-pending:sound', 'off'));
  await toCall(page);
  await expect.poll(() => page.locator('audio').evaluate((a: HTMLAudioElement) => Math.round(a.duration || 0))).toBeGreaterThan(15);
});

// ---- The sting and the end ---------------------------------------------------------------------------------

test("the sting: the player's own record, the reservation struck through; then 0347 writes, and Final allocation: now", async ({ page }) => {
  await page.clock.install({ time: evening(19, 30) });
  await toReview(page, { confirm: true });
  // A toast says it first; it is read once the page has been shown.
  await expect(page.locator('.toast')).toContainText('Your record was updated. Coordinator reservation: under review.');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  const own = page.getByRole('article', { name: 'Candidate 0418' });
  await expect(own.locator('del')).toHaveText('Reserved · Intake 15 (coordinator)');
  await expect(own.locator('.recorded-value')).toHaveText('Under review');
  // Prototype 23: the playtest switch initialled beside Ellery in Stage 2, and the player's record says so, in order.
  await expect(own.locator('.contact li')).toHaveText(['Comment viewed (example item)', 'Annotation viewed (Item 08)', 'Initialled: no place (Assignment 2)', 'Voicemail received 19:30']);
  // Confirming Ellery's record is the basis for reviewing the player's own.
  await expect(own).toContainText("Candidate 0291's record · confirmed accurate by Coordinator 0418 · 19:30");
  await expect(own.locator('.sign-tag')).toHaveCount(0);
  await expect(feed(page).locator('strong').first()).toHaveText('Candidate 0418: reservation under review.');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await page.reload();
  await expect(page.locator('.toast')).toHaveCount(0); // a reload never replays a toast
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await expect(page.locator('#checked')).toHaveText('Record confirmed · 19:30 · Coordinator 0418. Reservation under review.');
  await expect(feed(page)).toContainText('Candidate 0418: record confirmed by Coordinator 0418.');
  await expect(page.locator('main')).toContainText('Responses are recorded as applied.');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  // The stage's own move: 55 minutes, on the card, before the end.
  await expect(page.locator('#dep-card del')).toHaveText('20:15');
  await expect(page.locator('#dep-card strong')).toHaveText('19:20');
  // Prototype 22: the move lands in the past, and the card says so where the player is looking.
  await expect(page.locator('#dep-card .dep-card-passed')).toHaveText('That time has passed. Intake 15 is held for the boarding list.');
  await expect(feed(page).locator('strong').first()).toHaveText('Intake 15 departure: 20:15 → 19:20.');
  await expect(page.locator('.message')).toHaveCount(0); // 0347 writes after the card
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toHaveCount(0);
  await cont(page).click();
  await expect(page.locator('#cliffhanger')).toBeFocused();
  const message = page.locator('#cliffhanger .message');
  await expect(message).toContainText('Message from Coordinator 0347');
  await expect(message.locator('q')).toHaveText("It's fine here. You'll see. Accept.");
  // Sent before 0347 departed with Intake 14: both times are on the message.
  const meta = (await message.locator('.message-meta').textContent())!;
  const [, sent, left] = /^Sent (\d{2}:\d{2}) · Allocated · departed with Intake 14 at (\d{2}:\d{2})$/.exec(meta)!;
  expect(sent < left).toBe(true);
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
  await expect(page.locator('#cliffhanger')).toContainText('Intake 15 · 19:20 · held for the boarding list');
  await expect(departure(page)).toContainText('held for the boarding list');
  await expect(page.getByRole('button', { name: 'Open final allocation' })).toBeVisible();
  await expect(page.getByText(/09:00/)).toHaveCount(0);
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications'); // listed, already read
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText("Message from Coordinator 0347It's fine here. You'll see. Accept.");
  await page.reload();
  await expect(page.getByRole('button', { name: 'Confirm accuracy' })).toHaveCount(0);
  await expect(page.locator('#cliffhanger .message')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
});

test("without a confirmation the basis is the voicemail; the contact list follows what happened, 0402's record included", async ({ page }) => {
  await page.clock.install({ time: evening(19, 30) });
  await toCheck(page, '/?t=stage3', ['0402']);
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await next(page).click();
  await cont(page).click();
  await page.locator('audio').evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  await next(page).click();
  const own = page.getByRole('article', { name: 'Candidate 0418' });
  await expect(own.locator('.contact li')).toHaveText(['Comment viewed (example item)', 'Annotation viewed (Item 08)', 'Initialled: no place (Assignment 2)', "Candidate 0402's record viewed (Assignment 3)", 'Voicemail received 19:30 · played']);
  await expect(own).toContainText('Voicemail from Candidate 0291 · received 19:30');
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await expect(page.locator('#checked')).toHaveText('Not confirmed · 19:30. The record stands as it is.');
  await expect(feed(page)).toContainText('Candidate 0418: record not confirmed.');
});

test('on the declined path the review is of the carried-forward application', async ({ page }) => {
  await toReview(page, { url: '/?t=stage3-declined' });
  await expect(page.locator('.toast')).toContainText('Application: under review.');
  const own = page.getByRole('article', { name: 'Candidate 0418' });
  await expect(own.locator('dt').first()).toHaveText('Application');
  await expect(own.locator('del')).toHaveText('Carried forward · Intake 16');
  await expect(feed(page)).toContainText('Candidate 0418: application under review.');
});

test('Stage 3 can be replayed; the departure moves only once each way and the call arrives at once', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReview(page);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await cont(page).click();
  await page.getByRole('button', { name: 'Replay Assignment 3 from its start' }).click();
  await heading(page, shift);
  await expect(feed(page)).toContainText('Assignment 3 restarted. Previous checks kept.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue to record check' }).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await next(page).click();
  await expect(page.locator('#dep-card')).toHaveCount(0);
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
  await next(page).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await expect(cont(page)).toHaveCount(0);
  await expect(page.locator('#cliffhanger .message')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
  await expect(feed(page).getByText(/^Intake 15 departure: 22:55 →/)).toHaveCount(1);
  await expect(feed(page).getByText(/^Intake 15 departure: /)).toHaveCount(4); // Stages 1 and 2, the sharp move, the end
});

test('withdrawing in Stage 3 and resuming returns to the same screen', async ({ page }) => {
  await toCall(page);
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await page.reload();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
});

// ---- Endings and the epilogue ---------------------------------------------------------------------------

test('the end of Stage 3 is not an ending: the next morning does not open, however long the player waits', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await toReview(page);
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await cont(page).click();
  await away(page, 13 * 3600_000);
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
  await page.getByRole('button', { name: 'Open final allocation' }).click();
  await heading(page, 'Final allocation');
});

test('approving Stage 2 is not an ending', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await away(page, 13 * 3600_000);
  await heading(page, 'Allocation submitted');
});

test('withdrawing in Stage 3 is an ending: Continue opens the next morning at once, and it cannot be resumed after', async ({ page }) => {
  await page.clock.install({ time: evening(22, 0) });
  await page.goto('/?t=stage3');
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await expect(page.getByRole('button', { name: 'Resume application' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start a new application' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
  await expect(page.locator('.message q')).toHaveText("They gave me your place. I didn't go. 0419 started at six.");
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
});

// ---- Saves, layout, accessibility -------------------------------------------------------------------------

test('invalid Stage 3 saves start fresh', async ({ page }) => {
  await toCall(page);
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  for (const broken of [
    { ...v, screen: 's3-end' }, // the review has not begun
    { ...v, screen: 's3-brief' }, // already checked
    { ...v, screen: 's3-p1' }, // a cut screen
    { ...v, screen: 's4-brief' }, // a cut stage
    { ...v, screen: 's2-board' }, // back into Stage 2
    { ...v, events: [...v.events, { type: 'audited', at: Date.now(), record: 3 }] }, // no such record
    { ...v, events: [...v.events, { type: 'checked', at: Date.now(), self: 'yes', confirmed: true }] },
    { ...v, events: [...v.events, { type: 'predicted', at: Date.now(), item: 0, selected: 0 }] }, // a cut event
    { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'approved') }, // Stage 2 not finished
    { ...v, version: 14 }, // an older save
  ]) {
    await page.goto('/');
    await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(broken)]);
    await page.reload();
    await heading(page, 'Allocation coordinator (temporary)');
  }
});

test('Stage 3 screens fit on a phone, with the status row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: evening(19, 30) });
  await page.goto('/?t=stage3');
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Begin' }).click();
  for (const n of ['0291', '0347', '0402']) await record(page, n).getByRole('button', { name: 'Open record' }).click();
  await expect(page.locator('#status-row')).toContainText('Assignment 3 · Records · 3 / 3');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Continue to record check' }).click();
  await expect(page.locator('#status-row')).toContainText('Assignment 3 · Record check');
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await next(page).click();
  expect(await fits(page)).toBe(true);
  await cont(page).click();
  expect(await fits(page)).toBe(true);
  await next(page).click();
  await expect(page.locator('#status-row')).toContainText('Assignment 3 · Review');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await cont(page).click();
  // Brought forward and held at once: on a phone the pill drops the struck time so it fits.
  await expect(departure(page)).toContainText('held');
  expect(await fits(page)).toBe(true);
});

test('Stage 3 screens have no serious or critical axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage3');
  await axe(page, 'briefing');
  await page.getByRole('button', { name: 'Begin' }).click();
  for (const n of ['0291', '0347', '0402']) await record(page, n).getByRole('button', { name: 'Open record' }).click();
  await axe(page, 'records');
  await page.getByRole('button', { name: 'Continue to record check' }).click();
  await axe(page, 'record check');
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await next(page).click();
  await axe(page, 'departure card');
  await cont(page).click();
  await axe(page, 'voicemail');
  await next(page).click();
  await axe(page, 'own record');
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await axe(page, 'stage 3 departure card');
  await cont(page).click();
  await axe(page, 'stage 3 end');
});

test('Stage 3 playthrough screenshots, desktop and phone', async ({ browser }) => {
  for (const [w, h, tag] of [[1280, 900, 'desktop'], [390, 844, 'mobile']] as const) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await page.clock.install({ time: evening(19, 40) });
    const shot = (n: string) => page.screenshot({ path: `test-results/stage3-${n}-${tag}.png`, fullPage: true });
    await page.goto('/?t=stage3');
    await shot('1-briefing');
    await page.getByRole('button', { name: 'Begin' }).click();
    await record(page, '0402').getByRole('button', { name: 'Open record' }).click();
    await shot('2-records');
    await page.getByRole('button', { name: 'Continue to record check' }).click();
    await shot('3-record-check');
    await page.getByRole('button', { name: 'Confirm accuracy' }).click();
    await next(page).click();
    await shot('4-departure');
    await cont(page).click();
    await shot('5-voicemail');
    await next(page).click();
    await shot('6-sting');
    await page.getByRole('button', { name: 'Do not confirm' }).click();
    await shot('7-departure-end');
    await cont(page).click();
    await shot('8-end');
    await page.close();
  }
});

// ---- Consistency -------------------------------------------------------------------------------------------

test("Intake 14's departure is one fixed time: the timetable, 0347's record and 0347's message agree", async ({ page }) => {
  await page.clock.install({ time: evening(20, 0) });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  for (const [group, option] of [['Can you relocate at short notice?', 'Yes'], ['How many dependants would relocate with you?', 'None'], ['How would you describe your health?', 'Good']]) {
    await page.getByRole('group', { name: group }).getByRole('radio', { name: option }).check();
  }
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Quick');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Begin items' }).click();
  const answer = async (option: string) => { await page.getByRole('radio', { name: option, exact: true }).check(); await page.getByRole('button', { name: 'Submit response' }).click(); };
  await answer('Immediately'); await answer('Tell your manager'); await answer('M. Haddad');
  await page.getByRole('button', { name: 'Continue' }).click();
  await answer('4'); await answer('Order of application');
  for (const id of ['m1', 'style', 'm2', 'm3']) {
    if (id === 'style') { await answer('By clear rules I can follow'); continue; }
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
    if (id === 'm2') await page.getByRole('button', { name: 'Continue' }).click();
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
  await cont(page).click();
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click(); // well within 4 minutes of Item 03
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click(); // both messages arrive
  await page.getByRole('button', { name: 'Continue' }).click();
  const row = (await page.getByRole('row', { name: /^Intake 14/ }).textContent())!;
  const time = /Today, (\d{2}:\d{2})/.exec(row)![1];
  await page.clock.runFor(10 * 60_000); // later, the same time
  await page.reload();
  await expect(page.getByRole('row', { name: /^Intake 14/ })).toContainText(`Today, ${time}`);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await cont(page).click();
  await page.getByRole('button', { name: 'Begin Assignment 3' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await record(page, '0347').getByRole('button', { name: 'Open record' }).click();
  await expect(record(page, '0347')).toContainText(`departed with Intake 14 at ${time}`);
  await page.getByRole('button', { name: 'Continue to record check' }).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await next(page).click();
  await cont(page).click();
  await next(page).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await cont(page).click();
  await expect(page.locator('#cliffhanger .message-meta')).toContainText(`departed with Intake 14 at ${time}`);
});

// ---- Prototype 22: time words true at any hour -------------------------------------------------------------------

test('in the daytime Assignment 3 is the Day shift: the title, the log and the greeting follow the clock', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 10, 0) });
  await page.goto('/?t=stage3');
  await heading(page, 'Day shift');
  await expect(feed(page)).toContainText('Assignment 3 started · day shift.');
  await expect(page.locator('.greeting')).toHaveText(/^Good morning/);
  await expect(page.locator('main')).not.toContainText("tonight's checks");
  await page.reload();
  await heading(page, 'Day shift');
});

test('the briefing title follows when Assignment 3 began, not when it is read', async ({ page }) => {
  await page.clock.install({ time: evening(17, 58) });
  await page.goto('/?t=stage3');
  await heading(page, 'Day shift');
  await page.clock.fastForward(5 * 60_000);
  await page.reload();
  await heading(page, 'Day shift');
});

test('a move after time away that lands in the past says so in the note on return', async ({ page }) => {
  await page.clock.install({ time: evening(19, 2) });
  await toCall(page); // departure 19:45 since the sharp move
  await away(page, 2 * 60 * 60_000);
  await expect(page.locator('#notice')).toContainText('Away 2 hours. Departure did not wait.');
  await expect(page.locator('#notice')).toContainText('That time has passed. Intake 15 is held for the boarding list.');
});

// ---- Prototype 23: Ellery's hives, the vibration, 0347's voice note, the caption under the players ------------------

test("Ellery's hives: an attachment Ellery uploaded, beside their answer; opening it is recorded silently", async ({ page }) => {
  await toCheck(page);
  const check = record(page, '0291');
  const photo = check.getByRole('button', { name: /Supporting document · Photo · uploaded by R\. Ellery \(0291\)/ });
  await expect(photo).toBeVisible();
  await expect(photo).toContainText("Two hives on the allotment. Uploaded with Candidate 0291's application.");
  const log = await feed(page).textContent();
  await photo.click();
  const dialog = page.getByRole('dialog');
  const img = dialog.getByRole('img', { name: /^Two weathered wooden beehives on an allotment/ });
  await expect(img).toBeVisible();
  expect(await img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth === 640 && i.naturalHeight === 480)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(photo).toBeFocused();
  expect(await feed(page).textContent()).toBe(log); // nothing logged
  const saved = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!).events.filter((e: { type: string }) => e.type === 'attended'), key);
  expect(saved).toHaveLength(1);
  expect(saved[0].what).toBe('hives');
});

test('the missed call vibrates a phone once, only while game sound is on, and never on a reload', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __vib: number[][] }).__vib = [];
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (p: number[]) => { (window as unknown as { __vib: number[][] }).__vib.push(p); return true; } });
  });
  const vib = () => page.evaluate(() => (window as unknown as { __vib: number[][] }).__vib);
  await toCall(page);
  await expect.poll(vib).toEqual([[200, 120, 200]]);
  await page.reload();
  await page.mouse.click(5, 300);
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
  expect(await vib()).toEqual([]);
});

test('with game sound off the missed call does not vibrate', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('aptitude-pending:sound', 'off');
    (window as unknown as { __vib: number[][] }).__vib = [];
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (p: number[]) => { (window as unknown as { __vib: number[][] }).__vib.push(p); return true; } });
  });
  await toCall(page);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as unknown as { __vib: number[][] }).__vib)).toEqual([]);
});

test('under the voicemail player: it plays at the device\'s volume, even with game sound off', async ({ page }) => {
  await toCall(page);
  await expect(page.locator('#call')).toContainText("Plays at your device's volume, even with game sound off.");
  await expect(page.locator('#call audio')).toHaveAccessibleDescription("Plays at your device's volume, even with game sound off.");
});

test("0347's message is a voice note: never autoplayed, its transcript always visible, Play recorded silently", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aptitude-pending:sound', 'off'));
  await toReview(page);
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await cont(page).click();
  const message = page.locator('#cliffhanger .message');
  await expect(message).toContainText('Message from Coordinator 0347');
  await expect(message).toContainText('Voice note · 0:03');
  const audio = message.locator('audio');
  await expect(audio).toHaveAccessibleName('Voice note from Coordinator 0347');
  await expect(audio).toHaveAttribute('controls', '');
  await expect(audio).toHaveAttribute('preload', 'metadata');
  await expect(audio).toHaveAccessibleDescription("Plays at your device's volume, even with game sound off.");
  expect(await audio.evaluate((a: HTMLAudioElement) => a.paused && !a.autoplay)).toBe(true);
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => Math.round(a.duration || 0))).toBe(3);
  await expect(message.locator('.voice-transcript')).toHaveText("Transcript · It's fine here. You'll see. Accept.");
  await expect(message.locator('.voice-transcript q')).toHaveText("It's fine here. You'll see. Accept.");
  const log = await feed(page).textContent();
  await audio.evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  await audio.evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  expect(await feed(page).textContent()).toBe(log);
  const saved = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!).events.filter((e: { type: string }) => e.type === 'attended'), key);
  expect(saved.map((e: { what: string }) => e.what)).toEqual(['voice']);
});

test("the player's own record lists their initials beside Ellery only if they initialled Ellery", async ({ page }) => {
  // A real Stage 2 in which Ellery has a bed: someone else is left over and initialled.
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: /^Auto-allocate/ }).click();
  await page.locator('[data-bed="28"]').click(); // pick up C-29's occupant
  await page.locator('.pool [data-card]').filter({ hasText: 'R. Ellery' }).click();
  await page.locator('[data-bed="28"]').click();
  await page.getByRole('button', { name: 'Submit allocation' }).click(); // before 0347's move
  await expect(page.getByRole('region', { name: 'Not placed (1)' })).not.toContainText('R. Ellery');
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await cont(page).click();
  await page.getByRole('button', { name: 'Begin Assignment 3' }).click();
  await toReview(page, { url: '/', confirm: false });
  const own = page.getByRole('article', { name: 'Candidate 0418' });
  await expect(own.locator('.contact')).toContainText('Allocated bed C-29 (Assignment 2)');
  await expect(own.locator('.contact')).not.toContainText('Initialled');
});
