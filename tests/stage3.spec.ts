import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
/** Past Stage 2's messages: Continue while someone is typing delivers both first; the next press continues. */
async function pastMessages(page: Page) {
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
}

// Stage 3, the audit (prototype 14), and the epilogue that now follows it. Wording in docs/stage-3.md.
const key = 'aptitude-pending:v13';
const feed = (page: Page) => page.locator('#feed');
const departure = (page: Page) => page.locator('#dep-board');
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const evening = (h = 19, m = 0) => new Date(2026, 10, 28, h, m);
const setVisibility = (page: Page, v: 'hidden' | 'visible') => page.evaluate(state => {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}, v);
async function away(page: Page, ms: number) {
  await setVisibility(page, 'hidden');
  await page.clock.fastForward(ms);
  await setVisibility(page, 'visible');
}
const record = (page: Page, n: string) => page.getByRole('article', { name: new RegExp(`^Candidate ${n}`) });
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
async function axe(page: Page, where: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map(v => `${where}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

/** From ?t=stage3 to the first prediction item. */
async function toPredictions(page: Page, url = '/?t=stage3') {
  await page.goto(url);
  await heading(page, 'Coordinator audit');
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Coordinator records');
  await page.getByRole('button', { name: 'Continue to predictions' }).click();
  await heading(page, 'Pattern completion');
}
async function predict(page: Page, option: string) {
  await page.getByRole('radio', { name: new RegExp(`^Option ${option}:`) }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
}
/** Both predictions, the result acknowledged, and the departure card passed. */
async function finishAudit(page: Page, url = '/?t=stage3') {
  await toPredictions(page, url);
  await predict(page, 'B');
  await page.getByRole('button', { name: 'Continue' }).click();
  await predict(page, 'B');
  await heading(page, 'Audit result');
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
}

test('the end of Stage 2 offers Assignment 3, which begins straight away', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await expect(page.getByRole('button', { name: 'Begin Assignment 3' })).toHaveCount(0); // the departure card first
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Assignment 3 begins now' })).toBeVisible();
  await page.getByRole('button', { name: 'Begin Assignment 3' }).click();
  await heading(page, 'Coordinator audit');
  await expect(feed(page)).toContainText('Assignment 3 started · coordinator audit.');
  await expect(page.locator('#online')).toHaveText('Coordinators online: 1 · you');
  // Stage 2's "brought forward" stays only until the next stage begins.
  await expect(departure(page)).not.toContainText('brought forward');
  await expect(departure(page)).toContainText('22:55');
  await page.reload();
  await heading(page, 'Coordinator audit');
});

for (const [path, lead] of [['/?t=stage3', 'You have been assigned this audit.'], ['/?t=stage3-declined', 'you have been asked to assist with the coordinator audit']]) {
  test(`the briefing recaps the last assignment and sets out the audit (${path})`, async ({ page }) => {
    await page.clock.install({ time: evening() });
    await page.goto(path);
    await heading(page, 'Coordinator audit');
    const recap = page.getByRole('region', { name: 'Since your last assignment' });
    await expect(recap.getByRole('listitem')).toHaveText(['Coordinator 0418 approved allocation (auto).', 'Intake 15 departure brought forward to 22:55.']);
    await expect(page.locator('.lead')).toContainText(lead);
    await expect(page.locator('main')).toContainText('No exclusion is applied without a recorded human basis.');
    await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  });
}

test("coordinator records open in place by keyboard; 0402's is logged once, with its drawn tile", async ({ page }) => {
  await page.goto('/?t=stage3');
  await page.getByRole('button', { name: 'Begin' }).click();
  await heading(page, 'Coordinator records');
  await expect(page.locator('#progress')).toContainText('0 / 3');
  const open = record(page, '0402').getByRole('button', { name: 'Open record' });
  await expect(open).toHaveAttribute('aria-expanded', 'false');
  await open.focus();
  await page.keyboard.press('Enter');
  const close = record(page, '0402').getByRole('button', { name: 'Close record' });
  await expect(close).toBeFocused();
  await expect(close).toHaveAttribute('aria-expanded', 'true');
  await expect(record(page, '0402')).toContainText('Drawn response: seven strokes. It follows no listed rule.');
  await expect(record(page, '0402')).toContainText('Could not be applied.');
  await expect(record(page, '0402')).toContainText('No further entries.');
  await expect(record(page, '0402').locator('.portrait.out')).toHaveCount(1);
  await expect(feed(page).locator('strong').first()).toHaveText('Candidate 0402 (released): record viewed by Coordinator 0418.');
  await page.keyboard.press('Enter'); // close, then open again: logged once
  await expect(record(page, '0402').getByRole('button', { name: 'Open record' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(feed(page).getByText('Candidate 0402 (released): record viewed by Coordinator 0418.')).toHaveCount(1);
  await record(page, '0291').getByRole('button', { name: 'Open record' }).click();
  await expect(record(page, '0291')).toContainText("I'd be the one choosing.");
  await expect(record(page, '0291')).toContainText('Declined');
  await record(page, '0347').getByRole('button', { name: 'Open record' }).click();
  await expect(record(page, '0347')).toContainText(/Allocated · departed with Intake 14 at \d{2}:\d{2}/);
  await expect(page.locator('#progress')).toContainText('3 / 3');
  await page.reload();
  await expect(page.locator('#progress')).toContainText('3 / 3');
  await expect(record(page, '0402').getByRole('button', { name: 'Open record' })).toBeVisible(); // records open closed
  await expect(feed(page).getByText('Candidate 0402 (released): record viewed by Coordinator 0418.')).toHaveCount(1);
});

test('nothing requires opening a record', async ({ page }) => {
  await toPredictions(page);
  await expect(feed(page)).not.toContainText('Candidate 0402');
});

test('each prediction was recorded before the player answered, and matches whatever they choose', async ({ page }) => {
  await page.clock.install({ time: evening(21, 30) });
  await toPredictions(page);
  await expect(page.locator('.sealed')).toContainText(/Prediction recorded · 21:30:0\d · Shown after you respond\./);
  await expect(page.getByRole('group', { name: "Complete the pattern: Candidate 0418's next response." })).toBeVisible();
  await expect(page.locator('.pattern-rows')).toContainText('Item 03 · Intake 14 · left over: M. Haddad'); // selected M. Haddad; J. Okonkwo was recorded
  await expect(page.locator('figure.matrix')).toHaveAttribute('aria-label', /Row 3: 4 figures, 1 outlined; 5 figures, 1 outlined; missing/);
  await expect(page.getByRole('button', { name: 'Submit response' })).toBeDisabled();
  await page.clock.runFor(65_000);
  await predict(page, 'A'); // against the rule: nobody left over
  await heading(page, 'Response recorded');
  const receipt = page.locator('.tile-receipt');
  await expect(receipt).toContainText('Your response');
  await expect(receipt).toContainText(/Prediction · recorded 21:30:0\d/);
  await expect(receipt.locator('p')).toHaveText([/^6 figures · 21:31:\d\d$/, '6 figures']);
  await expect(receipt).toContainText('Matched');
  await expect(page.locator('main')).toContainText('Predictions are recorded before the response.');
  await expect(feed(page)).toContainText('Prediction 1 recorded. Matched.');
  await page.reload();
  await heading(page, 'Response recorded');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('group', { name: 'Complete the pattern: Candidate 0418 · Assignment 3.' })).toBeVisible();
  await expect(page.locator('figure.matrix')).toHaveAttribute('aria-label', /Row 1: Card 47, filled, 1 dot/);
  await expect(page.locator('.pattern-rows')).toContainText('Candidate 0418 (you)');
  // The selection survives a reload.
  await page.getByRole('radio', { name: /^Option C:/ }).check();
  await page.reload();
  await expect(page.getByRole('radio', { name: /^Option C:/ })).toBeChecked();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await heading(page, 'Audit result');
  const table = page.getByRole('table', { name: 'Coordinator 0418 · predictions' });
  await expect(table.getByRole('row', { name: /^Prediction 2/ })).toContainText(/Card \?, filled, 3 dots · \d{2}:\d{2}:\d{2}[\s\S]*Card \?, filled, 3 dots Matched/);
});

test('the sting: responses beside predictions, signed before the player answered, to acknowledge; then 0347 writes', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await toPredictions(page);
  await predict(page, 'D');
  await page.getByRole('button', { name: 'Continue' }).click();
  await predict(page, 'B');
  await heading(page, 'Audit result');
  await expect(page.locator('.fields').first()).toContainText('2 of 2');
  const table = page.getByRole('table', { name: 'Coordinator 0418 · predictions' });
  await expect(table.getByRole('columnheader')).toHaveText(['Item', 'Your response', /^Prediction · recorded 21:00:0\d$/]);
  await expect(table.getByText('Matched')).toHaveCount(2);
  await expect(table.locator('del')).toHaveCount(0); // nothing differs
  const by = page.locator('.predicted-by');
  await expect(by).toContainText('Predicted by');
  await expect(by).toContainText(/Coordinator 0418 \(auto\) · 21:00:0\d/);
  await expect(by.locator('.sign-tag.filled svg.signature')).toHaveCount(1);
  await expect(page.locator('main')).toContainText('Responses are recorded as applied.');
  await expect(page.locator('.build-end')).toHaveCount(0);
  await expect(departure(page)).toContainText('22:55');
  await page.reload();
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await expect(page.locator('#acknowledged')).toContainText(/Acknowledged · \d{2}:\d{2} · Coordinator 0418/);
  await expect(page.locator('#dep-card del')).toHaveText('22:55');
  await expect(page.locator('#dep-card strong')).toHaveText('22:05');
  await expect(feed(page).locator('strong').first()).toHaveText('Intake 15 departure: 22:55 → 22:05.');
  await expect(feed(page)).toContainText('Audit result acknowledged.');
  await expect(page.locator('.message')).toHaveCount(0); // 0347 writes after the card
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('#cliffhanger')).toBeFocused();
  const message = page.locator('#cliffhanger .message');
  await expect(message).toContainText('Message from Coordinator 0347');
  await expect(message.locator('q')).toHaveText("It's fine here. You'll see. Accept.");
  // Sent before 0347 departed with Intake 14: both times are on the message.
  const meta = (await message.locator('.caption').textContent())!;
  const [, sent, left] = /^Sent (\d{2}:\d{2}) · Allocated · departed with Intake 14 at (\d{2}:\d{2})$/.exec(meta)!;
  expect(sent < left).toBe(true);
  // The stage ends on 0347's message, then a temporary note that the build stops here.
  await expect(page.locator('.build-end')).toHaveText('This build ends here. Your progress is saved. The overnight record opens after 09:00, your time.');
  await expect(page.getByText('Assignment 4 begins now.')).toHaveCount(0);
  await expect(departure(page)).toContainText('brought forward');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications'); // listed, already read
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText("Message from Coordinator 0347It's fine here. You'll see. Accept.");
  await page.reload();
  await expect(page.getByRole('button', { name: 'Acknowledge' })).toHaveCount(0);
  await expect(page.locator('#cliffhanger .message')).toBeVisible();
});

test('Stage 3 can be replayed; the earlier audit stays in the log and departure moves only once', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await finishAudit(page);
  await page.getByRole('button', { name: 'Replay Assignment 3 from its start' }).click();
  await heading(page, 'Coordinator audit');
  await expect(feed(page)).toContainText('Assignment 3 restarted. Previous audit kept.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue to predictions' }).click();
  await predict(page, 'C');
  await page.getByRole('button', { name: 'Continue' }).click();
  await predict(page, 'E');
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toHaveCount(0);
  await expect(departure(page)).toContainText('22:05');
  await expect(feed(page).getByText('Intake 15 departure: 22:55 → 22:05.')).toHaveCount(1);
});

test('withdrawing in Stage 3 and resuming returns to the same screen', async ({ page }) => {
  await toPredictions(page);
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await page.reload();
  await page.getByRole('button', { name: 'Resume application' }).click();
  await heading(page, 'Pattern completion');
});

test('Withdraw is not offered once the audit result is acknowledged', async ({ page }) => {
  await finishAudit(page);
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toHaveCount(0);
});

// ---- The epilogue: it now follows Stage 3 -----------------------------------------------------------------

test('after Stage 3, returning from 09:00 the next morning shows what happened overnight', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await finishAudit(page);
  await away(page, 11 * 3600_000); // 08:0x: not yet
  await heading(page, 'Audit result');
  await away(page, 3600_000); // past 09:00
  await heading(page, 'Overnight');
  await expect(page.getByText('Intake 15 departed at 05:40 · Sun 29 Nov. It was held for the boarding list. 29 boarded.')).toBeVisible();
  await expect(page.getByText('Candidate 0419 started the assessment at 06:12.')).toBeVisible();
  await expect(page.locator('.message q')).toHaveText("I wasn't on it. Neither were you. 0419 started at six.");
  await expect(feed(page).locator('strong').first()).toHaveText('Intake 15 departed 05:40 · 29 boarded.');
  await expect(departure(page).locator('.visually-hidden')).toHaveText('Intake 15 departed 05:40.');
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Audit result');
  await page.reload();
  await heading(page, 'Audit result'); // shown once
});

test('acknowledging Stage 2 is no longer an ending', async ({ page }) => {
  await page.clock.install({ time: evening(21, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await away(page, 13 * 3600_000);
  await heading(page, 'Allocation submitted');
});

test('?t=epilogue shows the next morning straight away, filling in a finished Stage 3', async ({ page }) => {
  await page.goto('/?t=epilogue');
  await heading(page, 'Overnight');
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Audit result');
  await expect(page.locator('#acknowledged')).toBeVisible();
  await expect(page.locator('#cliffhanger .message')).toContainText('Message from Coordinator 0347');
});

test('withdrawing is an ending: the next morning, Ellery has the place, and it cannot be resumed', async ({ page }) => {
  await page.clock.install({ time: evening(22, 0) });
  await page.goto('/?t=stage3');
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await away(page, 12 * 3600_000);
  await heading(page, 'Overnight');
  await expect(page.locator('.message q')).toHaveText("They gave me your place. I didn't go. 0419 started at six.");
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
});

// ---- Saves, layout, accessibility -------------------------------------------------------------------------

test('invalid Stage 3 saves start fresh', async ({ page }) => {
  await toPredictions(page);
  await predict(page, 'B');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  for (const broken of [
    { ...v, screen: 's3-end' }, // only one prediction made
    { ...v, screen: 's3-p1' }, // already answered
    { ...v, draft: 9 }, // no such option
    { ...v, draft: 1 }, // a draft off an item screen
    { ...v, screen: 's2-board' }, // back into Stage 2
    { ...v, events: [...v.events, { type: 'predicted', at: Date.now(), item: 5, selected: 0 }] }, // no such item
    { ...v, events: [...v.events, { type: 'audited', at: Date.now(), record: 3 }] }, // no such record
    { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'acknowledged') }, // Stage 2 not finished
  ]) {
    await page.goto('/');
    await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(broken)]);
    await page.reload();
    await heading(page, 'Allocation coordinator (temporary)');
  }
});

test('Stage 3 screens fit on a phone, with the status row counting', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?t=stage3');
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Begin' }).click();
  for (const n of ['0291', '0347', '0402']) await record(page, n).getByRole('button', { name: 'Open record' }).click();
  await expect(page.locator('#status-row')).toContainText('Assignment 3 · Records · 3 / 3');
  await expect(page.getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Continue to predictions' }).click();
  expect(await fits(page)).toBe(true);
  await predict(page, 'B');
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Continue' }).click();
  await predict(page, 'B');
  await expect(page.locator('#status-row')).toContainText('Assignment 3 · Result · 2 / 2');
  expect(await fits(page)).toBe(true);
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  expect(await fits(page)).toBe(true);
});

test('Stage 3 screens have no serious or critical axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage3');
  await axe(page, 'briefing');
  await page.getByRole('button', { name: 'Begin' }).click();
  for (const n of ['0291', '0347', '0402']) await record(page, n).getByRole('button', { name: 'Open record' }).click();
  await axe(page, 'records');
  await page.getByRole('button', { name: 'Continue to predictions' }).click();
  await axe(page, 'prediction 1');
  await predict(page, 'B');
  await axe(page, 'prediction 1 receipt');
  await page.getByRole('button', { name: 'Continue' }).click();
  await axe(page, 'prediction 2');
  await predict(page, 'B');
  await axe(page, 'audit result');
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await axe(page, 'stage 3 departure card');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await axe(page, 'stage 3 end');
});

test('Stage 3 playthrough screenshots, desktop and phone', async ({ browser }) => {
  for (const [w, h, tag] of [[1280, 900, 'desktop'], [390, 844, 'mobile']] as const) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await page.clock.install({ time: evening(21, 10) });
    const shot = (n: string) => page.screenshot({ path: `test-results/stage3-${n}-${tag}.png`, fullPage: true });
    await page.goto('/?t=stage3');
    await shot('1-briefing');
    await page.getByRole('button', { name: 'Begin' }).click();
    await record(page, '0402').getByRole('button', { name: 'Open record' }).click();
    await shot('2-records');
    await page.getByRole('button', { name: 'Continue to predictions' }).click();
    await page.getByRole('radio', { name: /^Option B:/ }).check();
    await shot('3-prediction-1');
    await page.getByRole('button', { name: 'Submit response' }).click();
    await shot('4-receipt');
    await page.getByRole('button', { name: 'Continue' }).click();
    await predict(page, 'C');
    await shot('5-sting');
    await page.getByRole('button', { name: 'Acknowledge' }).click();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await shot('6-end');
    await page.close();
  }
});

// ---- Prototype 15: review polish -------------------------------------------------------------------------

test("on the declined path the audit's second row leaves the player over, not Ellery", async ({ page }) => {
  await toPredictions(page, '/?t=stage3-declined');
  await expect(page.locator('.pattern-rows li')).toHaveText([
    'Item 03 · Intake 14 · left over: M. Haddad',
    'Assignment 1 · Intake 15 ranking · left over: Candidate 0418 (you)',
    'Assignment 2 · Block C · left over: R. Ellery',
  ]);
});

test("0402's closed record already says its last response could not be applied", async ({ page }) => {
  await page.goto('/?t=stage3');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(record(page, '0402').locator('.coord-name .caption')).toHaveText('Offer accepted · released · last response could not be applied');
});

test("Intake 14's departure is one fixed time: the timetable, 0347's record and 0347's message agree", async ({ page }) => {
  await page.clock.install({ time: evening(20, 0) });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  for (const [group, option] of [['Can you relocate at short notice?', 'Yes'], ['How many dependants would relocate with you?', 'None'], ['How would you describe your health?', 'Good']]) {
    await page.getByRole('group', { name: group }).getByRole('radio', { name: option }).check();
  }
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Quick');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Begin items' }).click();
  const answer = async (option: string) => { await page.getByRole('radio', { name: option, exact: true }).check(); await page.getByRole('button', { name: 'Submit response' }).click(); };
  await answer('Immediately'); await answer('Tell your manager'); await answer('M. Haddad');
  await page.getByRole('button', { name: 'Continue' }).click();
  await answer('4'); await answer('Order of application');
  for (const id of ['m1', 'style', 'm2', 'm3']) {
    if (id === 'style') { await answer('By clear rules I can follow'); continue; }
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
    if (id === 'm2') await page.getByRole('button', { name: 'Continue' }).click();
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await page.getByRole('button', { name: 'Confirm ranking' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Begin Assignment 2' }).click(); // well within 4 minutes of Item 03
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Continue' }).click(); // both messages arrive
  await page.getByRole('button', { name: 'Continue' }).click();
  const row = (await page.getByRole('row', { name: /^Intake 14/ }).textContent())!;
  const time = /Today, (\d{2}:\d{2})/.exec(row)![1];
  await page.clock.runFor(10 * 60_000); // later, the same time
  await page.reload();
  await expect(page.getByRole('row', { name: /^Intake 14/ })).toContainText(`Today, ${time}`);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await page.clock.runFor(4100);
  await page.getByRole('button', { name: 'Acknowledge' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Begin Assignment 3' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await record(page, '0347').getByRole('button', { name: 'Open record' }).click();
  await expect(record(page, '0347')).toContainText(`departed with Intake 14 at ${time}`);
});
