import { test, expect } from '@playwright/test';
import { TOWN, start, openPhone, closePanel, aboutYou, answer, application, walkTo, use, readTalk, state } from './helpers';

test.describe('Town edition · Act 1, the application', () => {
  test('the posting, About you, Item 03 recorded differently, Item 08 one fewer, last place, the offer', async ({ page }) => {
    await start(page);
    // The header shows the posting's closing time, not the coach, until Item 03.
    await expect(page.locator('#dep')).toContainText('Applications close 23:59');
    await openPhone(page);
    const p = page.locator('#panel');
    await expect(p).toContainText('Allocation coordinator (temporary)');
    await expect(p).toContainText('Referred by Coordinator 0347');
    await p.getByRole('button', { name: 'Start application' }).click();
    // About you refuses an empty form, in words.
    await p.getByRole('button', { name: 'Submit About you' }).click();
    await expect(p.locator('#about-errors')).toContainText("Enter your emergency contact's first name.");
    await aboutYou(page, { name: 'Sam', contact: 'Alex' });
    await expect(p).toContainText('Is this one real? My sister had a place on Intake 13.');
    await p.getByRole('button', { name: 'Continue to Item 01' }).click();
    await answer(page, 0);
    await answer(page, 0);
    // Item 03: both people live in Northgate.
    await expect(p).toContainText('Both applicants live in Northgate. You may speak to them before you answer.');
    await answer(page, 0); // M. Haddad
    await expect(p).toContainText('Version history: 2 versions');
    await expect(p.locator('.version.old s')).toHaveText('M. Haddad');
    await expect(p.locator('.version.current')).toContainText('J. Okonkwo');
    await expect(p).toContainText('Coordinator 0347 is viewing this record');
    // The header now names the coach.
    await expect(page.locator('#dep')).toContainText('Intake 15 coach departs 23:59');
    await p.getByRole('button', { name: 'Continue to Item 04' }).click();
    for (const i of [1, 0, 2, 0]) await answer(page, i);
    await answer(page, 2); // Item 08: four figures
    await expect(p).toContainText('Places: 31 → 30 · 31 applicants.');
    await expect(p).toContainText('3 figures');
    await p.getByRole('button', { name: 'See your result' }).click();
    await expect(p).toContainText('31 of 31');
    await expect(p).toContainText('Unscored applications rank last.');
    await p.getByRole('button', { name: 'Continue' }).click();
    await expect(p).toContainText('Some notifications may arrive late tonight.');
    await p.getByRole('button', { name: 'Accept the offer' }).click();
    // Assignment 2 begins straight away; the departure moved earlier, shown as old → new.
    await expect(page.locator('#dep-card')).toContainText("Intake 15's departure has been brought forward.");
    await expect(page.locator('#dep-card s')).toHaveText('23:59');
    await expect(page.locator('#dep')).toContainText('23:40');
    await expect(p).toContainText('Report to the Allocation Centre, Market Square.');
    await expect(p).toContainText("They'll ask you about me next.");
    const s = await state(page);
    expect(s.act).toBe(2);
    await p.getByRole('tab', { name: 'Coordinator log' }).click();
    await expect(p).toContainText('Intake 15 departure: 23:59 → 23:40');
    await expect(p).toContainText('Intake 14 departed.');
    await expect(p).toContainText('J. Okonkwo boarded Intake 14.');
    await closePanel(page);
  });

  test('Haddad and Okonkwo can be met before Item 03', async ({ page }) => {
    await start(page);
    await walkTo(page, /Haddad's house/);
    await use(page, 'Talk to M. Haddad');
    await expect(page.locator('#talk')).toContainText("You're doing the assessment tonight?");
    await readTalk(page);
    await walkTo(page, /Okonkwo's flat/);
    await use(page, 'Talk to J. Okonkwo');
    await expect(page.locator('#talk')).toContainText('One seat on Intake 14, and two of us.');
    await readTalk(page);
    expect((await state(page)).flags).toMatchObject({ metHaddad: true, metOkonkwo: true });
  });

  test('Ellery edits the example comment after Item 03, and the toast points at it', async ({ page }) => {
    await start(page);
    await openPhone(page);
    const p = page.locator('#panel');
    await p.getByRole('button', { name: 'Start application' }).click();
    await aboutYou(page);
    await p.getByRole('button', { name: 'Continue to Item 01' }).click();
    await answer(page, 0); await answer(page, 0); await answer(page, 1);
    await expect(page.locator('#toasts')).toContainText('R. Ellery edited a comment on the example item.', { timeout: 6000 });
    await page.locator('#toasts').getByRole('button', { name: 'View' }).click();
    await expect(page.locator('#ellery-comment')).toContainText("Don't accept.");
  });

  test('declining the offer carries the application forward', async ({ page }) => {
    await start(page);
    await application(page, { accept: false });
    const p = page.locator('#panel');
    await expect(p).toContainText('Your application has been carried forward to Intake 16');
    expect((await state(page)).accepted).toBe(false);
  });

  test('a reload keeps the place in the application, and the town position', async ({ page }) => {
    await start(page);
    await openPhone(page);
    const p = page.locator('#panel');
    await p.getByRole('button', { name: 'Start application' }).click();
    await aboutYou(page, { contact: 'Jo' });
    await closePanel(page);
    await walkTo(page, /Colesworths/);
    await page.goto(TOWN);
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    const s = await state(page);
    expect(s.step).toBe('example');
    expect(s.contact).toBe('Jo');
    expect([s.x, s.y]).toEqual([48, 20]);
  });
});
