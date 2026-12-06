import { test, expect } from '@playwright/test';
import { heading, pill, main, log, status, evening, saved, toOffer, a1, ellery, a2, a3 } from './helpers';

// Stage 2, the night (docs/stage-2.md). ?t=stage2 fills in Stage 1: Item 03 Neither (J. Okonkwo recorded, M. Haddad left out),
// Item 02 In writing, contact Sam.
test.use({ reducedMotion: 'reduce' });
const night = async (page: import('@playwright/test').Page) => { await page.clock.install({ time: evening(20, 1) }); await page.goto('./?t=stage2'); await heading(page, 'The person you left out'); };

test('accepting: the departure comes forward to 25 minutes, rounded up; the status row appears; Assignment 1 begins', async ({ page }) => {
  await page.clock.install({ time: evening(20, 2) });
  await toOffer(page);
  await page.getByRole('button', { name: 'Accept the position' }).click();
  await heading(page, 'The person you left out');
  await expect(main(page)).toContainText('Intake 15 departure brought forward');
  await expect(main(page)).toContainText('Assignment 1 begins now.');
  await expect(pill(page)).toContainText('20:30');
  await expect(pill(page).locator('del')).toHaveText('23:59');
  await expect(status(page)).toContainText('Sam: seat C-30 · reserved');
  await expect(status(page)).toContainText('You: seat C-29');
  await expect(status(page)).toContainText('Coordinators online: 3');
  await expect(log(page)).toContainText('Intake 15 departure: 23:59 → 20:30');
  await expect(log(page)).toContainText('Seat C-30 reserved: Sam.');
  // The struck old time goes after about 90 seconds.
  await page.clock.runFor(95_000);
  await expect(pill(page).locator('del')).toHaveCount(0);
});

test('messages type one at a time without reduced motion, then the task appears', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  await page.goto('./?t=stage2');
  await expect(page.locator('.typing')).toContainText('is typing…');
  await expect(page.getByRole('button', { name: 'Approve with your signature' })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-thread="a1"] .msg')).toHaveCount(5);
  await page.close();
});

test('Assignment 1 applied: the other person is excluded in your name, with the count', async ({ page }) => {
  await night(page);
  await expect(main(page)).toContainText("They'll start with the ones you've already signed for.");
  await expect(main(page)).toContainText('Sami and Leila and I are still here.');
  await page.getByRole('button', { name: 'Approve with your signature' }).click();
  await expect(main(page)).toContainText('A selection is required.');
  await page.getByRole('checkbox', { name: /D\. Okafor/ }).check();
  await page.getByRole('button', { name: 'Approve with your signature' }).click();
  await expect(main(page)).toContainText('4,998 on file');
  await expect(main(page)).toContainText('notified: no place · in writing (your preference, Item 02)');
  await expect(main(page)).toContainText('Twice, then.');
  await expect(status(page)).toContainText('Coordinators online: 2');
  await expect(log(page)).toContainText('M. Haddad notified: no place · in writing. Approved by Candidate 0418.');
  await page.reload();
  await expect(main(page)).toContainText('Twice, then.');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(main(page)).toContainText("The box said select one. It didn't stop you ticking two.");
});

test('Assignment 1, both ticked: cannot be applied; seat under review; departure −3; Select one (enforced)', async ({ page }) => {
  await night(page);
  const before = await pill(page).locator('.dep-time').textContent();
  await page.getByRole('checkbox', { name: /M\. Haddad/ }).check();
  await page.getByRole('checkbox', { name: /D\. Okafor/ }).check();
  await page.getByRole('button', { name: 'Approve with your signature' }).click();
  await expect(main(page)).toContainText('Two selections for one seat. No rule applies.');
  await expect(main(page)).toContainText('Response could not be applied.');
  await expect(main(page)).toContainText('Seat C-28: unallocated. M. Haddad and D. Okafor: pending.');
  await expect(main(page)).toContainText("Your standing: under review. Sam's seat: under review. One more response that cannot be applied releases it.");
  await expect(main(page)).toContainText('It says pending. Is pending good?');
  await expect(main(page).locator('.updated-badge')).toContainText('Select one (enforced)');
  await expect(main(page).getByRole('radio')).toHaveCount(2);
  await expect(status(page)).toContainText('Sam: seat C-30 · under review');
  expect(before).toBe('20:30');
  await expect(pill(page).locator('.dep-time')).toHaveText('20:27');
  await expect(log(page)).toContainText('Candidate 0418: standing under review (1).');
  await page.reload();
  await expect(main(page).locator('.updated-badge')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(main(page)).toContainText("You ticked both. It didn't know what to do. Look at the form now. It does.");
});

test('Ellery, live: one reply, 0402’s notes in a dialog, then precedents in the status row', async ({ page }) => {
  await night(page);
  await page.getByRole('checkbox', { name: /D\. Okafor/ }).check();
  await page.getByRole('button', { name: 'Approve with your signature' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'R. Ellery is online');
  await expect(main(page)).toContainText('On the forums they call it the Singularity.');
  await expect(main(page)).toContainText('You can send one reply.');
  await page.getByRole('button', { name: 'Why should I believe you?' }).click();
  await expect(main(page)).toContainText("Don't. Believe 0402. I've attached what they left.");
  await expect(page.getByRole('button', { name: 'What do you mean, stops needing us?' })).toHaveCount(0);
  await expect(status(page)).not.toContainText('Precedents');
  await page.getByRole('button', { name: /0402-notes\.jpg/ }).click();
  const d = page.getByRole('dialog');
  await expect(d).toContainText('At 5,000 a basis is standing.');
  await expect(d).toContainText('Two answers to one question. A number that isn\'t on the list. A mark that isn\'t yours.');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: /0402-notes\.jpg/ })).toBeFocused();
  await expect(status(page)).toContainText('Precedents on file: 4,998 of 5,000');
  await expect(main(page)).toContainText("Your count's on your receipts. 4,998.");
  await page.reload();
  await expect(page.getByRole('button', { name: 'Continue to Assignment 2' })).toBeVisible();
});

const toA2 = async (page: import('@playwright/test').Page) => { await night(page); await a1(page, ['D. Okafor']); await ellery(page); await heading(page, 'The person who got the seat'); };

test('Assignment 2, a listed number: that person is released in your name', async ({ page }) => {
  await toA2(page);
  await expect(main(page)).toContainText('sent from Intake 14, in transit');
  await expect(main(page)).toContainText("Required to seat a dependant: A. Okonkwo (J. Okonkwo's mother).");
  await expect(main(page)).toContainText('Coordinator 0347 is viewing this form.');
  await page.getByRole('button', { name: 'Release with your signature' }).click();
  await expect(main(page)).toContainText('Enter a candidate number.');
  await page.getByLabel('Candidate number to release').fill('0367');
  await page.getByRole('button', { name: 'Release with your signature' }).click();
  await expect(main(page)).toContainText('H. Osei');
  await expect(main(page)).toContainText('4,999 on file');
  await expect(main(page)).toContainText("Thank you. I'm sorry it was you who had to.");
  await expect(status(page)).toContainText('Coordinators online: only you');
});

test('Assignment 2, your own number: your seat goes, without a precedent', async ({ page }) => {
  await toA2(page);
  await page.getByLabel('Candidate number to release').fill('0418');
  await page.getByRole('button', { name: 'Release with your signature' }).click();
  await expect(main(page)).toContainText('none required: a voluntary release is not an exclusion · 4,998 on file, unchanged');
  await expect(main(page)).toContainText("Sam's seat C-30 is kept for a coordinator's dependant.");
  await expect(main(page)).toContainText('You gave yours? Why would you do that?');
  await expect(status(page)).toContainText('You: no seat');
});

for (const [n, line] of [['0347', 'Candidate 0347: allocated, departed with Intake 14. Not on this list.'], ['1234', 'No candidate 1234 on Intake 15.']]) {
  test(`Assignment 2, ${n}: cannot be applied; the field becomes the list`, async ({ page }) => {
    await toA2(page);
    await page.getByLabel('Candidate number to release').fill(n);
    await page.getByRole('button', { name: 'Release with your signature' }).click();
    await expect(main(page)).toContainText(line);
    await expect(main(page)).toContainText('Response could not be applied.');
    await expect(main(page)).toContainText('A. Okonkwo: pending.');
    if (n === '0347') await expect(main(page)).toContainText('Coordinator 0347 stopped viewing this form.');
    await expect(main(page).locator('.updated-badge')).toContainText('Only candidates on this list can be entered');
    await expect(page.getByLabel('Candidate number to release')).toBeDisabled();
    await expect(page.locator('select#release-number option')).toHaveCount(6);
    await expect(main(page)).toContainText("It says pending. She's asking if she should pack.");
    await page.reload();
    await expect(main(page).locator('.updated-badge')).toBeVisible();
  });
}

test('Assignment 3: the voicemail brings the departure forward; your own mark cannot be applied; the pad is removed', async ({ page }) => {
  await toA2(page);
  await a2(page, '1234');
  await heading(page, "R. Ellery's record");
  await expect(main(page)).toContainText('R. Ellery went offline.');
  await expect(main(page)).toContainText('Missed call · R. Ellery (0291)');
  await expect(main(page)).toContainText('Intake fifteen, please proceed to boarding.');
  await expect(main(page)).toContainText('boarding called');
  await expect(main(page)).toContainText('“None. Two hives on the allotment, if bees count.”');
  await page.getByRole('button', { name: /Supporting document · Photo/ }).click();
  await expect(page.getByRole('dialog').getByRole('img', { name: /beehives/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Submit your mark' })).toBeDisabled();
  // Drawn on the pad with a pointer.
  const box = (await page.locator('#mark-pad').boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20); await page.mouse.down(); await page.mouse.move(box.x + 120, box.y + 60, { steps: 5 }); await page.mouse.up();
  await page.getByRole('button', { name: 'Submit your mark' }).click();
  await expect(main(page)).toContainText('Mark does not match the signature on file.');
  await expect(main(page)).toContainText('R. Ellery: pending.');
  // The second response that cannot be applied releases the person's seat.
  await expect(main(page)).toContainText("Sam's seat C-30: released to the next applicant.");
  await expect(status(page)).toContainText('Sam: seat C-30 · released');
  await expect(main(page).locator('.updated-badge')).toContainText('Initials are adopted from your signature on file');
  await expect(page.locator('#mark-pad')).toHaveCount(0);
  await expect(log(page)).toContainText('Seat C-30 released: Sam.');
  const s = await saved(page);
  expect(s.events.filter(e => e.type === 'departure').map(e => e.reason)).toEqual(['accept', 'unapplied', 'boarding', 'unapplied']);
});

test('applying everything reaches 5,000: Standing basis reached', async ({ page }) => {
  await toA2(page);
  await a2(page, '0388');
  await page.getByRole('button', { name: 'Adopt your initials' }).click();
  await expect(main(page)).toContainText('5,000 on file');
  await expect(main(page)).toContainText('Standing basis reached.');
  await expect(main(page).getByRole('img', { name: 'Your initials' })).toBeVisible();
  await expect(log(page)).toContainText('Standing basis reached.');
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'A voice note');
});

test('reload recovery on every screen of the night', async ({ page }) => {
  await night(page);
  await page.reload(); await heading(page, 'The person you left out');
  await a1(page, ['M. Haddad']);
  await page.reload(); await heading(page, 'R. Ellery is online');
  await page.getByRole('button', { name: 'What do you mean, stops needing us?' }).click();
  await page.reload(); await expect(page.getByRole('button', { name: /0402-notes/ })).toBeVisible();
  await page.getByRole('button', { name: /0402-notes/ }).click(); await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Continue to Assignment 2' }).click();
  await page.reload(); await heading(page, 'The person who got the seat');
  await a2(page, '0352');
  await page.reload(); await heading(page, "R. Ellery's record");
  const s = await saved(page);
  expect(s.events.filter(e => e.type === 'voicemail')).toHaveLength(1);
  await a3(page, true);
  await page.reload(); await heading(page, 'A voice note');
});
