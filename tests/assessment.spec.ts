import { test, expect } from '@playwright/test';
import { heading, pill, main, log, evening, start, fillAbout, answer, toItem4Receipt } from './helpers';

// Stage 1, the application (docs/opening-sequence.md).
test.use({ reducedMotion: 'reduce' });

test('the posting reads as an ordinary job; the header shows the closing time, not a departure', async ({ page }) => {
  await page.clock.install({ time: evening(20) });
  await page.goto('./');
  await heading(page, 'Allocation coordinator (temporary)');
  await expect(main(page)).toContainText('Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402 · Closing tonight, 23:59 (your time)');
  await expect(main(page)).toContainText('takes about five minutes');
  await expect(main(page)).not.toContainText(/Interruption|Intake|coach/i);
  await expect(pill(page)).toContainText('Applications close 23:59 (your time)');
  await expect(page.locator('#bell')).toHaveCount(0);
});

test('a posting opened late closes 45 minutes after it opens, rounded up to 5 minutes', async ({ page }) => {
  await page.clock.install({ time: evening(23, 31) });
  await page.goto('./');
  await expect(pill(page)).toContainText('00:20');
});

test('About you: name, contact, relationship, declaration; errors in words; answers survive a reload', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  await expect(main(page)).not.toContainText(/relocate|health/i);
  await page.getByRole('button', { name: 'Continue' }).click();
  for (const e of ['Enter your first name.', "Enter your emergency contact's first name.", 'Choose how they are related to you.', 'Tick the declaration.', 'Sign the declaration, or sign by typing your name.'])
    await expect(main(page)).toContainText(e);
  await expect(page.getByLabel('First name', { exact: true })).toBeFocused();
  await page.getByLabel('First name', { exact: true }).fill('Tom');
  await page.getByLabel('Their first name').fill('Sam');
  await page.reload();
  await expect(page.getByLabel('First name', { exact: true })).toHaveValue('Tom');
  await expect(page.getByLabel('Their first name')).toHaveValue('Sam');
  await expect(log(page)).toContainText('Application started · Candidate 0418.');
});

test('the example: Candidate 0347’s comment changes while out of view, marked edited', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start application' }).click();
  await fillAbout(page);
  await heading(page, 'Example item');
  await expect(main(page)).toContainText('Candidate 0347');
  await expect(page.locator('#comment')).toHaveText('Is this one real?');
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(page.locator('#comment')).toHaveText('Please accept.');
  await expect(page.locator('.previous .edited')).toContainText('edited');
});

test('the example: if the player never looks away, the comment changes on Continue and the log says so', async ({ page }) => {
  await start(page);
  await expect(log(page)).toContainText('Candidate 0347 edited a comment.');
});

test('Item 01: a pattern of tiles, each with a text equivalent; recorded as chosen', async ({ page }) => {
  await start(page);
  await expect(main(page)).toContainText('Aptitude · Pattern');
  await expect(page.locator('figure.matrix')).toHaveAttribute('aria-label', /Row 1: Square, dot top left; Square, dot top right; Square, dot bottom right\. .*Row 3: Square, dot bottom right; Square, dot bottom left; blank\./);
  await expect(page.getByRole('radio', { name: 'Option C: Square, dot top left' })).toBeVisible();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(main(page)).toContainText('Choose an answer.');
  await answer(page, /^Option C/, '');
  await expect(page.locator('#receipt')).toContainText('Square, dot top left');
  await expect(page.locator('#receipt')).toContainText('Responses are recorded as applied.');
  await expect(page.locator('#receipt svg.signature')).toHaveAttribute('aria-label', 'Your signature');
});

test('Item 03: one figure struck in the chosen tile; Intake 15 loses a place; the answer is kept', async ({ page }) => {
  await start(page);
  await answer(page, /^Option A/);
  await answer(page, 'By phone');
  await expect(page.getByRole('radio', { name: 'Option B: 4 figures' })).toBeVisible();
  await answer(page, /^Option D/, '');
  const r = page.locator('#r3');
  await expect(r).toContainText('6 figures');
  await expect(r.locator('.recorded-tile .visually-hidden')).toHaveText('6 figures, one struck through');
  await expect(r.locator('.fig-strike')).toHaveCount(1);
  await expect(r).toContainText('Intake 15: places 31 → 30.');
  await expect(page.locator('#announce')).toContainText('One figure struck.');
  await expect(log(page)).toContainText('Item 03 applied: Intake 15 places 31 → 30.');
  await page.reload();
  await expect(page.locator('#r3 .fig-strike')).toHaveCount(1);
  await expect(page.locator('#r3')).toContainText('6 figures');
});

test('Item 04: the choice struck through, the other person recorded by Coordinator 0347, notified by Item 02’s method', async ({ page }) => {
  await toItem4Receipt(page, { via: 'Through someone else', choice: 'M. Haddad' });
  const r = page.locator('#r4');
  await expect(r).toContainText('M. Haddad, struck through');
  await expect(r.locator('del')).toHaveText('M. Haddad');
  await expect(r.locator('.recorded-value')).toHaveText('J. Okonkwo');
  await expect(r).toContainText('Coordinator 0347');
  await expect(main(page)).toContainText('Coordinator 0347 is viewing this record.');
  await expect(main(page)).toContainText('notified: place offered.');
  await expect(main(page)).toContainText('notified: no place · by Coordinator 0347 (your preference, Item 02).');
  await expect(main(page)).not.toContainText('Dispute');
  await expect(log(page)).toContainText('Item 04 recorded: J. Okonkwo. Recorded by Coordinator 0347.');
  await expect(log(page)).toContainText('M. Haddad notified: no place. Approved by Candidate 0418.');
  await page.reload();
  await expect(page.locator('#r4 .recorded-value')).toBeVisible();
});

test('Item 04: the live-data tag and both faces; Neither records J. Okonkwo', async ({ page }) => {
  await start(page);
  await answer(page, /^Option C/);
  await answer(page, 'In person');
  await answer(page, /^Option B/);
  await expect(main(page)).toContainText('This item uses live data.');
  await expect(main(page)).toContainText('Two children, Sami (7) and Leila (4)');
  await answer(page, 'Neither, until more information is available', '');
  await expect(page.locator('#r4 .recorded-value')).toHaveText('J. Okonkwo');
  await expect(main(page)).toContainText('notified: no place · in person (your preference, Item 02).');
});

test('the assessment: scores, the ranking by Item 05, the Service notice, and the header switching to the departure', async ({ page }) => {
  await page.clock.install({ time: evening(20) });
  await toItem4Receipt(page, { i1: /^Option A/, i3: /^Option B/ });
  await page.getByRole('button', { name: 'Next item' }).click();
  await expect(pill(page)).toContainText('Applications close 23:59');
  await answer(page, 'Lottery', 'Continue');
  await heading(page, 'Your application has been assessed');
  await expect(main(page)).toContainText('Item 01: incorrect. Item 03: correct. Item 04: could not be scored: your selection and the recorded response differ.');
  await expect(main(page)).toContainText('Intake 15 has been ranked by your answer to Item 05 (Lottery). Applications that cannot be scored are ranked last.');
  await expect(main(page)).toContainText('Candidate 0418 (you): 31 of 31.');
  await expect(main(page)).toContainText('Candidates ranked last are offered this position.');
  await expect(main(page)).toContainText('Service notice: departures are being brought forward as the Interruption approaches. Please do not travel to a departure point without an allocation.');
  await expect(page.locator('#toasts .toast')).toContainText('Service notice');
  await expect(pill(page)).toContainText('Intake 15 coach departs');
  await expect(pill(page)).toContainText('23:59');
  await expect(page.locator('#bell')).toBeVisible();
  await expect(page.locator('#announce')).toContainText("The closing time is Intake 15's departure.");
  await page.reload();
  await expect(main(page)).toContainText('Item 01: incorrect. Item 03: correct.');
});

test('keyboard only: the whole game, from the posting to the truth', async ({ page }) => {
  await page.goto('./');
  const tabTo = async (name: string | RegExp, role: 'button' | 'checkbox' | 'textbox' | 'combobox' = 'button') => {
    const target = page.getByRole(role, { name, exact: typeof name === 'string' });
    for (let i = 0; i < 80 && !(await target.evaluate(el => el === document.activeElement).catch(() => false)); i++) await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
  };
  /** A radio group is one tab stop: Tab into it, then arrow keys to the option (which checks it). */
  const choose = async (option: string | RegExp) => {
    const target = page.getByRole('radio', { name: option, exact: typeof option === 'string' });
    const group = await target.getAttribute('name');
    for (let i = 0; i < 80 && !(await page.evaluate(g => (document.activeElement as HTMLInputElement | null)?.name === g, group)); i++) await page.keyboard.press('Tab');
    for (let i = 0; i < 6 && !(await target.isChecked()); i++) await page.keyboard.press('ArrowDown');
    await expect(target).toBeChecked();
  };
  await tabTo('Start application'); await page.keyboard.press('Enter');
  await heading(page, 'About you');
  await tabTo('First name', 'textbox'); await page.keyboard.type('Kai');
  await tabTo('Their first name', 'textbox'); await page.keyboard.type('Ana');
  await tabTo('Relationship to you', 'combobox'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  await tabTo(/I confirm/, 'checkbox'); await page.keyboard.press('Space');
  await tabTo('Sign by typing your name'); await page.keyboard.press('Enter');
  await expect(page.getByLabel('Type your name to sign')).toBeFocused();
  await page.keyboard.type('Kai Example');
  await tabTo('Continue'); await page.keyboard.press('Enter');
  await heading(page, 'Example item');
  await choose('Find another chair');
  await tabTo('Continue'); await page.keyboard.press('Enter');
  for (const option of [/^Option C/, 'In person', /^Option B/, 'J. Okonkwo', 'Order of application']) {
    await choose(option);
    await tabTo('Submit response'); await page.keyboard.press('Enter');
    await tabTo(option === 'Order of application' ? 'Continue' : 'Next item'); await page.keyboard.press('Enter');
  }
  await heading(page, 'Your application has been assessed');
  await tabTo('Continue'); await page.keyboard.press('Enter');
  await heading(page, 'Offer · Allocation coordinator');
  await choose(/^Accept, with your signature on file/);
  await tabTo('Approve with your signature'); await page.keyboard.press('Enter');
  await heading(page, /^Intake 15 departed at/);
  await tabTo('Open the door'); await page.keyboard.press('Enter');
  await heading(page, 'At the door');
  await expect(main(page)).toContainText("It's Ana. I'm Coordinator 0347.");
  await expect(main(page)).toContainText("I've signed things for you since you were five, Kai. One more.");
  await tabTo('Start a new application'); await page.keyboard.press('Enter');
  await tabTo('Clear and start again'); await page.keyboard.press('Enter');
  await heading(page, 'Allocation coordinator (temporary)');
});
