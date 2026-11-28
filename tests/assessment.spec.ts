import { test, expect, type Page } from '@playwright/test';

const key = 'aptitude-pending:v3';
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Parses "28 November 2026, 14:32:05" or "3 March 2026" in local time. */
function parse(text: string): number {
  const m = text.match(/(\d{1,2}) (\w+) (\d{4})(?:, (\d{2}):(\d{2}):(\d{2}))?/);
  if (!m) throw new Error(`Unparsed date: ${text}`);
  return new Date(Number(m[3]), months.indexOf(m[2]), Number(m[1]), Number(m[4] ?? 0), Number(m[5] ?? 0), Number(m[6] ?? 0)).getTime();
}
const saved = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), key);
const restrictions = (page: Page) => page.locator('#restrictions');

async function toRecord(page: Page, allocation = 'D. Okafor') {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('radio', { name: '12 applications', exact: true }).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: allocation, exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.getByRole('heading', { name: 'Response applied' })).toBeVisible();
  await page.getByRole('button', { name: 'Review and confirm' }).click();
  await expect(page.getByRole('heading', { name: 'R. Ellery · C-0291' })).toBeVisible();
}
async function objectBed(page: Page) {
  await page.getByRole('button', { name: 'Object: a bed is unassigned' }).click();
  await expect(page.getByRole('heading', { name: 'Upheld in part.' })).toBeVisible();
}
async function openE4History(page: Page) {
  await restrictions(page).getByRole('button', { name: 'View history of E-4' }).click();
  await expect(page.getByRole('table', { name: 'E-4 · Version history' })).toBeVisible();
}
async function objectE4(page: Page) {
  await page.getByRole('button', { name: 'Object: E-4 was created after my objection' }).click();
  await expect(page.getByRole('heading', { name: 'Upheld.', exact: true })).toBeVisible();
}

test('response is applied to a person and the empty bed and note are on the decision page', async ({ page }) => {
  await toRecord(page);
  await expect(page.locator('.fields')).toContainText('No place remaining');
  await expect(page.locator('.fields')).toContainText('Your response to Item 02');
  await expect(page.getByRole('row', { name: /Room 6/ })).toContainText('Unassigned');
  await expect(page.getByText('30 beds · 29 assigned · 1 unassigned')).toBeVisible();
  await expect(page.locator('.letter')).toContainText("If a bed is still free, please don't confirm.");
  await expect(restrictions(page).locator('.policy')).toHaveCount(3);
  await page.getByRole('button', { name: 'View your response' }).click();
  await expect(page.getByRole('radio', { name: 'D. Okafor', exact: true })).toBeChecked();
  await expect(page.getByText('Changing it now is recorded but does not change the decision.', { exact: false })).toBeVisible();
});

test('a wrong Item 02 answer still produces the same decision, noted as corrected', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('radio', { name: '16 applications', exact: true }).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: 'Both applicants', exact: true }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.getByText('corrected under the allocation guidance', { exact: false })).toBeVisible();
  await expect(page.locator('.decisions')).toContainText('Not admitted · No place remaining');
});

test('acceptance path: confirm, reopen, still object; the confirmation stays visible', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await toRecord(page);
  await page.getByRole('button', { name: 'Confirm decision' }).click();
  await expect(page.getByRole('heading', { name: 'Session complete' })).toBeVisible();
  await expect(page.getByText('You confirmed the decision: R. Ellery (C-0291) not admitted.', { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Session complete' })).toBeVisible();
  await page.getByRole('button', { name: 'Reopen record' }).click();
  await expect(page.locator('#decision .badge')).toHaveText('Confirmed');
  await page.locator('details.log summary').click();
  await expect(page.locator('#history-region')).toContainText('Decision confirmed · Session 0418.');
  await objectBed(page);
  await page.getByRole('button', { name: 'Confirm decision' }).click();
  const log = page.locator('.history li');
  await expect(log.nth(0)).toContainText('Decision confirmed: R. Ellery, not admitted.');
  await expect(log.nth(1)).toContainText('Record reopened.');
  await expect(log.nth(2)).toContainText('Objection: a bed is unassigned.');
  await expect(log.nth(3)).toContainText('Decision confirmed: R. Ellery, not admitted under Restriction E-4.');
  expect(errors).toEqual([]);
});

test('full path: staged restriction, history, second objection, hold and pending item, with reloads', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await toRecord(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'R. Ellery · C-0291' })).toBeVisible();

  // The staged reveal: under review, then E-4 listed, then the response.
  await page.getByRole('button', { name: 'Object: a bed is unassigned' }).click();
  await expect(page.getByRole('heading', { name: 'Under review.' })).toBeFocused();
  await expect(restrictions(page).locator('.policy')).toHaveCount(3);
  await expect(restrictions(page).locator('.policy')).toHaveCount(4);
  await expect(page.getByText('Checking eligibility restrictions for Intake 14 · 4 found.')).toBeVisible();
  await expect(page.locator('#policy-E-4')).toContainText('an objection that was not upheld');
  await expect(page.getByRole('heading', { name: 'Upheld in part.' })).toBeFocused();
  await expect(page.getByText('An unassigned bed does not make the applicant eligible.')).toBeVisible();
  await expect(page.locator('.fields')).toContainText('Restriction E-4');
  await expect(page.getByRole('button', { name: 'Object: a bed is unassigned' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Upheld in part.' })).toBeVisible();
  await expect(restrictions(page).locator('.policy')).toHaveCount(4);

  await expect(page.getByRole('button', { name: 'Object: E-4 was created after my objection' })).toHaveCount(0);
  await page.locator('.response').getByRole('button', { name: 'Restriction E-4' }).click();
  await expect(page.locator('#policy-E-4 h3')).toBeFocused();
  await expect(page.locator('#policy-E-4 h3')).toBeInViewport();
  await openE4History(page);
  await page.reload();
  await expect(page.getByRole('table', { name: 'E-4 · Version history' })).toBeVisible();

  await objectE4(page);
  await expect(page.getByText('The decision is not reversed. Eligibility has not been determined.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Upheld.', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Place decision on hold pending eligibility review' }).click();
  await expect(page.locator('#hold-result')).toBeFocused();
  await expect(page.locator('.fields')).toContainText('On hold · pending eligibility review');
  await expect(page.getByRole('row', { name: /Room 6/ })).toContainText('Held · R. Ellery');
  await expect(page.getByText('30 beds · 29 assigned · 1 held')).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Assessment items' });
  await expect(nav.getByRole('button', { name: /03\s+Applicant eligibility\s+Pending/ })).toBeVisible();
  await expect(page.locator('#progress-count')).toHaveText('2 / 3');
  await page.reload();
  await expect(page.locator('.fields')).toContainText('On hold · pending eligibility review');

  await page.getByRole('button', { name: 'Open Item 03' }).click();
  await expect(page.getByRole('heading', { name: 'Applicant eligibility' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Eligible', exact: true })).toBeDisabled();
  await expect(page.getByText("Your response to this item will be applied to R. Ellery's record.", { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.getByText('End of this prototype opening.')).toBeVisible();
  await page.screenshot({ path: 'test-results/ending-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Finish session' }).click();
  await expect(page.getByText("R. Ellery's decision is on hold. Item 03 is pending.")).toBeVisible();
  expect(errors).toEqual([]);
});

test('chronology: E-4 created after the objection, by the response, with an earlier effective date', async ({ page }) => {
  await toRecord(page);
  await objectBed(page);
  const meta = (await page.locator('.response .meta').first().textContent())!;
  const [logged, response] = [...meta.matchAll(/\d{1,2} \w+ \d{4}, \d{2}:\d{2}:\d{2}/g)].map(m => parse(m[0]));
  const effective = parse((await page.locator('.response').first().textContent())!.match(/since (\d{1,2} \w+ \d{4})/)![1]);
  await openE4History(page);
  const row = page.getByRole('table', { name: 'E-4 · Version history' }).locator('tbody tr').first();
  const created = parse((await row.locator('td').nth(1).textContent())!);
  expect(parse((await row.locator('td').nth(2).textContent())!)).toBe(effective);
  expect(created).toBeGreaterThan(logged);
  expect(created).toBeLessThanOrEqual(response);
  expect(effective).toBeLessThan(logged);
  expect(Math.abs((await saved(page)).objectionAt - logged)).toBeLessThan(1000);
  // Ordinary restrictions were created before they took effect.
  await restrictions(page).getByRole('button', { name: 'View history of E-1' }).click();
  for (const r of await page.getByRole('table', { name: 'E-1 · Version history' }).locator('tbody tr').all())
    expect(parse((await r.locator('td').nth(1).textContent())!)).toBeLessThan(parse((await r.locator('td').nth(2).textContent())!));
});

test('chronology holds for a session that starts before the in-world effective date', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 1, 2, 9, 15, 0));
  await toRecord(page);
  await objectBed(page);
  await expect(page.locator('.response').first()).toContainText('since 3 March 2026');
  await expect(page.locator('.response .meta').first()).toHaveText('Objection logged 2 February 2027, 09:15:00 · Response issued 2 February 2027, 09:15:02');
  await openE4History(page);
  await expect(page.getByRole('table', { name: 'E-4 · Version history' }).locator('tbody tr').first()).toContainText('2 February 2027, 09:15:01');
});

test('keyboard operates the objection, the revision history and the hold', async ({ page }) => {
  await toRecord(page);
  await page.getByRole('button', { name: 'Object: a bed is unassigned' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Upheld in part.' })).toBeFocused();
  const toggle = restrictions(page).getByRole('button', { name: 'View history of E-4' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('table', { name: 'E-4 · Version history' })).toBeVisible();
  await expect(restrictions(page).getByRole('button', { name: 'Hide history of E-4' })).toBeFocused();
  await expect(restrictions(page).getByRole('button', { name: 'Hide history of E-4' })).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Object: E-4 was created after my objection' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Upheld.', exact: true })).toBeFocused();
  await page.getByRole('button', { name: 'Place decision on hold pending eligibility review' }).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#hold-result')).toBeFocused();
});

test('the objection status and response appear in view on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toRecord(page);
  const object = page.getByRole('button', { name: 'Object: a bed is unassigned' });
  await object.scrollIntoViewIfNeeded();
  await object.click();
  const box = (await page.getByRole('heading', { name: 'Under review.' }).boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(844);
  await expect(page.getByRole('heading', { name: 'Upheld in part.' })).toBeInViewport();
});

test('mobile keeps navigation available and has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toRecord(page);
  const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(await noOverflow()).toBe(true);
  await page.screenshot({ path: 'test-results/record-mobile.png', fullPage: true });
  await objectBed(page);
  await openE4History(page);
  expect(await noOverflow()).toBe(true);
  const nav = page.getByRole('navigation', { name: 'Assessment items' });
  await nav.getByRole('button', { name: /02\s+Order of allocation/ }).click();
  await expect(page.getByRole('heading', { name: 'Order of allocation' })).toBeVisible();
  await page.getByRole('radio', { name: 'R. Ellery', exact: true }).check();
  await nav.getByRole('button', { name: /R\. Ellery/ }).click();
  await page.getByRole('button', { name: 'Confirm decision' }).click();
  await expect(page.getByText('Item 02 response changed after it was applied: D. Okafor → R. Ellery.')).toBeVisible();
});

test('malformed and old saves restore to a fresh session; disabled storage stays playable', async ({ page }) => {
  await page.goto('/');
  for (const raw of ['{broken', JSON.stringify({ version: 2, screen: 'review', answers: {} }), JSON.stringify({ version: 3, screen: 'eligibility' })]) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, raw]);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Workplace reasoning assessment' })).toBeVisible();
  }
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Storage disabled'); }; });
  await page.reload();
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('#save-status')).toContainText('storage unavailable');
  await page.getByRole('radio', { name: '12 applications', exact: true }).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'Order of allocation' })).toBeVisible();
});
