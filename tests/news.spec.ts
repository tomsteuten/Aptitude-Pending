import { test, expect, type Page } from '@playwright/test';

// v2 phase 6e: the morning news, Northgate Today; made harder in phase 6f (one timeline that gets worse, two alerts).
// Wording in docs/stage-4.md#phase-6e-the-morning-news and #phase-6f-draft-the-morning-news-harder. Phase 6g: the call hands
// over to the news by a deliberate press, which opens on a top story; the night follows as Earlier: overnight.
// (#phase-6g-the-handoff-and-a-news-page-that-hooks)
const key = 'aptitude-pending:v37';
const roll = (page: Page) => page.getByRole('dialog', { name: 'Northgate Today' });
const night = (page: Page) => roll(page).locator('.overnight .headline').allTextContents();
const today = (page: Page) => roll(page).locator('.this-morning .headline').allTextContents();
const news = (page: Page) => roll(page).locator('.headlines .headline').allTextContents();
const alert = (page: Page, id: 'travel' | 'signature') => roll(page).locator(`[data-alert="${id}"]`);
const live = (page: Page) => roll(page).locator('#roll-alert');
const close = (page: Page) => roll(page).getByRole('button', { name: 'Close' });
const readNews = (page: Page) => page.locator('#app').getByRole('button', { name: 'Read Northgate Today', exact: true });
type SoundState = { song: string; played: string[]; songLevel: number };
const sound = (page: Page) => page.evaluate(() => (window as unknown as { __sound: () => SoundState }).__sound());
type Cues = { fadeFrom: number; alerts: { travel: number; signature: number }; elapsed: number | null };
const cues = (page: Page) => page.evaluate(() => (window as unknown as { __rollCues: () => Cues }).__rollCues());
/** Run the clock until `ms` (plus a little) into the bulletin. */
async function runTo(page: Page, ms: number) {
  const { elapsed } = await cues(page);
  await page.clock.runFor(Math.max(0, ms - elapsed! + 50));
}

async function toNews(page: Page, query = '', soundOn = false) {
  await page.clock.install();
  await page.goto(`/?t=truth${query}`);
  if (soundOn) await page.mouse.click(5, 300); // sound starts with a returning player's first gesture
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(page.getByRole('heading', { name: 'The next morning', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: /^Call / }).click();
  await page.clock.runFor(10_000);
  await readNews(page).click();
  await expect(roll(page)).toBeVisible();
}

/** This morning, as it reads for the default run (Alex as the contact, R. Ellery still here, Intake 15 departed). */
const morning = [
  'Northgate Services reports a cyber security incident.',
  'Calls to emergency services are not affected, says your phone network.',
  'Colesworths confirms rewards data was accessed.',
  'Harbour Bank: "Your money is safe."',
  'Northgate Hospital postpones planned procedures.',
  'Some traffic signals are not working.',
  'Northgate Fuel: cash only.',
  'Calls to Alex are not connecting.',
  'Northgate Radio is off air.',
  'Officials cannot confirm they still control their own systems.',
  'Keep cash at home. Fill containers with water now.',
  'Northgate Water: do not drink tap water until further notice.',
  'Three dead after traffic signals fail on Harbour Road.',
  'Harbour Bank now says balances cannot be confirmed.',
  'Thousands of Harbour Bank accounts show no owner.',
  'Northgate Pharmacy cannot match prescriptions to patients.',
  'A patient at Northgate Hospital has died after their records could not be found.',
  'Residents who cannot prove who they are are asked to register at Northgate Services.',
  'Northgate Services has received 4,000 applications since 07:00.',
  "Do not trust calls or messages from family members' numbers.",
  'Families of Intake 13 have had no contact since departure.',
  'R. Ellery stayed. Someone is feeding the bees.',
  'The same outages are reported in every town Northgate Today can reach.',
  'Northgate Services: Some features are temporarily unavailable. Your responses have been saved.',
  'Northgate Today is going off air.',
];
/** The headlines every run has. */
const always = morning.filter(h => !/Alex|Ellery/.test(h));

test('the night is the run itself, then one timeline from 07:40 to 10:20 that gets worse, with two alerts where they break in', async ({ page }) => {
  await toNews(page);
  expect(await night(page)).toEqual([
    'Intake 15 left at 05:40 with 29 aboard.',
    'One seat was left empty. It was reserved for a coordinator.',
    'A coordinator named Sam approved the bed list.',
    'Two children were not on the transport list.',
  ]);
  expect(await today(page)).toEqual(morning);
  const kickers = await roll(page).locator('.overnight .kicker').allTextContents();
  expect(kickers[0]).toBe('05:40 · Transport');
  expect(kickers[2]).toBe('Last night · Services');
  const times = (await roll(page).locator('.this-morning .kicker').allTextContents()).map(k => k.slice(0, 5));
  expect(times[0]).toBe('07:40');
  expect(times[times.length - 1]).toBe('10:20');
  expect(times).toEqual([...times].sort()); // in time order
  // Lines under some headlines.
  await expect(roll(page).locator('.this-morning li', { hasText: 'cyber security incident' })).toContainText('Candidate records were accessed.');
  await expect(roll(page).locator('.this-morning li', { hasText: 'balances cannot be confirmed' })).toContainText('Its statement at 08:03 has been withdrawn.');
  await expect(roll(page).locator('.this-morning li', { hasText: 'going off air' })).toContainText('Last updated 10:20.');
  // The alerts stand in the timeline: the first after 08:41, the second after 10:02.
  const order = await roll(page).locator('.this-morning .timeline > li').evaluateAll(lis => lis.map(li => li.querySelector('[data-alert]')?.getAttribute('data-alert') ?? li.querySelector('.kicker')!.textContent!.slice(0, 5)));
  expect(order.indexOf('travel')).toBe(order.indexOf('08:41') + 1);
  expect(order.indexOf('signature')).toBe(order.indexOf('10:02') + 1);
  await expect(alert(page, 'travel')).toHaveText(/Northgate emergency alert · 08:52\s*Do not travel. Remain where you are.\s*Call emergency services only if a life is at risk. Calls may not connect./);
  await expect(alert(page, 'signature')).toHaveText(/Alert for Sam · 10:07\s*Your signature appears on a record filed at 06:13\.\s*If this was not you, there is no one to report it to\./);
  // The advert, timed after the outlet went off air, ends with the last line's words.
  await expect(roll(page).locator('.advert')).toContainText('Advertisement · Updated 11:40');
  await expect(roll(page).locator('.advert .ad-open')).toHaveText('Intake 16 applications are now open.');
  // Folded in or dropped from phase 6e.
  await expect(roll(page)).not.toContainText('Also this morning');
  await expect(roll(page)).not.toContainText('Northgate Schools');
  await expect(roll(page).locator('.dateline')).toHaveText(/ · This morning · Updated as it happens$/);
});

for (const [query, has, hasNot, signature] of [
  ['&ending=unapplied', ['Intake 15 did not leave. 30 applicants spent the night in the registration hall.', 'R. Ellery stayed. Someone is feeding the bees.'],
    ['Intake 15 left at 05:40', 'One seat was left empty'], 'Your signature appears on a separate allocation record filed at 06:13.'],
  ['&ending=released', ["R. Ellery was given a coordinator's seat.", 'Intake 15 left at 05:40 with 30 aboard.'], ['R. Ellery stayed', 'One seat was left empty'], null],
  ['&ending=exchange-ellery', ["R. Ellery was given a coordinator's seat."], ['R. Ellery stayed'], null],
  ['&ending=exchange', ["K. Mbeki was given a coordinator's seat.", 'R. Ellery stayed. Someone is feeding the bees.'], ['One seat was left empty'], null],
  ['&chose=okonkwo', ['A coordinator named Sam approved the bed list.'], ['Two children were not on the transport list.'], null],
  ['&chose=neither', ['Two children were not on the transport list.'], [], null],
  ['&ending=withdraw-application', ['Intake 15 left at 05:40 with 29 aboard.'], ['approved the bed list', 'coordinator\'s seat', 'One seat was left empty'], null],
] as const) {
  test(`the news follows the run: ${query}`, async ({ page }) => {
    await toNews(page, query);
    const lines = await news(page);
    for (const h of has) expect(lines).toContain(h);
    for (const h of hasNot) expect(lines.some(l => l.includes(h))).toBe(false);
    for (const h of always) expect(lines).toContain(h);
    await expect(alert(page, 'signature').locator('.alert-title')).toHaveText(signature ?? 'Your signature appears on a record filed at 06:13.');
    const applications = roll(page).locator('.this-morning li', { hasText: '4,000 applications' });
    if (query.includes('unapplied')) await expect(applications).toContainText('The registration hall is full.');
    else await expect(applications).not.toContainText('full');
  });
}

test('no first name: the coordinator and the alert are 0418', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?t=credits');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  await page.evaluate(([k, val]) => { localStorage.setItem(k, val); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify({ ...v, name: '' })]);
  await page.goto('/');
  await page.getByRole('button', { name: /^Call / }).click();
  await page.clock.runFor(10_000);
  await readNews(page).click();
  expect(await news(page)).toContain('Coordinator 0418 approved the bed list.');
  await expect(alert(page, 'signature').locator('.alert-head')).toHaveText('Alert for Coordinator 0418 · 10:07');
});

test('the name is in the night once and in the alert once, escaped, and never in Send this to Tom', async ({ page }) => {
  await toNews(page);
  expect((await news(page)).filter(l => l.includes('Sam'))).toHaveLength(1);
  await expect(alert(page, 'signature').locator('.alert-head')).toHaveText('Alert for Sam · 10:07');
  await page.keyboard.press('Escape');
  await page.getByText('See what it says').click();
  await expect(page.locator('#share-text')).not.toContainText('Sam');
  await expect(page.locator('#share-text')).not.toContainText('feeding the bees');
  // Player-entered text is escaped in the alert.
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  await page.evaluate(([k, val]) => { localStorage.setItem(k, val); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify({ ...v, name: '<b>Jo</b>' })]);
  await page.goto('/');
  await expect(page.locator('#credits [data-alert="signature"] .alert-head')).toHaveText('Alert for <b>Jo</b> · 10:07');
  await expect(page.locator('#credits [data-alert="signature"] b')).toHaveCount(0);
});

test('sound on: each alert is announced, sounds its tone over the song, and the song comes back quieter, then very quiet', async ({ page }) => {
  await toNews(page, '', true);
  await expect.poll(async () => (await sound(page)).song).toBe('playing');
  expect((await sound(page)).songLevel).toBe(1);
  const c = await cues(page);
  expect(c.alerts.travel).toBeGreaterThan(15_000);
  expect(c.alerts.signature).toBeGreaterThan(c.alerts.travel);
  expect(c.alerts.signature + 4000).toBeLessThan(c.fadeFrom);
  await expect(live(page)).toHaveText('');
  // Alert 1: announced, the tone, the song cut, then back quieter.
  await runTo(page, c.alerts.travel);
  await expect(live(page)).toHaveText(/Northgate emergency alert · 08:52 Do not travel. Remain where you are./);
  await expect(alert(page, 'travel')).toHaveClass(/breaking/);
  expect((await sound(page)).played.filter(p => p === 'alert')).toHaveLength(1);
  expect((await sound(page)).songLevel).toBe(0);
  await runTo(page, c.alerts.travel + 4600);
  await expect.poll(async () => (await sound(page)).songLevel).toBe(0.45);
  // Alert 2, addressed to the player: the song comes back very quiet.
  await runTo(page, c.alerts.signature);
  await expect(live(page)).toHaveText(/Alert for Sam · 10:07 Your signature appears on a record filed at 06:13\./);
  expect((await sound(page)).played.filter(p => p === 'alert')).toHaveLength(2);
  expect((await sound(page)).songLevel).toBe(0);
  await runTo(page, c.alerts.signature + 4600);
  await expect.poll(async () => (await sound(page)).songLevel).toBe(0.15);
  // Then it fades out under the advert, and the last line is in silence.
  await runTo(page, 150_000);
  await expect(roll(page)).toHaveCount(0);
  expect((await sound(page)).song).toBe('stopped');
  await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
});

test('sound off: the alerts are still on screen and announced, with no tone', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aptitude-pending:sound', 'off'));
  await toNews(page);
  const c = await cues(page);
  await runTo(page, c.alerts.travel);
  await expect(live(page)).toHaveText(/Do not travel/);
  await runTo(page, c.alerts.signature);
  await expect(live(page)).toHaveText(/Alert for Sam · 10:07/);
  expect((await sound(page)).played).not.toContain('alert');
  expect((await sound(page)).song).toBe('none');
});

test('no Pause, Lyrics or Apply in the bar: only Close, which (like Esc) lands on the last line, by keyboard', async ({ page }) => {
  await toNews(page, '', true);
  await expect(roll(page).getByRole('button')).toHaveCount(1);
  await expect(close(page)).toBeVisible();
  await expect(roll(page).getByText('Lyrics')).toHaveCount(0);
  await expect(roll(page)).not.toContainText('Pause');
  await expect(roll(page)).not.toContainText('Apply for Intake 16');
  await expect(roll(page).locator('.roll-bar')).toContainText('Now playing: Your Responses Have Been Saved');
  await runTo(page, 5000);
  await page.keyboard.press('Tab');
  await expect(close(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(roll(page)).toHaveCount(0);
  expect((await sound(page)).song).toBe('stopped');
  await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
  await expect(page.locator('#last-line')).toHaveText('Intake 16 applications are now open.');
  // Again, ended with Esc.
  await page.getByRole('button', { name: 'Read Northgate Today again' }).click();
  await expect(roll(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
});

test('the order: the top story, this morning, Earlier: overnight with the passenger list as one line, then the advert', async ({ page }) => {
  await toNews(page);
  const blocks = await roll(page).locator('.roll-list > section').evaluateAll(els => els.map(e => e.className));
  expect(blocks.map(c => c.split(' ').find(k => ['top-story', 'this-morning', 'overnight', 'advert'].includes(k)))).toEqual(['top-story', 'this-morning', 'overnight', 'advert']);
  const top = roll(page).locator('.top-story');
  await expect(top).toContainText('Top story');
  await expect(top.getByRole('heading')).toHaveText('Cyber attacks hit Northgate.');
  await expect(top).toContainText('Harbour Bank, Northgate Hospital, Northgate Water and the phone networks. No one has claimed responsibility.');
  await expect(roll(page).locator('.overnight h3')).toHaveText('Earlier: overnight');
  await expect(roll(page).locator('.this-morning li', { hasText: '08:41' })).toHaveText(/08:41 · Northgate\s*Officials cannot confirm they still control their own systems\.$/);
  // The passenger list is one line in the moving news; on the page afterwards it opens to every name.
  await expect(roll(page).locator('.overnight .passengers')).toHaveText('Intake 15 passenger list · 29 aboard');
  await expect(roll(page).locator('.passengers li')).toHaveCount(0);
  await page.keyboard.press('Escape');
  const list = page.locator('#credits details.passengers');
  await expect(list).not.toHaveAttribute('open');
  await expect(list.locator('summary')).toHaveText('Intake 15 passenger list · 29 aboard');
  await list.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(list.locator('li')).toHaveCount(30);
  // The lyrics are on the page now, beside the song's credit.
  const lyrics = page.locator('#credits .made-by details.lyrics');
  await expect(lyrics.locator('xpath=..')).toContainText('Your Responses Have Been Saved');
  await lyrics.locator('summary').click();
  await expect(lyrics.locator('.lyrics-text')).toBeVisible();
});

for (const [w, h] of [[1280, 900], [390, 844]]) {
  test(`the top story is on screen at the first frame (${w}×${h})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await toNews(page);
    await expect(roll(page).locator('.top-title')).toBeInViewport();
    const title = await roll(page).locator('.top-title').boundingBox();
    const bar = await roll(page).locator('.roll-bar').boundingBox();
    expect(title!.y).toBeLessThan(bar!.y + bar!.height + 120);
  });
}

test('Unapplied: the passenger line reads 30 remained', async ({ page }) => {
  await toNews(page, '&ending=unapplied');
  await expect(roll(page).locator('.overnight .passengers')).toHaveText('Intake 15 passenger list · 30 remained');
  await page.keyboard.press('Escape');
  await page.locator('#credits details.passengers summary').click();
  await expect(page.locator('#credits details.passengers li').first()).toHaveText(/ · remained$/);
});

test('under reduced motion nothing flashes or moves, and the tone still sounds with sound on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toNews(page, '', true);
  await expect(roll(page)).toHaveClass(/still/);
  const c = await cues(page);
  await runTo(page, c.alerts.travel);
  await expect(live(page)).toHaveText(/Do not travel/);
  expect((await sound(page)).played).toContain('alert');
  await expect(alert(page, 'travel')).toHaveCSS('animation-name', 'none');
  expect(await page.evaluate(() => document.getAnimations().filter(a => (a.effect as KeyframeEffect | null)?.target?.closest?.('#roll')).length)).toBe(0);
});

test('a reload during the bulletin shows the still list, alerts included, with Read Northgate Today again', async ({ page }) => {
  await toNews(page);
  await runTo(page, 20_000);
  await page.goto('/');
  await expect(roll(page)).toHaveCount(0);
  await expect(page.locator('#credits-title')).toHaveText('Northgate Today');
  await expect(page.locator('#credits .top-title')).toHaveText('Cyber attacks hit Northgate.');
  await expect(page.locator('#credits .overnight .headline').first()).toHaveText('Intake 15 left at 05:40 with 29 aboard.');
  await expect(page.locator('#credits [data-alert="travel"]')).toContainText('Do not travel. Remain where you are.');
  await expect(page.locator('#credits [data-alert="signature"]')).toContainText('Your signature appears on a record filed at 06:13.');
  await expect(page.locator('#credits .advert')).toContainText('Northgate Services is hiring.');
  await page.getByRole('button', { name: 'Read Northgate Today again' }).click();
  await expect(roll(page)).toBeVisible();
});

test('on a phone (390×844) the bar is one short row and the headlines and alerts read, during and after', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toNews(page, '', true);
  await expect(close(page)).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const bar = await roll(page).locator('.roll-bar').boundingBox();
  expect(bar!.height).toBeLessThan(100);
  const [title, btn] = [await roll(page).locator('#roll-title').boundingBox(), await close(page).boundingBox()];
  expect(Math.abs(title!.y - btn!.y)).toBeLessThan(30); // on one row
  const box = await alert(page, 'travel').boundingBox();
  expect(box!.width).toBeLessThanOrEqual(390);
  await close(page).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const still = await page.locator('#credits [data-alert="signature"]').boundingBox();
  expect(still!.x).toBeGreaterThanOrEqual(0);
  expect(still!.x + still!.width).toBeLessThanOrEqual(390);
});

// Phase 6g: the handoff. The call no longer opens the news; the button, the Breaking toast and the bell's item each do.
async function toButton(page: Page) {
  await page.clock.install();
  await page.goto('/?t=credits');
  await page.getByRole('button', { name: /^Call / }).click();
  await page.clock.runFor(10_000);
  await expect(readNews(page)).toBeFocused();
  await expect(roll(page)).toHaveCount(0);
}

test('the Breaking toast opens the news, by keyboard', async ({ page }) => {
  await toButton(page);
  const toast = page.locator('#toasts .toast', { hasText: 'Northgate Today · Breaking' });
  await expect(toast).toContainText('Cyber attacks hit Harbour Bank, Northgate Hospital and the phone networks.');
  await toast.getByRole('button', { name: 'Read Northgate Today' }).focus();
  await page.keyboard.press('Enter');
  await expect(roll(page)).toBeVisible();
  await expect(roll(page)).toBeFocused();
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
});

test('the bell keeps Breaking (unread) and its item opens the news, by keyboard', async ({ page }) => {
  await toButton(page);
  await page.clock.runFor(10_000); // the toast has gone
  await expect(page.locator('#toasts .toast', { hasText: 'Breaking' })).toHaveCount(0);
  await expect(page.locator('#bell')).toHaveAccessibleName(/1 unread/);
  await page.locator('#bell').focus();
  await page.keyboard.press('Enter');
  const item = page.locator('#bell-panel').getByRole('button', { name: 'Northgate Today · Breaking' });
  await expect(page.locator('#bell-panel li', { hasText: 'Northgate Today · Breaking' })).toContainText('Cyber attacks hit Harbour Bank, Northgate Hospital and the phone networks.');
  await item.focus();
  await page.keyboard.press('Enter');
  await expect(roll(page)).toBeVisible();
  await expect(page.locator('#bell-panel')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#self-record-title')).toBeFocused(); // v3: the record of the candidate comes first, then the last line
  // The bell's item still opens it afterwards, without recording anything new.
  await page.locator('#bell').click();
  await page.locator('#bell-panel').getByRole('button', { name: 'Northgate Today · Breaking' }).click();
  await expect(roll(page)).toBeVisible();
  await page.keyboard.press('Escape');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  expect(v.events.filter((e: { type: string }) => e.type === 'credits')).toHaveLength(1);
});

test('a reload during the news shows the still page with the button reading Read Northgate Today again', async ({ page }) => {
  await toButton(page);
  await page.goto('/');
  await expect(readNews(page)).toBeVisible();
  await readNews(page).click();
  await page.clock.runFor(30_000);
  await page.goto('/');
  await expect(roll(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Read Northgate Today again' })).toBeVisible();
  await expect(page.locator('#last-line')).toBeVisible();
});

test('the news holds still for 3 seconds before it scrolls, and the song starts at once', async ({ page }) => {
  await toNews(page, '', true);
  await expect.poll(async () => (await sound(page)).song).toBe('playing');
  const at = (ms: number) => page.evaluate(t => {
    const a = document.getAnimations().find(x => (x.effect as KeyframeEffect | null)?.target instanceof Element && ((x.effect as KeyframeEffect).target as Element).matches('#roll .roll-track'))!;
    a.currentTime = t;
    return { y: new DOMMatrix(getComputedStyle((a.effect as KeyframeEffect).target as Element).transform).m42, delay: a.effect!.getTiming().delay, end: a.effect!.getComputedTiming().endTime };
  }, ms);
  const still = await at(2900);
  expect(still.delay).toBe(3000);
  expect(still.end).toBe(150_000); // the bulletin is still 2½ minutes
  expect(still.y).toBe(0);
  expect((await at(5000)).y).toBeLessThan(0);
  // The alerts break in after the hold, as before.
  expect((await cues(page)).alerts.travel).toBeGreaterThan(3000);
});
