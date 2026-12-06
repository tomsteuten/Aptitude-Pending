import { test, expect, type Page } from '@playwright/test';
import { heading, pill, main, log, status, evening, saved, a1, ellery, a2, a3, toDeparture, decide } from './helpers';

// Stage 3, Departure, the six endings and the clock (docs/stage-3.md). ?t=stage3 fills in Stages 1 and 2:
// M. Haddad left out at Item 03 and again in Assignment 1, Assignment 2 refused (0347), Ellery's record confirmed: 4,999, seat under review.
test.use({ reducedMotion: 'reduce' });
const turn = async (page: Page, h = 20, m = 1) => { await page.clock.install({ time: evening(h, m) }); await page.goto('./?t=stage3'); await heading(page, 'A voice note'); };
const morning = async (page: Page) => { await page.getByRole('button', { name: 'Continue' }).click(); await expect(main(page).locator('.eyebrow').first()).toHaveText('Next morning'); };

test('the turn: 0347’s voice note and record, then the departure brought to at most 4 minutes', async ({ page }) => {
  await turn(page);
  await expect(main(page)).toContainText('“It\'s fine here. You\'ll see. Accept.”');
  await expect(main(page)).toContainText('Sent after Intake 14 departed.');
  await expect(main(page)).toContainText("Plays at your device's volume, even with game sound off.");
  await page.reload();
  await page.getByRole('button', { name: "Open Coordinator 0347's record" }).click();
  await expect(page.locator('#record')).toBeFocused();
  await expect(main(page)).toContainText('M. Ellery');
  await expect(main(page)).toContainText('No photo on file');
  await expect(main(page)).toContainText('R. Ellery (brother or sister) · released: declined to travel');
  await expect(main(page).locator('mark')).toHaveText('Item 03 · Candidate 0418');
  await expect(main(page)).toContainText('Coordinator 0347 is viewing your record.');
  await expect(main(page)).toContainText('Boarding has been called for Intake 15.');
  await page.reload();
  await page.getByRole('button', { name: 'Go to the departure point' }).click();
  await heading(page, 'Boarding has been called');
  await expect(pill(page).locator('.dep-time')).toHaveText('20:06');
  await expect(pill(page)).toHaveClass(/urgent/);
  await expect(main(page)).toContainText('You took 23 seconds over M. Haddad and J. Okonkwo. The coach leaves at 20:06, whether or not you confirm.');
  await expect(main(page)).toContainText('seat C-30 · under review');
  await expect(main(page)).toContainText('4,999 of 5,000');
  await expect(main(page)).toContainText('M. Haddad (2 times), R. Ellery');
  await expect(main(page)).toContainText('Your working style (Item 05): case by case. This is the case.');
  await expect(main(page)).toContainText('We do not choose. You choose. We apply.');
  await expect(main(page)).toContainText('Adds one precedent (5,000). Sam boards with you.');
  await expect(main(page)).toContainText('Every exclusion made with it loses its basis: M. Haddad (2 times), R. Ellery. Intake 15 cannot depart tonight. No one boards, Sam included. Precedents on file: 4,996.');
  await page.getByRole('button', { name: 'Submit with your signature' }).click();
  await expect(main(page)).toContainText('Choose what to do.');
  await page.reload();
  await heading(page, 'Boarding has been called');
  const s = await saved(page);
  expect(s.events.filter(e => e.type === 'boarding')).toHaveLength(1);
});

test('Coordinator: board; the coach leaves; your person’s line uses your first name; 5,000 closes the position', async ({ page }) => {
  await turn(page);
  await toDeparture(page);
  await decide(page, /Confirm the allocation and board/);
  await heading(page, /Intake 15 departed at 20:0\d/);
  await page.reload();
  await heading(page, /Intake 15 departed at/);
  await expect(pill(page)).toContainText('Intake 15 coach departed');
  await morning(page);
  await heading(page, 'You boarded');
  await expect(main(page)).toContainText('30 boarded.');
  await expect(main(page)).toContainText('A message from Sam: “It\'s fine here, Alex. You\'ll see.”');
  await expect(main(page)).toContainText('R. Ellery: no place. Ranked 31 of 31 for Intake 16.');
  await expect(main(page)).toContainText('Standing basis reached at 5,000 precedents. From Intake 17, allocations no longer require a coordinator.');
  await expect(main(page)).toContainText('Candidate 0419 started the assessment at 06:12.');
  await expect(main(page)).toContainText('06:31 · Intake 16 allocation approved · Coordinator 0418');
  await expect(main(page).getByRole('img', { name: 'Your signature' })).toBeVisible();
  await expect(main(page)).toContainText('Coordinator 0418 · position closed. Thank you for your service.');
  await expect(status(page)).toHaveCount(0);
  await expect(log(page)).toContainText('Final allocation confirmed by Candidate 0418.');
});

test('Exchange: give your seat to R. Ellery, and confirm', async ({ page }) => {
  await turn(page);
  await toDeparture(page);
  await page.getByRole('radio', { name: /Give your seat/ }).check();
  await expect(page.getByLabel('Give seat C-29 to').locator('option')).toHaveText(['M. Haddad', 'R. Ellery']);
  await decide(page, /Give your seat/, 'R. Ellery');
  await morning(page);
  await heading(page, 'You gave your seat');
  await expect(main(page)).toContainText('R. Ellery boarded in seat C-29.');
  await expect(main(page)).toContainText('“You gave me yours, not someone else\'s. So I went. My neighbour has the bees.”');
  await expect(main(page)).not.toContainText('feeding the bees');
  await expect(main(page)).toContainText('0418 · gave place.');
  await expect(log(page)).toContainText('Seat C-29 given to R. Ellery.');
});

test('Revoked: every exclusion loses its basis; Intake 15 does not depart', async ({ page }) => {
  await turn(page);
  await toDeparture(page);
  await page.getByRole('radio', { name: /Revoke your signature/ }).check();
  await expect(page.locator('#submit-final')).toHaveText('Revoke your signature');
  await page.locator('#submit-final').click();
  await heading(page, 'Intake 15 did not depart');
  await expect(pill(page)).toContainText('Intake 15 · did not depart');
  await morning(page);
  await heading(page, 'You took your signature back');
  await expect(main(page)).toContainText('Basis withdrawn: approvals signed by Candidate 0418.');
  await expect(main(page)).toContainText('M. Haddad: pending.');
  await expect(main(page)).toContainText('R. Ellery: pending.');
  await expect(main(page)).toContainText('Precedents on file: 4,996 of 5,000.');
  await expect(main(page)).toContainText('A message from Sam: “Are we still going?”');
  await expect(main(page)).toContainText('The Interruption has not been rescheduled.');
  await expect(main(page)).toContainText('They have to ask again.');
});

test('Stayed: release your own seat in Assignment 2, then confirm without one', async ({ page }) => {
  await page.clock.install({ time: evening(20, 1) });
  await page.goto('./?t=stage2');
  await a1(page, ['D. Okafor']);
  await ellery(page);
  await a2(page, '0418');
  await a3(page, true);
  await toDeparture(page);
  await expect(main(page)).toContainText('no seat (released by you)');
  await expect(page.getByRole('radio', { name: /Confirm the allocation and board/ })).toHaveCount(0);
  await expect(main(page)).toContainText('Adds one precedent (5,000). You have no seat. Sam boards without you.');
  await decide(page, /^Confirm the allocation/);
  await morning(page);
  await heading(page, 'You stayed');
  await expect(main(page)).toContainText('06:31 · Intake 16 allocation approved · Coordinator 0418');
});

test('Left behind: the departure passes during the night, and the coach leaves without you', async ({ page }) => {
  await page.clock.install({ time: evening(20, 1) });
  await page.goto('./?t=stage2');
  await heading(page, 'The person you left out');
  await page.clock.runFor(30 * 60_000);
  await heading(page, 'Intake 15 departed at 20:30');
  await expect(log(page)).toContainText('Intake 15 departed 20:30. Allocation approved by Coordinator 0347.');
  await morning(page);
  await heading(page, 'The coach left without you');
  await expect(main(page)).toContainText('Intake 15 departed at 20:30. Allocation approved by Coordinator 0347. No confirmation from Candidate 0418.');
  await expect(main(page)).toContainText('Sam boarded in seat C-30. You were not on the list.');
  await expect(main(page)).toContainText('“Where are you? They said you\'d be on the next one.”');
  await expect(main(page)).toContainText('Precedents on file: 4,998 of 5,000.');
  await expect(main(page)).toContainText('Candidate 0418: no place. Ranked 31 of 31 for Intake 16. Offered: Allocation coordinator.');
});

test('Left behind after a closed tab: on return the coach has already gone', async ({ page }) => {
  await turn(page);
  await toDeparture(page);
  await page.clock.fastForward(10 * 60_000);
  await page.reload();
  await heading(page, /Intake 15 departed at 20:06/);
});

test('&fast: the departure a few minutes away; with the seat released, neither of you is on the list', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await page.goto('./?t=stage2&fast');
  await heading(page, 'The person you left out');
  await expect(page).toHaveURL(/\/Aptitude-Pending\/$/);
  await expect(pill(page).locator('.dep-time')).toHaveText('21:04');
  await a1(page, ['M. Haddad', 'D. Okafor']);
  await expect(pill(page).locator('.dep-time')).toHaveText('21:01');
  await ellery(page);
  // The second response that cannot be applied brings the departure into the past: the coach leaves at once.
  await page.getByLabel('Candidate number to release').fill('9999');
  await page.getByRole('button', { name: 'Release with your signature' }).click();
  await heading(page, /Intake 15 departed at 20:58/);
  await morning(page);
  await expect(main(page)).toContainText("Sam's seat had been released. Neither of you was on the list.");
});

test('?t=epilogue shows the next morning; Start a new application confirms on the page', async ({ page }) => {
  await page.goto('./?t=epilogue');
  await heading(page, 'You boarded');
  await page.getByRole('button', { name: 'Start a new application' }).click();
  await expect(page.locator('#reset-question')).toBeFocused();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('button', { name: 'Start a new application' })).toBeFocused();
  await page.getByRole('button', { name: 'Start a new application' }).click();
  await page.getByRole('button', { name: 'Clear and start again' }).click();
  await heading(page, 'Allocation coordinator (temporary)');
  await page.reload();
  await heading(page, 'Allocation coordinator (temporary)');
});

test('a tampered save starts fresh', async ({ page }) => {
  await page.goto('./?t=stage3');
  await heading(page, 'A voice note');
  await page.evaluate(() => { const k = 'aptitude-pending:v24'; const s = JSON.parse(localStorage.getItem(k)!); s.events.push({ type: 'a2', at: Date.now(), number: '<b>' }); localStorage.setItem(k, JSON.stringify(s)); });
  await page.reload();
  await heading(page, 'Allocation coordinator (temporary)');
});
