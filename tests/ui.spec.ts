import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Initial beside everyone not placed (prototype 23): typed the first time, then a click each. */
async function initialAll(page: Page, initials = 'TS') {
  const tags = page.getByRole('button', { name: /^Initial here: / });
  await tags.first().click();
  const adopt = page.getByRole('button', { name: 'Adopt and initial' });
  if (await adopt.count()) {
    await page.getByRole('button', { name: 'Type instead' }).click();
    await page.getByLabel('Your initials').fill(initials);
    await adopt.click();
  }
  while (await tags.count()) await tags.first().click();
}
/** Past Stage 2's messages: Continue while someone is typing delivers both first; the next press continues. */
async function pastMessages(page: Page) {
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
}

// The portal's interface (prototype 11). Wording in docs/ui.md.
const key = 'aptitude-pending:v23';
const feed = (page: Page) => page.locator('#feed');
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
/** Sting toasts (the first-start sound toast is tested in sound.spec.ts). */
const toasts = (page: Page) => page.locator('#toasts .toast');
const bellButton = (page: Page) => page.locator('#bell');
const card = (page: Page, name: string) => page.locator('.pool').getByRole('button', { name: new RegExp(`^${name.replace('.', '\\.')}`) });
const bed = (page: Page, n: string) => page.locator('.bed-grid').getByRole('button', { name: new RegExp(`^${n}`) });
const evening = (h = 19, m = 0) => new Date(2026, 10, 28, h, m);

/** About you, the example and the two ordinary items, then Item 03 (M. Haddad selected), landing on its receipt. */
async function toReceipt(page: Page, onAbout?: () => Promise<void>) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await onAbout?.();
  for (const [group, option] of [['Can you relocate at short notice?', 'Yes'], ['How many dependants would relocate with you?', 'None'], ['How would you describe your health?', 'Good']]) {
    await page.getByRole('group', { name: group }).getByRole('radio', { name: option }).check();
  }
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Test Signer');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Begin items' }).click();
  for (const option of ['Immediately', 'Tell your manager', 'M. Haddad']) {
    await page.getByRole('radio', { name: option, exact: true }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
  }
  await heading(page, 'Response recorded');
}
/** From the briefing (via ?t=stage2) to the allocation board. Messages are delivered first. */
async function toBoard(page: Page) {
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(3000);
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await heading(page, 'Bed allocation');
}
async function submitAndApprove(page: Page) {
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await expect(page.locator('#approval')).toHaveText(/^Approved · \d{2}:\d{2} · Coordinator 0418$/);
}

// ---- Typeface and look ------------------------------------------------------------------------------------

test('the portal uses its own Inter font and makes no request off the page', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', r => { const u = new URL(r.url()); if (u.hostname !== '127.0.0.1') outside.push(r.url()); });
  await page.goto('/?t=stage2');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('Inter Variable');
  expect(await page.evaluate(() => document.fonts.check('16px "Inter Variable"'))).toBe(true);
  await page.getByRole('button', { name: 'Begin' }).click();
  expect(outside).toEqual([]);
});

// ---- Departure board ------------------------------------------------------------------------------------

test('the header departure pill is labelled in words and plays a move once: struck through, then the new time', async ({ page }) => {
  await page.clock.install({ time: evening(19) });
  await page.goto('/?t=stage2');
  const pill = page.locator('#dep-board');
  await expect(pill.locator('.dep-long').first()).toHaveText('Intake 15 coach departs');
  await expect(pill.locator('.dep-time')).toHaveText('23:40');
  await expect(pill.locator('.flap')).toHaveCount(0); // no clock-style digit tiles
  await expect(pill).not.toHaveClass(/playing/);
  await toBoardFromBrief(page);
  await submitAndApprove(page);
  await expect(pill.locator('del')).toHaveText('23:40');
  await expect(pill.locator('.dep-time')).toHaveText('22:55');
  await expect(pill).toHaveClass(/playing/);
  await expect(pill).toContainText('brought forward');
  await page.reload();
  await expect(page.locator('#dep-board')).not.toHaveClass(/playing/); // a reload shows the finished change
  await expect(page.locator('#dep-board del')).toHaveText('23:40');
});
async function toBoardFromBrief(page: Page) {
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(3000);
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
}

test('under reduced motion the departure change is shown at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening(19) });
  await page.goto('/?t=stage2');
  await toBoardFromBrief(page);
  await submitAndApprove(page);
  await expect(page.locator('#dep-board .dep-time')).toHaveText('22:55');
  await expect(page.locator('#dep-board .dep-time')).toHaveCSS('opacity', '1');
  expect(await page.locator('#dep-board .dep-from').evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('none');
});

test('on a phone the departure pill still says "Intake 15 departs", keeping the full wording for screen readers', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: evening(19) });
  await page.goto('/?t=stage2');
  const pill = page.locator('#dep-board');
  await expect(pill.locator('.dep-short').first()).toHaveText('Intake 15 departs');
  await expect(pill.locator('.dep-short').first()).toBeVisible();
  await expect(pill.locator('.dep-long').first()).toBeHidden();
  await expect(pill.locator('.visually-hidden')).toHaveText('Intake 15 coach departs 23:40.');
  const box = (await pill.boundingBox())!, bellBox = (await page.locator('#bell').boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(bellBox.x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // With a date and held, it wraps within the header rather than spilling over.
  await page.clock.fastForward('30:00:00');
  await page.reload();
  await expect(pill).toContainText('held');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

// ---- Notifications --------------------------------------------------------------------------------------

test('a sting arrives as a toast and in the bell; it stays about 6 s, pausing while hovered', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText('Response recorded');
  await expect(toasts(page)).toContainText('Item 03 was applied to Intake 14.');
  await expect(page.locator('#toasts')).toHaveAttribute('aria-live', 'polite');
  // Seen on its page, so it is already read: the count only means something not yet seen.
  await expect(bellButton(page)).toHaveAccessibleName('Notifications');
  await expect(page.locator('.bell-count')).toBeHidden();
  await toasts(page).hover();
  await page.clock.runFor(9000);
  await expect(toasts(page)).toHaveCount(1); // paused while hovered
  await page.mouse.move(640, 500); // off the toast, which now sits in the header bar's place
  await page.clock.runFor(6500);
  await expect(toasts(page)).toHaveCount(0);
  await expect(bellButton(page)).toHaveAccessibleName('Notifications');
});

test('a toast pauses while focused and its close button dismisses it', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  const close = toasts(page).getByRole('button', { name: 'Dismiss notification' });
  await close.focus();
  await page.clock.runFor(10_000);
  await expect(toasts(page)).toHaveCount(1);
  await page.keyboard.press('Enter');
  await page.clock.runFor(300);
  await expect(toasts(page)).toHaveCount(0);
  await expect(bellButton(page)).toHaveAccessibleName('Notifications');
  await expect(bellButton(page)).toBeFocused();
  await page.reload();
  await expect(bellButton(page)).toHaveAccessibleName('Notifications');
});

test('the bell lists notifications, already read once seen, across a reload; keyboard and Esc', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  await page.reload();
  await expect(toasts(page)).toHaveCount(0); // a reload never replays a toast
  await expect(bellButton(page)).toHaveAccessibleName('Notifications');
  await bellButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(bellButton(page)).toHaveAttribute('aria-expanded', 'true');
  const panel = page.getByRole('region', { name: 'Notifications' });
  await expect(panel.getByRole('listitem')).toHaveCount(1);
  await expect(panel).toContainText('Response recorded');
  await expect(panel).not.toContainText('Unread');
  await expect(panel).toContainText('Item 03 was applied to Intake 14.');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(bellButton(page)).toBeFocused();
  await page.reload();
  await expect(bellButton(page)).toHaveAccessibleName('Notifications');
  await bellButton(page).click();
  await expect(panel).not.toContainText('Unread');
  await page.locator('main h1').click(); // a click elsewhere closes it
  await expect(panel).toBeHidden();
});

test('only stings and direct messages notify: the empty bell, then messages listed as read', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/');
  await bellButton(page).click();
  await expect(page.getByRole('region', { name: 'Notifications' })).toContainText('No notifications yet.');
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(3000);
  await bellButton(page).click();
  const panel = page.getByRole('region', { name: 'Notifications' });
  await expect(panel).toContainText('Message from J. Okonkwo');
  await expect(panel).toContainText('Message from M. Haddad');
  await expect(panel).toContainText("They'll ask you about me next.");
  for (const who of ['J. Okonkwo', 'M. Haddad']) await expect(panel.getByRole('listitem').filter({ hasText: `Message from ${who}` })).not.toContainText('Unread');
});

test('the Stage 2 approval toasts "Your allocation was approved." with who was notified', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toBoard(page);
  await page.getByRole('button', { name: /Auto-allocate/ }).click();
  await submitAndApprove(page);
  await expect(toasts(page).last()).toContainText('Your allocation was approved.');
  await expect(toasts(page).last()).toContainText('R. Ellery notified: no place.');
});

// ---- The log --------------------------------------------------------------------------------------------

test('the log shows the latest entries, keeps the rest behind a disclosure, and marks key lines', async ({ page }) => {
  await page.goto('/?t=stage2');
  await expect(feed(page).locator('> section > ol > li')).toHaveCount(6);
  const earlier = feed(page).locator('details.feed-earlier');
  await expect(earlier.locator('summary')).toHaveText(/^Show \d+ earlier entries$/);
  await earlier.locator('summary').click();
  await expect(earlier.getByText('Declaration signed.')).toBeVisible();
  await expect(feed(page).locator('li.key').first()).toContainText(/Intake 15 departure|notified: no place/);
});

// ---- Presence ---------------------------------------------------------------------------------------------

test('coordinators online drop from 3 to 2 to just the player', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  await expect(page.locator('#online')).toHaveText('Coordinators online: 3');
  await toBoard(page);
  await expect(page.locator('#online')).toHaveText('Coordinators online: 2');
  await submitAndApprove(page);
  await expect(page.locator('#online')).toHaveText('Coordinators online: 1 · you');
  await expect(page.locator('#announce')).toContainText('Coordinators online: 1 · you.');
  await page.reload();
  await expect(page.locator('#online')).toHaveText('Coordinators online: 1 · you');
});

test('Coordinator 0347 is seen viewing records and the board, until it goes', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  await expect(page.locator('main .viewing')).toHaveText('47Coordinator 0347 is viewing this record');
  await expect(page.locator('main .viewing .avatar')).toHaveAttribute('aria-hidden', 'true');
  await toBoard(page);
  // Only at its moments: not on the board until R. Ellery is in a bed.
  await expect(page.locator('.board-meta .viewing')).toHaveCount(0);
  await card(page, 'R. Ellery').click();
  await expect(page.locator('.record.active .viewing')).toContainText('Coordinator 0347 is viewing this record');
  await card(page, 'A. Moreau').click();
  await expect(page.locator('.record.active .viewing')).toHaveCount(0);
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-02').click();
  await expect(page.locator('.board-meta')).toHaveText('47Coordinator 0347 is viewing this board');
  await page.clock.runFor(4100);
  await expect(page.locator('.board-meta .viewing')).toHaveCount(0); // gone with the move
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await expect(page.locator('main .viewing')).toHaveCount(0);
});

test('Coordinator 0347 moves R. Ellery back to Unallocated once, 4 s after the player places them', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toBoard(page);
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-05').click();
  await expect(bed(page, 'C-05')).toContainText('R. Ellery');
  await page.clock.runFor(3800);
  await expect(bed(page, 'C-05')).toContainText('R. Ellery');
  await page.clock.runFor(300);
  // The pointer is labelled, and goes once it has carried the card.
  await expect(page.locator('.ghost .ghost-label')).toHaveText('Coordinator 0347');
  await page.clock.runFor(1200);
  await expect(page.locator('.ghost')).toHaveCount(0);
  await expect(card(page, 'R. Ellery')).toBeVisible();
  await expect(card(page, 'R. Ellery')).toContainText('Moved by Coordinator 0347');
  await expect(bed(page, 'C-05')).toHaveAccessibleName(/^C-05 R\. Ellery \(removed\) Empty Updated just now$/);
  await expect(bed(page, 'C-05').locator('del')).toHaveText('R. Ellery (removed)');
  await expect(bed(page, 'C-05').locator('.tracked')).toBeVisible();
  await expect(feed(page).locator('strong').first()).toHaveText('Coordinator 0347 moved R. Ellery to Unallocated.');
  await expect(page.locator('#announce')).toContainText('Coordinator 0347 moved R. Ellery to Unallocated.');
  // The player can move Ellery back; it does not happen again.
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-05').click();
  await page.clock.runFor(10_000);
  await expect(bed(page, 'C-05')).toContainText('R. Ellery');
  await expect(feed(page).getByText('Coordinator 0347 moved R. Ellery to Unallocated.')).toHaveCount(1);
  await page.reload();
  await expect(bed(page, 'C-05')).toContainText('R. Ellery');
  await expect(feed(page).getByText('Coordinator 0347 moved R. Ellery to Unallocated.')).toHaveCount(1);
});

test('the move survives a reload during the 4 s, and does not happen if Ellery is taken out first', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toBoard(page);
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-02').click();
  await bed(page, 'C-02').click(); // picked straight back up
  await card(page, 'R. Ellery').click(); // and put down again: back in Unallocated
  await page.clock.runFor(6000);
  await expect(feed(page)).not.toContainText('moved R. Ellery');
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-02').click();
  await page.clock.runFor(2000);
  await page.reload();
  await expect(bed(page, 'C-02')).toContainText('R. Ellery');
  await page.clock.runFor(2100);
  await expect(card(page, 'R. Ellery')).toBeVisible();
  await expect(bed(page, 'C-02')).toContainText('Empty');
  await expect(feed(page)).toContainText('Coordinator 0347 moved R. Ellery to Unallocated.');
});

test('under reduced motion the card simply moves, with the highlight and the log line', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await toBoard(page);
  await card(page, 'R. Ellery').click();
  await bed(page, 'C-01').click();
  await page.clock.runFor(4100);
  await expect(page.locator('.ghost')).toHaveCount(0);
  await expect(card(page, 'R. Ellery')).toBeVisible();
  await expect(bed(page, 'C-01').locator('.updated')).toHaveText('Updated just now');
  await expect(feed(page)).toContainText('Coordinator 0347 moved R. Ellery to Unallocated.');
});

// ---- Approval tracker and tracked changes -----------------------------------------------------------------

test('the approval tracker waits for the player, who approves in their own name; a reload changes nothing', async ({ page }) => {
  await page.clock.install({ time: evening(21, 10) });
  await toBoard(page);
  await card(page, 'A. Moreau').click();
  await bed(page, 'C-02').click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  const tracker = page.getByRole('region', { name: 'Approval' });
  await expect(tracker.locator('li.done')).toContainText(['Submitted · 21:10']);
  const current = tracker.locator('[aria-current="step"]');
  await expect(current).toContainText('Under review');
  await expect(current).toContainText('(Current step)');
  await expect(tracker.locator('.reviewer')).toContainText('Reviewer: Coordinator 0418 · You');
  await expect(tracker.locator('.sign-tag')).not.toHaveClass(/filled/);
  await page.clock.runFor(10_000);
  await page.reload();
  await expect(page.getByRole('region', { name: 'Approval' }).locator('[aria-current="step"]')).toContainText('Under review');
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  const done = page.getByRole('region', { name: 'Approval' });
  await expect(done.locator('[aria-current="step"]')).toContainText('Approved');
  await expect(done.locator('li.done')).toHaveCount(3);
  const tag = done.locator('.sign-tag.filled');
  await expect(tag).toContainText('Signed');
  await expect(tag.getByRole('img', { name: 'Your signature' })).toBeVisible();
  await expect(page.locator('.banner, details.versions')).toHaveCount(0); // nothing was changed for them
});

test('Item 03\'s receipt shows its two versions: the player\'s and the auto one in their number', async ({ page }) => {
  await page.clock.install({ time: evening(20, 5) });
  await toReceipt(page);
  const versions = page.locator('details.versions');
  await expect(versions.locator('summary')).toHaveText('2 versions · You · auto');
  await versions.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(versions.getByRole('listitem')).toHaveText([
    'Version 2 · Coordinator 0418 (auto) · Recorded: J. Okonkwo · 20:05',
    'Version 1 · You · Selected: M. Haddad · 20:05',
  ]);
});

// ---- Strikethrough ---------------------------------------------------------------------------------------

test('a sting strikethrough waits, draws once, then reveals the recorded value; finished on reload', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  const record = page.locator('dl.recorded');
  await expect(record).toHaveAttribute('data-strike', 'r03');
  await expect(record).not.toHaveClass(/striking/);
  await page.clock.runFor(400);
  await expect(record).not.toHaveClass(/striking/); // the 500 ms pause
  await page.clock.runFor(200);
  await expect(record).toHaveClass(/striking/);
  await expect(record).not.toHaveClass(/strike-done/);
  await page.clock.runFor(600);
  await expect(record).toHaveClass(/strike-done/);
  await expect(record.locator('del')).toHaveText('M. Haddad');
  await expect(record).toContainText('M. Haddad (not recorded)');
  await expect(record.locator('.recorded-value')).toHaveCSS('opacity', '1');
  await page.reload();
  await expect(page.locator('dl.recorded')).toHaveClass(/strike-done/);
  await expect(page.locator('dl.recorded')).toHaveClass(/instant/);
});

test('under reduced motion the strikethrough is instant', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  await expect(page.locator('dl.recorded')).toHaveClass(/strike-done/);
});

test('the quoted Item 03 record plays the strikethrough too; the Stage 2 allocation does not, because nothing differs', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(1700);
  const quote = page.locator('.mail').first().locator('[data-strike]');
  await expect(quote).toHaveAttribute('data-strike', /^quote-[01]$/);
  await page.clock.runFor(1200);
  await expect(quote).toHaveClass(/strike-done/);
  await expect(quote.locator('ins')).toContainText('Recorded: J. Okonkwo');
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await submitAndApprove(page);
  await expect(page.locator('main [data-strike]')).toHaveCount(0);
});

// ---- Chat -------------------------------------------------------------------------------------------------

test('applicants type before their messages appear, and see them read', async ({ page }) => {
  await page.clock.install({ time: evening(22, 13) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.getByText('J. Okonkwo is typing…')).toBeVisible();
  await expect(page.getByText("Thank you for choosing me for Intake 14.")).toHaveCount(0);
  await expect(page.locator('.mail')).toHaveCount(1);
  await page.clock.runFor(1700);
  await expect(page.getByText("Thank you for choosing me for Intake 14.", { exact: false })).toBeVisible();
  await expect(page.locator('.mail').first().locator('.receipt')).toHaveText('Seen 22:13');
  await expect(page.getByText('M. Haddad is typing…')).toBeVisible();
  await page.clock.runFor(1300);
  await expect(page.getByText('Did you choose J. Okonkwo for Intake 14?', { exact: false })).toBeVisible();
  await expect(page.locator('.typing-line')).toHaveCount(0);
  // Typing is for people only.
  await expect(page.getByText(/Service is typing|is typing/)).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.mail')).toHaveCount(2);
  await expect(page.locator('.typing-line')).toHaveCount(0);
});

test('the player\'s reply is seen before they have finished', async ({ page }) => {
  await page.clock.install({ time: evening(22, 13) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(3000);
  const first = page.locator('.mail').first();
  await first.getByRole('button', { name: 'I chose you' }).hover();
  await page.clock.runFor(61_000);
  await first.getByRole('button', { name: 'I chose you' }).click();
  await expect(first.locator('.reply.mine')).toHaveText('You: “I chose you.”');
  await expect(first.locator('.reply-slot .receipt')).toHaveText('Seen 22:13');
  await expect(first.locator('.reply').last()).toHaveText('Reply recorded · 22:14: “Your enquiry has been noted.”');
  await page.reload();
  await expect(page.locator('.mail').first().locator('.reply-slot .receipt')).toHaveText('Seen 22:13');
});

// ---- Signing ----------------------------------------------------------------------------------------------

test('a Sign here tag marks the declaration, and reads Signed once signed', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  const tag = page.locator('#signature-region .sign-tag');
  await expect(tag).toHaveText('Sign here');
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await expect(page.locator('#signature-region .sign-tag')).toHaveText('Sign here');
  await page.getByLabel('Type your name to sign').fill('Ada');
  await expect(page.locator('#signature-region .sign-tag')).toHaveText('Signed');
  await expect(page.getByLabel('Type your name to sign')).toBeFocused();
});

// ---- Save format -------------------------------------------------------------------------------------------

test('a save with an unknown sting or notification id starts fresh; a prototype 10 save is ignored', async ({ page, context }) => {
  await page.goto('/?t=stage2');
  await heading(page, 'Intake 15 orientation');
  const good = JSON.parse((await page.evaluate(k => localStorage.getItem(k), key))!);
  await page.close();
  // Each bad save is written before the app loads (the page being left saves on its way out).
  for (const bad of [{ ...good, played: ['bogus'] }, { ...good, read: [42] }, { ...good, read: undefined }, { ...good, events: [...good.events, { type: 'moved', at: Date.now(), applicant: 3, bed: 0 }] }]) {
    const p = await context.newPage();
    await p.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [key, JSON.stringify(bad)]);
    await p.goto('/');
    await heading(p, 'Allocation coordinator (temporary)');
    await p.close();
  }
  const p = await context.newPage();
  await p.addInitScript(() => { localStorage.clear(); localStorage.setItem('aptitude-pending:v10', '{"version":10}'); });
  await p.goto('/');
  await heading(p, 'Allocation coordinator (temporary)');
});

// ---- Accessibility: axe on each stage's main screens --------------------------------------------------------

async function axe(page: Page, where: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map(v => `${where}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test('Stage 1 screens have no serious or critical axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // finished states, so contrast is measured as seen
  await page.goto('/');
  await axe(page, 'posting');
  await toReceipt(page, () => axe(page, 'about'));
  await axe(page, 'receipt');
  await bellButton(page).click();
  await axe(page, 'bell');
  await bellButton(page).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await axe(page, 'rota');
  await page.getByRole('radio', { name: '4', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await axe(page, 'criterion');
  await page.getByRole('radio', { name: 'Order of application', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await page.getByRole('radio', { name: 'Agreed with the team', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await axe(page, 'tile receipt');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await axe(page, 'status');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
  await axe(page, 'departure card');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await axe(page, 'stage 1 end');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Details' }).click();
  await axe(page, 'phone details');
});

test('Stage 2 screens and the epilogue have no serious or critical axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage2');
  await axe(page, 'briefing');
  await page.locator('.attachment').click();
  await axe(page, 'attachment dialog');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(3000);
  await page.locator('.mail').first().getByRole('button', { name: 'I chose you' }).click();
  await page.clock.runFor(1500);
  await expect(page.locator('.reply.back')).toHaveCount(1);
  await axe(page, 'messages, with a line back');
  await page.getByRole('button', { name: 'Continue' }).click();
  await axe(page, 'timetable');
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await card(page, 'R. Ellery').click();
  await axe(page, 'board with record');
  await bed(page, 'C-01').click();
  await page.clock.runFor(4100);
  await axe(page, 'board after the move');
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await axe(page, 'sting, awaiting approval');
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  await axe(page, 'approved, stage 2 departure card');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await axe(page, 'stage 2 end');
  await page.goto('/?t=epilogue');
  await heading(page, 'The next morning');
  await axe(page, 'epilogue');
});

// ---- Phone ------------------------------------------------------------------------------------------------

/** Whether two boxes overlap. */
const overlaps = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const [where, size] of [['on a phone', { width: 390, height: 844 }], ['on a desktop', { width: 1280, height: 800 }]] as const) test(`${where} sound being on is a line on About you, and nothing covers the departure`, async ({ page }) => {
  await page.setViewportSize(size);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  // Prototype 22: a line above the heading, not a toast.
  const line = page.locator('main #sound-line');
  await expect(line).toBeInViewport(); // the page starts at the top, whatever was scrolled on the posting
  await expect(line.getByRole('button', { name: 'Turn sound off' })).toBeVisible();
  await expect(page.locator('#toasts .toast')).toHaveCount(0);
  await expect(page.locator('#dep-board')).toBeInViewport();
  await expect(page.getByLabel('First name (optional)')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `test-results/about-sound-line-${size.width}.png` });
});

for (const size of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) test(`a sting toast is a second row of the header: the departure stays in view, never over the page (${size.width})`, async ({ page }) => {
  await page.setViewportSize(size);
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  await expect(toasts(page)).toHaveCount(1);
  const t = (await toasts(page).boundingBox())!, h = (await page.locator('header').boundingBox())!;
  expect(t.y + t.height).toBeLessThanOrEqual(h.y + h.height + 1);
  // The departure, the bell: still in view, not covered (phase 14).
  for (const sel of ['#dep-board', '#bell']) {
    const b = (await page.locator(sel).boundingBox())!;
    expect(overlaps(t, b), sel).toBe(false);
    await expect(page.locator(sel)).toBeInViewport();
  }
  await expect(page.locator('#dep-board')).toContainText('Intake 15');
  for (const el of await page.locator('main').locator('button, h1, p, td, th').all()) {
    const b = await el.boundingBox();
    if (b && b.height) expect(overlaps(t, b)).toBe(false);
  }
  // Scrolled down, it is still at the top, in the header.
  await page.mouse.wheel(0, 600);
  const after = (await toasts(page).boundingBox())!, header = (await page.locator('header').boundingBox())!;
  expect(header.y).toBeLessThanOrEqual(1);
  expect(after.y + after.height).toBeLessThanOrEqual(header.y + header.height + 1);
  expect(await page.locator('#toasts .toast:visible').count()).toBe(1);
});

test('toasts are cleared when the page changes; the bell keeps them', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toReceipt(page);
  await expect(toasts(page)).toHaveCount(1);
  await page.locator('main').getByRole('button', { name: /^Continue/ }).click();
  await expect(page.getByRole('heading', { name: 'Response recorded', level: 1 })).toHaveCount(0);
  await expect(page.locator('#toasts .toast')).toHaveCount(0);
  await bellButton(page).click();
  await expect(page.locator('#bell-panel')).toContainText('Item 03 was applied to Intake 14.');
});

test('on a phone the header, toasts, bell list and dialogs fit with no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: evening() });
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await toReceipt(page);
  expect(await fits()).toBe(true);
  const toast = (await toasts(page).first().boundingBox())!;
  expect(toast.x).toBeGreaterThanOrEqual(0);
  expect(toast.x + toast.width).toBeLessThanOrEqual(390);
  for (const el of ['.brand-mark', '#dep-board', '#bell', '.details-toggle']) {
    const b = (await page.locator(el).boundingBox())!;
    expect(b.x + b.width, el).toBeLessThanOrEqual(390);
    expect(b.height, el).toBeGreaterThanOrEqual(el === '.brand-mark' ? 30 : 44);
  }
  await bellButton(page).click();
  const panel = (await page.locator('#bell-panel').boundingBox())!;
  expect(panel.x).toBeGreaterThanOrEqual(0);
  expect(panel.x + panel.width).toBeLessThanOrEqual(390);
  await page.goto('/?t=stage2');
  await page.locator('.attachment').click();
  const dialog = (await page.getByRole('dialog').boundingBox())!;
  expect(dialog.x + dialog.width).toBeLessThanOrEqual(390);
  expect(await fits()).toBe(true);
  await page.keyboard.press('Escape');
  await toBoardFromBrief(page);
  await submitAndApprove(page);
  await expect(page.getByRole('region', { name: 'Approval' })).toBeVisible();
  expect(await fits()).toBe(true);
});
