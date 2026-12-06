import { test, expect } from '@playwright/test';
import { heading, pill, main, log, evening, fillAbout, answer, toReceipt, toOffer, status } from './helpers';

// Stage 1, the application (docs/opening-sequence.md).
test.use({ reducedMotion: 'reduce' });

test('the posting reads as an ordinary job; the header shows the closing time, not a departure', async ({ page }) => {
  await page.clock.install({ time: evening(20) });
  await page.goto('./');
  await heading(page, 'Allocation coordinator (temporary)');
  await expect(main(page)).toContainText('Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402 · Closing tonight, 23:59 (your time)');
  await expect(main(page)).not.toContainText(/Interruption|Intake|coach|seat/i);
  await expect(pill(page)).toContainText('Applications close 23:59 (your time)');
  await expect(page.locator('#bell')).toHaveCount(0);
  await expect(status(page)).toHaveCount(0);
});

test('a posting opened late closes 45 minutes after it opens, rounded up to 5 minutes', async ({ page }) => {
  await page.clock.install({ time: evening(23, 31) });
  await page.goto('./');
  await expect(pill(page)).toContainText('00:20');
});

test('About you: errors in words beside each field; answers survive a reload', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  await expect(page.locator('#sound-line')).toContainText('Sound is on.');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(main(page)).toContainText('Enter your first name.');
  await expect(main(page)).toContainText("Enter your emergency contact's first name.");
  await expect(main(page)).toContainText('Choose how they are related to you.');
  await expect(main(page)).toContainText('Tick the declaration.');
  await expect(page.getByLabel('First name', { exact: true })).toBeFocused();
  await page.getByLabel('First name', { exact: true }).fill('Tom');
  await page.getByLabel('Their first name').fill('Sam');
  await page.reload();
  await expect(page.getByLabel('First name', { exact: true })).toHaveValue('Tom');
  await expect(page.getByLabel('Their first name')).toHaveValue('Sam');
  await expect(log(page)).toContainText('Application started · Candidate 0418.');
});

test('keyboard only: the whole application, from the posting to the offer', async ({ page }) => {
  await page.goto('./');
  const tabTo = async (name: string | RegExp, role: 'button' | 'radio' | 'checkbox' | 'textbox' | 'combobox' = 'button') => {
    const target = page.getByRole(role, { name, exact: typeof name === 'string' });
    for (let i = 0; i < 60 && !(await target.evaluate(el => el === document.activeElement).catch(() => false)); i++) await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
  };
  /** A radio group is one tab stop: Tab into it, then arrow keys to the option (which checks it). */
  const choose = async (option: string) => {
    const target = page.getByRole('radio', { name: option, exact: true });
    const group = await target.getAttribute('name');
    for (let i = 0; i < 60 && !(await page.evaluate(g => (document.activeElement as HTMLInputElement | null)?.name === g, group)); i++) await page.keyboard.press('Tab');
    for (let i = 0; i < 6 && !(await target.isChecked()); i++) await page.keyboard.press('ArrowDown');
    await expect(target).toBeChecked();
  };
  await tabTo('Start application'); await page.keyboard.press('Enter');
  await heading(page, 'About you');
  await tabTo('First name', 'textbox'); await page.keyboard.type('Kai');
  await tabTo('Their first name', 'textbox'); await page.keyboard.type('Ana');
  await tabTo('Relationship to you', 'combobox'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  await choose('Yes');
  await choose('Good');
  await tabTo(/I confirm/, 'checkbox'); await page.keyboard.press('Space');
  await tabTo('Sign by typing your name'); await page.keyboard.press('Enter');
  await expect(page.getByLabel('Type your name to sign')).toBeFocused();
  await page.keyboard.type('Kai Example');
  await tabTo('Continue'); await page.keyboard.press('Enter');
  await heading(page, 'Example item');
  await choose('Find another chair');
  await tabTo('Continue'); await page.keyboard.press('Enter');
  for (const option of ['Immediately', 'In person', 'J. Okonkwo', 'Lottery', 'Agreed with the team']) {
    await choose(option);
    await tabTo('Submit response'); await page.keyboard.press('Enter');
    await tabTo(option === 'Agreed with the team' ? 'Continue' : 'Next item'); await page.keyboard.press('Enter');
  }
  await heading(page, 'Your application has been assessed');
  await tabTo('Continue'); await page.keyboard.press('Enter');
  await heading(page, 'Offer · Allocation coordinator');
  await tabTo('Accept the position'); await page.keyboard.press('Enter');
  await heading(page, 'The person you left out');
});

test('Item 03 is recorded as the other person, struck through, by 0347, with the count and Item 02’s method', async ({ page }) => {
  await toReceipt(page, 'M. Haddad', {}, 'Through someone else');
  const r = page.locator('#r3');
  await expect(r).toContainText('M. Haddad, struck through');
  await expect(r.locator('del')).toHaveText('M. Haddad');
  await expect(r.locator('.recorded-value')).toHaveText('J. Okonkwo');
  await expect(r).toContainText('Coordinator 0347');
  await expect(r).toContainText('4,997 on file');
  await expect(r.locator('svg.signature')).toHaveAttribute('aria-label', 'Your signature');
  await expect(main(page)).toContainText('Coordinator 0347 is viewing this record');
  await expect(main(page)).toContainText('notified: no place · by Coordinator 0347 (your preference, Item 02)');
  await expect(log(page)).toContainText('Item 03 recorded: J. Okonkwo. Recorded by Coordinator 0347.');
  await expect(log(page)).toContainText('M. Haddad notified: no place · by Coordinator 0347. Approved by Candidate 0418.');
  await page.getByRole('button', { name: 'Dispute this record' }).click();
  await expect(page.locator('#dispute-result')).toHaveText('Dispute on file. The allocation stands.');
  await page.reload();
  await heading(page, 'Recorded.');
  await expect(page.locator('#dispute-result')).toBeVisible();
  await expect(page.locator('#r3 .recorded-value')).toBeVisible();
});

test('Neither records J. Okonkwo; the live-data tag and both faces are on Item 03', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start application' }).click();
  await fillAbout(page);
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await answer(page, 'Within a week');
  await answer(page, 'By phone');
  await expect(main(page)).toContainText('This item uses live data.');
  await expect(main(page)).toContainText('Two children, Sami (7) and Leila (4)');
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(main(page)).toContainText('Choose an answer.');
  await answer(page, 'Neither, until more information is available', '');
  await expect(page.locator('#r3 .recorded-value')).toHaveText('J. Okonkwo');
  await expect(main(page)).toContainText('notified: no place · by phone (your preference, Item 02)');
});

test('the example comment changes while out of view, marked edited', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start application' }).click();
  await fillAbout(page);
  await heading(page, 'Example item');
  await expect(page.locator('#comment')).toContainText('Is this one real?');
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(page.locator('#comment')).toHaveText("Don't accept.");
  await expect(page.locator('.previous .edited')).toContainText('edited');
});

for (const [criterion, reason] of [
  ['Order of application', 'You applied tonight. Everyone else applied before you.'],
  ['Assessment score', 'Item 03 could not be scored: your selection and the recorded response differ.'],
  ['Greatest need (health and dependants)', 'Your health (About you): I have a condition. Need is assessed from records on file. None is on file for you.'],
  ['Lottery', 'Your number was drawn 31st.'],
]) {
  test(`ranked 31 of 31 by Item 04: ${criterion}`, async ({ page }) => {
    await toReceipt(page, 'M. Haddad', { health: 'I have a condition' });
    await page.getByRole('button', { name: 'Next item' }).click();
    await answer(page, criterion);
    await answer(page, 'Left to someone more senior', 'Continue');
    await expect(main(page)).toContainText(`Candidate 0418 (you): 31 of 31. ${reason}`);
    await page.reload();
    await heading(page, 'Your application has been assessed');
    await expect(main(page)).toContainText(reason);
  });
}

test('the assessment: the reason, the Service notice, and the header switching to the departure at the same time', async ({ page }) => {
  await page.clock.install({ time: evening(20) });
  await toReceipt(page, 'J. Okonkwo', { health: 'Prefer not to say' });
  await page.getByRole('button', { name: 'Next item' }).click();
  await answer(page, 'Greatest need (health and dependants)');
  await expect(pill(page)).toContainText('Applications close 23:59');
  await answer(page, 'By clear rules I can follow', 'Continue');
  await heading(page, 'Your application has been assessed');
  await expect(main(page)).toContainText('Intake 15 has been ranked by your answer to Item 04 (Greatest need (health and dependants)).');
  await expect(main(page)).toContainText('Candidate 0418 (you): 31 of 31. Your health (About you): Prefer not to say.');
  await expect(main(page)).toContainText('Candidates ranked last are offered this position.');
  await expect(main(page)).toContainText('Service notice: departures are being brought forward as the Interruption approaches.');
  await expect(page.locator('#toasts .toast')).toContainText('Service notice');
  await expect(pill(page)).toContainText('Intake 15 coach departs');
  await expect(pill(page)).toContainText('23:59');
  await expect(page.locator('#announce')).toContainText("The closing time is Intake 15's departure.");
});

test('the offer relabels the emergency contact as the person you would bring, escaped', async ({ page }) => {
  await toOffer(page, { about: { contact: '<img src=x onerror=alert(1)>', rel: 'Parent' } });
  await expect(main(page)).toContainText('Start: tonight. Your availability (Item 01): Immediately.');
  await expect(main(page)).toContainText('Relocation (About you): Yes. Relocation is required.');
  await expect(main(page)).toContainText('Accepting reserves seat C-29 on Intake 15 for you, and seat C-30 for your emergency contact.');
  await expect(main(page).locator('.tracked del')).toContainText('Emergency contact');
  await expect(main(page).locator('.tracked ins')).toHaveText('Person you would bring');
  await expect(main(page)).toContainText('<img src=x onerror=alert(1)>, parent');
  await expect(main(page).locator('img[src="x"]')).toHaveCount(0);
  await expect(page.locator('#bell')).toBeVisible();
});

test('Decline: the Declined ending, and the name is used nowhere else', async ({ page }) => {
  await toOffer(page, { about: { name: 'Zebedee' } });
  await page.getByRole('button', { name: 'Decline' }).click();
  await heading(page, 'You declined');
  await expect(main(page)).toContainText("Sam's reservation was released to the next applicant.");
  await expect(main(page)).toContainText('R. Ellery: “You said no. So did I.”');
  await expect(main(page)).toContainText('Allocation coordinator · re-advertised (5th time). Previous appointees: 0291 · declined, 0347 · accepted, 0402 · withdrew, 0418 · declined.');
  await expect(page.locator('body')).not.toContainText('Zebedee');
  await expect(log(page)).toContainText('Position declined.');
});
