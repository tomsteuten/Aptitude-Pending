import { test, expect } from '@playwright/test';
test.use({ hasTouch: true });
import { start, walkTo, use, openPhone, closePanel } from './helpers';

test('Local footsteps and doors obey mute; ambience has stereo position; hidden media is silent', async ({ page }) => {
  await page.addInitScript(() => {
    const state = { sources: 0, contexts: [] as AudioContext[], pans: [] as StereoPannerNode[] };
    (window as any).__audioAudit = state;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function(...args: Parameters<typeof start>) { state.sources++; return start.apply(this, args); };
    const gain = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function() { if (!state.contexts.includes(this)) state.contexts.push(this); return gain.call(this); };
    const pan = AudioContext.prototype.createStereoPanner;
    AudioContext.prototype.createStereoPanner = function() { const p = pan.call(this); state.pans.push(p); return p; };
  });
  const external: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:5173') && !r.url().startsWith('data:')) external.push(r.url()); });
  await start(page);
  const count = () => page.evaluate(() => (window as any).__audioAudit.sources as number);
  await page.waitForTimeout(1000); // exclude the initial 700ms phone buzz from foley counts
  const before = await count();
  await page.keyboard.press('ArrowDown');
  await expect.poll(count).toBeGreaterThan(before);
  await page.getByRole('button', { name: 'Sound on', exact: true }).click();
  await page.waitForTimeout(150);
  const muted = await count();
  await page.locator('#town').focus();
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(300);
  expect(await count()).toBe(muted);
  await page.getByRole('button', { name: 'Sound off', exact: true }).click();
  await walkTo(page, /allotments/);
  await expect.poll(async () => page.evaluate(() => (window as any).__audioAudit.pans.some((p: StereoPannerNode) => p.pan.value < -0.01))).toBe(true);
  await walkTo(page, /Your flat/);
  const atDoor = await count();
  await use(page, 'Go into your flat');
  await expect.poll(count).toBeGreaterThan(atDoor);
  const background = await page.context().newPage();
  await background.goto('about:blank'); await background.bringToFront();
  // CDP focus emulation alone does not implement visibility in headless Chromium; dispatch a deterministic browser signal.
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect.poll(async () => page.evaluate(() => (window as any).__audioAudit.contexts.every((c: AudioContext) => c.state === 'suspended'))).toBe(true);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')); });
  await background.close();
  await page.bringToFront();
  await expect.poll(async () => page.evaluate(() => (window as any).__audioAudit.contexts.every((c: AudioContext) => c.state === 'running'))).toBe(true);
  expect(external).toEqual([]);
});

for (const width of [1280, 390]) {
  test(`Labels stay inside the screen and clear the player at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
    await start(page, '?t=act2');
    for (const where of [/Haddad's house/, /Allocation Centre/, /allotments/, /Departure point/]) {
      await walkTo(page, where);
      await page.waitForTimeout(150);
      const data = await page.evaluate(() => {
        const t = (window as any).__town, [x, y] = t.onScreen();
        return { boxes: t.labelBoxes(), player: { x: x - 12, y: y - 30, w: 24, h: 46 } };
      });
      expect(data.boxes.length).toBeGreaterThan(0);
      for (const b of data.boxes) {
        expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.w).toBeLessThanOrEqual(width);
        expect(b.y).toBeGreaterThanOrEqual(60); expect(b.y + b.h).toBeLessThanOrEqual(width === 390 ? 844 : 800);
        const p = data.player;
        expect(b.x < p.x + p.w && b.x + b.w > p.x && b.y < p.y + p.h && b.y + b.h > p.y).toBe(false);
      }
    }
  });
}

test('Reduced motion keeps the scene still while waiting; normal rain is animated', async ({ page }) => {
  await start(page, '?t=act4');
  await walkTo(page, /Departure point/);
  const a = await page.locator('#town').screenshot();
  await page.waitForTimeout(350);
  expect(await page.locator('#town').screenshot()).toEqual(a);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const b = await page.locator('#town').screenshot();
  await page.waitForTimeout(150);
  expect(await page.locator('#town').screenshot()).not.toEqual(b);
});


test('Native voicemail and news song can be muted, including while hidden, without resetting the news', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, '?t=morning');
  await openPhone(page);
  const p = page.locator('#panel');
  await p.getByRole('tab', { name: /Messages/ }).click();
  await p.getByRole('button', { name: /Missed call/ }).first().click();
  const recording = p.locator('audio');
  await recording.evaluate(a => (a as HTMLAudioElement).play());
  await page.getByRole('button', { name: 'Sound on', exact: true }).click();
  expect(await recording.evaluate(a => (a as HTMLAudioElement).muted)).toBe(true);
  await page.getByRole('button', { name: 'Sound off', exact: true }).click();
  expect(await recording.evaluate(a => (a as HTMLAudioElement).muted)).toBe(false);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
  expect(await recording.evaluate(a => (a as HTMLAudioElement).muted)).toBe(true);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.getByRole('button', { name: 'Call Alex' }).click();
  await p.getByRole('button', { name: 'Read Northgate Today' }).click();
  await p.getByRole('button', { name: 'Sound on', exact: true }).tap();
  const before = await page.locator('#roll').textContent();
  await p.getByRole('button', { name: 'Sound off', exact: true }).tap();
  expect(await page.locator('#roll').textContent()).toBe(before);
  await expect(p.getByRole('button', { name: 'Sound on', exact: true })).toBeInViewport();
});


test('Sound can be switched off in this tab when browser storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Storage disabled'); }; });
  await start(page);
  await page.getByRole('button', { name: 'Sound on', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sound off', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', { name: 'Sound off', exact: true })).toBeVisible();
});
