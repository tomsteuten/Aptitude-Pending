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
const key = 'aptitude-pending:v22';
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

const encounter = "Confirm accuracy of Candidate 0291's record";
const thread = (page: Page) => page.locator('#thread');
const saved = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k)!), key);
/** From ?t=stage3 to the Ellery encounter. */
async function toCheck(page: Page, url = '/?t=stage3') {
  await page.goto(url);
  await heading(page, shift);
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, encounter);
}
/** Ellery's three opening lines have arrived. */
const opened = (page: Page) => expect(thread(page).locator('li')).toHaveCount(3, { timeout: 10_000 });
/** Confirm accuracy, or strike every contact line and submit a correction. */
async function decide(page: Page, confirm = true) {
  if (!confirm) { const strike = page.getByRole('button', { name: /^Remove from record: / }); while (await strike.count()) await strike.first().click(); }
  await page.getByRole('button', { name: confirm ? 'Confirm accuracy' : 'Submit correction' }).click();
}
/** Continue past the encounter: a first press while Ellery is still typing delivers their lines. */
async function pastEncounter(page: Page) {
  await next(page).click();
  if (await page.getByRole('heading', { name: encounter, level: 1 }).count()) await next(page).click();
}
/** On through the encounter and the departure card to the voicemail. */
async function toCall(page: Page, opts: { confirm?: boolean; url?: string } = {}) {
  await toCheck(page, opts.url);
  await decide(page, opts.confirm ?? true);
  await pastEncounter(page);
  await cont(page).click(); // past the departure card
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
}
/** On to the player's own record, a receipt. */
async function toReview(page: Page, opts: { confirm?: boolean; url?: string } = {}) {
  await toCall(page, opts);
  await next(page).click();
  await heading(page, "Candidate 0418's record");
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
    await expect(page.locator('ol.today li')).toHaveText(["Confirm accuracy of Candidate 0291's record.", 'Review your own record.']);
    await expect(page.locator('main dl.fields')).toContainText('Candidate 0291 · R. Ellery');
    await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  });
}

// ---- The Ellery encounter (prototype 24) ------------------------------------------------------------------

test("the encounter: R. Ellery online first, typing three lines, the lines they mean under it; a reload keeps them and sends nothing twice", async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  const ellery = record(page, '0291');
  await expect(ellery).toContainText('Applicant · Intake 15 · notified: no place');
  await expect(ellery).toContainText("Allocation coordinator · Intake 13 · declined: “I'd be the one choosing.”");
  await expect(ellery.locator('.additional').last()).toHaveText('“None. Two hives on the allotment, if bees count.”');
  // The lines Ellery means, with what removing one does, in words (phase 14).
  const contact = page.getByRole('region', { name: 'Contact with Coordinator 0418' });
  await expect(contact.locator('.contact .hand')).toHaveText(['Comment on the example item (changed during your assessment)', "Annotation on Item 08 of Candidate 0418's assessment", 'Note in own record (Additional information)']);
  await expect(contact).toContainText("These lines record R. Ellery's contact with you. Confirmed records are used as a basis for allocation. You can remove a line; the change is recorded in your name.");
  // Top to bottom (phase 14): Ellery's messages, the lines they mean, the decision, the boarding list, the rest of the record. No Do not confirm.
  const order = await page.evaluate(() => ['.chat', '#contact-block', '#decision-slot', '#boarding', '.compact-record'].map(sel => document.querySelector(sel)!.getBoundingClientRect().top));
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  await expect(page.locator('#chat-head')).toContainText(/R\. Ellery \(0291\)\s*Online/);
  await expect(page.getByText('R. Ellery is typing…')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Do not confirm' })).toHaveCount(0);
  await expect(page.locator('#status-row, #details').first()).toContainText('Record check');
  await opened(page);
  await expect(thread(page).locator('.said-text')).toHaveText([/It's Ellery\. I can see you've got my record open\.$/, /They'll use them to pass me over\.$/, /It goes out in your name\. Your call\.$/]);
  await expect(page.getByText('R. Ellery is typing…')).toHaveCount(0);
  await expect(page.locator('#online')).toHaveText('Coordinators online: 1 · you'); // Ellery is not a coordinator
  await expect(page.locator('.viewing')).toHaveCount(0); // 0347 opens the record only once a line is struck
  // The boarding list: the line at 30 seats, the player's row, and who is first in line for a released seat.
  const list = page.getByRole('region', { name: /Intake 15 · boarding list/ });
  await expect(list.locator('.board-row')).toHaveCount(3);
  await expect(list.locator('.board-row.mine')).toContainText('Candidate 0418 · You');
  await expect(list.locator('.board-row.mine')).toContainText('C-30 · place not confirmed');
  await expect(list.locator('.seat-line')).toHaveText('30 seats');
  await expect(list.locator('.board-row').last()).toContainText('R. Elleryfirst in line for a released seat');
  await expect(list.locator('.board-row').last().locator('.portrait.out')).toHaveCount(1);
  await page.reload();
  await expect(thread(page).locator('li')).toHaveCount(3);
  expect((await saved(page)).events.filter((e: { type: string }) => e.type === 'said')).toHaveLength(3);
  await expect(feed(page)).not.toContainText('R. Ellery (0291): record'); // nothing logged before the decision
});

test('a line Ellery was typing when the page closed is delivered at once on return', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await expect(thread(page).locator('li')).toHaveCount(1, { timeout: 5000 });
  await page.clock.pauseAt(evening(19, 5)); // the page is away for minutes
  await page.reload();
  await page.clock.resume();
  await expect(thread(page).locator('li')).toHaveCount(3, { timeout: 1500 });
});

test('Confirm accuracy, by keyboard: signed, logged, Ellery passed over on the list; Ellery sends 0402\'s drawing and goes offline', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await opened(page);
  await expect(page.locator('#decision-note')).toHaveText('Confirming makes this record a basis for allocation: if your place is released, R. Ellery is passed over.');
  await page.getByRole('button', { name: 'Confirm accuracy' }).focus();
  await page.keyboard.press('Enter');
  const decided = page.locator('#decided');
  await expect(decided).toBeFocused();
  await expect(decided).toContainText('Record confirmed · 19:00 · Coordinator 0418.');
  await expect(decided.locator('.signed')).toContainText('Signed');
  await expect(decided.getByRole('img', { name: 'Your signature' })).toBeVisible();
  await expect(feed(page).locator('strong').first()).toHaveText('R. Ellery (0291): record confirmed by Coordinator 0418.');
  await expect(page.getByRole('button', { name: /^Remove from record: / })).toHaveCount(0);
  await expect(page.getByLabel('Write to R. Ellery')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Write to R. Ellery' })).toHaveCount(0);
  const ellerysRow = page.locator('.boarding .board-row').last();
  await expect(ellerysRow.locator('del')).toHaveText('first in line for a released seat');
  await expect(ellerysRow.locator('.recorded-value')).toHaveText('passed over · basis: record confirmed by you · 19:00');
  await expect(page.locator('.boarding .board-row.mine')).toContainText('place not confirmed');
  await expect(page.locator('.viewing')).toHaveCount(0);
  // Ellery: one line, then the drawing and a line that stops mid-sentence; then Offline, nothing explained.
  await expect(thread(page).locator('#said-after')).toContainText('It was true. I know.', { timeout: 5000 });
  const last = thread(page).locator('#said-last');
  await expect(last).toContainText("0402's. They couldn't use it. They're calling us to", { timeout: 5000 });
  await expect(last.locator('.said-text')).not.toContainText('to.');
  await expect(last.getByRole('button', { name: /Drawing · Item 09 · Candidate 0402 · sent by R\. Ellery \(0291\)/ })).toContainText('Drawn response: seven strokes. It follows no listed rule. Could not be applied.');
  await expect(page.locator('#chat-head')).toContainText('Offline');
  await expect(page.locator('#chat-head .portrait.out')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('#decided')).toContainText('Record confirmed · 19:00');
  await expect(page.locator('#chat-head')).toContainText('Offline');
  await expect(thread(page).locator('li')).toHaveCount(5);
});

test('Submit correction: strike by keyboard in the player\'s ink; 0347 opens the record; signed, logged, and the player\'s row changes', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await opened(page);
  const strike = page.getByRole('button', { name: 'Remove from record: Comment on the example item (changed during your assessment)' });
  await strike.focus();
  await page.keyboard.press('Enter');
  const restore = page.getByRole('button', { name: 'Put back: Comment on the example item (changed during your assessment)' });
  await expect(restore).toBeFocused();
  await expect(page.locator('#contact-0 .struck-by-you')).toContainText('Removed by you');
  await expect(page.locator('#contact-0 .visually-hidden')).toHaveText(' (removed by you)');
  // The first strike: 0347's chip, with the only status it ever shows, and the click path says so. The online count does not move.
  const chip = page.locator('#viewing');
  await expect(chip).toContainText('Coordinator 0347 is viewing this record');
  await expect(chip).toContainText(/Coordinator 0347 · allocated · departed with Intake 14 at \d{2}:\d{2}/);
  await expect(page.locator('#announce')).toContainText('Coordinator 0347 is viewing this record.');
  await expect(page.locator('#online')).toHaveText('Coordinators online: 1 · you');
  await expect(thread(page).locator('#said-watched')).toContainText("Someone else has my record open. 0347. Keep going or don't.", { timeout: 5000 });
  await expect(page.locator('#decision-note')).toHaveText('1 line removed. A correction protects R. Ellery, and it becomes the basis of your own review: if you confirm the final allocation, your place is released to R. Ellery.');
  await page.getByRole('button', { name: /^Remove from record: Annotation/ }).click();
  await page.getByRole('button', { name: /^Remove from record: Note/ }).click();
  await expect(page.locator('#decision-note')).toContainText('3 lines removed.');
  await expect(feed(page)).not.toContainText('struck'); // strikes are recorded silently until the decision
  await page.reload(); // strikes are kept
  await expect(page.locator('.struck-by-you')).toHaveCount(3);
  await page.getByRole('button', { name: 'Submit correction' }).focus();
  await page.keyboard.press('Enter');
  const decided = page.locator('#decided');
  await expect(decided).toBeFocused();
  await expect(decided).toContainText('Correction recorded · 19:00 · Coordinator 0418.');
  await expect(decided).toContainText('3 lines removed. Viewed by Coordinator 0347.');
  await expect(decided.getByRole('img', { name: 'Your signature' })).toBeVisible();
  await expect(feed(page)).toContainText('R. Ellery (0291): record corrected by Coordinator 0418 · 3 lines removed.');
  await expect(feed(page)).toContainText('Correction viewed by Coordinator 0347.');
  await expect(page.locator('.struck-by-you')).toHaveCount(3); // the lines stay struck; the buttons go
  await expect(page.getByRole('button', { name: /^(Remove from record|Put back): / })).toHaveCount(0);
  const mine = page.locator('.boarding .board-row.mine');
  await expect(mine.locator('del')).toHaveText('place not confirmed');
  await expect(mine.locator('.recorded-value')).toHaveText('under review · basis: your correction');
  await expect(page.locator('.boarding .board-row').last()).toContainText('first in line for a released seat');
  await expect(thread(page).locator('#said-after')).toContainText('Thank you.', { timeout: 5000 });
  await expect(page.locator('#chat-head')).toContainText('Offline', { timeout: 5000 });
  // 0402's drawing opens in a dialog, its text on screen; opening it is recorded silently.
  const log = await feed(page).textContent();
  await page.getByRole('button', { name: /^Drawing · Item 09/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('img', { name: /grey pencil/ })).toBeVisible();
  await expect(dialog).toContainText('Drawn response: seven strokes. It follows no listed rule. Could not be applied.');
  await page.keyboard.press('Escape');
  expect(await feed(page).textContent()).toBe(log);
  expect((await saved(page)).events.filter((e: { type: string; what?: string }) => e.type === 'attended' && e.what === 'drawing')).toHaveLength(1);
});

test('a strike before Ellery has finished waits for them; restoring a line is seen', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await page.getByRole('button', { name: /^Remove from record: Comment/ }).click(); // while Ellery is still typing
  await expect(page.locator('.viewing')).toHaveCount(0);
  await page.getByRole('button', { name: /^Put back: Comment/ }).click();
  await opened(page).catch(() => undefined);
  await expect(page.locator('#viewing')).toBeVisible({ timeout: 6000 }); // once the opening lines are in
  await expect(thread(page).locator('.said-text')).toContainText([/I can see you've got my record open/, /They'll use them to pass me over/, /Your call/, /Someone else has my record open/, /You started\. Then you put it back\. I saw\./], { timeout: 8000 });
  await expect(page.locator('#decision-note')).toHaveText('Confirming makes this record a basis for allocation: if your place is released, R. Ellery is passed over.');
  await expect(page.getByRole('button', { name: 'Confirm accuracy' })).toBeVisible();
});

test('writing to Ellery: folded behind a button that opens it by keyboard; a draft is kept on reload; erasing it is noticed, never what it said', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await opened(page);
  await expect(page.getByLabel('Write to R. Ellery')).toHaveCount(0); // folded (phase 14)
  const write = page.getByRole('button', { name: 'Write to R. Ellery' });
  await expect(write).toHaveAttribute('aria-expanded', 'false');
  await write.focus();
  await page.keyboard.press('Enter');
  const box = page.getByLabel('Write to R. Ellery');
  await expect(box).toBeFocused();
  await expect(box).toHaveAttribute('maxlength', '200');
  await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
  await box.fill('I could');
  await expect(page.getByRole('button', { name: 'Send' })).toBeEnabled();
  await page.reload();
  await expect(page.getByLabel('Write to R. Ellery')).toHaveValue('I could');
  await page.getByLabel('Write to R. Ellery').fill('');
  await expect(thread(page).locator('#said-erased')).toContainText("You were writing something. You don't have to send it.", { timeout: 5000 });
  expect(JSON.stringify(await saved(page))).not.toContain('I could');
  await page.getByLabel('Write to R. Ellery').fill('again');
  await page.getByLabel('Write to R. Ellery').fill('');
  await page.clock.runFor(3000);
  await expect(thread(page).locator('#said-erased')).toHaveCount(1); // once
});

test('sending a reply: shown exactly as typed (escaped), Seen, then Ellery answers; one message only; logged', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await opened(page);
  const text = '<b>Sorry</b> & "good luck" <img src=x onerror=alert(1)>';
  await page.getByRole('button', { name: 'Write to R. Ellery' }).click();
  await page.getByLabel('Write to R. Ellery').fill(text);
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.locator('#reply-sent')).toBeFocused();
  await expect(page.locator('#reply-sent')).toHaveText('Sent 19:00.');
  const mine = thread(page).locator('#said-sent');
  await expect(mine.locator('.said-text')).toHaveText(`You: ${text}`);
  await expect(mine.locator('b, img')).toHaveCount(0);
  await expect(page.getByLabel('Write to R. Ellery')).toHaveCount(0);
  await expect(mine.locator('.seen')).toHaveText('Seen 19:00', { timeout: 5000 });
  await expect(thread(page).locator('#said-thanks')).toContainText("Don't be sorry. Be quick.", { timeout: 5000 });
  await expect(feed(page)).toContainText('Message to R. Ellery (0291) · Coordinator 0418.');
  await page.reload();
  await expect(thread(page).locator('#said-sent .said-text')).toHaveText(`You: ${text}`);
  await expect(page.locator('#reply-sent')).toBeVisible();
  // It comes back on the player's own record.
  await decide(page, true);
  await pastEncounter(page);
  await cont(page).click();
  await next(page).click();
  await expect(page.getByRole('article', { name: /^Candidate 0418/ }).locator('.contact li').last()).toHaveText('Message sent (Assignment 3)');
});

test('Continue while Ellery is still typing delivers their lines at once; the next press continues', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await decide(page, true); // at once, before any line has arrived
  await next(page).click();
  await heading(page, encounter);
  await expect(thread(page).locator('li')).toHaveCount(5);
  await expect(page.locator('#chat-head')).toContainText('Offline');
  await expect(thread(page).locator('li').last()).toBeFocused();
  await next(page).click();
  await expect(page.locator('#dep-card')).toBeVisible();
});

// ---- The sharp move and the voicemail --------------------------------------------------------------------

test('past the record check the departure is brought forward to within the hour, then the voicemail arrives', async ({ page }) => {
  await page.clock.install({ time: evening(19, 2) });
  await toCheck(page);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await pastEncounter(page);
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
  await expect(page.locator('#call .call-head .portrait.out')).toHaveCount(1); // no bed for Ellery: outlined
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

test("the sting: the player's own record, a receipt, the reservation struck through; then 0347 writes, and Final allocation: now", async ({ page }) => {
  await page.clock.install({ time: evening(19, 30) });
  await toReview(page, { confirm: true });
  // A toast says it first; it is read once the page has been shown.
  await expect(page.locator('.toast')).toContainText('Your record was updated. Coordinator reservation: under review.');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  const own = page.getByRole('article', { name: /^Candidate 0418/ });
  await expect(own.locator('del')).toHaveText('Reserved · Intake 15 (coordinator)');
  await expect(own.locator('.recorded-value')).toHaveText('Under review');
  // Prototype 23: the playtest switch initialled beside Ellery in Stage 2, and the player's record says so, in order.
  await expect(own.locator('.contact li')).toHaveText(['Comment viewed (example item)', 'Annotation viewed (Item 08)', 'Initialled: no place (Assignment 2)', 'Voicemail received 19:30', 'Record confirmed (Assignment 3)']);
  // After Confirm accuracy, the review has no basis.
  await expect(own).toContainText('Voicemail from Candidate 0291 · received 19:30. Not a recorded human basis.');
  await expect(page.locator('.self-line')).toHaveText('Your review has no basis. Your place stays yours unless you give it up.');
  // A receipt, not a form: no confirm buttons, and Withdraw has gone.
  await expect(page.getByRole('button', { name: /Confirm accuracy|Do not confirm/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  await expect(page.locator('main')).toContainText('Responses are recorded as applied.');
  await expect(feed(page).locator('strong').first()).toHaveText('Candidate 0418: reservation under review.');
  await page.reload();
  await expect(page.locator('.toast')).toHaveCount(0); // a reload never replays a toast
  await next(page).focus();
  await page.keyboard.press('Enter');
  // The stage's own move: 55 minutes, on the card, before the end.
  await expect(page.locator('#dep-card')).toBeFocused();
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
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications'); // listed, already read
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText("Message from Coordinator 0347It's fine here. You'll see. Accept.");
  await page.reload();
  await expect(page.locator('#cliffhanger .message')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
});

test('after a correction the basis is the correction; the contact list follows what happened', async ({ page }) => {
  await page.clock.install({ time: evening(19, 30) });
  await toCall(page, { confirm: false });
  await page.locator('audio').evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  await next(page).click();
  const own = page.getByRole('article', { name: /^Candidate 0418/ });
  await expect(own.locator('.contact li')).toHaveText(['Comment viewed (example item)', 'Annotation viewed (Item 08)', 'Initialled: no place (Assignment 2)', 'Voicemail received 19:30 · played', 'Record corrected · 3 lines removed (Assignment 3)']);
  await expect(own).toContainText("Correction to Candidate 0291's record · by Coordinator 0418 · 19:30 · viewed by Coordinator 0347.");
  await expect(page.locator('.self-line')).toHaveText('Your review has a basis. If you confirm the final allocation, your place is released.');
});

test('on the declined path the review is of the carried-forward application', async ({ page }) => {
  await toReview(page, { url: '/?t=stage3-declined' });
  await expect(page.locator('.toast')).toContainText('Application: under review.');
  const own = page.getByRole('article', { name: /^Candidate 0418/ });
  await expect(own.locator('dt').nth(1)).toHaveText('Application');
  await expect(own.locator('del')).toHaveText('Carried forward · Intake 16');
  await expect(feed(page)).toContainText('Candidate 0418: application under review.');
});

test('Stage 3 can be replayed: the encounter starts again; the departure moves only once each way and the call arrives at once', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReview(page, { confirm: false });
  await next(page).click();
  await cont(page).click();
  await page.getByRole('button', { name: 'Replay Assignment 3 from its start' }).click();
  await heading(page, shift);
  await expect(feed(page)).toContainText('Assignment 3 restarted. Previous checks kept.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, encounter);
  await expect(page.locator('.struck-by-you')).toHaveCount(0);
  await expect(page.locator('.viewing')).toHaveCount(0);
  await expect(page.locator('#decided')).toHaveCount(0);
  await expect(thread(page).locator('li')).toHaveCount(0);
  await opened(page);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await pastEncounter(page);
  await expect(page.locator('#dep-card')).toHaveCount(0);
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
  await next(page).click();
  await next(page).click(); // past the receipt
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
  await next(page).click();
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

test('withdraw before Departure keeps Resume until the closing sequence; the final posting has no return', async ({ page }) => {
  await page.clock.install({ time: evening(22, 0) });
  await page.goto('/?t=stage3'); await page.getByRole('button', { name: 'Withdraw application' }).click();
  await expect(page.getByRole('button', { name: 'Resume application' })).toBeVisible();
  await next(page).click(); await heading(page, 'R. Ellery (0291)');
  await next(page).click(); await expect(page.locator('#farewell-thread .said-text')).toHaveText(["They gave me your place.", "I didn't go."]);
  await next(page).click(); await heading(page, 'The next morning'); await next(page).click();
  await expect(page.locator('#intake16')).toBeVisible(); await next(page).click();
  await heading(page, 'Allocation coordinator (temporary)');
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'View your application' })).toHaveCount(0);
});

// ---- Saves, layout, accessibility -------------------------------------------------------------------------

test('invalid Stage 3 saves start fresh', async ({ page }) => {
  await toCall(page, { confirm: false });
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  const at = Date.now();
  const stageAt = v.events.findLastIndex((e: { type: string }) => e.type === 'stage');
  const withInAttempt = (e: object) => ({ ...v, events: [...v.events.slice(0, stageAt + 1), e, ...v.events.slice(stageAt + 1)] });
  for (const broken of [
    { ...v, screen: 's3-end' }, // the review has not begun
    { ...v, screen: 's3-brief' }, // already decided
    { ...v, screen: 's3-records' }, // a cut screen
    { ...v, screen: 's4-brief' }, // a cut stage
    { ...v, screen: 's2-board' }, // back into Stage 2
    { ...v, events: [...v.events, { type: 'struck', at, line: 3, on: true }] }, // no such line
    { ...v, events: v.events.map((e: { type: string }) => e.type === 'decided' ? { ...e, lines: [2, 0, 1] } : e) }, // not in order
    { ...v, events: v.events.map((e: { type: string }) => e.type === 'decided' ? { ...e, lines: [0] } : e) }, // not what was struck
    withInAttempt({ type: 'said', at, line: 'last' }), // Ellery's lines out of order
    withInAttempt({ type: 'sent', at, text: 'x'.repeat(201) }), // too long
    { ...v, events: [...v.events, { type: 'checked', at, self: false, confirmed: true }] }, // a cut event
    { ...v, events: [...v.events, { type: 'audited', at, record: 2 }] }, // a cut event
    { ...v, draft: 'hello' }, // a draft after the decision
    { ...v, drafted: 'yes' },
    { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'approved') }, // Stage 2 not finished
    { ...v, version: 19 }, // an older save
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
  await expect(page.locator('#status-row')).toContainText('Assignment 3 · Record check');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await opened(page);
  await page.getByRole('button', { name: /^Remove from record: Comment/ }).click();
  await expect(page.locator('#viewing')).toBeVisible();
  await page.getByRole('button', { name: 'Write to R. Ellery' }).click();
  await page.getByLabel('Write to R. Ellery').fill('A long message to Ellery that keeps going without a single break or space:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
  await page.getByRole('button', { name: 'Send' }).click();
  expect(await fits(page)).toBe(true);
  // One column (phase 14): the messages, the lines they mean, the decision, the boarding list, the rest of the record.
  const top = (sel: string) => page.locator(sel).first().evaluate(el => el.getBoundingClientRect().top);
  expect(await top('.chat')).toBeLessThan(await top('#contact-block'));
  expect(await top('#contact-block')).toBeLessThan(await top('#decision-slot'));
  expect(await top('#decision-slot')).toBeLessThan(await top('.boarding'));
  expect(await top('.boarding')).toBeLessThan(await top('.check-record'));
  await page.getByRole('button', { name: 'Submit correction' }).click();
  await expect(page.locator('#chat-head')).toContainText('Offline', { timeout: 6000 });
  expect(await fits(page)).toBe(true);
  await next(page).click();
  expect(await fits(page)).toBe(true);
  await cont(page).click();
  expect(await fits(page)).toBe(true);
  await next(page).click();
  await expect(page.locator('#status-row')).toContainText('Assignment 3 · Review');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  expect(await fits(page)).toBe(true);
  await next(page).click();
  await cont(page).click();
  // Brought forward and held at once: on a phone the pill drops the struck time so it fits.
  await expect(departure(page)).toContainText('held');
  expect(await fits(page)).toBe(true);
});

test('on a phone, Ellery comes first: the title, their first line and the first Remove from record button are on the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await opened(page);
  await expect(page.getByRole('heading', { name: encounter, level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(thread(page).locator('li').first()).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: /^Remove from record: / }).first()).toBeInViewport({ ratio: 1 });
  // The decision is within about one more screen; the whole screen is well under the 2,400 px of prototype 24.
  const at = (sel: string) => page.locator(sel).evaluate(el => el.getBoundingClientRect().bottom + scrollY);
  expect(await at('#decide')).toBeLessThan(2 * 844);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(2300);
  expect(await fits(page)).toBe(true);
});

test('the cost is beside the button: with Ellery in a bed, confirming passes no one over, and a correction releases the place to whoever is first in line', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  // R. Ellery in K. Mbeki's bed, C-29; Mbeki is left over. (0347 moves Ellery once, after 4 s: put them back.)
  await page.locator('.pool [data-card="29"]').click();
  await page.locator('[data-bed="28"]').click();
  await page.clock.runFor(4500);
  await page.locator('.pool [data-card="29"]').click();
  await page.locator('[data-bed="28"]').click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await cont(page).click();
  await page.getByRole('button', { name: 'Begin Assignment 3' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await opened(page);
  await expect(page.locator('#decision-note')).toHaveText('Confirming makes this record a basis for allocation.');
  await page.getByRole('button', { name: /^Remove from record: Comment/ }).click();
  await expect(page.locator('#decision-note')).toHaveText('1 line removed. A correction protects R. Ellery, and it becomes the basis of your own review: if you confirm the final allocation, your place is released to K. Mbeki.');
  // Ellery has a bed: the missed call's portrait is solid (phase 14; it was always outlined).
  await page.getByRole('button', { name: 'Submit correction' }).click();
  await pastEncounter(page);
  await cont(page).click();
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
  await expect(page.locator('.call-head .portrait')).toHaveCount(1);
  await expect(page.locator('.call-head .portrait.out')).toHaveCount(0);
});

test('a line from Ellery that arrives out of view is echoed just above the decision, hidden from screen readers (who hear the thread)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: evening() });
  await toCheck(page);
  await opened(page);
  const echo = page.locator('#ellery-echo');
  await expect(echo).toBeHidden();
  await expect(echo).toHaveAttribute('aria-hidden', 'true');
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); // down past the decision, the conversation out of view
  await expect(echo).toBeVisible({ timeout: 5000 });
  await expect(echo).toHaveText(/^R\. Ellery · 19:00( · sent a drawing)?: “/);
  await expect(echo).toHaveText("R. Ellery · 19:00 · sent a drawing: “0402's. They couldn't use it. They're calling us to”", { timeout: 5000 });
});

test('Stage 3 screens have no serious or critical axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage3');
  await axe(page, 'briefing');
  await page.getByRole('button', { name: 'Begin' }).click();
  await opened(page);
  await page.getByRole('button', { name: /^Remove from record: Comment/ }).click();
  await page.getByRole('button', { name: 'Write to R. Ellery' }).click();
  await page.getByLabel('Write to R. Ellery').fill('Hello');
  await expect(page.locator('#viewing')).toBeVisible();
  await axe(page, 'encounter');
  await page.getByRole('button', { name: 'Submit correction' }).click();
  await expect(page.locator('#chat-head')).toContainText('Offline', { timeout: 6000 });
  await axe(page, 'encounter decided');
  await next(page).click();
  await axe(page, 'departure card');
  await cont(page).click();
  await axe(page, 'voicemail');
  await next(page).click();
  await axe(page, 'own record');
  await next(page).click();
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
    await opened(page);
    await shot('2-encounter');
    await page.getByRole('button', { name: /^Remove from record: Comment/ }).click();
    await page.getByRole('button', { name: /^Remove from record: Note/ }).click();
    await expect(thread(page).locator('#said-watched')).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: 'Write to R. Ellery' }).click();
    await page.getByLabel('Write to R. Ellery').fill('I am sorry. I hope you get on it.');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(thread(page).locator('#said-thanks')).toBeVisible({ timeout: 5000 });
    await shot('3-struck');
    await page.getByRole('button', { name: 'Submit correction' }).click();
    await expect(page.locator('#chat-head')).toContainText('Offline', { timeout: 6000 });
    await shot('4-corrected');
    await next(page).click();
    await shot('5-departure');
    await cont(page).click();
    await shot('6-voicemail');
    await next(page).click();
    await shot('7-own-record');
    await next(page).click();
    await shot('8-departure-end');
    await cont(page).click();
    await shot('9-end');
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
  await opened(page);
  await page.getByRole('button', { name: /^Remove from record: Comment/ }).click();
  await expect(page.locator('#viewing')).toContainText(`departed with Intake 14 at ${time}`);
  await page.getByRole('button', { name: 'Submit correction' }).click();
  await pastEncounter(page);
  await cont(page).click();
  await next(page).click();
  await next(page).click();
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
  await next(page).click();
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
  const own = page.getByRole('article', { name: /^Candidate 0418/ });
  await expect(own.locator('.contact')).toContainText('Allocated bed C-29 (Assignment 2)');
  await expect(own.locator('.contact')).not.toContainText('Initialled');
});
