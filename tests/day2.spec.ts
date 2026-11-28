import { test, expect, type Page } from '@playwright/test';

// Day framework and Day 2 (prototype 09). Wording in docs/day-2.md.
const key = 'aptitude-pending:v9';
const feed = (page: Page) => page.locator('#feed');
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();

/** A real Day 1, accepting and confirming (or declining). */
async function playDay1(page: Page, opts: { name?: string; decline?: boolean; choice?: string } = {}) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  if (opts.name) await page.getByLabel('First name').fill(opts.name);
  for (const [group, option] of [['Can you relocate at short notice?', 'Yes'], ['How many dependants would relocate with you?', 'None'], ['How would you describe your health?', 'Good']]) {
    await page.getByRole('group', { name: group }).getByRole('radio', { name: option }).check();
  }
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Test Signer');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Begin items' }).click();
  await page.getByRole('radio', { name: opts.choice ?? 'M. Haddad', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Order of application', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  for (const id of ['m1', 'm2', 'm3']) {
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
    if (id === 'm2') await page.getByRole('button', { name: 'Continue' }).click();
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  if (opts.decline) { await page.getByRole('button', { name: 'Decline' }).click(); return; }
  await page.getByRole('button', { name: 'Accept' }).click();
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
}

/** From the briefing (via ?t=day2) to the allocation board. */
async function toBoard(page: Page, url = '/?t=day2') {
  await page.goto(url);
  await heading(page, 'Intake 15 orientation');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await heading(page, 'Bed allocation');
}
const card = (page: Page, name: string) => page.locator('.pool').getByRole('button', { name: new RegExp(`^${name.replace('.', '\\.')}`) });
const bed = (page: Page, n: string) => page.locator('.bed-grid').getByRole('button', { name: new RegExp(`^${n}`) });

test('Day 1 ends on the next shift; an early shift opens Day 2 and is noted', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await playDay1(page, { name: 'Sam' });
  await expect(page.getByRole('heading', { name: 'Next shift' })).toBeVisible();
  await expect(page.locator('#shift')).toContainText(/Starts [A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2} at 09:00 \(your time\)\./);
  await expect(page.getByRole('button', { name: 'Begin Assignment 2' })).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: 'Request early shift' }).click();
  await heading(page, 'Intake 15 orientation');
  await expect(page.getByText(/^Good (morning|afternoon|evening), Sam\.$/)).toBeVisible();
  await expect(feed(page)).toContainText('Early shift requested. Noted.');
  await expect(feed(page)).toContainText('Assignment 2 started · Intake 15.');
  await expect(page.locator('#feed-title')).toHaveText('Coordinator log');
  await expect(page.getByRole('img', { name: /registration hall.*One chair has been knocked out of line/ })).toBeVisible();
  await page.reload();
  await heading(page, 'Intake 15 orientation');
  expect(errors).toEqual([]);
});

test('Day 2 unlocks at 09:00 local time the next day', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 15, 0) });
  await playDay1(page);
  await expect(page.getByRole('button', { name: 'Request early shift' })).toBeVisible();
  await expect(page.locator('#shift')).toContainText('Starts Sun 29 Nov at 09:00 (your time).');
  await page.clock.runFor(17 * 3600_000); // 08:00-ish: still locked
  await expect(page.getByRole('button', { name: 'Request early shift' })).toBeVisible();
  await page.clock.runFor(2 * 3600_000); // past 09:00: the open page updates itself
  await expect(page.getByRole('button', { name: 'Begin Assignment 2' })).toBeVisible();
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click();
  await heading(page, 'Intake 15 orientation');
  await expect(feed(page)).not.toContainText('Early shift requested');
});

test('?t=day2 opens Day 2 straight away with a filled-in Day 1', async ({ page }) => {
  await page.goto('/?t=day2');
  await heading(page, 'Intake 15 orientation');
  await expect(page.getByText('Your coordinator status is active. Today you will allocate beds for Intake 15.')).toBeVisible();
  await expect(page.locator('dl.fields')).toContainText('30 · 1 reserved for you');
  await expect(page.locator('dl.fields')).toContainText('Order of application (your Item 02)');
  await expect(feed(page)).toContainText('Ranking confirmed: 29 places offered.');
  const loaded = await page.locator('.location img').evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth));
  expect(loaded).toBeGreaterThan(0);
});

test('declined path: carried forward, asked to assist, and a place is still held for the coordinator', async ({ page }) => {
  await page.goto('/?t=day2-declined');
  await expect(page.getByText('Your application has been carried forward to Intake 16 (position 34 of 34). While you wait, you have been asked to assist with Intake 15.')).toBeVisible();
  await expect(page.locator('dl.fields')).toContainText('30 · 1 held for the coordinator');
  await toBoard(page, '/?t=day2-declined');
  await expect(page.locator('.bed.reserved')).toContainText('Held for the coordinator');
});

test('a real declined Day 1 leads to the same shift', async ({ page }) => {
  await playDay1(page, { decline: true });
  await page.getByRole('button', { name: 'Request early shift' }).click();
  await expect(page.getByText('While you wait, you have been asked to assist with Intake 15.', { exact: false })).toBeVisible();
});

test('messages: the recorded choice thanks the player, and replies are sent on their behalf', async ({ page }) => {
  await page.goto('/?t=day2'); // Day 1 chose M. Haddad, recorded J. Okonkwo
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Messages');
  const mails = page.locator('details.mail');
  await expect(mails.first().locator('summary')).toContainText('J. Okonkwo');
  await mails.first().locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(mails.first()).toContainText('Thank you for choosing me for Intake 14.');
  await expect(mails.first().locator('.reply')).toContainText(/Reply sent on your behalf · \d{2}:\d{2}: “Your enquiry has been noted\.”/);
  await expect(feed(page)).toContainText('J. Okonkwo: reply sent on your behalf.');
  await mails.nth(1).locator('summary').click();
  await expect(mails.nth(1)).toContainText('I was told you chose J. Okonkwo for Intake 14.');
  await page.reload();
  await expect(mails.first().locator('.tag')).toBeVisible();
  await expect(mails.nth(2).locator('.tag')).toBeHidden();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(feed(page)).toContainText('K. Mbeki: reply sent on your behalf.');
});

test('messages follow the recorded Intake 14 choice, not the selected one', async ({ page }) => {
  await playDay1(page, { choice: 'J. Okonkwo' }); // recorded: M. Haddad
  await page.getByRole('button', { name: 'Request early shift' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.locator('details.mail summary').first().click();
  await expect(page.locator('details.mail').first()).toContainText('M. Haddad');
  await expect(page.locator('details.mail').first()).toContainText('Thank you for choosing me for Intake 14. This morning my place says Intake 15');
});

test('the timetable shows real departures, and a hidden manifest note', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 10, 0) });
  await page.goto('/?t=day2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Transport timetable');
  await expect(page.getByText('Places are seats.', { exact: false })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Departure' })).toBeVisible();
  await expect(page.getByRole('row', { name: /Intake 14 .*Today, 05:40 .*Departed · 29 boarded/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Intake 15 .*Mon 30 Nov, 05:40 .*Boarding list pending allocation/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /white coach.*destination board is blank/ })).toBeVisible();
  await expect(page.locator('td.manifest').first()).toBeHidden();
  await expect(page.locator('td.manifest').first()).toHaveText('01');
});

test('the board: select then place, pick up again, records, and reload', async ({ page }) => {
  await toBoard(page);
  await expect(page.getByRole('heading', { name: 'Unallocated (30)' })).toBeVisible();
  await expect(page.getByText('Select an applicant to see their record.')).toBeVisible();
  await card(page, 'M. Haddad').click();
  await expect(card(page, 'M. Haddad')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.record')).toContainText('Two dependants. Not yet listed for transport.');
  await bed(page, 'C-04').click();
  await expect(bed(page, 'C-04')).toContainText('M. Haddad');
  await expect(page.locator('#announce')).toHaveText('M. Haddad placed in C-04.');
  await expect(page.getByRole('heading', { name: 'Unallocated (29)' })).toBeVisible();
  await expect(page.locator('#progress')).toContainText('1 / 29');
  await page.reload();
  await expect(bed(page, 'C-04')).toContainText('M. Haddad');
  await bed(page, 'C-04').click(); // pick up
  await expect(bed(page, 'C-04')).toContainText('Empty');
  await expect(card(page, 'M. Haddad')).toHaveAttribute('aria-pressed', 'true');
  await card(page, 'M. Haddad').click(); // deselect
  await expect(card(page, 'M. Haddad')).toHaveAttribute('aria-pressed', 'false');
  // Placing on a taken bed returns its occupant.
  await card(page, 'A. Moreau').click(); await bed(page, 'C-01').click();
  await card(page, 'K. Mbeki').click(); await bed(page, 'C-01').click();
  await expect(page.locator('#announce')).toHaveText('K. Mbeki placed in C-01. A. Moreau returned to Unallocated.');
  await expect(card(page, 'A. Moreau')).toBeVisible();
});

test("Ellery's record carries a note, and viewing it is logged", async ({ page }) => {
  await toBoard(page);
  await expect(card(page, 'R. Ellery')).toContainText('Note');
  await card(page, 'R. Ellery').click();
  await expect(page.locator('.record')).toContainText('R. Ellery · Candidate 0291');
  await expect(page.locator('.record')).toContainText('30 of 30');
  await expect(page.locator('.record')).toContainText("Don't press Auto-allocate. It signs it as you. In Intake 13 the one left over was my sister.");
  await expect(feed(page)).toContainText('R. Ellery (0291): record viewed by Coordinator 0418.');
});

test('auto-allocate leaves R. Ellery as the last card', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: 'Auto-allocate by criterion: Order of application' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (1)' })).toBeVisible();
  await expect(page.locator('.pool .card')).toHaveCount(1);
  await expect(card(page, 'R. Ellery')).toBeVisible();
  await expect(feed(page)).toContainText('Beds allocated by criterion: Order of application.');
  await expect(page.locator('#progress')).toContainText('29 / 29');
  await expect(page.locator('.bed.reserved')).toContainText('Reserved · Candidate 0418 · You');
  await page.getByRole('button', { name: 'Clear board' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (30)' })).toBeVisible();
});

test('cards can be dragged onto beds and back', async ({ page }) => {
  await toBoard(page);
  await card(page, 'K. Mbeki').dragTo(bed(page, 'C-02'));
  await expect(bed(page, 'C-02')).toContainText('K. Mbeki');
  await bed(page, 'C-02').dragTo(page.locator('.pool'));
  await expect(bed(page, 'C-02')).toContainText('Empty');
  await expect(card(page, 'K. Mbeki')).toBeVisible();
});

test('the board works by keyboard', async ({ page }) => {
  await toBoard(page);
  await card(page, 'R. Ellery').focus();
  await page.keyboard.press('Enter');
  await expect(card(page, 'R. Ellery')).toBeFocused();
  await bed(page, 'C-07').focus();
  await page.keyboard.press('Space');
  await expect(bed(page, 'C-07')).toContainText('R. Ellery');
  await expect(bed(page, 'C-07')).toBeFocused();
  await page.getByRole('button', { name: 'Submit allocation' }).focus();
  await page.keyboard.press('Enter');
  await heading(page, 'Allocation submitted');
});

test('the allocation is approved in the player\'s name, by criterion, whatever they placed', async ({ page }) => {
  await page.clock.install();
  await toBoard(page);
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-01').click();
  await expect(page.getByText('Empty beds are filled by criterion when the allocation is submitted.')).toBeVisible();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await heading(page, 'Allocation submitted');
  await expect(page.locator('#approval')).toHaveText('Pending');
  await expect(feed(page)).toContainText('Allocation submitted: Intake 15.');
  await expect(feed(page)).not.toContainText('approved allocation');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
  await page.clock.runFor(4100);
  await expect(feed(page)).toContainText('Coordinator 0418 approved allocation (auto).');
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
  await expect(page.locator('#result')).toContainText('29 beds allocated by criterion: Order of application.');
  await expect(page.locator('#result')).toContainText('R. Ellery notified: no place.');
  await expect(page.locator('#result .portrait.out')).toHaveCount(1);
  await expect(page.locator('#result .approved')).toContainText('Approved by');
  await expect(page.locator('#result')).toContainText(/Assignment 3 begins tomorrow at 09:00 \(your time\)\. Intake 15 departs [A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2} at 05:40\./);
  await expect(page.getByText('Day 3 is not yet available in this build.')).toBeVisible();
  await page.reload();
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
});

test('reloading before approval still completes it', async ({ page }) => {
  await page.clock.install();
  await toBoard(page);
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.reload();
  await expect(page.locator('#approval')).toHaveText('Pending');
  await page.clock.runFor(4100);
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
});

test('Day 2 can be replayed from its start; the earlier attempt stays in the log', async ({ page }) => {
  await page.clock.install();
  await toBoard(page);
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await page.getByRole('button', { name: 'Replay Day 2 from its start' }).click();
  await heading(page, 'Intake 15 orientation');
  await expect(feed(page)).toContainText('Assignment 2 restarted. Previous allocation kept.');
  await expect(feed(page)).toContainText('Coordinator 0418 approved allocation (auto).');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('details.mail .tag[hidden]')).toHaveCount(3);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await expect(page.getByRole('heading', { name: 'Unallocated (30)' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Unallocated (30)' })).toBeVisible();
});

test('withdrawing on Day 2 and resuming returns to the same screen', async ({ page }) => {
  await toBoard(page);
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(page.locator('#feed-title')).toHaveText('Coordinator log');
  await page.reload();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await heading(page, 'Bed allocation');
});

test('time away is noticed on Day 2', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?t=day2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.clock.runFor(12_000);
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(page.locator('#notice')).toHaveText('You left this page for 12 seconds. Your place in the queue was held.');
  await expect(feed(page)).toContainText('Away 12 seconds. Place held.');
});

test('invalid Day 2 saves start fresh', async ({ page }) => {
  await toBoard(page);
  const saved = await page.evaluate(k => localStorage.getItem(k)!, key);
  const v = JSON.parse(saved);
  for (const broken of [
    { ...v, board: [0, 0, ...v.board.slice(2)] }, // the same person in two beds
    { ...v, board: v.board.slice(1) }, // wrong number of beds
    { ...v, screen: 'd2-end' }, // not submitted
    { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'offer' && e.type !== 'confirmed') }, // Day 1 not finished
  ]) {
    await page.goto('/');
    // Write the broken save, then stop this page from saving over it on unload.
    await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(broken)]);
    await page.reload();
    await heading(page, 'Allocation coordinator (temporary)');
  }
  // The unmodified save still restores.
  await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, saved]);
  await page.reload();
  await heading(page, 'Bed allocation');
});

test('Day 2 screens fit on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install();
  await page.goto('/?t=day2');
  const fits = async (name: string) => {
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => null))));
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, name).toBeLessThanOrEqual(390);
    await page.screenshot({ path: `test-results/day2-${name}-mobile.png`, fullPage: true });
  };
  await fits('brief');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.locator('details.mail summary').first().click();
  await fits('messages');
  await page.getByRole('button', { name: 'Continue' }).click();
  await fits('timetable');
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-01').click();
  await card(page, 'M. Haddad').click();
  await fits('board');
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
  await fits('end');
});

test('Day 2 desktop playthrough screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const shot = async (path: string) => { await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => null)))); await page.screenshot({ path, fullPage: true }); };
  await page.clock.install();
  await playDay1(page, { name: 'Sam' });
  await shot('test-results/day2-0-day1-end-desktop.png');
  await page.getByRole('button', { name: 'Request early shift' }).click();
  await shot('test-results/day2-1-brief-desktop.png');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.locator('details.mail summary').first().click();
  await shot('test-results/day2-2-messages-desktop.png');
  await page.getByRole('button', { name: 'Continue' }).click();
  await shot('test-results/day2-3-timetable-desktop.png');
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  await card(page, 'R. Ellery').click();
  await shot('test-results/day2-4-board-desktop.png');
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await expect(page.locator('#approval')).toHaveText('Approved (auto) · Coordinator 0418');
  await shot('test-results/day2-5-end-desktop.png');
});

test('on a phone, selecting someone keeps the beds in place and pins their record to the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toBoard(page);
  await card(page, 'A. Moreau').click(); await bed(page, 'C-01').click(); // C-02 is now the first empty bed
  const bedsTop = () => page.locator('#beds-title').evaluate(el => el.getBoundingClientRect().top + scrollY);
  const before = await bedsTop();
  await card(page, 'K. Mbeki').scrollIntoViewIfNeeded();
  await card(page, 'K. Mbeki').click();
  expect(await bedsTop()).toBe(before);
  const tray = page.locator('.record.active');
  await expect(tray).toContainText("Can I bring my mother's chair? It folds.");
  const box = (await tray.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(844);
  expect(box.height).toBeLessThanOrEqual(844 * 0.45 + 1);
  await page.screenshot({ path: 'test-results/day2-board-selected-mobile.png' });
  await tray.getByRole('button', { name: 'Choose a bed' }).click();
  await expect(bed(page, 'C-02')).toBeFocused();
  const target = (await bed(page, 'C-02').boundingBox())!;
  const trayNow = (await tray.boundingBox())!;
  expect(target.y + target.height).toBeLessThanOrEqual(trayNow.y); // not hidden behind the tray
  await page.screenshot({ path: 'test-results/day2-board-to-beds-mobile.png' });
  await page.keyboard.press('Enter');
  await expect(bed(page, 'C-02')).toContainText('K. Mbeki');
  await expect(page.locator('.record.active')).toHaveCount(0);
  await card(page, 'R. Ellery').click();
  await page.locator('.record').getByRole('button', { name: 'Deselect' }).click();
  await expect(card(page, 'R. Ellery')).toHaveAttribute('aria-pressed', 'false');
  await expect(card(page, 'R. Ellery')).toBeFocused();
  await expect(page.getByText('Select an applicant to see their record.')).toBeVisible();
});
