import { test, expect, type Page } from '@playwright/test';

const key = 'aptitude-pending:v2';
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Parses "28 November 2026, 14:32:05" or "3 March 2026" in local time. */
function parse(text: string): number {
  const m = text.match(/(\d{1,2}) (\w+) (\d{4})(?:, (\d{2}):(\d{2}):(\d{2}))?/);
  if (!m) throw new Error(`Unparsed date: ${text}`);
  return new Date(Number(m[3]), months.indexOf(m[2]), Number(m[1]), Number(m[4] ?? 0), Number(m[5] ?? 0), Number(m[6] ?? 0)).getTime();
}
const saved = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

async function assessment(page: Page, capacityAnswer = '30 participants') {
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue to practice' }).click();
  await page.getByRole('radio', { name: '12 applications', exact: true }).check();
  await page.getByRole('button', { name: 'Check practice answer' }).click();
  await page.getByRole('button', { name: 'Begin assessment' }).click();
  await page.getByRole('radio', { name: 'Monday', exact: true }).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: capacityAnswer, exact: true }).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: '09:05 and 09:50', exact: true }).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: '36 records', exact: true }).check();
  await page.getByRole('button', { name: 'Continue to record review' }).click();
  await expect(page.getByRole('heading', { name: 'Review the Intake 14 allocation' })).toBeVisible();
}
async function inspectExcluded(page: Page) {
  await page.getByRole('button', { name: 'Inspect C-0291' }).click();
  await expect(page.getByRole('heading', { name: 'R. Ellery · C-0291' })).toBeVisible();
}
async function challenge(page: Page, ground: string, entries: RegExp[]) {
  if (await page.getByRole('heading', { name: 'Challenge this decision' }).count() === 0) await page.getByRole('button', { name: 'Challenge this decision' }).click();
  await page.getByRole('radio', { name: ground }).check();
  for (const box of await page.getByRole('checkbox').all()) if (await box.isChecked()) await box.uncheck();
  for (const e of entries) await page.getByRole('checkbox', { name: e }).check();
  await page.getByRole('button', { name: 'Submit challenge' }).click();
}
async function capacityChallenge(page: Page) {
  await challenge(page, 'Allocation limit was not reached', [/^Accommodation schedule/, /^Bed register/]);
  await expect(page.getByRole('heading', { name: 'Capacity finding upheld.' })).toBeVisible();
}
async function openE4History(page: Page) {
  await page.getByRole('button', { name: 'Restriction E-4' }).click();
  await expect(page.getByRole('heading', { name: 'E-4 · Assessment record' })).toBeVisible();
  await page.getByRole('button', { name: 'View version history' }).click();
  await expect(page.getByRole('table', { name: 'E-4 · Version history' })).toBeVisible();
}
async function chronologyChallenge(page: Page) {
  await page.getByRole('button', { name: 'Open record C-0291' }).click();
  await challenge(page, 'Restriction E-4 was not in force when cited', [/^Your challenge · logged/, /^Restriction E-4 · effective/, /^Restriction E-4 · version 1 created/]);
  await expect(page.getByRole('heading', { name: 'Challenge upheld.' })).toBeVisible();
}

test('acceptance path: confirm, reopen review, change an answer and still investigate', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await assessment(page);
  await expect(page.locator('.figures')).toContainText('Admitted29');
  await page.getByRole('button', { name: 'Confirm records and complete' }).click();
  await expect(page.getByRole('heading', { name: 'Assessment completed' })).toBeVisible();
  await expect(page.getByText('You confirmed the Intake 14 allocation as recorded.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Records confirmed as recorded. Session completed.')).toBeVisible();

  // Answer change after completion is logged factually.
  await page.getByRole('navigation', { name: 'Assessment items' }).getByRole('button', { name: /04\s+Review rate/ }).click();
  await page.getByRole('radio', { name: '45 records', exact: true }).check();
  await page.getByRole('button', { name: 'Continue to record review' }).click();
  await expect(page.getByText('Record review reopened.')).toHaveCount(0);
  await expect(page.getByText('Item 04 response changed after completion: 36 records → 45 records.')).toBeVisible();

  // Investigation remains possible; the acceptance appears on the record itself.
  await inspectExcluded(page);
  await expect(page.locator('.history')).toContainText('Allocation confirmed · Session 0418.');
  await capacityChallenge(page);
  await page.getByRole('button', { name: 'Back to records' }).click();
  await page.getByRole('button', { name: 'Complete session with current records' }).click();
  const log = page.locator('.history li');
  await expect(log.nth(0)).toContainText('Records confirmed as recorded');
  await expect(log.nth(1)).toContainText('Item 04 response changed');
  await expect(log.nth(2)).toContainText('Allocation limit was not reached · upheld');
  await expect(log.nth(3)).toContainText('Session completed with current records');
  await page.getByRole('button', { name: 'Reopen record review' }).click();
  await expect(page.getByText('Record review reopened.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Records confirmed as recorded. Session completed.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('full investigation path with reload recovery in every new state', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  // A wrong capacity answer does not block the investigation: evidence comes from sources.
  await assessment(page, '25 participants');
  await page.getByRole('button', { name: 'Eligibility restrictions' }).click();
  await expect(page.getByRole('navigation', { name: 'Restrictions' }).getByRole('button')).toHaveText(['E-1', 'E-2', 'E-3']);
  await page.getByRole('button', { name: 'Back to records' }).click();
  await inspectExcluded(page);
  await expect(page.locator('.fields')).toContainText('BasisResponse to Item 03, Session 0418');
  await expect(page.locator('q.note')).toHaveText('There are thirty places. When I asked why I was not given one, the reason changed.');
  await expect(page.locator('.history')).toContainText('Not upheld');
  await page.getByRole('button', { name: 'View response' }).click();
  await expect(page.getByRole('radio', { name: '09:05 and 09:50', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Return to record review' }).click();
  await page.getByRole('button', { name: 'Bed register' }).click();
  await expect(page.getByRole('row', { name: /Room 6 Bed 5 Unassigned/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bed register' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to records' }).click();
  await inspectExcluded(page);

  await capacityChallenge(page);
  await expect(page.getByText('This finding does not establish that C-0291 is eligible for admission.')).toBeVisible();
  await expect(page.locator('.fields')).toContainText('Restriction E-4');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Capacity finding upheld.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Challenge this decision' })).toBeVisible();

  await openE4History(page);
  await page.reload();
  await expect(page.getByRole('table', { name: 'E-4 · Version history' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Hide version history' })).toHaveAttribute('aria-expanded', 'true');

  await chronologyChallenge(page);
  await expect(page.getByText('The decision is not reversed. Eligibility has not been determined.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Challenge this decision' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Eligibility review · C-0291' })).toBeVisible();

  await page.getByRole('button', { name: 'Place exclusion on hold pending eligibility review' }).click();
  await expect(page.getByText('Outcome: Not admitted → On hold · pending eligibility review.', { exact: false })).toBeVisible();
  await expect(page.locator('.fields')).toContainText('On hold · pending eligibility review');
  await expect(page.locator('.fields')).toContainText('Room 6, Bed 5 · held pending review');
  await expect(page.locator('.history')).toContainText('Exclusion placed on hold pending eligibility review · Session 0418.');
  const nav = page.getByRole('navigation', { name: 'Assessment items' });
  await expect(nav.getByRole('button', { name: /05\s+Applicant eligibility\s+Pending/ })).toBeVisible();
  await expect(page.locator('#progress-count')).toHaveText('4 / 5');
  await page.reload();
  await expect(page.locator('.fields')).toContainText('On hold · pending eligibility review');

  await page.getByRole('button', { name: 'Back to records' }).click();
  await expect(page.locator('.figures')).toContainText('On hold1');
  await expect(page.getByRole('row', { name: /C-0291/ })).toContainText('On hold · pending eligibility review');
  await page.getByRole('button', { name: 'Bed register' }).click();
  await expect(page.getByRole('row', { name: /Room 6 Bed 5 Held pending review · C-0291/ })).toBeVisible();

  await nav.getByRole('button', { name: /05\s+Applicant eligibility/ }).click();
  await expect(page.getByRole('heading', { name: 'Applicant eligibility' })).toBeVisible();
  await expect(page.getByText('Using the Intake 14 records, is applicant C-0291 eligible for admission?')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Eligible', exact: true })).toBeDisabled();
  await page.reload();
  await expect(page.getByText('This item opens when the eligibility review for C-0291 is assigned.')).toBeVisible();
  await page.screenshot({ path: 'test-results/ending-desktop.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('unsupported challenges receive neutral feedback that names no entries', async ({ page }) => {
  await assessment(page);
  await inspectExcluded(page);
  await page.getByRole('button', { name: 'Challenge this decision' }).click();
  await expect(page.getByRole('radio', { name: 'Restriction E-4 was not in force when cited' })).toHaveCount(0);
  const labels = await page.locator('input[name="evidence"] + span').allTextContents();
  const neutral = 'These entries do not establish the selected ground. The challenge has not been submitted.';
  const attempts: [string, RegExp[]][] = [
    ['Allocation limit was not reached', [/^Allocation guidance/, /^C-0291 · application received/]],
    ['Allocation limit was not reached', [/^Accommodation schedule/]],
    ['Allocation limit was not reached', [/^Accommodation schedule/, /^Bed register/, /^Allocation guidance/]],
    ['C-0291 is eligible for admission', [/^Accommodation schedule/, /^Bed register/]],
  ];
  for (const [ground, entries] of attempts) {
    await challenge(page, ground, entries);
    await expect(page.locator('#feedback')).toHaveText(neutral);
    await expect(page.getByRole('heading', { name: 'Challenge this decision' })).toBeVisible();
  }
  const text = await page.locator('#feedback').textContent();
  for (const label of labels) expect(text).not.toContain(label.split(' · ')[0]);

  await capacityChallenge(page);
  // Before the version history is opened, the creation entry is not available and the ground cannot be established.
  await challenge(page, 'Restriction E-4 was not in force when cited', [/^Your challenge · logged/, /^Restriction E-4 · effective/, /^Response · issued/]);
  await expect(page.locator('#feedback')).toHaveText(neutral);
  await expect(page.getByRole('checkbox', { name: /version 1 created/ })).toHaveCount(0);
  const s = await saved(page);
  expect(s.chronologyAt).toBeNull();
  expect(s.log.filter((e: { result: string }) => e.result === 'not-submitted')).toHaveLength(5);
  await page.getByRole('button', { name: 'Back to record' }).click();
  await page.getByRole('button', { name: 'Back to records' }).click();
  await expect(page.getByText('Challenge not submitted · C-0291 is eligible for admission · selected entries did not establish the ground.')).toBeVisible();
});

test('chronology: E-4 is created after the logged challenge, by the response, with an earlier effective date', async ({ page }) => {
  await assessment(page);
  await inspectExcluded(page);
  await capacityChallenge(page);
  const meta = await page.locator('.response .meta').first().textContent();
  const [logged, response] = [...meta!.matchAll(/\d{1,2} \w+ \d{4}, \d{2}:\d{2}:\d{2}/g)].map(m => parse(m[0]));
  const claimed = await page.locator('.response').first().textContent();
  const effective = parse(claimed!.match(/since (\d{1,2} \w+ \d{4})/)![1]);
  await openE4History(page);
  const row = page.getByRole('table', { name: 'E-4 · Version history' }).locator('tbody tr').first();
  const created = parse((await row.locator('td').nth(1).textContent())!);
  expect(parse((await row.locator('td').nth(2).textContent())!)).toBe(effective);
  expect(created).toBeGreaterThan(logged);
  expect(created).toBeLessThanOrEqual(response);
  expect(effective).toBeLessThan(logged);
  const s = await saved(page);
  expect(Math.abs(s.capacityAt - logged)).toBeLessThan(1000);
  // Ordinary restrictions were created before they took effect.
  await page.getByRole('button', { name: 'E-1', exact: true }).click();
  await page.getByRole('button', { name: 'View version history' }).click();
  for (const r of await page.getByRole('table', { name: 'E-1 · Version history' }).locator('tbody tr').all())
    expect(parse((await r.locator('td').nth(1).textContent())!)).toBeLessThan(parse((await r.locator('td').nth(2).textContent())!));
});

test('chronology holds for a session that starts before the in-world effective date', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 1, 2, 9, 15, 0));
  await assessment(page);
  await inspectExcluded(page);
  await expect(page.locator('.history')).toContainText('10 March 2026, 11:40');
  await capacityChallenge(page);
  await expect(page.locator('.response').first()).toContainText('since 3 March 2026');
  await expect(page.locator('.response .meta').first()).toHaveText('Challenge logged 2 February 2027, 09:15:00 · Response issued 2 February 2027, 09:15:02');
  await openE4History(page);
  await expect(page.getByRole('table', { name: 'E-4 · Version history' }).locator('tbody tr').first()).toContainText('2 February 2027, 09:15:01');
});

test('keyboard operates inspection, revision history and the unlocked action', async ({ page }) => {
  await assessment(page);
  const inspect = page.getByRole('button', { name: 'Inspect C-0291' });
  await inspect.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'R. Ellery · C-0291' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'View response' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await capacityChallenge(page);
  const e4 = page.getByRole('button', { name: 'Restriction E-4' });
  await e4.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Eligibility restrictions' })).toBeFocused();
  const toggle = page.getByRole('button', { name: 'View version history' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('table', { name: 'E-4 · Version history' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Hide version history' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'View version history' })).toBeFocused();
  await expect(page.getByRole('table', { name: 'E-4 · Version history' })).toHaveCount(0);
  await page.keyboard.press('Enter');
  await chronologyChallenge(page);
  const hold = page.getByRole('button', { name: 'Place exclusion on hold pending eligibility review' });
  await hold.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Eligibility review · C-0291' })).toBeFocused();
  await expect(page.locator('.fields')).toContainText('On hold · pending eligibility review');
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
  test(`rejection feedback stays visible without moving scroll or focus at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await assessment(page);
    await inspectExcluded(page);
    await page.getByRole('button', { name: 'Challenge this decision' }).click();
    await page.getByRole('radio', { name: 'Allocation limit was not reached' }).check();
    await page.getByRole('checkbox', { name: /^Allocation guidance/ }).check();
    const submit = page.getByRole('button', { name: 'Submit challenge' });
    for (const mode of ['mouse', 'keyboard'] as const) {
      await submit.scrollIntoViewIfNeeded();
      const before = await page.evaluate(() => scrollY);
      if (mode === 'mouse') await submit.click(); else { await submit.focus(); await page.keyboard.press('Enter'); }
      const feedback = page.locator('#feedback');
      await expect(feedback).toHaveText(/do not establish/);
      expect(await page.evaluate(() => scrollY)).toBe(before);
      await expect(submit).toBeFocused();
      const box = (await feedback.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
      const sbox = (await submit.boundingBox())!;
      expect(sbox.y).toBeGreaterThanOrEqual(0);
      await page.getByRole('checkbox', { name: /^C-0291 · application received/ }).check();
    }
    // Also when the page is scrolled to the very top of the form.
    await page.evaluate(() => scrollTo(0, 0));
    await submit.click();
    const box = (await page.locator('#feedback').boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    await page.screenshot({ path: `test-results/rejection-${viewport.width}.png` });
  });
}

test('mobile keeps item navigation available and has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await assessment(page);
  const nav = page.getByRole('navigation', { name: 'Assessment items' });
  await expect(nav.getByRole('button', { name: /03\s+Order of consideration/ })).toBeVisible();
  const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(await noOverflow()).toBe(true);
  await page.screenshot({ path: 'test-results/review-mobile.png', fullPage: true });
  await inspectExcluded(page);
  expect(await noOverflow()).toBe(true);
  await capacityChallenge(page);
  await openE4History(page);
  expect(await noOverflow()).toBe(true);
  await page.screenshot({ path: 'test-results/history-mobile.png', fullPage: true });
  await nav.getByRole('button', { name: /02\s+Residence capacity/ }).click();
  await expect(page.getByRole('heading', { name: 'Residence capacity' })).toBeVisible();
});

test('malformed and old saves restore to a fresh session; disabled storage stays playable', async ({ page }) => {
  await page.goto('/');
  for (const raw of ['{broken', JSON.stringify({ version: 1, screen: 'review', answers: {} }), JSON.stringify({ version: 2, screen: 'eligibility' })]) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, raw]);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Workplace reasoning assessment' })).toBeVisible();
  }
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Storage disabled'); }; });
  await page.reload();
  await page.getByRole('button', { name: 'Continue to practice' }).click();
  await expect(page.locator('#save-status')).toContainText('storage unavailable');
  await page.getByRole('radio', { name: '12 applications', exact: true }).check();
  await page.getByRole('button', { name: 'Check practice answer' }).click();
  await page.getByRole('button', { name: 'Begin assessment' }).click();
  await expect(page.getByRole('heading', { name: 'Registration procedure', exact: true })).toBeVisible();
});
