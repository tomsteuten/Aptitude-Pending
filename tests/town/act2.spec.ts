import { test, expect } from '@playwright/test';
import { start, walkTo, use, readTalk, state } from './helpers';

test.describe('Town edition · Act 2, orientation and the board', () => {
  test('report, answer the person who stayed, the timetable, the gone person\'s door', async ({ page }) => {
    await start(page, '?t=act2');
    await expect(page.locator('#hud-main')).toContainText('Report to the Allocation Centre');
    await walkTo(page, /Allocation Centre/);
    await use(page, 'Go into the Allocation Centre');
    const p = page.locator('#panel');
    await expect(p).toContainText('Registration hall');
    await p.getByText(/Open attachment: Site record · Registration hall/).click();
    await expect(p.getByRole('img', { name: /An empty registration hall/ })).toBeVisible();
    await p.getByRole('button', { name: 'Close' }).first().click();
    // M. Haddad stayed (the player chose them; Okonkwo was recorded and boarded Intake 14). They wait outside.
    await page.locator('#hud-main').getByRole('button', { name: /Walk there: Answer M. Haddad/ }).click();
    await use(page, 'Talk to M. Haddad');
    await expect(page.locator('#talk')).toContainText('I was told you chose J. Okonkwo for Intake 14.');
    await page.locator('#talk').getByRole('button', { name: 'I chose you' }).click();
    await expect(page.locator('#talk')).toContainText("That isn't what the record says. It has your signature on it.", { timeout: 5000 });
    await readTalk(page);
    // The timetable at the departure point.
    await walkTo(page, /Departure point/);
    await use(page, 'Read the timetable');
    await expect(p).toContainText('Departure boards are not in use. Listen for announcements.');
    await p.getByRole('button', { name: 'Close' }).first().click();
    // J. Okonkwo's door: nobody, and a number that is not connected.
    await walkTo(page, /Okonkwo's flat/);
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
    await use(page, "Knock at J. Okonkwo's door");
    await expect(page.locator('#talk')).toContainText('No one answers. Through the letterbox, a phone is ringing.');
    await readTalk(page);
    await expect(p).toContainText('Number not connected.');
    await p.getByRole('button', { name: 'Try again' }).click();
    await expect(p.locator('.delivery li')).toHaveCount(3);
    const s = await state(page);
    expect(s.flags).toMatchObject({ reported: true, replied: true, timetable: true, threadSeen: true });
  });

  test('the board: filled by the rule, Ellery left over; 0347 moves Ellery back once; the approval sting', async ({ page }) => {
    await start(page, '?t=act2');
    await walkTo(page, /Allocation Centre/);
    await use(page, 'Go into the Allocation Centre');
    const p = page.locator('#panel');
    await p.getByRole('button', { name: 'Use the seat allocation terminal' }).click();
    await expect(p).toContainText('Your criterion has filled the board: Order of application');
    await expect(p.locator('.not-placed')).toContainText('R. Ellery (0291)');
    // Give Ellery C-29.
    await p.getByRole('button', { name: /Select R. Ellery/ }).click();
    await p.getByRole('button', { name: 'Give C-29 to R. Ellery' }).click();
    await expect(p.locator('.not-placed')).toContainText('K. Mbeki');
    await expect(p).toContainText('Coordinator 0347 is viewing this board');
    // …and 0347 moves them back.
    await expect(p.locator('.not-placed')).toContainText('R. Ellery (0291)', { timeout: 5000 });
    await expect(p.locator('.not-placed')).toContainText('Moved by Coordinator 0347');
    // Only once: placing Ellery again sticks.
    await p.getByRole('button', { name: /Select R. Ellery/ }).click();
    await p.getByRole('button', { name: 'Give C-01 to R. Ellery' }).click();
    await page.waitForTimeout(2500);
    await expect(p.locator('.not-placed')).toContainText('A. Moreau');
    // Approve: the one left over is shown by face, notified: no place.
    await p.getByRole('button', { name: 'Sign here to approve the allocation' }).click();
    await expect(p).toContainText('notified: no place');
    await expect(p.getByRole('img', { name: 'A. Moreau, outlined' })).toBeVisible();
    await p.getByRole('button', { name: 'Begin Assignment 3 →' }).click();
    await expect(page.locator('#dep-card')).toContainText("Intake 15's departure has been brought forward.");
    const s = await state(page);
    expect(s.act).toBe(3);
    expect(s.flags).toMatchObject({ approved: true, watcherMoved: true });
    expect(s.log.map((l: { text: string }) => l.text)).toEqual(expect.arrayContaining(['Coordinator 0347 moved R. Ellery to Unallocated.', 'A. Moreau notified: no place.']));
  });

  test('Ellery at the allotments, and applicants at home in their own words', async ({ page }) => {
    await start(page, '?t=act2');
    await walkTo(page, /allotments/);
    await page.locator('#hud-main').getByRole('button', { name: /Visit R. Ellery/ }).click();
    await use(page, 'Talk to R. Ellery');
    await expect(page.locator('#talk')).toContainText("0418? It's Ellery.");
    await readTalk(page);
    await walkTo(page, /Northgate Pharmacy/);
    await page.keyboard.press('ArrowRight');
    await use(page, 'Talk to Z. Ibrahim');
    await expect(page.locator('#talk')).toContainText("My insulin is due Thursday.");
    await expect(page.locator('#talk')).toContainText('Intake 15 applicant, position 21');
  });
});
