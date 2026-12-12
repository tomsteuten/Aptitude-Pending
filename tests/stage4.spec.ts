import { test, expect, type Page } from '@playwright/test';
import { throughTheEnding } from './ending';
import AxeBuilder from '@axe-core/playwright';

// Stage 4, Departure (prototype 19; phase 9 review changes in prototype 20): one screen, four endings, the next morning straight after. Wording in docs/stage-4.md.
const key = 'aptitude-pending:v36';
const feed = (page: Page) => page.locator('#feed');
const departure = (page: Page) => page.locator('#dep-board');
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const evening = (h = 19, m = 30) => new Date(2026, 10, 28, h, m);
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const main = (page: Page) => page.locator('main');
const c30 = (page: Page) => page.locator('#c30');
const choice = (page: Page, name: string) => page.getByRole('listitem', { name });
/** v2: after an ending the contact gets in touch ("Open it"); the truth, then Continue opens the next morning.
 * The truth's reveal is tested in truth.spec.ts; here it is shown at once. */
const morning = (page: Page) => ({
  async click() {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#arrival + .actions').getByRole('button', { name: /^Open/ }).click();
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('button', { name: 'Continue →' }).click();
  },
});
const ellerysNote = (page: Page) => page.locator('#ellery-message');
async function axe(page: Page, where: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map(v => `${where}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

/** Play Stage 3 from ?t=stage3, answering both record checks, then open the final allocation. */
async function toDeparture(page: Page, opts: { ellery?: boolean; self?: boolean; url?: string } = {}) {
  await page.goto(opts.url ?? '/?t=stage3');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue to record check' }).click();
  await page.getByRole('button', { name: opts.ellery ? 'Confirm accuracy' : 'Do not confirm' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: opts.self ? 'Confirm accuracy' : 'Do not confirm' }).click();
  await page.getByRole('button', { name: 'Open final allocation' }).click();
  await heading(page, 'Final allocation');
}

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
  await expect(c30(page)).toContainText('Reserved for the coordinator, on completion of duties · under review');
  await expect(c30(page).locator('.portrait.out')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Not placed (1)' })).toBeVisible();
  await expect(page.locator('.not-placed')).toContainText('R. Ellery (0291)');
  const records = page.getByRole('region', { name: 'Records checked tonight' });
  // Refusing is stated plainly, with what it now means (prototype 20).
  await expect(records.locator('.records-line')).toHaveText("Tonight you confirmed neither record: not R. Ellery's, not your own.");
  await expect(records.locator('#ellery-check')).toHaveText('Not confirmed · you chose Do not confirm at 19:30. It is not a basis for anything tonight.');
  await expect(records.locator('#own-check')).toHaveText('Not confirmed · you chose Do not confirm at 19:30. Your review has no basis: your place stays yours unless you give it up.');
  const service = page.getByRole('region', { name: 'From the Service' });
  await expect(service).toContainText('A place is a seat on the coach. The departure has moved earlier all evening because the Interruption is coming sooner.');
  await expect(service).not.toContainText('protection');
  await expect(service.locator('.service-key')).toHaveText('We do not choose. You choose. We apply. We cannot apply what no one has approved.');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Confirm the final allocation', 'Give your place', 'Draw a response instead', 'Withdraw your application']);
  await expect(choice(page, 'Confirm the final allocation')).toContainText('Intake 15 leaves as you approved it. Your place stays yours.');
  // The choices come before the bed list (prototype 20).
  const top = async (sel: string) => (await page.locator(sel).boundingBox())!.y;
  expect(await top('#decision')).toBeLessThan(await top('.final-board'));
  expect(await top('.your-place')).toBeLessThan(await top('#decision'));
  await expect(choice(page, 'Withdraw your application')).toContainText('Your place is released to the next applicant, R. Ellery (0291).');
  await expect(page.getByRole('button', { name: 'Give my place and confirm' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Submit response' })).toBeDisabled();
  await expect(page.locator('aside').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await expect(feed(page)).toContainText('Final allocation opened · Intake 15.');
  await expect(page.getByRole('button', { name: 'Replay Assignment 3 from its start' })).toHaveCount(0);
  await page.reload();
  await heading(page, 'Final allocation');
  await expect(page.getByRole('heading', { name: 'Your decision' })).toBeVisible();
});

test('on the declined path bed C-30 is the place held for the coordinator, and tonight that is the player', async ({ page }) => {
  await page.goto('/?t=stage4-declined');
  await heading(page, 'Final allocation');
  await expect(main(page)).toContainText('Bed C-30 is held for the coordinator. Tonight, that is you.');
  await expect(c30(page)).toContainText('Held for the coordinator, on completion of duties · under review');
});

// ---- Coordinator --------------------------------------------------------------------------------------------------

test('Coordinator: confirmed by keyboard, the seat is kept; the contact gets in touch, then the next morning; the player never boards', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await page.goto('/?t=stage4');
  const go = page.getByRole('button', { name: 'Confirm final allocation' });
  await go.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#outcome')).toBeFocused();
  await expect(page.locator('#outcome')).toContainText('Final allocation confirmed · 21:00 · Coordinator 0418.');
  await expect(page.locator('#outcome')).toContainText('Bed C-30: Candidate 0418 · You. Your place is kept: you did not confirm your own record, so your review had no basis.');
  await expect(page.locator('#outcome .records-line')).toHaveText("Tonight you confirmed neither record: not R. Ellery's, not your own.");
  await expect(main(page)).toContainText('Responses are recorded as applied.');
  await expect(feed(page)).toContainText('Coordinator 0418 confirmed final allocation.');
  await expect(feed(page)).toContainText('Candidate 0419: application started.');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  await expect(page.locator('#decision')).toHaveCount(0);
  // In place of Continue, the contact gets in touch, the way the player chose in Item 07 (In writing), after the night.
  await expect(page.locator('#arrival')).toHaveText('You have a letter. 05:52');
  await expect(page.getByRole('button', { name: 'Continue →' })).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#outcome')).toContainText('Your place is kept:');
  await expect(page.locator('#arrival')).toHaveText('You have a letter. 05:52');
  await morning(page).click();
  await heading(page, 'The next morning');
  await expect(main(page)).toContainText('Intake 15 departed at 05:40 · Sun 29 Nov. It was held for the boarding list. 29 boarded. Bed C-30 stayed reserved for the coordinator.');
  await expect(main(page)).not.toContainText('was on it');
  await expect(main(page)).toContainText('Candidate 0419 started the assessment at 06:12.');
  await expect(ellerysNote(page).locator('q')).toHaveText("You kept your place. I'd have wanted to, too. 0419 took over at six.");
  await expect(ellerysNote(page).locator('.portrait.out')).toHaveCount(1);
  await expect(ellerysNote(page)).not.toContainText('sent 05:31');
  await expect(feed(page)).toContainText('Intake 15 departed 05:40 · 29 boarded.');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 departed 05:40.');
  await expect(page.getByRole('button', { name: 'Start a new application' })).toBeVisible();
  await throughTheEnding(page);
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Final allocation');
  await expect(page.locator('#outcome')).toBeVisible();
  await page.reload();
  await heading(page, 'Final allocation'); // the next morning is shown once
  await expect(page.locator('#arrival')).toBeVisible(); // and the letter can be read again
});

test('the record checks matter: having confirmed both, confirming releases the player\'s own place and Ellery is passed over', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page, { ellery: true, self: true });
  const records = page.getByRole('region', { name: 'Records checked tonight' });
  await expect(records.locator('.records-line')).toHaveText("Tonight you confirmed both records: R. Ellery's and your own.");
  await expect(records.locator('#ellery-check')).toHaveText('Confirmed by you · 19:30. A confirmed record is a basis for allocation: R. Ellery is passed over for any place released tonight.');
  await expect(records.locator('#own-check')).toHaveText('Confirmed by you · 19:30. It is the basis of your review: if you confirm the allocation, your place is released.');
  // The interface says plainly what a confirmed record now means.
  await expect(choice(page, 'Confirm the final allocation')).toContainText('Your own record, which you confirmed, is the basis of your review: your place is released. No one is left to take it. R. Ellery (0291) is passed over: you confirmed their record.');
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  const outcome = page.locator('#outcome');
  await expect(outcome).toContainText("Your place was released on review. Basis: Candidate 0418's record, confirmed accurate by Coordinator 0418 · 19:30.");
  await expect(outcome).toContainText('R. Ellery (0291) was passed over: you confirmed their record.');
  await expect(outcome).toContainText('No one was left to take it. Bed C-30 is empty.');
  await expect(outcome.locator('.records-line')).toHaveText("Tonight you confirmed both records: R. Ellery's and your own.");
  await expect(c30(page).locator('del')).toHaveText('Candidate 0418 · You');
  await expect(c30(page).locator('.recorded-value')).toHaveText('Empty');
  await expect(c30(page).locator('.portrait.out')).toHaveCount(1);
  await expect(feed(page)).toContainText('Candidate 0418: place released on review.');
  await morning(page).click();
  await expect(main(page)).toContainText('29 boarded.');
  await expect(main(page)).not.toContainText('Bed C-30 stayed reserved');
  await expect(ellerysNote(page).locator('q')).toHaveText("They passed me over. You'd confirmed my record. 0419 took over at six.");
});

test('having confirmed only their own record, confirming gives the player\'s place to Ellery, who goes', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page, { self: true });
  await expect(choice(page, 'Confirm the final allocation')).toContainText('your place is released to the next applicant, R. Ellery (0291).');
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await expect(c30(page).locator('.recorded-value')).toHaveText('R. Ellery (0291)');
  await expect(page.getByRole('heading', { name: 'Not placed (0)' })).toBeVisible();
  // Refusing Ellery's record mattered: they were not passed over.
  await expect(page.locator('#outcome')).toContainText('R. Ellery (0291) was not passed over: you did not confirm their record.');
  await expect(page.locator('#outcome .records-line')).toHaveText("Tonight you confirmed your own record, not R. Ellery's.");
  await expect(feed(page)).toContainText('R. Ellery (0291): allocated C-30.');
  await morning(page).click();
  await expect(main(page)).toContainText('30 boarded.');
  await expect(ellerysNote(page).locator('q')).toHaveText("They gave me your place. I'm going. My neighbour has the bees. I'm sorry it was yours.");
  // Nobody who boards is heard from again: Ellery's note was sent before Intake 15 departed.
  await expect(ellerysNote(page).locator('.caption')).toHaveText('sent 05:31, before Intake 15 departed');
  await expect(ellerysNote(page).locator('.portrait.out')).toHaveCount(0);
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
  await expect(ellerysNote(page).locator('q')).toHaveText("You gave me yours, not someone else's. So I'm going. My neighbour has the bees.");
});

test("Exchange after confirming Ellery's record: Ellery still goes, and says so", async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page, { ellery: true });
  await expect(choice(page, 'Withdraw your application')).toContainText('R. Ellery (0291) is passed over: you confirmed their record.');
  await page.getByRole('radio', { name: 'R. Ellery (0291)' }).check();
  await page.getByRole('button', { name: 'Give my place and confirm' }).click();
  await morning(page).click();
  await expect(ellerysNote(page).locator('q')).toHaveText("You confirmed my record, then gave me your place. I'm going. I don't know what to call that.");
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
  await page.clock.pauseAt(evening(20, 0)); // keep the submission pending until the test advances the clock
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
  await expect(outcome.getByRole('progressbar')).toHaveCount(0);
  await expect(outcome.getByText('Submitting response…')).toBeHidden();
  await expect(outcome.locator('.bar')).toBeVisible();
  await expect(page.locator('#outcome')).toContainText('Intake 15: unprocessed. Departure: —.');
  await expect(page.locator('#outcome .records-line')).toHaveText("Tonight you confirmed neither record: not R. Ellery's, not your own.");
  await expect(page.locator('#outcome')).not.toContainText('Kept on file');
  await expect(feed(page)).toContainText('Response could not be applied.');
  await expect(departure(page).locator('.dep-time')).toHaveText('—');
  await page.reload();
  await expect(page.locator('#not-applied')).toBeVisible();
  await expect(outcome.getByRole('progressbar')).toHaveCount(0);
  await expect(outcome.getByText('Submitting response…')).toBeHidden();
  await expect(page.locator('#arrival')).toHaveText('You have a letter. 05:52'); // the same time, though nothing departed
  await morning(page).click();
  await heading(page, 'The next morning');
  await expect(main(page)).toContainText('Intake 15 did not depart. Its allocation remains unprocessed.');
  await expect(ellerysNote(page).locator('q')).toHaveText("Nothing went. Not them, not us. I don't know yet if that's good. I'm still here.");
  await expect(feed(page)).toContainText('Intake 15: not departed.');
  await expect(departure(page).locator('.dep-time')).toHaveText('—');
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
  await expect(page.locator('#outcome .records-line')).toHaveText("Tonight you confirmed R. Ellery's record, not your own.");
  await morning(page).click();
  await expect(ellerysNote(page).locator('q')).toHaveText("Nothing went. Not them, not us. I don't know yet if that's good. My record's still on file. You confirmed it.");
});

// ---- Withdraw --------------------------------------------------------------------------------------------------

test('Withdraw at Departure: the place goes to Ellery by name, it is final, and Ellery goes', async ({ page }) => {
  await page.goto('/?t=stage4');
  await choice(page, 'Withdraw your application').getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(main(page)).toContainText('Bed C-30: R. Ellery (0291). R. Ellery (0291) was not passed over: you did not confirm their record.');
  await expect(main(page).locator('.records-line')).toHaveText("Tonight you confirmed neither record: not R. Ellery's, not your own.");
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
  await expect(feed(page)).toContainText('R. Ellery (0291): allocated C-30.');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
  await morning(page).click();
  await expect(main(page)).toContainText('30 boarded.');
  await expect(ellerysNote(page).locator('q')).toHaveText("They gave me your place. I'm going. My neighbour has the bees. I'm sorry it was yours.");
});

test("Withdraw at Departure after confirming Ellery's record: Ellery is passed over", async ({ page }) => {
  await toDeparture(page, { ellery: true });
  await page.locator('aside').getByRole('button', { name: 'Withdraw application' }).click();
  await expect(main(page)).toContainText('No one was left to take it. Bed C-30 is empty. R. Ellery (0291) was passed over: you confirmed their record.');
  await expect(main(page).locator('.records-line')).toHaveText("Tonight you confirmed R. Ellery's record, not your own.");
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Open it' }).click();
  await expect(page.locator('#truth-words')).toContainText('I confirmed the boarding list after you withdrew.');
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(main(page)).toContainText('29 boarded.');
  await expect(ellerysNote(page).locator('q')).toHaveText("They passed me over. You'd confirmed my record. 0419 took over at six.");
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

test('?t=epilogue fills in the Coordinator ending and the truth, and shows the next morning; playtest switches leave nothing unread', async ({ page }) => {
  await page.goto('/?t=epilogue');
  await heading(page, 'The next morning');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  await throughTheEnding(page);
  await page.getByRole('button', { name: 'View your application' }).click();
  await expect(page.locator('#outcome')).toContainText('Your place is kept:');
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
    { ...v, events: v.events.filter((e: { type: string; self?: boolean }) => !(e.type === 'checked' && e.self)) }, // Stage 3 not finished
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
  // Withdraw is in Details on a phone; at Departure it is also one of the four choices on the page itself.
  await expect(page.locator('#details').getByRole('button', { name: 'Withdraw application' })).toBeHidden();
  await expect(page.locator('.status-withdraw')).toHaveCount(0);
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(page.locator('#details').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(choice(page, 'Withdraw your application').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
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
