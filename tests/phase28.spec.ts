import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const key = 'aptitude-pending:v23';
const button = (p: Page, name: string | RegExp) => p.getByRole('button', { name, exact: typeof name === 'string' });
const next = (p: Page) => button(p, 'Continue →').click();
const screen = (p: Page) => p.locator('main h1').innerText();

async function application(p: Page) {
  await p.goto('/');
  await expect(p.getByText(/My sister was not offered a place/)).toBeInViewport();
  await p.screenshot({ path: 'test-results/p28-opening-phone.png' });
  await button(p, /Start application/).click();
  for (const group of await p.getByRole('group').all()) {
    const radios = group.getByRole('radio');
    if (await radios.count()) await radios.first().check();
  }
  await button(p, 'Sign by typing your name').click();
  await p.getByLabel('Type your name to sign').fill('Alex Morgan');
  await next(p);
  await p.getByRole('radio', { name: 'Find another chair' }).check();
  await button(p, /Begin items/).click();
  const answer = async (name: string | RegExp) => {
    await p.getByRole('radio', { name, exact: typeof name === 'string' }).check();
    await button(p, /Submit response/).click();
  };
  await answer('Immediately');
  await answer('M. Haddad');
  await expect(p.locator('.recorded del')).toHaveText('M. Haddad');
  await expect(p.locator('.applied')).toContainText('M. Haddad notified: no place');
  await p.screenshot({ path: 'test-results/p28-receipt-phone.png' });
  await button(p, 'Dispute this record').click();
  await p.reload();
  await expect(p.locator('#dispute-result')).toBeVisible();
  await next(p);
  await answer('Greatest need (health and dependants)');
  await answer(/^Option C:/);
  await next(p);
  await expect(p.locator('.lead')).toContainText('31 of 31');
  await next(p);
  await button(p, 'Accept').click();
  await button(p, 'Confirm ranking').click();
  await button(p, /Begin Assignment 2/).click();
}
async function toBoard(p: Page, disputed = false) {
  await button(p, /Read messages/).click();
  await expect(p.getByRole('button', { name: "I didn't choose you" }).first()).toBeVisible();
  if (disputed) await expect(p.getByText(/I saw your dispute/)).toBeVisible();
  while (await screen(p) === 'Messages') await next(p);
  await expect(p.locator('#review-person')).toHaveValue('29');
}

test('phone application, dispute and manual amendment survive reload and affect the final list', async ({ page: p }) => {
  test.setTimeout(65000);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await application(p);
  await toBoard(p, true);
  await expect(p.getByText(/Neither appears in the dependants column/)).toBeVisible();
  await expect(p.locator('.exchange-preview')).toContainText('K. Mbeki would lose this place');
  await p.screenshot({ path: 'test-results/p28-board-phone.png' });
  await button(p, 'Apply this change').focus();
  await p.keyboard.press('Enter');
  await expect(p.locator('#review-result')).toContainText('K. Mbeki lost that place');
  await p.reload();
  await expect(p.getByText(/Amendment by 0347/)).toBeVisible({ timeout: 8000 });
  await button(p, 'Undo my last exchange').click();
  await expect(p.locator('#review-person')).toHaveValue('29');
  await button(p, 'Apply this change').click();
  await button(p, 'Submit allocation').click();
  await button(p, /^Initial here: K. Mbeki/).click();
  await expect(p.locator('#not-placed')).toContainText('It folds.');
  await button(p, 'Approve allocation').click();
  await button(p, /Begin Assignment 3/).click();
  await button(p, /^Begin/).click();
  await button(p, 'Who is 0347?').click();
  await expect(p.locator('#said-thanks')).toContainText('Their account is still signing things', { timeout: 10000 });
  await button(p, /^Remove from record:/).first().click();
  await button(p, 'Submit correction').click();
  while ((await screen(p)).includes('0291')) await next(p);
  await expect(p.locator('.voicemail audio')).toBeVisible();
  await next(p);
  await next(p);
  await button(p, /Open final allocation/).click();
  await expect(p.locator('#dep-board')).toContainText('Held for your signature');
  await button(p, 'Confirm final allocation').click();
  await expect(p.getByRole('region', { name: 'Departure result' })).toContainText('You will stay at Northgate');
  await expect(p.getByRole('region', { name: 'Departure result' }).getByText('On the coach list').locator('+ dd')).toContainText('R. Ellery');
  await p.screenshot({ path: 'test-results/p28-ending-phone.png' });
  await p.reload();
  await expect(p.getByRole('region', { name: 'Departure result' })).toBeVisible();
});

test('Ellery answers the bees question and the response is preserved', async ({ page: p }) => {
  await p.goto('/?t=stage3');
  await button(p, /^Begin/).click();
  await button(p, 'Who will look after the bees?').click();
  await p.reload();
  await expect(p.locator('#said-thanks')).toContainText('neighbour has the key', { timeout: 10000 });
});

for (const choice of ['confirm', 'give', 'withdraw', 'draw']) {
  test(choice + ' has a branch-specific receipt, farewell and fresh replay', async ({ page: p }) => {
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto('/?t=stage4');
    if (choice === 'confirm') await button(p, 'Confirm final allocation').click();
    if (choice === 'give') {
      await p.getByRole('radio', { name: /R. Ellery/ }).check();
      await button(p, 'Give my place and confirm').click();
    }
    if (choice === 'withdraw') await p.getByRole('listitem', { name: 'Withdraw your application' }).getByRole('button').click();
    if (choice === 'draw') {
      const pad = p.locator('#response-pad');
      await pad.scrollIntoViewIfNeeded();
      const bounds = (await pad.boundingBox())!;
      await p.mouse.move(bounds.x + 20, bounds.y + 20);
      await p.mouse.down();
      await p.mouse.move(bounds.x + 85, bounds.y + 60, { steps: 5 });
      await p.mouse.up();
      await button(p, 'Submit response').click();
    }
    const receipt = p.getByRole('region', { name: 'Departure result' });
    await expect(receipt).toContainText(choice === 'draw' ? 'Everyone is still waiting' : 'You will stay at Northgate');
    await expect(receipt).toContainText('Sami and Leila');
    await p.reload();
    await expect(receipt).toBeVisible();
    await next(p);
    await expect(p.getByRole('heading', { name: 'R. Ellery (0291)' })).toBeVisible();
    while ((await screen(p)).includes('Ellery')) await next(p);
    await expect(p.locator('main')).toContainText('Candidate 0419');
    while (await screen(p) === 'The next morning') await next(p);
    await button(p, 'Start a new application').click();
    await button(p, 'Clear and start again').click();
    await expect(button(p, /Start application/)).toBeVisible();
    expect(await p.evaluate(k => JSON.parse(localStorage.getItem(k)!).events, key)).toEqual([]);
  });
}

test('takeover fences stale writes, resets only on confirmation and survives reload', async ({ page: a, context }) => {
  await a.goto('/');
  await button(a, /Start application/).click();
  await a.getByLabel('First name').fill('Original');
  const b = await context.newPage();
  await b.goto('/');
  await expect(button(b, 'Continue this application here')).toBeVisible();
  await button(b, 'Start a new application').click();
  await button(b, 'Cancel').click();
  await button(b, 'Continue this application here').click();
  await expect(b.getByLabel('First name')).toHaveValue('Original');
  await b.getByLabel('First name').fill('Transferred');
  await expect(button(a, 'Continue this application here')).toBeVisible();
  await a.reload();
  await expect(button(a, 'Continue this application here')).toBeVisible();
  await b.reload();
  await expect(b.getByLabel('First name')).toHaveValue('Transferred');
  await b.close();
  await button(a, 'Continue this application here').click();
  await expect(a.getByLabel('First name')).toHaveValue('Transferred');
  const c = await context.newPage();
  await c.goto('/');
  await button(c, 'Start a new application').click();
  await button(c, 'Clear and start again').click();
  await expect(button(c, /Start application/)).toBeVisible();
  await expect(button(a, 'Continue this application here')).toBeVisible();
});

test('desktop proposal supports the full board and has no serious accessibility violations', async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 840 });
  await p.goto('/?t=stage2-declined');
  await toBoard(p);
  await p.screenshot({ path: 'test-results/p28-board-desktop.png' });
  const result = await new AxeBuilder({ page: p }).analyze();
  expect(result.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id)).toEqual([]);
  await p.locator('summary').filter({ hasText: 'full board' }).click();
  await button(p, 'Clear board').click();
  await expect(p.locator('.pool [data-card]')).toHaveCount(30);
  await button(p, 'Restore Service proposal').click();
  await expect(p.locator('.pool [data-card]')).toHaveCount(1);
});

test('a passed departure changes the clock to held without ending the application', async ({ page: p }) => {
  await p.clock.install({ time: new Date(2026, 11, 5, 19, 0) });
  await p.goto('/?t=stage2');
  await expect(p.locator('#dep-board')).toContainText('23:59');
  await p.clock.fastForward(5 * 60 * 60_000);
  await expect(p.locator('#dep-board')).toContainText('Held for your signature');
  await expect(p.getByRole('heading', { name: 'Intake 15 orientation' })).toBeVisible();
});

test('an isolated browser can start while the first has the application open', async ({ page: a, browser, baseURL }) => {
  await a.goto('/');
  await button(a, /Start application/).click();
  const isolated = await browser.newContext();
  try {
    const b = await isolated.newPage();
    await b.goto(baseURL!);
    await button(b, /Start application/).click();
    await expect(b.getByRole('heading', { name: 'About you' })).toBeVisible();
  } finally { await isolated.close(); }
});
