import { test, expect, type Page } from '@playwright/test';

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

// Sound (prototype 13): on by default from Start application, files loaded only while playing. Wording in docs/sound.md.
const toggle = (page: Page) => page.locator('header .sound-toggle');
/** The first-start line on About you (prototype 22: it was a toast). */
const soundLine = (page: Page) => page.locator('#sound-line');
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
type SoundState = { unlocked: boolean; on: boolean; playing: boolean; loops: string[]; context: string; played: string[] };
const sound = (page: Page) => page.evaluate(() => (window as unknown as { __sound: () => SoundState }).__sound());
/** Every sound file the page asks for. */
function soundRequests(page: Page) {
  const urls: string[] = [];
  page.on('request', r => { if (/\/sound\/[\w-]+\.mp3$/.test(new URL(r.url()).pathname)) urls.push(new URL(r.url()).pathname.split('/').pop()!); });
  return urls;
}
const setVisibility = (page: Page, v: 'hidden' | 'visible') => page.evaluate(state => {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}, v);

test('sound is on by default but nothing is requested before Start application; it starts with that click', async ({ page }) => {
  const urls = soundRequests(page);
  await page.goto('/');
  await expect(toggle(page)).toHaveAccessibleName('Sound on');
  // Clicks and keys before Start application fetch nothing.
  await page.mouse.click(5, 300);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  expect(urls).toEqual([]);
  expect((await sound(page)).unlocked).toBe(false);
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect.poll(() => urls.length).toBeGreaterThan(0);
  await expect.poll(() => urls.includes('hum-loop.mp3')).toBe(true);
  for (const f of ['notice', 'print', 'tick', 'stamp', 'joined', 'flap', 'typing-loop', 'phone-buzz']) await expect.poll(() => urls.includes(`${f}.mp3`)).toBe(true);
  // The voicemail waits for its own Play button; the coach and the stems are not loaded.
  expect(urls.some(u => /voicemail|coach-idle|station|operator/.test(u))).toBe(false);
  await expect.poll(async () => (await sound(page)).loops).toContain('hum');
  expect((await sound(page)).context).toBe('running');
});

test('the first-start line on About you appears once, with the off switch in it, and no toast covers the departure', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  await expect(soundLine(page)).toHaveText('Sound is on. Turn sound off');
  await expect(soundLine(page).getByRole('button', { name: 'Turn sound off' })).toBeVisible();
  // Above the heading, and no toast (so nothing hides the departure in the header).
  const line = (await soundLine(page).boundingBox())!, h1 = (await page.locator('main h1').boundingBox())!;
  expect(line.y).toBeLessThan(h1.y);
  await expect(page.locator('#toasts .toast')).toHaveCount(0);
  await expect(page.locator('#dep-board')).toBeVisible();
  expect((await sound(page)).played).not.toContain('notice');
  // Gone once the player leaves About you; not on a reload, nor on a new application.
  await page.reload();
  await page.mouse.click(5, 300);
  await expect(soundLine(page)).toHaveCount(0);
  await page.addInitScript(() => localStorage.removeItem('aptitude-pending:v23')); // a new application; the sound choice stays
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  await page.waitForTimeout(300);
  await expect(soundLine(page)).toHaveCount(0);
  await expect(toggle(page)).toHaveAccessibleName('Sound on');
});

test('the sound line goes when the player leaves About you', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(soundLine(page)).toBeVisible();
  for (const g of await page.locator('main fieldset:not(.declaration)').all()) await g.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Sam');
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('About you');
  await expect(soundLine(page)).toHaveCount(0);
});

test("the line's Turn sound off stops sound, says so, keeps focus, and nothing more is requested", async ({ page }) => {
  const urls = soundRequests(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect.poll(async () => (await sound(page)).loops).toContain('hum');
  await soundLine(page).getByRole('button', { name: 'Turn sound off' }).press('Enter');
  await expect(soundLine(page)).toHaveText('Sound is off. Turn sound on');
  await expect(soundLine(page).getByRole('button', { name: 'Turn sound on' })).toBeFocused();
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  expect(await sound(page)).toMatchObject({ playing: false, loops: [] });
  // Off, the rest of the page fetches nothing, even after a reload and more clicks.
  await page.waitForTimeout(300);
  const before = urls.length;
  await page.reload();
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  await page.mouse.click(5, 300);
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.waitForTimeout(300);
  expect(urls.length).toBe(before);
  expect(await sound(page)).toMatchObject({ playing: false, loops: [] });
});

test("an 'off' choice survives reload and a new application, and turning it back on resumes sound", async ({ page }) => {
  const urls = soundRequests(page);
  await page.goto('/');
  await toggle(page).click(); // off before starting: nothing ever loads
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  await expect(soundLine(page)).toHaveCount(0); // already off: no first-start line
  await page.reload();
  await page.mouse.click(5, 300);
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  await page.addInitScript(() => localStorage.removeItem('aptitude-pending:v23')); // a new application; the sound choice stays
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  await page.waitForTimeout(300);
  expect(urls).toEqual([]);
  // Back on: sound plays from this click, and the choice is remembered.
  await toggle(page).click();
  await expect(toggle(page)).toHaveAccessibleName('Sound on');
  await expect(toggle(page)).toBeFocused();
  await expect.poll(async () => (await sound(page)).loops).toContain('hum');
  await page.reload();
  await expect(toggle(page)).toHaveAccessibleName('Sound on');
});

test('a returning player hears sound from their first gesture; on a phone the switch is in Details', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const urls = soundRequests(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(soundLine(page).getByRole('button', { name: 'Turn sound off' })).toBeVisible();
  await page.reload();
  await page.waitForTimeout(300);
  const before = urls.length;
  expect((await sound(page)).unlocked).toBe(false);
  await page.mouse.click(5, 400);
  await expect.poll(async () => (await sound(page)).loops).toContain('hum');
  expect(urls.length).toBeGreaterThanOrEqual(before);
  await page.getByRole('button', { name: 'Details' }).click();
  const inDetails = page.locator('#details').getByRole('button', { name: 'Sound on' });
  await inDetails.click();
  await expect(page.locator('#details').getByRole('button', { name: 'Sound off' })).toBeFocused();
  expect(await sound(page)).toMatchObject({ playing: false, loops: [] });
});

test('loops stop while the tab is hidden and resume on return', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect.poll(async () => (await sound(page)).context).toBe('running');
  await setVisibility(page, 'hidden');
  await expect.poll(async () => (await sound(page)).context).toBe('suspended');
  await setVisibility(page, 'visible');
  await expect.poll(async () => (await sound(page)).context).toBe('running');
  await expect.poll(async () => (await sound(page)).loops).toContain('hum');
});

test('Stage 2: typing plays while someone is typing; at the approval the hum cuts to silence, with the tracker on screen', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 28, 19, 0) });
  await page.goto('/?t=stage2');
  await page.getByRole('button', { name: 'Begin' }).click(); // the first gesture: sound starts
  await expect.poll(async () => (await sound(page)).loops).toContain('hum');
  await expect(page.locator('.mail.typing')).toBeVisible();
  await expect.poll(async () => (await sound(page)).loops).toContain('typing');
  await page.clock.runFor(3000);
  await expect(page.locator('.mail.typing')).toHaveCount(0);
  await expect.poll(async () => (await sound(page)).loops).not.toContain('typing');
  await pastMessages(page);
  await page.getByRole('button', { name: 'Continue to allocation' }).click();
  // 0347's chip appears when R. Ellery is put in a bed: the presence chime.
  await page.locator('.pool').getByRole('button', { name: /^R\. Ellery/ }).click();
  await page.locator('.bed-grid').getByRole('button', { name: /^C-02/ }).click();
  await expect(page.locator('#board-meta .viewing')).toBeVisible();
  await expect.poll(async () => (await sound(page)).played).toContain('joined');
  await page.getByRole('button', { name: 'Submit allocation' }).click();
  await expect.poll(async () => (await sound(page)).played).toContain('print');
  expect((await sound(page)).loops).toContain('hum');
  await page.clock.runFor(60_000);
  expect((await sound(page)).loops).toContain('hum'); // nothing is approved for the player
  await initialAll(page);
  await page.getByRole('button', { name: 'Approve allocation' }).click();
  // Every sound has an on-screen equivalent: the stamp is "Approved", and the toast says so too.
  await expect(page.locator('#approval')).toHaveText(/^Approved · \d{2}:\d{2} · Coordinator 0418$/);
  expect((await sound(page)).loops).not.toContain('hum');
  await expect.poll(async () => (await sound(page)).played).toContain('stamp');
  expect((await sound(page)).played).toContain('notice');
  // The departure card: the split-flap clack.
  await expect(page.getByRole('heading', { name: "Intake 15's departure has been brought forward." })).toBeVisible();
  await expect.poll(async () => (await sound(page)).played).toContain('flap');
  // It stays silent after a reload.
  await page.reload();
  await page.mouse.click(5, 400);
  await page.waitForTimeout(200);
  expect((await sound(page)).loops).toEqual([]);
});

test('Departure: the coach is fetched only there, rises with the player\'s steps, and stops at the ending, with the stamp', async ({ page }) => {
  const urls = soundRequests(page);
  await page.goto('/?t=stage4');
  await page.mouse.click(5, 300); // a returning player's first gesture
  await expect.poll(async () => (await sound(page)).loops).toContain('coach');
  expect(urls).toContain('coach-idle-loop.mp3');
  type Coach = { coach: number };
  const level = async () => (await page.evaluate(() => (window as unknown as { __sound: () => Coach }).__sound())).coach;
  const start = await level();
  await page.getByRole('radio', { name: 'R. Ellery (0291)' }).check();
  expect(await level()).toBeGreaterThan(start);
  await page.getByRole('button', { name: 'Give my place and confirm' }).click();
  await expect.poll(async () => (await sound(page)).loops).not.toContain('coach');
  await expect.poll(async () => (await sound(page)).played).toContain('stamp');
});

test('the coach is never fetched before Departure', async ({ page }) => {
  const urls = soundRequests(page);
  await page.goto('/?t=stage3');
  await page.mouse.click(5, 300);
  await expect.poll(async () => (await sound(page)).loops).toContain('hum');
  await page.waitForTimeout(300);
  expect(urls).not.toContain('coach-idle-loop.mp3');
});

test('Departure: the boarding announcement plays once, about 2 seconds after it opens, and not on a reload', async ({ page }) => {
  const urls = soundRequests(page);
  await page.goto('/?t=stage3');
  await page.mouse.click(5, 300);
  expect(urls).not.toContain('station-announcement.mp3'); // loaded only when Departure opens
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click(); // Ellery's lines at once
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click(); // past the player's own record
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Open final allocation' }).click();
  await expect.poll(async () => (await sound(page)).played).toContain('announce');
  expect(urls).toContain('station-announcement.mp3');
  await page.reload();
  await page.mouse.click(5, 300);
  await expect.poll(async () => (await sound(page)).loops).toContain('coach');
  await page.waitForTimeout(2500);
  expect((await sound(page)).played).not.toContain('announce');
});

test('with sound off, Departure plays no announcement; the lead line says boarding has been called', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aptitude-pending:sound', 'off'));
  const urls = soundRequests(page);
  await page.goto('/?t=stage3');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Confirm accuracy' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click(); // Ellery's lines at once
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click(); // past the player's own record
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Open final allocation' }).click();
  await expect(page.locator('main .lead')).toContainText('Boarding has been called.');
  await page.waitForTimeout(2500);
  expect(urls).not.toContain('station-announcement.mp3');
});
