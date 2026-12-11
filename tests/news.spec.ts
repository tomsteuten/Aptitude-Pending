import { test, expect, type Page } from '@playwright/test';

// v2 phase 6e: the morning news, Northgate Today. Wording in docs/stage-4.md#phase-6e-the-morning-news.
const key = 'aptitude-pending:v36';
const roll = (page: Page) => page.getByRole('dialog', { name: 'Northgate Today' });
const news = (page: Page) => roll(page).locator('.headlines .headline').allTextContents();
const apply = (page: Page) => roll(page).getByRole('button', { name: 'Apply for Intake 16 →' });
type SoundState = { song: string };
const sound = (page: Page) => page.evaluate(() => (window as unknown as { __sound: () => SoundState }).__sound());

async function toNews(page: Page, query = '') {
  await page.clock.install();
  await page.goto(`/?t=truth${query}`);
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(page.getByRole('heading', { name: 'The next morning', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: /^Call / }).click();
  await page.clock.runFor(10_000);
  await expect(roll(page)).toBeVisible();
}

const always = ['Northgate Services reports a cyber security incident.', 'Colesworths confirms rewards data was accessed.',
  'Harbour Bank: some services are unavailable.', 'Hospital postpones planned procedures.', 'Some traffic signals are not working.',
  'Registration hall: applicants asked to remain where they are.'];

test('the headlines are the run itself: the departure, the seat, the signature, M. Haddad, the name, R. Ellery, the contact', async ({ page }) => {
  await toNews(page);
  expect(await news(page)).toEqual([
    'Intake 15 left at 05:40 with 29 aboard.',
    'One seat was left empty. It was reserved for a coordinator.',
    "Coordinator 0418's signature was used at 06:13.",
    'Northgate Services reports a cyber security incident.',
    'Colesworths confirms rewards data was accessed.',
    'Two children were not on the transport list.',
    'Harbour Bank: some services are unavailable.',
    'A coordinator named Sam approved the allocation.',
    'Hospital postpones planned procedures.',
    'R. Ellery stayed. Someone is feeding the bees.',
    'Some traffic signals are not working.',
    'Calls to Alex are not connecting.',
    'Registration hall: applicants asked to remain where they are.',
  ]);
  const kickers = await roll(page).locator('.headlines .kicker').allTextContents();
  expect(kickers[0]).toBe('05:40 · Transport');
  expect(kickers[2]).toBe('06:13 · Services');
  // The bulletin never names what the Interruption is or where the coach goes, and gives no advice.
  await expect(roll(page)).not.toContainText(/credits|stock up|cash/i);
});

for (const [query, has, hasNot] of [
  ['&ending=unapplied', ['Intake 15 did not leave. 30 applicants are still in the registration hall.', "Coordinator 0418's signature was used at 06:13, on a resubmitted allocation.", 'R. Ellery stayed. Someone is feeding the bees.'],
    ['Intake 15 left at 05:40', 'One seat was left empty']],
  ['&ending=released', ["R. Ellery was given a coordinator's seat.", 'Intake 15 left at 05:40 with 30 aboard.'], ['R. Ellery stayed', 'One seat was left empty']],
  ['&ending=exchange-ellery', ["R. Ellery was given a coordinator's seat."], ['R. Ellery stayed']],
  ['&ending=exchange', ["K. Mbeki was given a coordinator's seat.", 'R. Ellery stayed. Someone is feeding the bees.'], ['One seat was left empty']],
  ['&chose=okonkwo', ['A coordinator named Sam approved the allocation.'], ['Two children were not on the transport list.']],
  ['&chose=neither', ['Two children were not on the transport list.'], []],
  ['&ending=withdraw-application', ['Intake 15 left at 05:40 with 29 aboard.'], ['approved the allocation', 'coordinator\'s seat', 'One seat was left empty']],
] as const) {
  test(`the headlines follow the run: ${query}`, async ({ page }) => {
    await toNews(page, query);
    const lines = await news(page);
    for (const h of has) expect(lines).toContain(h);
    for (const h of hasNot) expect(lines.some(l => l.includes(h))).toBe(false);
    for (const h of always) expect(lines).toContain(h);
  });
}

test('no first name: the coordinator is 0418; no contact: the phone networks', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?t=credits');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  await page.evaluate(([k, val]) => { localStorage.setItem(k, val); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify({ ...v, name: '' })]);
  await page.goto('/');
  await page.getByRole('button', { name: /^Call / }).click();
  await page.clock.runFor(10_000);
  expect(await news(page)).toContain('Coordinator 0418 approved the allocation.');
});

test('the name is in the bulletin once and never in Send this to Tom', async ({ page }) => {
  await toNews(page);
  expect((await news(page)).filter(l => l.includes('Sam'))).toHaveLength(1);
  await page.keyboard.press('Escape');
  await page.getByText('See what it says').click();
  await expect(page.locator('#share-text')).not.toContainText('Sam');
  await expect(page.locator('#share-text')).not.toContainText('feeding the bees');
});

test('Apply for Intake 16 appears after the first few headlines and lands on the last line, by keyboard', async ({ page }) => {
  await toNews(page);
  await expect(apply(page)).toBeHidden();
  await page.clock.runFor(14_000);
  await expect(apply(page)).toBeHidden();
  await page.clock.runFor(1500);
  await expect(apply(page)).toBeVisible();
  await apply(page).focus();
  await page.keyboard.press('Enter');
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#last-line')).toBeFocused();
  await expect(page.locator('#last-line')).toHaveText('Intake 16 applications are now open.');
});

test('Pause stops the bulletin and the song where they are; Resume carries on; Esc still ends it', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?t=truth');
  await page.mouse.click(5, 300); // sound starts with the first gesture
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: /^Call / }).click();
  await page.clock.runFor(10_000);
  await expect(roll(page)).toBeVisible();
  await expect.poll(async () => (await sound(page)).song).toBe('playing');
  await page.clock.runFor(5000);
  const pause = roll(page).getByRole('button', { name: 'Pause' });
  await pause.focus();
  await page.keyboard.press('Enter');
  await expect(roll(page).getByRole('button', { name: 'Resume' })).toBeFocused();
  expect((await sound(page)).song).toBe('paused');
  const at = await page.evaluate(() => document.getAnimations().map(a => a.currentTime)[0]);
  // Paused, nothing moves and nothing ends: not the Apply button, not the bulletin.
  await page.clock.runFor(200_000);
  await expect(roll(page)).toBeVisible();
  await expect(apply(page)).toBeHidden();
  expect(await page.evaluate(() => document.getAnimations().map(a => a.currentTime)[0])).toBe(at);
  await page.keyboard.press('Enter');
  await expect(roll(page).getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect.poll(async () => (await sound(page)).song).toBe('playing');
  await page.clock.runFor(11_000);
  await expect(apply(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(roll(page)).toHaveCount(0);
  expect((await sound(page)).song).toBe('stopped');
});

test('a reload during the bulletin shows the still list, with Read the news again', async ({ page }) => {
  await toNews(page);
  await page.clock.runFor(20_000);
  await page.goto('/');
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#credits-title')).toHaveText('Northgate Today');
  await expect(page.locator('#credits .headline').first()).toHaveText('Intake 15 left at 05:40 with 29 aboard.');
  await expect(page.locator('#credits .advert')).toContainText('Northgate Services is hiring.');
  await page.getByRole('button', { name: 'Read the news again' }).click();
  await expect(roll(page)).toBeVisible();
  await expect(apply(page)).toBeHidden();
});

test('on a phone (390×844) the bar fits and the headlines read, during and after', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toNews(page);
  await page.clock.runFor(16_000);
  await expect(roll(page).getByRole('button', { name: 'Pause' })).toBeInViewport();
  await expect(apply(page)).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const bar = await roll(page).locator('.roll-bar').boundingBox();
  expect(bar!.height).toBeLessThan(844 / 3);
  await apply(page).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
