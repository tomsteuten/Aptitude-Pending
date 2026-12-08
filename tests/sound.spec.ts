import { test, expect, type Page } from '@playwright/test';
/** Past Stage 2's messages: Continue while someone is typing delivers both first; the next press continues. */
async function pastMessages(page: Page) {
  const go = page.getByRole('button', { name: 'Continue →', exact: true });
  await go.click();
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await go.click();
}

// Sound (prototype 13): on by default from Start application, files loaded only while playing. Wording in docs/sound.md.
const toggle = (page: Page) => page.locator('header .sound-toggle');
const soundToast = (page: Page) => page.locator('#toasts .toast', { hasText: 'Sound is on.' });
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

test('the first-start toast appears once, with the off switch inside it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect(soundToast(page)).toBeVisible();
  await expect(soundToast(page)).toContainText('Sound is on. You can turn it off at any time.');
  await expect(soundToast(page).getByRole('button', { name: 'Turn sound off' })).toBeVisible();
  // Not on a reload, nor on a new application.
  await page.reload();
  await page.mouse.click(5, 300);
  await expect(soundToast(page)).toHaveCount(0);
  await page.addInitScript(() => localStorage.removeItem('aptitude-pending:v32')); // a new application; the sound choice stays
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  await page.waitForTimeout(300);
  await expect(soundToast(page)).toHaveCount(0);
  await expect(toggle(page)).toHaveAccessibleName('Sound on');
});

test("the toast's Turn sound off stops sound, focuses the sound button, and nothing more is requested", async ({ page }) => {
  const urls = soundRequests(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await expect.poll(async () => (await sound(page)).loops).toContain('hum');
  await soundToast(page).getByRole('button', { name: 'Turn sound off' }).click();
  await expect(soundToast(page)).toHaveCount(0);
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  await expect(toggle(page)).toBeFocused();
  expect(await sound(page)).toMatchObject({ playing: false, loops: [] });
  // Off, the rest of the page fetches nothing, even after a reload and more clicks.
  await page.waitForTimeout(300);
  const before = urls.length;
  await page.reload();
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  await page.mouse.click(5, 300);
  await page.getByLabel('Their first name').fill('Alex');
  await page.getByRole('group', { name: 'Relationship to you' }).getByRole('radio', { name: 'Friend' }).check();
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
  await expect(soundToast(page)).toHaveCount(0); // already off: no first-start toast
  await page.reload();
  await page.mouse.click(5, 300);
  await expect(toggle(page)).toHaveAccessibleName('Sound off');
  await page.addInitScript(() => localStorage.removeItem('aptitude-pending:v32')); // a new application; the sound choice stays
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
  await expect(soundToast(page).getByRole('button', { name: 'Turn sound off' })).toBeVisible();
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

test('the printer plays only for the Item 03 receipt in the opening items; ordinary answers tick', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByLabel('Their first name').fill('Alex');
  await page.getByRole('group', { name: 'Relationship to you' }).getByRole('radio', { name: 'Friend' }).check();
  await page.getByRole('group', { name: 'Can you relocate at short notice?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('group', { name: 'How many dependants would relocate with you?' }).getByRole('radio', { name: 'None' }).check();
  await page.getByRole('group', { name: 'How would you describe your health?' }).getByRole('radio', { name: 'Good' }).check();
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Test Signer');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await page.getByRole('button', { name: 'Begin items' }).click();
  const answer = async (option: string) => {
    await page.getByRole('radio', { name: option, exact: true }).check();
    await page.getByRole('button', { name: 'Submit response' }).click();
  };
  // Two ordinary items (availability, workplace judgement): a soft tick each, never the printer.
  await answer('Immediately');
  await answer('Agree a new deadline with them');
  await heading(page, 'Choice of applicant');
  await expect.poll(async () => (await sound(page)).played.filter(n => n === 'tick').length).toBeGreaterThanOrEqual(2);
  expect((await sound(page)).played).not.toContain('print');
  // Item 03 is applied to people, with its receipt: the printer.
  await answer('M. Haddad');
  await heading(page, 'Response recorded');
  await expect.poll(async () => (await sound(page)).played).toContain('print');
});
