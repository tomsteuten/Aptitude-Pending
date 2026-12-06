import { test, expect, type Page } from '@playwright/test';
import { heading, toItem4Receipt, respond } from './helpers';

// Sound (docs/sound.md): on from Start application, nothing fetched before it; off is remembered; nothing depends on it.
test.use({ reducedMotion: 'reduce' });
type SoundState = { unlocked: boolean; on: boolean; playing: boolean; loops: string[]; played: string[] };
const sound = (page: Page) => page.evaluate(() => (window as unknown as { __sound: () => SoundState }).__sound());
const toggle = (page: Page) => page.locator('header .sound-toggle');
function soundRequests(page: Page) {
  const urls: string[] = [];
  page.on('request', r => { const p = new URL(r.url()).pathname; if (/\/sound\/[\w-]+\.mp3$/.test(p)) urls.push(p.split('/').pop()!); });
  return urls;
}

test('nothing is fetched before Start application; sound starts with that click', async ({ page }) => {
  const urls = soundRequests(page);
  await page.goto('./');
  await expect(toggle(page)).toHaveAccessibleName('Sound on');
  await page.mouse.click(5, 300);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  expect(urls).toEqual([]);
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect.poll(() => sound(page).then(s => s.unlocked)).toBe(true);
  await expect.poll(() => urls.includes('hum-loop.mp3')).toBe(true);
  expect(urls).not.toContain('coach-idle-loop.mp3');
  expect(urls).not.toContain('station-announcement.mp3');
  await expect(page.locator('#sound-line')).toContainText('Sound is on.');
});

test('turning sound off is remembered across a reload and a new application; the game is the same without it', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByRole('button', { name: 'Turn sound off' }).click();
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  await expect(page.locator('#sound-line')).toContainText('Sound is off.');
  await page.reload();
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  const urls = soundRequests(page);
  await toItem4Receipt(page);
  expect(urls).toEqual([]);
  expect((await sound(page)).playing).toBe(false);
  await toggle(page).click();
  await expect(toggle(page)).toHaveAccessibleName('Sound on');
  await expect(toggle(page)).toBeFocused();
});

test('the receipt prints; the coach idles at the offer and stops at the coach screen; Accept stamps', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByRole('button', { name: 'Turn sound off' }).click();
  await page.getByRole('button', { name: 'Turn sound on' }).click();
  await toItem4Receipt(page);
  await expect.poll(() => sound(page).then(s => s.played)).toContain('print');
  await page.goto('./?t=offer');
  await page.mouse.click(5, 300);
  await heading(page, 'Offer · Allocation coordinator');
  await expect.poll(() => sound(page).then(s => s.loops)).toContain('coach');
  await respond(page, 'accept');
  await heading(page, /Intake 15 departed/);
  await expect.poll(() => sound(page).then(s => s.loops)).toEqual([]);
  await expect.poll(() => sound(page).then(s => s.played)).toContain('stamp');
});

test('By phone: the missed call buzzes, and is shown in words on the page and in the bell', async ({ page }) => {
  await page.goto('./?t=offer&via=phone');
  await page.mouse.click(5, 300);
  await heading(page, 'Offer · Allocation coordinator');
  await respond(page, 'decline');
  await expect(page.locator('main')).toContainText('Missed call · Alex.');
  await expect.poll(() => sound(page).then(s => s.played)).toContain('buzz');
});
