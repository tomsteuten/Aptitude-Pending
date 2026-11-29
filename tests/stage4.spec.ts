import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Stage 4, pre-departure checks (prototype 16), and the epilogue that now follows it. Wording in docs/stage-4.md.
const key = 'aptitude-pending:v14';
const feed = (page: Page) => page.locator('#feed');
const departure = (page: Page) => page.locator('#dep-board');
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const evening = (h = 19, m = 0) => new Date(2026, 10, 28, h, m);
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const cont = (page: Page) => page.getByRole('button', { name: 'Continue', exact: true });
const next = (page: Page) => page.getByRole('button', { name: 'Continue →' });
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

/** From ?t=stage4 through Task 1 to the voicemail. */
async function toCall(page: Page, confirm = true, url = '/?t=stage4') {
  await page.goto(url);
  await heading(page, 'Pre-departure checks');
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, "Confirm accuracy of Candidate 0291's record");
  await page.getByRole('button', { name: confirm ? 'Confirm accuracy' : 'Do not confirm' }).click();
  await next(page).click();
  await cont(page).click(); // past the departure card
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
}
/** On to the player's own record, leaving Item 09 blank or setting it. */
async function toReview(page: Page, opts: { confirm?: boolean; setting?: string; url?: string } = {}) {
  await toCall(page, opts.confirm ?? true, opts.url);
  await next(page).click();
  await heading(page, 'Intake 16 assessment · Item 09');
  if (opts.setting) await page.getByRole('radio', { name: opts.setting }).check();
  await page.getByRole('button', { name: 'Save item' }).click();
  await next(page).click();
  await heading(page, "Confirm accuracy of Candidate 0418's record");
}

test('the end of Stage 3 offers Assignment 4, which begins straight away', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage3');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue to predictions' }).click();
  for (let i = 0; i < 2; i++) {
    await page.getByRole('radio', { name: /^Option B:/ }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
    if (i === 0) await page.getByRole('button', { name: 'Continue' }).click();
  }
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await expect(page.getByRole('button', { name: 'Begin Assignment 4' })).toHaveCount(0); // the departure card first
  await cont(page).click();
  await expect(page.locator('#cliffhanger .message')).toContainText('Message from Coordinator 0347');
  await page.getByRole('button', { name: 'Begin Assignment 4' }).click();
  await heading(page, 'Pre-departure checks');
  await expect(feed(page)).toContainText('Assignment 4 started · pre-departure checks.');
  await expect(page.locator('#online')).toHaveText('Coordinators online: 1 · you');
  await expect(departure(page)).not.toContainText('brought forward');
  await expect(departure(page)).toContainText('22:05');
  await page.reload();
  await heading(page, 'Pre-departure checks');
});

for (const [path, lead] of [['/?t=stage4', 'Intake 15 departs tonight. Two routine tasks are assigned to you before departure.'], ['/?t=stage4-declined', 'Your application remains carried forward to Intake 16.']]) {
  test(`the briefing recaps the audit and lists two tasks, one assigned by Ellery (${path})`, async ({ page }) => {
    await page.clock.install({ time: evening() });
    await page.goto(path);
    await heading(page, 'Pre-departure checks');
    await expect(page.getByRole('region', { name: 'Since your last assignment' }).getByRole('listitem')).toHaveText(['Audit result acknowledged.', 'Intake 15 departure brought forward to 22:05.']);
    await expect(page.locator('.lead')).toContainText(lead);
    const tasks = page.getByRole('table', { name: 'Your tasks · 2' });
    await expect(tasks.getByRole('row')).toHaveText([/Task\s*Assigned by/, /Confirm accuracy of Candidate 0291's record\s*Records/, /Leave Item 09 of Intake 16's assessment blank\s*Candidate 0291 · R\. Ellery/]);
  });
}

test("Task 1: Ellery's record lists what the player saw; confirming it is kept as given, by keyboard", async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Begin' }).click();
  const record = page.getByRole('article', { name: 'Candidate 0291 · R. Ellery' });
  await expect(record).toContainText('Applicant · Intake 15 · notified: no place');
  await expect(record.locator('.contact li')).toHaveCount(4);
  await expect(page.getByText('Confirmed records are used as a basis for allocation.')).toBeVisible();
  await expect(page.locator('#status-progress, #progress')).toContainText(['0 / 2']);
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
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await expect(page.locator('#checked')).toHaveText('Not confirmed · 19:00. The record stands as it is.');
  await expect(feed(page)).toContainText('R. Ellery (0291): record not confirmed.');
});

test('past Task 1 the departure is brought forward to within the hour, then the voicemail arrives', async ({ page }) => {
  await page.clock.install({ time: evening(19, 2) });
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await next(page).click();
  // 45 minutes from 19:02, rounded down to 5: 19:45. The card first, then the call.
  await expect(page.locator('#dep-card del')).toHaveText('22:05');
  await expect(page.locator('#dep-card strong')).toHaveText('19:45');
  await expect(departure(page)).toContainText('brought forward');
  await expect(feed(page).locator('strong').first()).toHaveText('Intake 15 departure: 22:05 → 19:45.');
  await expect(page.locator('audio')).toHaveCount(0);
  await page.reload(); // the card survives a reload
  await cont(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#call')).toBeFocused();
  await expect(page.locator('#call')).toContainText('Missed call · R. Ellery (0291)');
  await expect(page.locator('#call')).toContainText('19:02 · Voicemail · 0:19');
  await expect(feed(page)).toContainText('Voicemail received · R. Ellery (0291).');
  // A native player, never autoplayed, nothing fetched until Play; the transcript is always visible.
  const audio = page.locator('audio');
  await expect(audio).toHaveAttribute('controls', '');
  await expect(audio).toHaveAttribute('preload', 'none');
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
  await expect(page.locator('#bell-panel')).toContainText('Missed call · R. Ellery (0291)Voicemail · 0:19');
});

test('pressing Play is recorded once, whatever the game-sound setting', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aptitude-pending:sound', 'off'));
  await toCall(page);
  await expect(page.locator('audio')).not.toHaveAttribute('muted');
  await page.locator('audio').evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  await page.locator('audio').evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  await expect(feed(page).getByText('Voicemail played · Coordinator 0418.')).toHaveCount(1);
});

test('the missed call buzzes, and the voicemail itself is not fetched before Play', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', r => { if (r.url().includes('/sound/')) requested.push(r.url()); });
  await toCall(page);
  await expect.poll(async () => (await sound(page)).played).toContain('buzz');
  expect(requested.some(u => u.includes('voicemail-mix'))).toBe(false);
});

test('Task 2: leaving Item 09 blank is filled as outline only (auto)', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toCall(page);
  await next(page).click();
  await heading(page, 'Intake 16 assessment · Item 09');
  await expect(page.locator('.intro q')).toHaveText("Leave Item 09 of Intake 16's assessment blank.");
  await expect(page.getByRole('radio')).toHaveCount(2);
  await expect(next(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Save item' }).click();
  await expect(page.locator('#saved')).toBeFocused();
  await expect(page.locator('#saved')).toHaveText(/^Saved without a recorded response · \d{2}:\d{2}\. Recorded response: Outline only \(auto\)\.$/);
  await expect(feed(page)).toContainText('Intake 16 · Item 09: left blank. Recorded: outline only (auto).');
  await expect(page.locator('#progress')).toContainText('2 / 2');
  await page.reload();
  await expect(page.locator('#saved')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Outline only' })).toBeDisabled();
});

test('Task 2: a setting is kept as given, and a draft survives a reload', async ({ page }) => {
  await toCall(page);
  await next(page).click();
  await page.getByRole('radio', { name: 'As selected by the applicant' }).check();
  await page.reload(); // the draft survives
  await expect(page.getByRole('radio', { name: 'As selected by the applicant' })).toBeChecked();
  await page.getByRole('button', { name: 'Save item' }).click();
  await expect(page.locator('#saved')).toHaveText(/^Saved · \d{2}:\d{2} · Recorded response: As selected · Coordinator 0418\.$/);
  await expect(feed(page)).toContainText('Intake 16 · Item 09 set by Coordinator 0418: as selected.');
});

test("the sting: the player's own record, the reservation struck through, their evening as contact; then Final allocation: now", async ({ page }) => {
  await page.clock.install({ time: evening(19, 30) });
  await toReview(page, { confirm: true });
  // A toast says it first; it is read once the page has been shown.
  await expect(page.locator('.toast')).toContainText('Your record was updated. Coordinator reservation: under review.');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  const record = page.getByRole('article', { name: 'Candidate 0418' });
  await expect(record.locator('del')).toHaveText('Reserved · Intake 15 (coordinator)');
  await expect(record.locator('.recorded-value')).toHaveText('Under review');
  await expect(record.locator('.contact li')).toHaveText(['Comment viewed (example item)', 'Annotation viewed (Item 08)', 'Voicemail received 19:30', 'Intake 16 · Item 09 left blank, as requested']);
  // Confirming Ellery's record is the basis for reviewing the player's own.
  await expect(record).toContainText("Candidate 0291's record · confirmed accurate by Coordinator 0418 · 19:30");
  await expect(record.locator('.sign-tag')).toHaveCount(0);
  await expect(feed(page).locator('strong').first()).toHaveText('Candidate 0418: reservation under review.');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await page.reload();
  await expect(page.locator('.toast')).toHaveCount(0); // a reload never replays a toast
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await expect(page.locator('#checked')).toHaveText('Record confirmed · 19:30 · Coordinator 0418. Reservation under review.');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  // The stage's own move: 55 minutes, on the card, before the end.
  await expect(page.locator('#dep-card del')).toHaveText('20:15');
  await expect(page.locator('#dep-card strong')).toHaveText('19:20');
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toHaveCount(0);
  await cont(page).click();
  await expect(page.locator('#cliffhanger')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
  await expect(page.locator('#cliffhanger')).toContainText('Intake 15 · 19:20 · held for the boarding list');
  await expect(departure(page)).toContainText('held for the boarding list');
  await expect(page.locator('.build-end')).toHaveText('This build ends here. Your progress is saved. The overnight record opens after 09:00, your time.');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
});

test('without a confirmation the basis is the voicemail; the contact list follows what happened', async ({ page }) => {
  await page.clock.install({ time: evening(19, 30) });
  await page.goto('/?t=stage4');
  // Opening 0402's record in Stage 3 would be listed; this path did not, but it played the voicemail and set Item 09.
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await next(page).click();
  await cont(page).click();
  await page.locator('audio').evaluate((a: HTMLAudioElement) => a.dispatchEvent(new Event('play')));
  await next(page).click();
  await page.getByRole('radio', { name: 'Outline only' }).check();
  await page.getByRole('button', { name: 'Save item' }).click();
  await next(page).click();
  const record = page.getByRole('article', { name: 'Candidate 0418' });
  await expect(record.locator('.contact li')).toHaveText(['Comment viewed (example item)', 'Annotation viewed (Item 08)', 'Voicemail received 19:30 · played']);
  await expect(record).toContainText('Voicemail from Candidate 0291 · received 19:30');
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await expect(page.locator('#checked')).toHaveText('Not confirmed · 19:30. The record stands as it is.');
  await expect(feed(page)).toContainText('Candidate 0418: record not confirmed.');
});

test('on the declined path the review is of the carried-forward application', async ({ page }) => {
  await toReview(page, { url: '/?t=stage4-declined' });
  const record = page.getByRole('article', { name: 'Candidate 0418' });
  await expect(record.locator('dt').first()).toHaveText('Application');
  await expect(record.locator('del')).toHaveText('Carried forward · Intake 16');
  await expect(feed(page)).toContainText('Candidate 0418: application under review.');
});

test('Stage 4 can be replayed; the departure moves only once and the call arrives at once', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReview(page);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await cont(page).click();
  await page.getByRole('button', { name: 'Replay Assignment 4 from its start' }).click();
  await heading(page, 'Pre-departure checks');
  await expect(feed(page)).toContainText('Assignment 4 restarted. Previous checks kept.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await next(page).click();
  await expect(page.locator('#dep-card')).toHaveCount(0);
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
  await next(page).click();
  await page.getByRole('button', { name: 'Save item' }).click();
  await next(page).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await expect(cont(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
  await expect(feed(page).getByText(/^Intake 15 departure: 22:05 →/)).toHaveCount(1);
});

test('withdrawing in Stage 4 and resuming returns to the same screen', async ({ page }) => {
  await toCall(page);
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await page.reload();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
});

// ---- The epilogue: it now follows Stage 4 -----------------------------------------------------------------

test('after Stage 4, returning from 09:00 the next morning shows what happened overnight', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await toReview(page);
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await cont(page).click();
  await away(page, 11 * 3600_000); // 08:0x: not yet
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
  await away(page, 3600_000); // past 09:00
  await heading(page, 'Overnight');
  await expect(page.getByText('Intake 15 departed at 05:40 · Sun 29 Nov. It was held for the boarding list. 29 boarded.')).toBeVisible();
  await expect(page.locator('.message q')).toHaveText("I wasn't on it. Neither were you. 0419 started at six.");
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 departed 05:40.');
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, "Confirm accuracy of Candidate 0418's record");
  await page.reload();
  await heading(page, "Confirm accuracy of Candidate 0418's record"); // shown once
});

test('?t=epilogue shows the next morning straight away, filling in a finished Stage 4', async ({ page }) => {
  await page.goto('/?t=epilogue');
  await heading(page, 'Overnight');
  await page.getByRole('button', { name: 'View your application' }).click();
  await expect(page.getByRole('heading', { name: 'Final allocation: now.' })).toBeVisible();
});

// ---- Saves, layout, accessibility -------------------------------------------------------------------------

test('invalid Stage 4 saves start fresh', async ({ page }) => {
  await toCall(page);
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  for (const broken of [
    { ...v, screen: 's4-end' }, // Item 09 not saved
    { ...v, screen: 's4-brief' }, // already checked
    { ...v, draft: 1 }, // a draft off Item 09
    { ...v, screen: 's3-end' }, // back into Stage 3
    { ...v, events: [...v.events, { type: 'item09', at: Date.now(), value: 4 }] }, // no such setting
    { ...v, events: [...v.events, { type: 'checked', at: Date.now(), self: 'yes', confirmed: true }] },
    { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'audit-ack') }, // Stage 3 not finished
    { ...v, version: 13 }, // an older save
  ]) {
    await page.goto('/');
    await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(broken)]);
    await page.reload();
    await heading(page, 'Allocation coordinator (temporary)');
  }
});

test('Stage 4 screens fit on a phone, with the status row counting tasks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: evening(19, 30) });
  await page.goto('/?t=stage4');
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('#status-row')).toContainText('Assignment 4 · Record check · 0 / 2');
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await next(page).click();
  expect(await fits(page)).toBe(true);
  await cont(page).click();
  expect(await fits(page)).toBe(true);
  await next(page).click();
  await page.getByRole('button', { name: 'Save item' }).click();
  expect(await fits(page)).toBe(true);
  await next(page).click();
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await cont(page).click();
  // Brought forward and held at once: on a phone the pill drops the struck time so it fits.
  await expect(departure(page)).toContainText('held');
  expect(await fits(page)).toBe(true);
});

test('Stage 4 screens have no serious or critical axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage4');
  await axe(page, 'briefing');
  await page.getByRole('button', { name: 'Begin' }).click();
  await axe(page, 'record check');
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await next(page).click();
  await axe(page, 'departure card');
  await cont(page).click();
  await axe(page, 'voicemail');
  await next(page).click();
  await axe(page, 'item 09');
  await page.getByRole('button', { name: 'Save item' }).click();
  await next(page).click();
  await axe(page, 'own record');
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await cont(page).click();
  await axe(page, 'stage 4 end');
});

test('Stage 4 playthrough screenshots, desktop and phone', async ({ browser }) => {
  for (const [w, h, tag] of [[1280, 900, 'desktop'], [390, 844, 'mobile']] as const) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await page.clock.install({ time: evening(19, 40) });
    const shot = (n: string) => page.screenshot({ path: `test-results/stage4-${n}-${tag}.png`, fullPage: true });
    await page.goto('/?t=stage4');
    await shot('1-briefing');
    await page.getByRole('button', { name: 'Begin' }).click();
    await shot('2-record-check');
    await page.getByRole('button', { name: 'Confirm accuracy' }).click();
    await next(page).click();
    await shot('3-departure');
    await cont(page).click();
    await shot('4-voicemail');
    await next(page).click();
    await page.getByRole('button', { name: 'Save item' }).click();
    await shot('5-item-09');
    await next(page).click();
    await shot('6-sting');
    await page.getByRole('button', { name: 'Do not confirm' }).click();
    await cont(page).click();
    await shot('7-end');
    await page.close();
  }
});
