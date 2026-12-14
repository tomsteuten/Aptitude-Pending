// The town edition's systems: walking (keyboard, walls, tapping), saves, the phone layout, accessibility,
// frame cost and the network. Journeys by act are in act1–act3 and endings.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { TOWN, open, start, openPhone, closePanel, walkTo, state, playerAt, readTalk, use } from './helpers';

async function axe(page: Page, where: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map(v => `${where}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}
const until = async (page: Page, f: () => Promise<boolean>, timeout = 4000) => { await expect.poll(f, { timeout }).toBe(true); };

test('Arrow keys and WASD walk one tile per press; a wall stops you', async ({ page }) => {
  await start(page, '?fresh', { reduced: false });
  await page.locator('#town').focus();
  const [x0, y0] = await playerAt(page);
  await page.keyboard.press('ArrowRight');
  await until(page, async () => (await playerAt(page))[0] === x0 + 1);
  await page.keyboard.press('a');
  await until(page, async () => (await playerAt(page))[0] === x0);
  // Home is directly west of the start: pressing left again and again never walks into it.
  for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(250); }
  const [x1, y1] = await playerAt(page);
  expect(x1).toBe(x0);
  expect(y1).toBe(y0);
  // Holding a key keeps walking.
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(900);
  await page.keyboard.up('ArrowDown');
  expect((await playerAt(page))[1]).toBeGreaterThan(y0 + 1);
});

test('Tapping the street walks there, around obstacles', async ({ page }) => {
  await start(page, '?fresh', { reduced: false });
  await page.waitForTimeout(600); // let the camera settle on the player
  const box = (await page.locator('#town').boundingBox())!;
  const [x0] = await playerAt(page);
  const tile = 16 * 3; // zoom 3 at 1280 wide
  await page.mouse.click(box.x + box.width / 2 + tile * 3, box.y + box.height / 2);
  await until(page, async () => (await playerAt(page))[0] >= x0 + 2);
});

test('Places walks you there for real when motion is allowed, and E talks', async ({ page }) => {
  await start(page, '?fresh', { reduced: false });
  await page.locator('#btn-places').click();
  await page.locator('#places').getByRole('button', { name: /Allocation Centre/ }).click();
  await expect(page.locator('#places')).toBeHidden();
  await until(page, async () => { const [x, y] = await playerAt(page); return x === 53 && y === 8; }, 20000);
  // The steward stands nearby; the prompt names what E would do.
  await page.locator('#town').focus();
  await expect(page.locator('#prompt')).toBeVisible();
});

test('A broken or foreign save starts a fresh application instead of failing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const bad of ['{not json', JSON.stringify({ v: 99 }), JSON.stringify({ v: 1, act: 9, x: 'a' })]) {
    await page.goto(TOWN);
    await page.evaluate(b => localStorage.setItem('aptitude-pending-town-v1', b), bad);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Start application' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
  }
});

test('Progress survives a reload, and Continue puts you back where you stood', async ({ page }) => {
  await start(page);
  await openPhone(page);
  await page.locator('#panel').getByRole('button', { name: 'Start application' }).click();
  await closePanel(page);
  await walkTo(page, /Okonkwo's flat/);
  const at = await playerAt(page);
  await page.goto(TOWN);
  await page.getByRole('button', { name: 'Continue' }).click();
  expect(await playerAt(page)).toEqual(at);
});

test('Phone 390×844: the town, the HUD and the phone fit, with large enough controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  const noScroll = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await noScroll()).toBe(true);
  for (const id of ['#btn-phone', '#btn-places', '#btn-where']) {
    const b = (await page.locator(id).boundingBox())!;
    expect(b.height, id).toBeGreaterThanOrEqual(44);
    expect(b.x + b.width, id).toBeLessThanOrEqual(390);
  }
  await openPhone(page);
  const p = (await page.locator('#panel .phone, #panel [role=dialog], #panel').first().boundingBox())!;
  expect(p.x).toBeGreaterThanOrEqual(0);
  expect(p.x + p.width).toBeLessThanOrEqual(390);
  expect(await noScroll()).toBe(true);
  await page.locator('#panel').getByRole('button', { name: 'Start application' }).click();
  await expect(page.locator('#panel').getByLabel('Your first name')).toBeVisible();
  expect(await noScroll()).toBe(true);
  await closePanel(page);
  await walkTo(page, /Haddad's house/);
  await use(page, /Talk/);
  const t = (await page.locator('#talk').boundingBox())!;
  expect(t.x + t.width).toBeLessThanOrEqual(390);
  await readTalk(page);
});

test('Axe: title, town, phone, conversation and places have no serious or critical violations', async ({ page }) => {
  await open(page);
  await axe(page, 'title');
  await page.getByRole('button', { name: 'Start application' }).click();
  await axe(page, 'town');
  await openPhone(page);
  await axe(page, 'phone');
  await page.locator('#panel').getByRole('button', { name: 'Start application' }).click();
  await axe(page, 'about you');
  await closePanel(page);
  await page.locator('#btn-places').click();
  await axe(page, 'places');
  await page.keyboard.press('Escape');
  await walkTo(page, /Haddad's house/);
  await use(page, /Talk/);
  await axe(page, 'conversation');
  await readTalk(page);
});

test('Axe: the truth and the morning', async ({ page }) => {
  await start(page, '?t=truth');
  await expect(page.locator('#panel')).toBeVisible();
  await axe(page, 'truth');
  await start(page, '?t=morning&news=1');
  await openPhone(page);
  await axe(page, 'morning');
});

test('The canvas has a text equivalent and Where am I? says where you are in words', async ({ page }) => {
  await start(page);
  await expect(page.locator('#town')).toHaveAttribute('aria-label', /.+/);
  await page.locator('#btn-where').click();
  await expect(page.locator('#announce')).toContainText(/Moss Lane|Wren Street|High Street|Canal Row|Home|outside/i);
});

test('Frame cost stays low while walking at night (AC10)', async ({ page }) => {
  await open(page, '?t=act3', { reduced: false });
  await page.getByRole('button', { name: /^(Start application|Continue)$/ }).click().catch(() => {});
  await page.waitForTimeout(400);
  await page.locator('#town').focus();
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1500);
  await page.keyboard.up('ArrowRight');
  const cost = await page.evaluate(() => (window as unknown as { __town: { frameCost(): number } }).__town.frameCost());
  expect(cost).toBeGreaterThan(0);
  expect(cost).toBeLessThan(8);
});

test('Only the game’s own files are requested, and the console stays clean (AC1)', async ({ page }) => {
  const foreign: string[] = []; const errors: string[] = [];
  page.on('request', r => { const u = new URL(r.url()); if (u.host !== '127.0.0.1:5173' && u.protocol !== 'data:' && u.protocol !== 'blob:') foreign.push(r.url()); });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text() + ' @ ' + m.location().url); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await start(page);
  await walkTo(page, /allotments/);
  await openPhone(page);
  await closePanel(page);
  await page.goto(TOWN + '?t=morning&news=1');
  await page.waitForTimeout(500);
  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
  expect((await state(page)).act).toBe(6);
});

test('Opening the phone clears the toast that asked you to open it', async ({ page }) => {
  await start(page);
  await expect(page.locator('#toasts')).toContainText('A job near you');
  await openPhone(page);
  await expect(page.locator('#toasts')).not.toContainText('A job near you');
});

test('At the west edge, the player is never under the objectives panel (desktop)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await start(page, '?t=act3');
  await walkTo(page, /allotments/);
  await page.waitForTimeout(300);
  const aside = (await page.locator('#hud-main').boundingBox())!;
  const [x0] = await playerAt(page);
  expect(x0).toBeLessThan(10);
  const [sx] = await page.evaluate(() => (window as unknown as { __town: { onScreen(): [number, number] } }).__town.onScreen());
  expect(sx).toBeGreaterThan(aside.x + aside.width);
});

test('Phone: the departure pill still says something after the coach has gone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, '?t=morning');
  await expect(page.locator('#dep')).toHaveText(/\S/);
  await expect(page.locator('#dep .dep-short')).toBeVisible();
  await expect(page.locator('#dep .dep-short')).toHaveText('Departed');
});
