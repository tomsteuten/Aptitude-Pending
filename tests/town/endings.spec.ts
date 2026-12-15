import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { start, walkTo, use, state, TOWN, evening } from './helpers';

async function finalAllocation(page: Page, query = '?t=act4') {
  await start(page, query);
  await walkTo(page, /Departure point/);
  await page.keyboard.press('ArrowLeft');
  await use(page, 'Open the final allocation');
  const p = page.locator('#panel');
  await expect(p).toContainText('We do not choose. You choose. We apply. We cannot apply what no one has approved.');
  return p;
}
/** Go home and open the truth, the way Item 07 asked (letter by default). */
async function truth(page: Page, by: 'letter' | 'call' | 'door' | 'relayed' = 'letter') {
  const p = page.locator('#panel');
  await p.getByRole('button', { name: 'Walk there' }).click();
  if (by === 'letter') { await expect(page.locator('#toasts')).toContainText('There is a letter in your letterbox.'); await page.locator('#toasts').getByRole('button', { name: 'Open the letter' }).click(); }
  if (by === 'call' || by === 'relayed') await page.locator('#toasts').getByRole('button', { name: 'Open' }).click();
  if (by === 'door') { await page.keyboard.press('ArrowRight'); await use(page, /Talk to /); }
  await expect(p.getByRole('heading', { level: 2 })).toBeVisible();
  return p;
}
async function morning(page: Page) {
  const p = page.locator('#panel');
  await p.getByRole('button', { name: 'Sleep until morning →' }).click();
  await expect(page.locator('#panel')).toBeHidden();
  expect((await state(page)).act).toBe(6);
}

test.describe('Town edition · Departure, the truth and the morning', () => {
  test('Coordinator, seat kept: confirm; the letter; the truth; the morning, the call and the news', async ({ page }) => {
    const p = await finalAllocation(page);
    await p.getByRole('button', { name: 'Confirm final allocation' }).click();
    await expect(p).toContainText('Your place is kept');
    await truth(page, 'letter');
    await expect(p).toContainText("It's Alex. I'm Coordinator 0347.");
    await expect(p).toContainText('You signed. 29 went tonight, in the order you chose: order of application.');
    await expect(p).toContainText('You put me down as your emergency, Sam. So I treated it as one.');
    await expect(p).toContainText('On duty, with Coordinator 0418');
    await morning(page);
    await expect(page.locator('#toasts')).toContainText('Notice of a cyber security incident');
    await page.locator('#btn-phone').click();
    await p.getByRole('tab', { name: /Messages/ }).click();
    await p.getByRole('button', { name: /Northgate Services · Privacy/ }).click();
    await expect(p).toContainText('your emergency contact (Alex, friend)');
    await p.getByRole('tab', { name: /Messages/ }).click();
    await p.getByRole('button', { name: /Missed call · Alex/ }).click();
    await expect(p).toContainText("Whatever they send you this morning, it isn't true.");
    await p.getByRole('button', { name: 'Call Alex' }).click();
    await expect(p).toContainText('The number you have called is not connected.', { timeout: 5000 });
    await p.getByRole('button', { name: 'Read Northgate Today' }).click();
    await expect(p).toContainText('Cyber attacks hit Northgate.');
    await expect(p).toContainText('Intake 15 left at 05:40 with 29 aboard.');
    await expect(p).toContainText('Intake 16 applications are now open.');
    await expect(p.getByRole('button', { name: 'Start a new application' })).toBeVisible();
    const serious = (await new AxeBuilder({ page }).analyze()).violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map(v => `news: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });

  test('Coordinator, own record confirmed: the seat is released to Ellery', async ({ page }) => {
    const p = await finalAllocation(page, '?t=act4&own=confirmed');
    await expect(p).toContainText('your place is released to the next applicant, R. Ellery (0291).');
    await p.getByRole('button', { name: 'Confirm final allocation' }).click();
    await expect(p).toContainText('Seat C-30: R. Ellery (0291).');
    await truth(page);
    await expect(p).toContainText('It went to R. Ellery. Ellery wanted to find Mara.');
  });

  test('Exchange: give your seat; Ellery goes; their note is on the gate in the morning', async ({ page }) => {
    const p = await finalAllocation(page);
    await p.getByRole('button', { name: /Give seat C-30 to R. Ellery \(0291\) and confirm/ }).click();
    await truth(page);
    await expect(p).toContainText('You gave your seat to R. Ellery.');
    await morning(page);
    await walkTo(page, /allotments/);
    await expect(page.locator('#prompt')).not.toContainText('Talk to R. Ellery');
  });

  test('Unapplied: a typed response; the one glitch; the coach stays; nothing departed', async ({ page }) => {
    const p = await finalAllocation(page);
    await p.getByRole('button', { name: 'Type instead' }).click();
    await p.getByRole('textbox', { name: 'Your response' }).fill('<b>no</b>');
    await p.getByRole('button', { name: 'Submit response' }).click();
    await expect(p).toContainText('Response could not be applied.');
    await expect(p).toContainText('Written response: “<b>no</b>”.');
    await truth(page);
    await expect(p).toContainText('You stopped Intake 15.');
    await expect(p).toContainText('Allocated · Intake 16');
    await morning(page);
    await expect(page.locator('#dep')).toContainText('Intake 15 did not depart');
  });

  test('Withdraw at Departure', async ({ page }) => {
    const p = await finalAllocation(page);
    await p.getByRole('button', { name: 'Withdraw application' }).click();
    await page.locator('#talk').getByRole('button', { name: 'Withdraw', exact: true }).click();
    await expect(p).toContainText('Application withdrawn');
    await truth(page);
    await expect(p).toContainText('You withdrew, so your seat went to R. Ellery.');
  });

  test('Withdraw during the application: the short truth', async ({ page }) => {
    await start(page);
    await page.locator('#btn-phone').click();
    const p = page.locator('#panel');
    await p.getByRole('button', { name: 'Start application' }).click();
    const { aboutYou } = await import('./helpers');
    await aboutYou(page, { contact: 'Robin', relationship: 'Parent' });
    await p.getByRole('button', { name: 'Continue to Item 01' }).click();
    await p.getByText('Withdraw application').first().click();
    await p.getByRole('button', { name: 'Withdraw application' }).click();
    await page.locator('#talk').getByRole('button', { name: 'Withdraw', exact: true }).click();
    await truth(page);
    await expect(p).toContainText('You walked away. You never approved Intake 15. I signed for it.');
    await expect(p).toContainText("I've signed things for you since you were five, Sam. One more.");
  });

  test('In person: the contact is at your door, and their name is escaped', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.setFixedTime(evening());
    await page.goto(`${TOWN}?t=act4&news=2&contact=${encodeURIComponent('<i>Jo</i>')}`);
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await walkTo(page, /Departure point/);
    await page.keyboard.press('ArrowLeft');
    await use(page, 'Open the final allocation');
    const p = page.locator('#panel');
    await p.getByRole('button', { name: 'Confirm final allocation' }).click();
    await truth(page, 'door');
    await expect(p).toContainText("I'm outside.");
    await expect(p).toContainText("It's <i>Jo</i>. I'm Coordinator 0347.");
    expect(await page.locator('#panel i').count()).toBe(0);
  });

  test('By phone, and through someone else', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.setFixedTime(evening());
    await page.goto(`${TOWN}?t=truth&news=3`);
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.locator('#panel')).toContainText('Message from Coordinator 0347 · on behalf of Alex');
    await expect(page.locator('#panel')).toContainText("Coordinator 0347 is me. It's Alex.");
    await page.goto(`${TOWN}?t=truth&news=1`);
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.locator('#panel')).toContainText('Voicemail · Alex · transcribed');
  });

  test('The truth closes on a line that depends on who the contact is (six relationships)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.setFixedTime(evening());
    const lines = ["I wasn't losing you to a form, Sam.", "I've signed things for you since you were five, Sam. One more.", "You looked after me when I was small, Sam. I'm not small now. My turn.", "You'd have done it for me, Sam. You'd have been worse at it.", 'You put me down as your emergency, Sam. So I treated it as one.', 'You put my name down, Sam. I took it seriously.'];
    for (const [rel, line] of lines.entries()) {
      await page.goto(`${TOWN}?t=truth&rel=${rel}`);
      await page.getByRole('button', { name: 'Continue', exact: true }).click();
      await expect(page.locator('#panel')).toContainText(line);
    }
  });
});
