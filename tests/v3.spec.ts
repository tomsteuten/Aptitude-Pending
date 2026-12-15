import { test, expect, type Page } from '@playwright/test';
import { throughTheEnding } from './ending';

// v3 (docs/v3.md): the premise on the first screen, four items, no timetable, the twist, the loop, and the town retired.
const main = (page: Page) => page.locator('main');
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const words = (page: Page) => page.locator('#truth-words [data-step]');

async function aboutYou(page: Page, tap = false) {
  const pick = async (name: string) => { const l = page.getByRole('radio', { name, exact: true }).first(); if (tap) await l.tap(); else await l.check(); };
  await page.getByLabel('Their first name').fill('Alex');
  await pick('Partner'); await pick('Yes'); await pick('None'); await pick('Good');
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Sam');
}

test('the posting says what is happening before anything else, with one mystery', async ({ page }) => {
  await page.goto('/');
  const box = page.getByRole('region', { name: 'Tonight in Northgate' });
  await expect(box).toContainText('The Service calls it the Interruption.');
  await expect(box).toContainText('There are more applicants than seats.');
  await expect(main(page)).toContainText('The allocation coordinator decides who gets a seat.');
  await expect(main(page)).toContainText('Referred by Coordinator 0347');
  await expect(main(page)).not.toContainText('Previous appointees');
});

test('keyboard: four items, the first is Haddad or Okonkwo, and its receipt comes straight after; no timetable', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Start application/ }).press('Enter');
  await heading(page, 'About you');
  await expect(main(page)).toContainText('I confirm that I am a person');
  await aboutYou(page);
  await page.getByRole('button', { name: /Continue/ }).press('Enter');
  await heading(page, 'Example item');
  // The example must take an answer before it lets the player on (the town edition lost this).
  await expect(page.getByRole('button', { name: /Begin items/ })).toBeDisabled();
  await page.getByRole('radio', { name: 'Find another chair' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('radio', { name: 'Find another chair' })).toBeChecked();
  await page.getByRole('button', { name: /Begin items/ }).press('Enter');
  await heading(page, 'Choice of applicant');
  await expect(main(page)).toContainText('Item 01 of 04');
  await expect(page.locator('header')).toContainText('Intake 15 coach departs');
  await page.getByRole('radio', { name: /M\. Haddad/ }).check();
  await page.getByRole('button', { name: /Submit response/ }).press('Enter');
  await heading(page, 'Response recorded');
  await expect(main(page)).toContainText('Item 01');
  await page.getByRole('button', { name: /Continue/ }).press('Enter');
  for (const [title, option] of [['Allocation criterion', /Order of application/], ['Difficult news', /In writing/]] as const) {
    await heading(page, title);
    await page.getByRole('radio', { name: option }).check();
    await page.getByRole('button', { name: /Submit response/ }).press('Enter');
  }
  await heading(page, 'Pattern completion');
  await expect(main(page)).toContainText('Item 04 of 04');
  await page.reload();
  await heading(page, 'Pattern completion');
  await page.getByRole('radio', { name: /Option C/ }).check();
  await page.getByRole('button', { name: /Submit response/ }).press('Enter');
  await heading(page, 'Response recorded');
  await page.getByRole('button', { name: /Continue/ }).press('Enter');
  await heading(page, 'Application status');
  await expect(main(page)).toContainText('31 of 31');
  await expect(main(page)).toContainText('Items 01 and 04');
});

test('phone: the example and every About you answer can be tapped, and nothing scrolls sideways', async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
  await page.goto('/');
  await page.getByRole('button', { name: /Start application/ }).tap();
  await aboutYou(page, true);
  for (const name of ['Partner', 'Yes', 'None', 'Good']) await expect(page.getByRole('radio', { name, exact: true }).first()).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole('button', { name: /Continue/ }).tap();
  await heading(page, 'Example item');
  await page.getByText('Ask who is not needed').tap();
  await expect(page.getByRole('radio', { name: 'Ask who is not needed' })).toBeChecked();
  await expect(page.getByRole('button', { name: /Begin items/ })).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('Assignment 2 goes from the messages straight to the board', async ({ page }) => {
  await page.goto('/?t=stage2');
  await heading(page, 'Intake 15 orientation');
  await expect(main(page)).not.toContainText('Check the transport timetable');
  await page.getByRole('button', { name: /Begin/ }).click();
  await heading(page, 'Messages');
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
  await heading(page, 'Bed allocation');
});

test('the own record shows the only proof of a person: that the candidate said so', async ({ page }) => {
  const next = page.getByRole('button', { name: 'Continue →', exact: true }), cont = page.getByRole('button', { name: 'Continue', exact: true });
  await page.goto('/?t=stage3');
  await heading(page, 'Night shift');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue to record check' }).click();
  await page.getByRole('button', { name: 'Do not confirm' }).click();
  await next.click();
  await cont.click(); // past the departure card
  await expect(page.getByText('Missed call · R. Ellery (0291)')).toBeVisible();
  await next.click();
  await heading(page, "Confirm accuracy of Candidate 0418's record");
  await expect(main(page)).toContainText('Human basis');
  await expect(main(page)).toContainText(/Self-declared · declaration signed \d\d:\d\d/);
});

test('the truth ends with the reveal, before the closing line, in the full and the short truth', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const q of ['', '&ending=withdraw-application&at=criterion']) {
    await page.goto(`/?t=truth&rel=partner${q}`);
    await expect(words(page).last()).toHaveText(/I wasn't losing you to a form/);
    const all = await words(page).allTextContents();
    const i = all.findIndex(t => t.startsWith('Mara was on Intake 13. So were you.'));
    expect(i).toBeGreaterThan(0);
    expect(all[i + 1]).toContain('It believes it\'s a person, and that\'s all the Service checks.');
    expect(all[i + 2]).toBe("I came anyway. You're what's left.");
    expect(i + 3).toBe(all.length - 1);
  }
});

test('the end: the Service\'s record of the player, then Intake 16, and Start application begins again at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?t=credits');
  await throughTheEnding(page);
  const record = page.getByRole('article', { name: /Candidate 0418/ });
  await expect(record).toContainText('Believes');
  await expect(record).toContainText('That it is a person, applying for a job this evening');
  await expect(record).toContainText('who boarded Intake 13');
  await expect(record).toContainText('0419, started 06:12, approved one record at 06:13');
  await expect(record).toContainText('Intake 15 boarding list');
  await expect(page.locator('#self-record-title')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Intake 16 applications are now open.' })).toBeVisible();
  page.on('dialog', () => { throw new Error('no confirmation expected'); });
  await page.getByRole('button', { name: 'Start application →' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Allocation coordinator (temporary)', level: 1 })).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Allocation coordinator (temporary)', level: 1 })).toBeVisible();
});

test('the retired town address forwards to the game', async ({ page }) => {
  await page.goto('/Aptitude-Pending/town/');
  await expect(page.getByRole('heading', { name: 'Allocation coordinator (temporary)', level: 1 })).toBeVisible();
});
