import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { throughTheEnding } from './ending';

// v2 phase 6b: the ending, D then F. Wording in docs/stage-4.md#phase-6b-the-ending-d-then-f (the morning news: news.spec.ts).
const key = 'aptitude-pending:v37';
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const roll = (page: Page) => page.getByRole('dialog', { name: 'Northgate Today' });
const callButton = (page: Page) => page.getByRole('button', { name: /^Call / });
const readNews = (page: Page) => page.locator('#app').getByRole('button', { name: 'Read Northgate Today', exact: true });
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
type SoundState = { played: string[]; song: string; playing: boolean };
const sound = (page: Page) => page.evaluate(() => (window as unknown as { __sound: () => SoundState }).__sound());
function soundRequests(page: Page) {
  const urls: string[] = [];
  page.on('request', r => { if (/\/sound\/[\w-]+\.mp3$/.test(new URL(r.url()).pathname)) urls.push(new URL(r.url()).pathname.split('/').pop()!); });
  return urls;
}

/** A fresh run through the truth (contact Alex, Friend, unless the query says otherwise), on to the next morning. */
async function toMorning(page: Page, query = '') {
  await page.clock.install();
  await page.goto(`/?t=truth${query}`);
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
}
/** Call, and wait through the rings and the operator's words (the recording is 9 s; without it, about 3 s + 3 s), then
 * (phase 6g) open the news with Read Northgate Today. */
async function call(page: Page) {
  await callButton(page).click();
  await page.clock.runFor(10_000);
  await readNews(page).click();
  await expect(roll(page)).toBeVisible();
}
/** Put a save in place and open it, without the page's own save on leaving overwriting it. */
async function put(page: Page, value: unknown) {
  await page.evaluate(([k, v]) => { localStorage.setItem(k, v); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(value)]);
  await page.goto('/');
}
/** Phase 6g: the passenger list is one line in the news; on the page afterwards it opens to every name. */
async function pageLines(page: Page) {
  const list = page.locator('#credits details.passengers');
  if (!(await list.evaluate(d => (d as HTMLDetailsElement).open))) await list.locator('summary').click();
  return list.locator('li').allTextContents();
}
const news = (page: Page) => roll(page).locator('.headlines .headline').allTextContents();

test('after Ellery the notice lists what the player typed, then the voicemail and one Call button; the notice toasts and stays in the bell', async ({ page }) => {
  await toMorning(page, '&rel=child');
  const mail = page.locator('#notice-mail');
  await expect(mail).toContainText('Notice of a cyber security incident');
  await expect(mail).toContainText('From: Northgate Services · Privacy · 07:40');
  await expect(mail).toContainText('your name (Sam)');
  await expect(mail).toContainText('your emergency contact (Alex, son or daughter)');
  await expect(mail).toContainText('your signature. It appears on a record filed at 06:13.');
  await expect(mail.locator('li')).toContainText(['your name', 'your emergency contact', 'your household data (Colesworths Plus)', 'your signature']); // phase 6d
  await expect(mail).toContainText('Contact them on a number you already know.');
  await expect(mail).toContainText('Reference INC-15-0418');
  // In order: Ellery, the notice, the voicemail, the call.
  const order = await page.evaluate(() => ['#ellery-message', '#notice-mail', '#contact-voicemail', '#dial'].map(s => document.querySelector(s)!.getBoundingClientRect().top));
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  await expect(page.locator('#cvm-title')).toHaveText('Missed call · Alex');
  await expect(page.locator('#contact-voicemail')).toContainText("It's me. I can't talk long. Whatever they send you this morning, it isn't true. I'm still here. Don't call this number back.");
  await expect(page.locator('#toasts .toast', { hasText: 'Notice of a cyber security incident' })).toBeVisible();
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText('Missed call · Alex');
  await expect(page.locator('#bell-panel')).toContainText('Notice of a cyber security incident');
  // Nothing after the call yet: the last line, View your application and the playtest box wait for it.
  await expect(page.getByRole('button', { name: 'View your application' })).toHaveCount(0);
  await expect(page.locator('#share')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Call Alex' })).toBeVisible();
});

test('the contact and name are escaped everywhere', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?t=credits');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  const about = v.events.find((e: { type: string }) => e.type === 'about');
  about.contact = '<b>Jo</b> & co';
  await put(page, { ...v, name: '<i>Sam</i>' });
  await heading(page, 'The next morning');
  await expect(page.locator('#notice-mail')).toContainText('your name (<i>Sam</i>)');
  await expect(page.locator('#notice-mail')).toContainText('your emergency contact (<b>Jo</b> & co, friend)');
  await expect(page.locator('#cvm-title')).toHaveText('Missed call · <b>Jo</b> & co');
  await expect(page.locator('main b, main i')).toHaveCount(0);
  await call(page);
  expect(await news(page)).toContain('Calls to <b>Jo</b> & co are not connecting.');
  expect(await news(page)).toContain('A coordinator named <i>Sam</i> approved the bed list.');
  await expect(roll(page).locator('i')).toHaveCount(0);
  await expect(page.locator('#dial .call-result')).toHaveText('Call to <b>Jo</b> & co: not connected.');
  await expect(roll(page).locator('b')).toHaveCount(0);
});

test('the call, by keyboard: ringing, the operator, then the banner, the header, the log, and the roll; it happens once', async ({ page }) => {
  await toMorning(page);
  await callButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#dial')).toContainText('Calling Alex…');
  await expect(page.locator('#operator')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Call Alex' })).toHaveCount(0);
  // The words appear when they are spoken: 4.4 s into the recording, or after 3 s of rings if it has not loaded yet.
  await page.clock.runFor(4500);
  await expect(page.locator('#operator')).toHaveText('The number you have called is not connected. Please check the number and try again.');
  await expect(roll(page)).toHaveCount(0);
  await page.clock.runFor(5500);
  // Phase 6g: the news does not open by itself. Read Northgate Today takes focus, and Breaking toasts and waits in the bell.
  await expect(roll(page)).toHaveCount(0);
  await expect(readNews(page)).toBeFocused();
  const breaking = page.locator('#toasts .toast', { hasText: 'Northgate Today · Breaking' });
  await expect(breaking).toContainText('Cyber attacks hit Harbour Bank, Northgate Hospital and the phone networks.');
  await expect(page.locator('#bell')).toHaveAccessibleName(/1 unread/);
  await expect(page.locator('#service-banner')).toHaveText('Some features are temporarily unavailable. Your responses have been saved.');
  await expect(page.locator('#dep-board .visually-hidden')).toHaveText('Intake 16 coach departs: no time given.');
  await expect(page.locator('#dep-board .dep-long')).toHaveText('Intake 16 coach departs');
  await expect(page.locator('#dep-board .dep-time')).toHaveText('—');
  await expect(page.locator('#feed')).toContainText('Call to Alex: not connected.');
  await expect(page.locator('#dial')).toContainText('Call to Alex: not connected.');
  // The morning news, by keyboard: Read Northgate Today, then Close (its only control).
  await page.keyboard.press('Enter');
  await expect(roll(page)).toBeVisible();
  await expect(roll(page)).toBeFocused();
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  await page.keyboard.press('Tab');
  await expect(roll(page).getByRole('button', { name: 'Close' })).toBeFocused();
  await page.clock.runFor(15_000);
  await page.keyboard.press('Enter');
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#last-line')).toHaveText('Intake 16 applications are now open.');
  await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
  await expect(page.getByRole('button', { name: 'View your application' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send this to Tom' })).toBeVisible();
  // One call only, and the summary says it was made.
  await expect(callButton(page)).toHaveCount(0);
  await page.getByText('See what it says').click();
  await expect(page.locator('#share-text')).toContainText('The call: made · Morning news: shown');
  await expect(page.locator('#share-text')).not.toContainText('Alex');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  expect(v.events.filter((e: { type: string }) => e.type === 'called')).toHaveLength(1);
  expect(v.events.filter((e: { type: string }) => e.type === 'credits')).toHaveLength(1);
  // Back to the ending and to the morning again: still one call, no button.
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Final allocation');
});

test('the news lists the morning and the approved beds, then the last line; Esc skips it', async ({ page }) => {
  await toMorning(page);
  await call(page);
  await expect(roll(page).locator('#roll-title')).toHaveText('Northgate Today');
  await expect(roll(page).locator('.roll-bar .dateline')).toHaveText(/^\w{3} \d{1,2} \w{3} · This morning · Updated as it happens$/);
  await expect(roll(page)).toContainText('Now playing: Your Responses Have Been Saved');
  await expect(roll(page).locator('.passengers')).toHaveText('Intake 15 passenger list · 29 aboard');
  await expect(roll(page).locator('.advert')).toContainText('Northgate Services is hiring.');
  await expect(roll(page).locator('.made-by')).toContainText('Your Responses Have Been Saved');
  // Phase 6f: the outages are folded into one timeline, 07:40 to 10:20, with two alerts.
  await expect(roll(page).locator('.outages')).toHaveCount(0);
  const morning = roll(page).locator('.this-morning .timeline > li');
  await expect(morning).toHaveCount(27);
  await expect(morning.first()).toContainText('07:40 · Services');
  await expect(morning.last()).toContainText('Northgate Today is going off air.');
  await expect(roll(page).locator('[data-alert]')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#credits .roll-sub')).toHaveText('Departed 05:40 · 29 boarded');
  const lines = await pageLines(page);
  expect(lines).toHaveLength(30);
  expect(lines[0]).toBe('C-01 · A. Moreau');
  expect(lines[28]).toBe('C-29 · K. Mbeki');
  expect(lines[29]).toBe('C-30 · Reserved · Coordinator 0418');
  await expect(page.locator('#credits .this-morning .timeline > li')).toHaveCount(27);
  expect(await page.locator('#credits .headlines li').count()).toBeGreaterThanOrEqual(25);
  await expect(page.locator('#credits')).not.toContainText(/credits/i);
  await expect(page.getByRole('button', { name: 'Read Northgate Today again' })).toBeVisible();
});

test('the roll ends by itself, and the last line stands alone', async ({ page }) => {
  await toMorning(page);
  await call(page);
  // Phase 6f: the bulletin runs about 2½ minutes (150 s) from when it opens.
  const { elapsed } = await page.evaluate(() => (window as unknown as { __rollCues: () => { elapsed: number } }).__rollCues());
  await page.clock.runFor(149_000 - elapsed);
  await expect(roll(page)).toBeVisible();
  await page.clock.runFor(2000);
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
  // Read the news again plays it once more, without recording anything new.
  await page.getByRole('button', { name: 'Read Northgate Today again' }).click();
  await expect(roll(page)).toBeVisible();
  await page.keyboard.press('Escape');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  expect(v.events.filter((e: { type: string }) => e.type === 'credits')).toHaveLength(1);
});

for (const [query, first, count, last] of [
  ['&ending=released', 'Departed 05:40 · 30 boarded', 30, 'C-30 · R. Ellery'],
  ['&ending=exchange', 'Departed 05:40 · 29 boarded', 29, 'C-30 · K. Mbeki'],
  ['&ending=withdraw-application', 'Departed 05:40 · 29 boarded', 29, 'C-29 · K. Mbeki'],
  ['&ending=unapplied', 'Did not depart · 30 remained in the registration hall', 30, 'R. Ellery · remained'],
] as const) {
  test(`the roll's first block follows the ending: ${query}`, async ({ page }) => {
    await toMorning(page, query);
    if (query.includes('unapplied')) await expect(page.locator('#notice-mail')).toContainText('It appears on a separate allocation record filed at 06:13.');
    await call(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#credits .roll-sub')).toHaveText(first);
    const lines = await pageLines(page);
    expect(lines).toHaveLength(count);
    expect(lines[lines.length - 1]).toBe(last);
    if (query.includes('unapplied')) expect(lines.every(l => l.endsWith(' · remained'))).toBe(true);
    if (query.includes('exchange')) expect(lines).not.toContain('C-29 · K. Mbeki');
  });
}

test('R. Ellery in a Stage 2 bed did not board', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?t=credits');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  // Put R. Ellery in bed C-29 of the approved allocation.
  const sub = v.events.filter((e: { type: string }) => e.type === 'submitted').pop();
  sub.beds[28] = 29;
  await put(page, v);
  await call(page);
  await expect(roll(page).locator('.passengers')).toHaveText('Intake 15 passenger list · 28 aboard');
  await page.keyboard.press('Escape');
  await expect(page.locator('#credits .roll-sub')).toHaveText('Departed 05:40 · 28 boarded');
  expect(await pageLines(page)).toContain('C-29 · R. Ellery · did not board');
});

test('an unsigned withdrawal: no signature reuse in the notice or bulletin, and the call goes to an unknown number', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  await page.locator('aside').getByRole('button', { name: 'Withdraw application' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
  await expect(page.locator('#notice-mail')).toContainText('your emergency contact, if you gave one');
  await expect(page.locator('#notice-mail')).not.toContainText('your signature');
  await page.reload();
  await heading(page, 'The next morning');
  await expect(page.locator('#notice-mail')).not.toContainText('06:13');
  await expect(page.locator('#cvm-title')).toHaveText('Missed call · Unknown number');
  await page.getByRole('button', { name: 'Call back' }).click();
  await expect(page.locator('#dial')).toContainText('Calling back…');
  await page.clock.runFor(10_000);
  await readNews(page).click();
  expect(await news(page)).toContain('Some calls are not connecting.');
  await expect(roll(page).locator('[data-alert="travel"]')).toHaveCount(1);
  await expect(roll(page)).not.toContainText('06:13');
  await expect(page.locator('#feed')).toContainText('Call back: not connected.');
  await page.keyboard.press('Escape');
  await expect(page.locator('#credits')).not.toContainText('06:13');
});

test('a reload mid-roll shows the finished state; a reload while ringing offers the call again', async ({ page }) => {
  await toMorning(page);
  await callButton(page).click();
  await page.clock.runFor(1000);
  await page.goto('/'); // a reload, without the playtest switch
  await expect(page.getByRole('button', { name: 'Call Alex' })).toBeVisible();
  await expect(page.locator('#service-banner')).toHaveCount(0);
  // Phase 6g: a reload after the call, before Read Northgate Today, offers the button again; nothing is recorded yet.
  await callButton(page).click();
  await page.clock.runFor(10_000);
  await expect(readNews(page)).toBeVisible();
  await page.goto('/');
  await expect(readNews(page)).toBeVisible();
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#last-line')).toHaveCount(0);
  expect(JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key)).events.some((e: { type: string }) => e.type === 'credits')).toBe(false);
  await readNews(page).click();
  await expect(roll(page)).toBeVisible();
  await page.goto('/');
  await heading(page, 'The next morning');
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#service-banner')).toBeVisible();
  await expect(page.locator('#operator')).toBeVisible();
  await expect(callButton(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Read Northgate Today again' })).toBeVisible();
  await expect(page.locator('#last-line')).toHaveText('Intake 16 applications are now open.');
  await expect(page.locator('#dep-board .visually-hidden')).toHaveText('Intake 16 coach departs: no time given.');
});

for (const [w, h] of [[1280, 900], [390, 844]]) {
  test(`?t=credits opens the morning at the call, in view and focused; one press plays the call, a second the news (${w}×${h})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.clock.install();
    await page.goto('/?t=credits');
    await heading(page, 'The next morning');
    await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
    await expect(page.getByRole('button', { name: 'Call Alex' })).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Call Alex' })).toBeFocused();
    await expect(page.locator('#service-banner')).toHaveCount(0);
    await page.keyboard.press('Enter');
    await page.clock.runFor(10_000);
    await expect(readNews(page)).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(roll(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
    await expect(page.locator('#dial .call-result')).toHaveText('Call to Alex: not connected.');
    // Opened again after the call, the switch starts a fresh run at the call.
    await page.goto('/?t=credits');
    await expect(page.getByRole('button', { name: 'Call Alex' })).toBeFocused();
    await expect(page.locator('#last-line')).toHaveCount(0);
  });
}

test('a save with the call made but no roll yet offers Read Northgate Today', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?t=credits');
  await call(page);
  await page.keyboard.press('Escape');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  await put(page, { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'credits') });
  await heading(page, 'The next morning');
  await expect(callButton(page)).toHaveCount(0);
  await expect(page.locator('#last-line')).toHaveCount(0);
  await page.locator('#app').getByRole('button', { name: 'Read Northgate Today', exact: true }).click();
  await expect(roll(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
});

test('under reduced motion the roll is a still list', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/?t=credits');
  await call(page);
  await expect(roll(page)).toHaveClass(/still/);
  expect(await page.evaluate(() => document.getAnimations().filter(a => (a.effect as KeyframeEffect | null)?.target?.closest?.('#roll')).length)).toBe(0);
  await expect(roll(page).locator('.roll-track')).toHaveCSS('transform', 'none');
  await expect(roll(page).getByText('08:41')).toBeAttached();
  // Phase 6g: the passenger list opens here, as on the page; Close ends it.
  await expect(roll(page).locator('details.passengers')).toBeAttached();
  await roll(page).getByRole('button', { name: 'Close' }).click();
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
});

test('sound on: the operator recording is fetched on the next morning and rings by itself; the song only at the call, and it stops with the roll', async ({ page }) => {
  const urls = soundRequests(page);
  await page.clock.install();
  await page.goto('/?t=truth');
  await page.mouse.click(5, 300); // a returning player's first gesture: sound starts
  await page.waitForTimeout(300);
  expect(urls.filter(u => /operator-not-connected|credits-song|voicemail-contact/.test(u))).toEqual([]);
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
  await expect.poll(() => urls.includes('operator-not-connected.mp3')).toBe(true);
  await page.waitForTimeout(500); // decoded
  expect(urls).not.toContain('credits-song.mp3');
  await callButton(page).click();
  await expect.poll(() => urls.includes('credits-song.mp3')).toBe(true);
  const st = await sound(page);
  expect(st.played).toContain('operator');
  expect(st.played).not.toContain('ring'); // the recording holds its own two rings
  // The words appear when they are spoken, 4.4 s in, and Read Northgate Today follows the end of the recording (9 s).
  await page.clock.runFor(4000);
  await expect(page.locator('#operator')).toHaveCount(0);
  await page.clock.runFor(1000);
  await expect(page.locator('#operator')).toBeVisible();
  await page.clock.runFor(3000);
  await expect(readNews(page)).toHaveCount(0);
  await page.clock.runFor(2000);
  await expect(readNews(page)).toBeVisible();
  await expect(roll(page)).toHaveCount(0);
  expect((await sound(page)).song).not.toBe('playing'); // the press starts the song
  await readNews(page).click();
  await expect(roll(page)).toBeVisible();
  expect((await sound(page)).song).toBe('playing');
  await page.keyboard.press('Escape');
  expect((await sound(page)).song).toBe('stopped');
});

test('without the operator recording, the browser rings and the words follow after about three seconds', async ({ page }) => {
  await page.route('**/sound/operator-not-connected.mp3', route => route.fulfill({ status: 404, body: '' }));
  await toMorning(page);
  await callButton(page).click();
  expect((await sound(page)).played).toContain('ring');
  await page.clock.runFor(3100);
  await expect(page.locator('#operator')).toBeVisible();
  await page.clock.runFor(3500);
  await readNews(page).click();
  await expect(roll(page)).toBeVisible();
});

test('sound off: nothing plays or is fetched, and every line is still shown', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aptitude-pending:sound', 'off'));
  const urls = soundRequests(page);
  await toMorning(page);
  await callButton(page).click();
  await page.clock.runFor(3100);
  await expect(page.locator('#operator')).toBeVisible();
  await page.clock.runFor(3500);
  await readNews(page).click();
  await expect(roll(page)).toBeVisible();
  expect(urls.filter(u => /operator-not-connected|credits-song/.test(u))).toEqual([]);
  const st = await sound(page);
  expect(st.played).not.toContain('ring');
  expect(st.song).toBe('none');
  await expect(roll(page).locator('.now-playing')).toHaveCount(0);
  await expect(roll(page).locator('.this-morning .headline')).toHaveCount(25);
  await expect(roll(page).locator('[data-alert]')).toHaveCount(2);
  expect(st.played).not.toContain('alert');
  await expect(page.locator('#operator')).toBeAttached();
});

test('the voicemail shows its player and its length from the recording; if the recording cannot load, only the transcript', async ({ page }) => {
  await toMorning(page);
  await expect(page.locator('#cvm-player')).toBeVisible();
  await expect(page.locator('#cvm-length')).toHaveText('Voicemail · 0:09');
  await page.route('**/sound/voicemail-contact.mp3', route => route.fulfill({ status: 404, body: '' }));
  await page.goto('/');
  await heading(page, 'The next morning');
  await page.waitForTimeout(500);
  await expect(page.locator('#cvm-player')).toBeHidden();
  await expect(page.locator('#cvm-length')).toHaveText('Voicemail');
  await expect(page.locator('#contact-voicemail')).toContainText("Don't call this number back.");
});

test('saves with a call or a roll out of order start fresh', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?t=credits');
  await call(page);
  await page.keyboard.press('Escape');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  const at = Date.now();
  for (const events of [
    [...v.events, { type: 'called', at }], // two calls
    [...v.events.filter((e: { type: string }) => e.type !== 'called'), { type: 'credits', at }], // a roll with no call
    v.events.filter((e: { type: string }) => e.type !== 'epilogue'), // a call with no next morning
  ]) {
    await put(page, { ...v, events });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Allocation coordinator (temporary)');
  }
});

test('it fits a phone at 390×844, during and after the roll, with no serious axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toMorning(page);
  expect(await fits(page)).toBe(true);
  await call(page);
  expect(await fits(page)).toBe(true);
  const box = await roll(page).boundingBox();
  expect(box!.width).toBeLessThanOrEqual(390);
  await expect(roll(page).getByRole('button', { name: 'Close' })).toBeInViewport();
  await expect(roll(page).locator('.top-title')).toBeInViewport();
  await page.clock.runFor(15_000);
  await expect(roll(page).locator('.headline').first()).toBeVisible();
  let results = await new AxeBuilder({ page }).include('#roll').analyze();
  expect(results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  expect(await fits(page)).toBe(true);
  results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id)).toEqual([]);
});

test('throughTheEnding helper works from any next morning', async ({ page }) => {
  await page.goto('/?t=epilogue');
  await throughTheEnding(page);
  await expect(page.locator('#last-line')).toBeVisible();
});

test('if the browser refuses to start the song, the roll offers Play the song, which starts it', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLMediaElement.prototype.play;
    let refused = 0;
    HTMLMediaElement.prototype.play = function () {
      if (/credits-song/.test(this.src) && !this.muted && refused++ === 0) return Promise.reject(new DOMException('Refused', 'NotAllowedError'));
      return orig.call(this);
    };
  });
  await page.clock.install();
  await page.goto('/?t=credits');
  await call(page);
  const offer = roll(page).getByRole('button', { name: 'Play the song' });
  await expect(offer).toBeVisible();
  expect((await sound(page)).song).toBe('blocked');
  await offer.click();
  await expect(roll(page).locator('.now-playing')).toHaveText('Now playing: Your Responses Have Been Saved');
  expect((await sound(page)).song).toBe('playing');
});

test('the song follows only the sound choice: it starts even before any other sound has', async ({ page }) => {
  // Read Northgate Today (a save with the call made but no roll) is the page's first press: the song starts with it.
  await page.clock.install();
  await page.goto('/?t=credits');
  await call(page);
  await page.keyboard.press('Escape');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  await put(page, { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'credits') });
  await page.locator('#app').getByRole('button', { name: 'Read Northgate Today', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(roll(page).locator('.now-playing')).toHaveText('Now playing: Your Responses Have Been Saved');
  expect((await sound(page)).song).toBe('playing');
});
