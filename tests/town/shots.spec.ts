// The scripted playthrough with screenshots (hard rule 3), at desktop 1280 and phone 390. Run on demand only:
//   SHOTS=/path/to/folder npx playwright test tests/town/shots.spec.ts
import { test, expect, type Page } from '@playwright/test';
import { start, openPhone, closePanel, walkTo, use, readTalk, aboutYou, answer } from './helpers';

const dir = process.env.SHOTS;
test.skip(!dir, 'Set SHOTS to a folder to take the playthrough screenshots.');

for (const [label, size] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }]] as const) {
  test(`Playthrough screenshots · ${label}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(size);
    let n = 0;
    const shot = async (name: string) => { await page.waitForTimeout(250); await page.screenshot({ path: `${dir}/${label}-${String(++n).padStart(2, '0')}-${name}.png` }); };
    const p = page.locator('#panel');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/Aptitude-Pending/town/?fresh');
    await shot('title');
    await start(page, '?fresh');
    await page.waitForTimeout(900);
    await shot('home-evening');
    await page.locator('#btn-controls').click();
    await shot('controls');
    await closePanel(page);
    await openPhone(page);
    await shot('posting');
    await p.getByRole('button', { name: 'Start application' }).click();
    await aboutYou(page);
    await p.getByRole('button', { name: 'Continue to Item 01' }).click();
    await answer(page, 0); await answer(page, 0);
    await shot('item03');
    await closePanel(page);
    await walkTo(page, /Haddad's house/);
    await shot('haddad-street');
    await use(page, /Talk/);
    await shot('haddad-talk');
    await readTalk(page);
    await openPhone(page);
    await answer(page, 0);
    await p.getByRole('button', { name: 'Continue to Item 04' }).click();
    await answer(page, 1); await answer(page, 0);
    await shot('matrix');
    await answer(page, 2); await answer(page, 0); await answer(page, 2);
    await p.getByRole('button', { name: 'See your result' }).click();
    await shot('result');
    await p.getByRole('button', { name: 'Continue' }).click();
    await p.getByRole('button', { name: 'Accept the offer' }).click();
    await closePanel(page).catch(() => {});
    await page.waitForTimeout(600);
    await shot('act2-town');

    await start(page, '?t=act2');
    await walkTo(page, /Allocation Centre/);
    await shot('centre');
    await start(page, '?t=act3');
    await shot('act3-night');
    await walkTo(page, /allotments/);
    await shot('allotments-night');
    await start(page, '?t=act4');
    await walkTo(page, /Departure point/);
    await shot('departure');
    await page.keyboard.press('ArrowLeft');
    await use(page, 'Open the final allocation');
    await shot('final-allocation');
    await p.getByRole('button', { name: 'Confirm final allocation' }).click();
    await shot('outcome');
    await p.getByRole('button', { name: 'Walk there' }).click();
    await page.locator('#toasts').getByRole('button', { name: 'Open the letter' }).click();
    await expect(p.getByRole('heading', { level: 2 })).toBeVisible();
    await shot('truth');
    await p.getByRole('button', { name: 'Sleep until morning →' }).click();
    await page.waitForTimeout(600);
    await shot('morning-town');
    await openPhone(page);
    await p.getByRole('tab', { name: /Messages/ }).click();
    await p.getByRole('button', { name: /Missed call/ }).first().click();
    await p.getByRole('button', { name: /^Call / }).click();
    await p.getByRole('button', { name: 'Read Northgate Today' }).click();
    await shot('news');
  });
}
