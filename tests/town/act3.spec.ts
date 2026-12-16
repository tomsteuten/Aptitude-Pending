import { test, expect } from '@playwright/test';
import { start, walkTo, use, readTalk, state, closePanel } from './helpers';

test.describe('Town edition · Act 3, the night shift', () => {
  test('three records in three places, Ellery\'s check, the phone box, your own record, 0347\'s message', async ({ page }) => {
    await start(page, '?t=act3');
    const p = page.locator('#panel');
    // 0291: Ellery, at the hives.
    await walkTo(page, /allotments/);
    await use(page, 'Talk to R. Ellery');
    await expect(page.locator('#talk')).toContainText("They've asked you to check my record, haven't they.");
    await readTalk(page);
    await expect(p).toContainText("I'd be the one choosing.");
    await closePanel(page);
    // 0402: the open door on Allotment Lane, the drawn tile.
    await walkTo(page, /17 Allotment Lane/);
    await page.keyboard.press('ArrowDown');
    await use(page, 'Go into 17 Allotment Lane');
    await expect(page.locator('#talk')).toContainText('The door is open.');
    await readTalk(page);
    await expect(p).toContainText('Could not be applied.');
    // 0347: on the phone.
    await p.getByRole('button', { name: 'Close record' }).click();
    await p.locator('.record-row').filter({ hasText: 'Candidate 0347' }).getByRole('button', { name: 'Open record' }).click();
    await expect(p).toContainText('Intake 14 · 30 boarded');
    await p.getByRole('button', { name: 'Close record' }).click();
    // Ellery's record check: confirming is a report.
    await p.getByRole('button', { name: "Confirm accuracy of Candidate 0291's record" }).click();
    await expect(p).toContainText('None. Two hives on the allotment, if bees count.');
    await p.getByRole('button', { name: 'Confirm accuracy' }).click();
    await expect(page.locator('#dep-card')).toContainText("Intake 15's departure has been brought forward.");
    await expect(page.locator('#toasts')).toContainText('The phone box on High Street is ringing.', { timeout: 5000 });
    await closePanel(page);
    // The phone box: Ellery's voicemail, with its transcript always shown.
    await walkTo(page, /Phone box/);
    await page.keyboard.press('ArrowUp');
    await use(page, 'Answer the phone');
    await expect(page.locator('#toasts')).not.toContainText('is ringing');
    await expect(p).toContainText("Don't confirm anything tonight. The answer they can't use — draw it yourself.");
    await expect(p.locator('audio')).toHaveAttribute('src', /voicemail-mix\.mp3$/);
    // Your own record: the reservation struck through to Under review.
    await p.getByRole('button', { name: "Confirm accuracy of Candidate 0418's record" }).click();
    await expect(p.locator('s.strike')).toHaveText('Reserved · Intake 15 (coordinator)');
    await expect(p).toContainText('Under review');
    await p.getByRole('button', { name: 'Do not confirm' }).click();
    await expect(p).toContainText("It's fine here. You'll see. Accept.");
    await expect(p).toContainText('Final allocation: now.');
    await p.getByRole('button', { name: 'Go to the departure point →' }).click();
    const s = await state(page);
    expect(s.act).toBe(4);
    expect(s.checks).toEqual({ ellery: 'confirmed', own: 'not' });
    await expect(page.locator('#dep')).toContainText('held for the boarding list');
  });

  test('Ellery has gone from the allotments after the voicemail; the gate is open', async ({ page }) => {
    await start(page, '?t=act4');
    await walkTo(page, /allotments/);
    await expect(page.locator('#prompt')).not.toContainText('Talk to R. Ellery');
  });
});
