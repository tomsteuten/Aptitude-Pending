import { test, expect, type Page } from '@playwright/test';

// v2 phase 6: what three friends tripped on. Wording: docs/v2-plan.md (Decided in phase 6), docs/ui.md, docs/opening-sequence.md.
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

/** From ?t=stage2 to the submitted allocation, awaiting approval. */
async function toApproval(page: Page) {
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click();
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await expect(page.getByRole('heading', { name: 'Allocation submitted', level: 1 })).toBeVisible();
}

test('the approval tracker\'s Sign here tag approves the allocation, by keyboard, and reads Signed after a reload', async ({ page }) => {
  await toApproval(page);
  const sign = page.locator('#tracker').getByRole('button', { name: 'Sign here to approve the allocation' });
  await expect(sign).toHaveText('Sign here');
  await sign.focus();
  await expect(sign).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#approval')).toHaveText(/^Approved · \d{2}:\d{2} · Coordinator 0418$/);
  await expect(page.locator('#tracker .sign-tag.filled')).toContainText('Signed');
  await expect(page.locator('#tracker').getByRole('button')).toHaveCount(0);
  // One press left the stage's work done: the departure card and the next assignment are there, with no Continue between.
  await expect(page.locator('#dep-card')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin Assignment 3' })).toBeVisible();
  await page.reload();
  await expect(page.locator('#tracker .sign-tag.filled')).toContainText('Signed');
  await expect(page.getByRole('button', { name: 'Begin Assignment 3' })).toBeVisible();
});

test('on a phone the Sign here button is a full-size target and the page fits', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toApproval(page);
  const box = await page.locator('#tracker .sign-button').boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(await fits(page)).toBe(true);
  await page.locator('#tracker .sign-button').click();
  await expect(page.locator('#approval')).toContainText('Approved');
  expect(await fits(page)).toBe(true);
});

test('About you asks for an adult emergency contact, and offers Son or daughter', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(page.getByRole('main')).toContainText('Who should we contact if we cannot reach you? They must be 18 or over.');
  const relationship = page.getByRole('group', { name: 'Relationship to you' });
  await expect(relationship.getByRole('radio', { name: 'Son or daughter' })).toBeVisible();
  await expect(relationship.getByRole('radio', { name: 'Child', exact: true })).toHaveCount(0);
});

// Phase 6h: the safeguard, in four places (docs/stage-4.md#phase-6h-the-safeguard-one-story-not-two).
test('the declaration states the safeguard as boilerplate, and fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  const declaration = page.getByRole('group', { name: 'Declaration' });
  await expect(declaration).toContainText('I accept that my responses may be applied. I understand that the Service does not apply a decision about a person without the approval of a named human coordinator.');
  expect(await fits(page)).toBe(true);
  // Nobody says "AI", anywhere in the game's wording.
  expect(await page.evaluate(() => /\bAI\b/.test(document.body.innerText.replace(/AI-generated/g, '')))).toBe(false);
});
