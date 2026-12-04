import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Stage 4, Departure (prototype 19; phase 9 review changes in prototype 20): one screen, four endings, the next morning straight after. Wording in docs/stage-4.md.
const key = 'aptitude-pending:v20';
const feed = (page: Page) => page.locator('#feed');
const departure = (page: Page) => page.locator('#dep-board');
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const evening = (h = 19, m = 30) => new Date(2026, 10, 28, h, m);
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const main = (page: Page) => page.locator('main');
const c30 = (page: Page) => page.locator('#c30');
const choice = (page: Page, name: string) => page.getByRole('listitem', { name });
const morning = (page: Page) => page.getByRole('button', { name: 'Continue →' });
async function axe(page: Page, where: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map(v => `${where}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

/** Play Stage 3 from ?t=stage3: confirm R. Ellery's record, or strike every line and correct it; then open the final allocation. */
async function toDeparture(page: Page, opts: { confirm?: boolean; url?: string } = {}) {
  const confirm = opts.confirm ?? true;
  await page.goto(opts.url ?? '/?t=stage3');
  await page.getByRole('button', { name: 'Begin' }).click();
  if (!confirm) { const strike = page.getByRole('button', { name: /^Remove from record: / }); while (await strike.count()) await strike.first().click(); }
  await page.getByRole('button', { name: confirm ? 'Confirm accuracy' : 'Submit correction' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  if (await page.getByRole('heading', { name: "Confirm accuracy of Candidate 0291's record", level: 1 }).count()) await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue →' }).click(); // past the voicemail
  await page.getByRole('button', { name: 'Continue →' }).click(); // past the player's own record
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Open final allocation' }).click();
  await heading(page, 'Final allocation');
}
const correctedLine = "You corrected R. Ellery's record, in your name: 3 lines removed, viewed by Coordinator 0347.";
const confirmedLine = "You confirmed R. Ellery's record as it stood.";

// ---- The screen -----------------------------------------------------------------------------------------------

test('the end of Stage 3 opens Departure: the checks, the Service, the player\'s place, four plain options, then the board', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page);
  await expect(main(page).locator('.eyebrow').first()).toHaveText('Intake 15 / Departure');
  await expect(main(page)).toContainText("Intake 15's coach is waiting at the departure point.");
  await expect(page.locator('.bed-grid > li')).toHaveCount(29);
  await expect(page.getByRole('region', { name: 'Your place' }).locator('#c30')).toBeVisible();
  await expect(c30(page)).toContainText('C-30');
  await expect(c30(page)).toContainText('Candidate 0418 · You');
  await expect(c30(page)).toContainText('Reserved · under review');
  await expect(c30(page).locator('.portrait.out')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Not placed (1)' })).toBeVisible();
  await expect(page.locator('.not-placed')).toContainText('R. Ellery (0291)');
  const records = page.getByRole('region', { name: 'Your record check' });
  // The encounter's outcome is stated plainly, with what it now means (prototype 24).
  await expect(records.locator('.records-line')).toHaveText(confirmedLine);
  await expect(records.locator('#ellery-check')).toHaveText('Confirmed by you · 19:30. A confirmed record is a basis for allocation: if your place is released, R. Ellery is passed over. You can still give it to them yourself.');
  await expect(records.locator('#own-check')).toHaveText('Under review · no basis. Your place stays yours unless you give it up.');
  const service = page.getByRole('region', { name: 'From the Service' });
  await expect(service).not.toContainText('A place is protection'); // cut in phase 14
  await expect(service.locator('.service-key')).toHaveText('We do not choose. You choose. We apply.');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Confirm the final allocation', 'Give your place', 'Draw a response instead', 'Withdraw your application']);
  await expect(choice(page, 'Confirm the final allocation')).toContainText('Intake 15 leaves as you approved it. Your place stays yours.');
  // The choices come before the bed list (prototype 20).
  const top = async (sel: string) => (await page.locator(sel).boundingBox())!.y;
  expect(await top('#decision')).toBeLessThan(await top('.final-board'));
  expect(await top('.your-place')).toBeLessThan(await top('#decision'));
  await expect(choice(page, 'Withdraw your application')).toContainText('Your place is released. No one is left to take it. R. Ellery (0291) is passed over: you confirmed their record.');
  await expect(page.getByRole('button', { name: 'Give my place and confirm' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Submit response' })).toBeDisabled();
  await expect(page.locator('aside').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await expect(feed(page)).toContainText('Final allocation opened · Intake 15.');
  await expect(page.getByRole('button', { name: 'Replay Assignment 3 from its start' })).toHaveCount(0);
  await page.reload();
  await heading(page, 'Final allocation');
  await expect(page.getByRole('heading', { name: 'Your decision' })).toBeVisible();
});

test('on the declined path bed C-30 is the place held for the coordinator, and that is the player', async ({ page }) => {
  await page.goto('/?t=stage4-declined');
  await heading(page, 'Final allocation');
  await expect(main(page)).toContainText('Bed C-30 is held for the coordinator. That is you.');
  await expect(c30(page)).toContainText('Held for the coordinator · under review');
});

// ---- Coordinator --------------------------------------------------------------------------------------------------

test('Coordinator after Confirm accuracy: confirmed by keyboard, the place is kept; Continue opens the next morning at once', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await toDeparture(page);
  const go = page.getByRole('button', { name: 'Confirm final allocation' });
  await go.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#outcome')).toBeFocused();
  await expect(page.locator('#outcome')).toContainText('Final allocation confirmed · 21:00 · Coordinator 0418.');
  await expect(page.locator('#outcome')).toContainText('Bed C-30: Candidate 0418 · You. Your place is kept: your review had no basis.');
  await expect(page.locator('#outcome .records-line')).toHaveText(confirmedLine);
  await expect(main(page)).toContainText('Responses are recorded as applied.');
  await expect(feed(page)).toContainText('Coordinator 0418 confirmed final allocation.');
  // Logged once, in Stage 1 (phase 14): not again here.
  expect((await feed(page).textContent())!.split('Candidate 0419: application started.').length - 1).toBe(1);
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  await expect(page.locator('#decision')).toHaveCount(0);
  // True after the ending (phase 14): boarding, no longer held; the place kept, no longer under review.
  await expect(main(page).locator('.lead')).toHaveText('Intake 15 is boarding.');
  await expect(page.getByRole('region', { name: 'From the Service' }).locator('p').first()).toHaveText('Intake 15 was held for the boarding list until a coordinator confirmed this allocation.');
  await expect(c30(page)).toContainText('Reserved · kept');
  await expect(page.locator('#own-check')).toHaveText('Under review · no basis.'); // what it would mean is gone once decided
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 coach boarding.');
  await expect(departure(page)).not.toContainText('held');
  await page.reload();
  await expect(page.locator('#outcome')).toContainText('Your place is kept:');
  await morning(page).focus();
  await page.keyboard.press('Enter');
  await heading(page, 'The next morning');
  await expect(main(page)).toContainText('Intake 15 departed at 05:40 · Sun 29 Nov. It was held for the boarding list. 30 boarded. Candidate 0418 was on it.');
  await expect(main(page)).toContainText('Candidate 0419 started the assessment at 06:12.');
  await expect(page.locator('.message q')).toHaveText("You kept your place. You confirmed my record first. 0419 started at six.");
  await expect(page.locator('.message .portrait.out')).toHaveCount(1);
  await expect(feed(page)).toContainText('Intake 15 departed 05:40 · 30 boarded.');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 departed 05:40.');
  // The 06:31 line (phase 14): the signature, still in use. No explanation.
  const reveal = page.locator('#intake16');
  await expect(reveal.locator('.intake16-line')).toHaveText('06:31 · Intake 16 allocation approved · Coordinator 0418');
  await expect(reveal).toContainText('Approved by');
  await expect(reveal.getByRole('img', { name: 'Your signature' })).toBeVisible();
  await expect(feed(page)).toContainText('Intake 16 allocation approved · Coordinator 0418 · 06:31.');
  await expect(page.getByRole('button', { name: 'Start a new application' })).toBeVisible();
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Final allocation');
  await expect(page.locator('#outcome')).toBeVisible();
  await expect(main(page).locator('.lead')).toHaveText('Intake 15 departed at 05:40 · Sun 29 Nov.');
  await page.reload();
  await heading(page, 'Final allocation'); // the next morning is shown once
});

test('after a correction, confirming releases the player\'s place to Ellery, who goes: the correction is the basis', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page, { confirm: false });
  const records = page.getByRole('region', { name: 'Your record check' });
  await expect(records.locator('.records-line')).toHaveText(correctedLine);
  await expect(records.locator('#ellery-check')).toHaveText('Corrected by you · 19:30. It is not a basis for anything tonight.');
  await expect(records.locator('#own-check')).toHaveText('Under review · basis: your correction. If you confirm the allocation, your place is released.');
  await expect(choice(page, 'Confirm the final allocation')).toContainText('Intake 15 leaves as you approved it. Your correction is the basis of your review: your place is released to the next applicant, R. Ellery (0291).');
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  const outcome = page.locator('#outcome');
  await expect(outcome).toContainText("Your place was released on review. Basis: your correction to Candidate 0291's record · Coordinator 0418 · 19:30.");
  await expect(outcome).toContainText('R. Ellery (0291) was not passed over: you corrected their record.');
  await expect(outcome.locator('.records-line')).toHaveText(correctedLine);
  await expect(c30(page).locator('del')).toHaveText('Candidate 0418 · You');
  await expect(c30(page).locator('.recorded-value')).toHaveText('R. Ellery (0291)');
  await expect(c30(page).locator('.portrait.out')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Not placed (0)' })).toBeVisible();
  await expect(feed(page)).toContainText('Candidate 0418: place released on review.');
  await expect(feed(page)).toContainText('R. Ellery (0291): allocated C-30.');
  await morning(page).click();
  await expect(main(page)).toContainText('30 boarded.');
  await expect(main(page)).not.toContainText('Candidate 0418 was on it.');
  await expect(page.locator('.message q')).toHaveText("They gave me your place. I went. My neighbour has the bees. I'm sorry it was yours.");
  await expect(page.locator('.message .portrait.out')).toHaveCount(0);
});

// ---- Exchange --------------------------------------------------------------------------------------------------

test('Exchange: choosing Ellery by keyboard and giving the place; Ellery goes, and the player is outlined', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage4');
  const radio = page.getByRole('radio', { name: 'R. Ellery (0291)' });
  await radio.focus();
  await page.keyboard.press('Space');
  await expect(radio).toBeChecked();
  const give = page.getByRole('button', { name: 'Give my place and confirm' });
  await expect(give).toBeEnabled();
  await give.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#outcome')).toContainText('Final allocation confirmed · 19:30 · Coordinator 0418.');
  await expect(page.locator('#outcome')).toContainText('Given by Coordinator 0418.');
  await expect(c30(page).locator('del')).toHaveText('Candidate 0418 · You');
  await expect(c30(page).locator('.recorded-value')).toHaveText('R. Ellery (0291)');
  await expect(page.getByRole('heading', { name: 'Not placed (0)' })).toBeVisible();
  await expect(feed(page)).toContainText("Candidate 0418's place given to R. Ellery (0291) by Coordinator 0418.");
  await morning(page).click();
  await expect(main(page)).toContainText('30 boarded.');
  await expect(page.locator('.message q')).toHaveText("You gave me yours, not someone else's. So I went. My neighbour has the bees.");
});

test("Exchange after confirming Ellery's record: Ellery still goes, and says so", async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page, { ellery: true });
  await expect(choice(page, 'Withdraw your application')).toContainText('R. Ellery (0291) is passed over: you confirmed their record.');
  await page.getByRole('radio', { name: 'R. Ellery (0291)' }).check();
  await page.getByRole('button', { name: 'Give my place and confirm' }).click();
  await morning(page).click();
  await expect(page.locator('.message q')).toHaveText("You confirmed my record, then gave me your place. I went. I don't know what to call that.");
});

// ---- Unapplied --------------------------------------------------------------------------------------------------

test('Unapplied: a typed response hangs, then cannot be applied; the departure shows a dash', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Type instead' }).click();
  await expect(page.getByLabel('Your response')).toBeFocused();
  await page.keyboard.type('<b>no</b>');
  const submit = page.getByRole('button', { name: 'Submit response' });
  await expect(submit).toBeEnabled();
  await page.reload(); // the draft is kept
  await expect(page.getByLabel('Your response')).toHaveValue('<b>no</b>');
  await page.getByRole('button', { name: 'Submit response' }).click();
  const outcome = page.locator('#outcome');
  await expect(outcome).toContainText('Written response: “<b>no</b>”. It follows no listed rule.');
  await expect(outcome).toContainText('Submitting response…');
  await expect(outcome.getByRole('progressbar')).toBeVisible();
  await expect(outcome).not.toContainText('Response could not be applied.');
  await expect(feed(page)).toContainText('Response submitted · Coordinator 0418.');
  await expect(feed(page)).not.toContainText('could not be applied'); // the log does not give it away
  await page.reload(); // during the hang: the frozen submission, still
  await expect(page.locator('#outcome')).toContainText('Submitting response…');
  await expect(page.locator('#outcome')).not.toContainText('Response could not be applied.');
  await page.clock.fastForward(2500);
  await expect(page.locator('#not-applied')).toHaveText('Response could not be applied.');
  await expect(page.locator('#not-applied')).toBeFocused();
  await expect(page.locator('#outcome')).toContainText('Intake 15: unprocessed. Departure: —.');
  await expect(page.locator('#outcome .records-line')).toHaveText(correctedLine);
  await expect(page.locator('#outcome')).toContainText("Kept on file: your correction to Candidate 0291's record.");
  await expect(feed(page)).toContainText('Response could not be applied.');
  await expect(departure(page).locator('.dep-time')).toHaveText('—');
  await page.reload();
  await expect(page.locator('#not-applied')).toBeVisible();
  await morning(page).click();
  await heading(page, 'The next morning');
  await expect(main(page)).toContainText('Intake 15 did not depart. Its allocation remains unprocessed.');
  await expect(page.locator('.message q')).toHaveText("Nothing went. Not them, not us. I don't know yet if that's good. I'm still here.");
  await expect(feed(page)).toContainText('Intake 15: not departed.');
  await expect(departure(page).locator('.dep-time')).toHaveText('—');
  // No 06:31 line after Unapplied.
  await expect(page.locator('#intake16')).toHaveCount(0);
  await expect(feed(page)).not.toContainText('Intake 16 allocation approved');
  await page.getByRole('button', { name: 'View your application' }).click();
  await expect(main(page).locator('.lead')).toHaveText("Intake 15's coach is still at the departure point.");
});

test('Unapplied: a drawn response is shown with its text; confirmed records stay on file', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page, { ellery: true });
  const pad = page.locator('#response-pad');
  await pad.scrollIntoViewIfNeeded();
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + 30, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 60, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('#response-pad path')).toHaveCount(1);
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.locator('#outcome')).toContainText('Drawn response: 1 stroke. It follows no listed rule.');
  await page.clock.fastForward(2500);
  await expect(page.locator('#outcome')).toContainText("Kept on file: Candidate 0291's record, confirmed accurate by Coordinator 0418.");
  await expect(page.locator('#outcome .records-line')).toHaveText(confirmedLine);
  await morning(page).click();
  await expect(page.locator('.message q')).toHaveText("Nothing went. Not them, not us. I don't know yet if that's good. My record's still on file. You confirmed it.");
});

// ---- Withdraw --------------------------------------------------------------------------------------------------

test('Withdraw at Departure: the place goes to Ellery by name, it is final, and Ellery goes', async ({ page }) => {
  await page.goto('/?t=stage4');
  await choice(page, 'Withdraw your application').getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(main(page)).toContainText('Bed C-30: R. Ellery (0291). R. Ellery (0291) was not passed over: you corrected their record.');
  await expect(main(page).locator('.records-line')).toHaveText(correctedLine);
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
  await expect(feed(page)).toContainText('R. Ellery (0291): allocated C-30.');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
  await morning(page).click();
  await expect(main(page)).toContainText('30 boarded.');
  await expect(page.locator('.message q')).toHaveText("They gave me your place. I went. My neighbour has the bees. I'm sorry it was yours.");
  await expect(page.locator('#intake16 .intake16-line')).toHaveText('06:31 · Intake 16 allocation approved · Coordinator 0418'); // Withdraw included
});

test('a withdrawal before Departure still ends on the 06:31 line: the signature was on file before they left', async ({ page }) => {
  await page.goto('/?t=stage2');
  await page.locator('aside').getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await morning(page).click();
  await heading(page, 'The next morning');
  await expect(page.locator('#intake16')).toContainText('06:31 · Intake 16 allocation approved · Coordinator 0418');
  await expect(page.locator('#intake16').getByRole('img', { name: 'Your signature' })).toBeVisible();
});

test("Withdraw at Departure after confirming Ellery's record: Ellery is passed over", async ({ page }) => {
  await toDeparture(page, { ellery: true });
  await page.locator('aside').getByRole('button', { name: 'Withdraw application' }).click();
  await expect(main(page)).toContainText('No one was left to take it. Bed C-30 is empty. R. Ellery (0291) was passed over: you confirmed their record.');
  await expect(main(page).locator('.records-line')).toHaveText(confirmedLine);
  await morning(page).click();
  await expect(main(page)).toContainText('29 boarded.');
  await expect(page.locator('.message q')).toHaveText("They passed me over. You'd confirmed my record. 0419 started at six.");
});

// ---- Ellery's note, switches, saves, layout ------------------------------------------------------------------------

test("Ellery's Stage 2 note ends on something about Ellery: the bees", async ({ page }) => {
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.locator('.pool').getByRole('button', { name: /^R\. Ellery/ }).click();
  await expect(main(page)).toContainText('If I do get a place: I keep two hives on the allotment. Someone will need to feed the bees.');
});

test('?t=epilogue fills in the Coordinator ending after a correction and shows the next morning; playtest switches leave nothing unread', async ({ page }) => {
  await page.goto('/?t=epilogue');
  await heading(page, 'The next morning');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  await expect(page.locator('.message q')).toHaveText("They gave me your place. I went. My neighbour has the bees. I'm sorry it was yours.");
  await page.getByRole('button', { name: 'View your application' }).click();
  await expect(page.locator('#outcome')).toContainText('Your place was released on review.');
});

test('Continue after View your application returns to the same next morning; a stage switch on a finished game starts fresh', async ({ page }) => {
  await page.goto('/?t=epilogue');
  await heading(page, 'The next morning');
  await expect(page).toHaveURL(/\/Aptitude-Pending\/$/);
  const mornings = async () => (JSON.parse((await page.evaluate(k => localStorage.getItem(k)!, key))).events as { type: string }[]).filter(e => e.type === 'epilogue').length;
  expect(await mornings()).toBe(1);
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Final allocation');
  await page.keyboard.press('Tab');
  await morning(page).focus();
  await page.keyboard.press('Enter');
  await heading(page, 'The next morning');
  expect(await mornings()).toBe(1);
  await page.reload();
  await heading(page, 'The next morning');
  // The old ending is not reopened by a jump switch: Departure is fresh and undecided.
  await page.goto('/?t=stage4');
  await heading(page, 'Final allocation');
  await expect(page.locator('#outcome')).toHaveCount(0);
  await expect(page).toHaveURL(/\/Aptitude-Pending\/$/);
  await page.reload();
  await heading(page, 'Final allocation');
});

test('invalid Departure saves start fresh', async ({ page }) => {
  await page.goto('/?t=stage4');
  const saved = await page.evaluate(k => localStorage.getItem(k)!, key);
  const v = JSON.parse(saved);
  const final = (x: object) => ({ type: 'final', at: Date.now(), to: null, response: null, ...x });
  for (const broken of [
    { ...v, events: [...v.events, final({ ending: 'coordinator' }), final({ ending: 'coordinator' })] }, // decided twice
    { ...v, events: [...v.events, final({ ending: 'exchange', to: 0 })] }, // A. Moreau already has a bed
    { ...v, events: [...v.events, final({ ending: 'unapplied' })] }, // no response
    { ...v, events: [...v.events, { type: 'unapplied', at: Date.now() }] }, // a result with no submission
    { ...v, events: [...v.events, final({ ending: 'leave' })] }, // no such ending
    { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'receipt') }, // Stage 3 not finished
    { ...v, events: [...v.events, { type: 'struck', at: Date.now(), line: 0, on: false }] }, // the encounter after Stage 3
    { ...v, screen: 's3-end' }, // back into Stage 3
    { ...v, screen: 'epilogue', epilogueFrom: 's4-final' }, // no decision yet
    { ...v, response: { kind: 'typed', text: '' } },
  ]) {
    await page.goto('/');
    await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(broken)]);
    await page.reload();
    await heading(page, 'Allocation coordinator (temporary)');
  }
  await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, saved]);
  await page.reload();
  await heading(page, 'Final allocation');
});

test('Departure, its endings and the next morning fit on a phone, with the status row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage4');
  expect(await fits(page)).toBe(true);
  await expect(page.locator('#status-row .status-text')).toHaveText('Departure · Final allocation');
  // Withdraw is the page's fourth option here, and in Details; nothing under the status row (phase 14).
  await expect(page.locator('.end-withdraw')).toHaveCount(0);
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(page.locator('aside').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await page.getByRole('button', { name: 'Details' }).click();
  // The decision is reached before the bed list, well within the first few screens (it was after all 29 beds).
  const decisionTop = (await page.locator('#decision').boundingBox())!.y;
  expect(decisionTop).toBeLessThan((await page.locator('.final-board').boundingBox())!.y);
  expect(decisionTop).toBeLessThan(844 * 2.5);
  await page.getByRole('button', { name: 'Type instead' }).click();
  await page.getByLabel('Your response').fill('no');
  await page.getByRole('button', { name: 'Submit response' }).click();
  expect(await fits(page)).toBe(true);
  await page.clock.fastForward(2500);
  await expect(page.locator('#not-applied')).toBeVisible();
  expect(await fits(page)).toBe(true);
  await morning(page).click();
  await heading(page, 'The next morning');
  expect(await fits(page)).toBe(true);
});

test('Departure and its outcome have no serious or critical axe violations', async ({ page }) => {
  await page.goto('/?t=stage4');
  await axe(page, 'departure');
  await page.getByRole('radio', { name: 'R. Ellery (0291)' }).check();
  await page.getByRole('button', { name: 'Give my place and confirm' }).click();
  await axe(page, 'exchange');
});

test('under reduced motion the frozen submission is static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Type instead' }).click();
  await page.getByLabel('Your response').fill('no');
  await page.getByRole('button', { name: 'Submit response' }).click();
  const anim = await page.locator('.spinner').evaluate(el => getComputedStyle(el).animationName);
  expect(anim).toBe('none');
});

// ---- Prototype 23: boarding, Item 07 quoted back, the initials beside the faces ---------------------------------

test('Departure: boarding has been called, the Service quotes Item 07 back, and the initials stay beside each face', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page);
  await expect(main(page).locator('.lead')).toHaveText("Intake 15's coach is waiting at the departure point. Boarding has been called.");
  const service = page.getByRole('region', { name: 'From the Service' });
  // ?t=stage3 answered Item 07 "By clear rules I can follow", with the criterion Order of application.
  await expect(service.locator('.service-style')).toHaveText('Your working style (Item 07): by clear rules you can follow. The rule is yours: Order of application, from your Item 05.');
  await expect(service.locator('p')).toHaveText([/^Intake 15 is held/, /^Your working style/, 'We do not choose. You choose. We apply.']);
  await expect(service).not.toContainText(/\bI\b/);
  // The playtest switch initialled beside R. Ellery with "T".
  const left = page.locator('.not-placed');
  await expect(left.locator('.initialled-by')).toHaveCount(1);
  await expect(left.getByRole('img', { name: 'Your initials: T' })).toBeVisible();
  await expect(left).toContainText(/Initialled by you · \d{2}:\d{2}/);
  // One line beside each face, in their own words (phase 14): Ellery's last sentence.
  await expect(left.locator('.own-line')).toHaveText(['Someone will need to feed the bees.']);
});

test('the declined path keeps the boarding line, then says bed C-30 is the player', async ({ page }) => {
  await toDeparture(page, { url: '/?t=stage3-declined' });
  await expect(main(page).locator('.lead')).toHaveText("Intake 15's coach is waiting at the departure point. Boarding has been called. Bed C-30 is held for the coordinator. That is you.");
});

test('each Item 07 answer has its own line at Departure', async ({ page }) => {
  const lines = [
    ['Case by case, using my judgement', 'Your working style (Item 07): case by case, using your judgement. This is the case.'],
    ['Agreed with the team', 'Your working style (Item 07): agreed with the team. Coordinators online: 1 · you.'],
    ['Left to someone more senior', 'Your working style (Item 07): left to someone more senior. There is no one more senior.'],
  ];
  for (const [answer, line] of lines) {
    // Rewrite the saved Item 07 answer of a filled-in game: the line follows it.
    await page.goto('/?t=stage4');
    const i = ['By clear rules I can follow', ...lines.map(l => l[0])].indexOf(answer);
    await page.evaluate(([k, v]) => {
      const s = JSON.parse(localStorage.getItem(k as string)!);
      for (const e of s.events) if (e.type === 'applied' && e.item === 'style') { e.selected = v; e.value = v; }
      localStorage.setItem(k as string, JSON.stringify(s));
      Storage.prototype.setItem = () => {}; // the page's own save on leaving would overwrite the edit
    }, [key, i]);
    await page.goto('/');
    await expect(page.locator('.service-style')).toHaveText(line);
    await page.evaluate(() => localStorage.clear());
  }
});
