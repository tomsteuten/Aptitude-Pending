import { test, expect, type Page } from '@playwright/test';
import { throughTheEnding } from './ending';

// v2 phase 5: Send this to Tom, the playtest run summary on the next morning. Wording in docs/stage-4.md#phase-5-send-this-to-tom.
const key = 'aptitude-pending:v37';
const box = (page: Page) => page.locator('#share');
const status = (page: Page) => page.locator('#share-status');
const summaryText = (page: Page) => page.locator('#share-text').textContent();

/** A fresh run through the truth (first name Sam, contact Alex, typed signature "Test"), then on to the next morning. */
async function toMorning(page: Page, query = '') {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/?t=truth${query}`);
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(page.getByRole('heading', { name: 'The next morning', level: 1 })).toBeVisible();
  await throughTheEnding(page);
}
/** Replaces the share sheet and the clipboard with stand-ins that record what they were given. */
async function stub(page: Page, o: { share?: 'ok' | 'abort' | 'none'; copy?: boolean }) {
  await page.addInitScript(({ share, copy }) => {
    const w = window as unknown as { shared: unknown[]; copied: string[] };
    w.shared = []; w.copied = [];
    const nav = navigator as unknown as Record<string, unknown>;
    if (share === 'none') Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    else Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: unknown) => {
      w.shared.push(d);
      if (share === 'abort') throw new DOMException('Share canceled', 'AbortError');
    } });
    Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => {
      if (!copy) throw new DOMException('Denied', 'NotAllowedError');
      w.copied.push(t);
    } } });
    void nav;
  }, { share: o.share ?? 'ok', copy: o.copy ?? true });
}

test('the next morning offers Send this to Tom, which opens the share sheet with the run summary (keyboard)', async ({ page }) => {
  await stub(page, { share: 'ok' });
  await toMorning(page);
  await expect(box(page).getByRole('heading', { name: 'Playtest' })).toBeVisible();
  await expect(box(page)).toContainText('It never includes anything you typed, such as names. Nothing is sent unless you send it.');
  // Nothing is sent until the player asks.
  expect(await page.evaluate(() => (window as unknown as { shared: unknown[] }).shared.length)).toBe(0);
  await page.getByRole('button', { name: 'Send this to Tom' }).focus();
  await page.keyboard.press('Enter');
  await expect(status(page)).toHaveText('Shared. Thank you.');
  const [shared] = await page.evaluate(() => (window as unknown as { shared: { title: string; text: string }[] }).shared);
  expect(shared.title).toBe('Aptitude Pending: my run');
  const text = shared.text;
  expect(text).toMatch(/^Aptitude Pending · v3 \d+\.\d+\.\d+ · /);
  expect(text).toContain('Ending: Coordinator, seat kept');
  expect(text).toContain('Time on each screen');
  for (const screen of ['About you', 'Item 01 Choice of applicant', 'Bed allocation', 'Departure', 'The truth', 'The next morning']) expect(text).toMatch(new RegExp(`^${screen} \\d+:\\d\\d$`, 'm'));
  expect(text).toContain('Item 01 Choice of applicant: M. Haddad (recorded: J. Okonkwo)');
  expect(text).toContain('Item 04 Pattern completion: Option C (recorded: one figure fewer)');
  expect(text).toContain('contact is a friend');
  expect(text).toContain('Offer: accepted');
  expect(text).toContain('Departure: confirmed the final allocation');
  expect(text).toContain('The truth: opened');
  // Never anything typed: not the name, the contact's name, the signature or the time zone.
  for (const typed of ['Sam', 'Alex', 'Test', Intl.DateTimeFormat().resolvedOptions().timeZone]) expect(text).not.toContain(typed);
  // The preview shows exactly what was sent.
  expect(await summaryText(page)).toBe(text);
});

test('with no share sheet the summary is copied', async ({ page }) => {
  await stub(page, { share: 'none' });
  await toMorning(page);
  await page.getByRole('button', { name: 'Send this to Tom' }).click();
  await expect(status(page)).toHaveText('Copied. Paste it into a message to Tom.');
  const copied = await page.evaluate(() => (window as unknown as { copied: string[] }).copied);
  expect(copied[0]).toContain('Ending: Coordinator, seat kept');
});

test('a cancelled share sheet sends nothing and can be tried again', async ({ page }) => {
  await stub(page, { share: 'abort' });
  await toMorning(page);
  await page.getByRole('button', { name: 'Send this to Tom' }).click();
  await expect(status(page)).toHaveText('Not sent. You can try again.');
  expect(await page.evaluate(() => (window as unknown as { copied: string[] }).copied.length)).toBe(0);
});

test('where copying is refused, the summary opens for the player to copy', async ({ page }) => {
  await stub(page, { share: 'none', copy: false });
  await toMorning(page);
  await expect(page.locator('#share-preview')).not.toHaveAttribute('open');
  await page.getByRole('button', { name: 'Send this to Tom' }).click();
  await expect(status(page)).toHaveText('This browser could not copy it. Select the summary below and copy it.');
  await expect(page.locator('#share-preview')).toHaveAttribute('open');
  await expect(page.locator('#share-text')).toBeFocused();
});

test('the summary follows the ending: a withdrawal during the application, and an exchange', async ({ page }) => {
  await stub(page, { share: 'none' });
  await toMorning(page, '&ending=withdraw-application&at=criterion');
  let text = (await summaryText(page))!;
  expect(text).toContain('Ending: Withdrew during the application');
  expect(text).toContain('Offer: not reached');
  expect(text).toContain('Withdrew: once · resumed 0 times');
  expect(text).not.toContain('Assignment 2');
  expect(text).not.toContain('Item 02 Allocation criterion:');
  expect(text).toMatch(/^Item 02 Allocation criterion \d+:\d\d$/m);
  await toMorning(page, '&ending=exchange');
  text = (await summaryText(page))!;
  expect(text).toContain('Ending: Exchange (gave their place)');
  expect(text).toContain('Departure: gave bed C-30 to K. Mbeki');
});

test('time on each screen leaves out time away, and adds up repeat visits', async ({ page }) => {
  await page.goto('/');
  const text = await page.evaluate(async () => {
    const { runSummary } = await import('/Aptitude-Pending/src/summary.ts');
    const { initial } = await import('/Aptitude-Pending/src/state.ts');
    const t0 = new Date(2026, 10, 28, 21, 14).getTime(), s = (n: number) => t0 + n * 1000;
    const st = initial(t0);
    st.screen = 'about';
    st.events = [{ type: 'started', at: s(42), zone: 'X' }, { type: 'away', at: s(100), duration: 30_000 }] as typeof st.events;
    st.visits = [['posting', t0], ['about', s(42)], ['withdrawn', s(150)], ['about', s(160)]];
    return runSummary(st, s(170), '0.36.0 · test');
  });
  expect(text).toContain('Job posting 0:42');
  // About you: 42 s → 150 s less 30 s away, plus 160 s → 170 s.
  expect(text).toContain('About you 1:28');
  expect(text).toContain('Application withdrawn 0:10');
  expect(text).toContain('Started 21:14 · 2:08 in all · away once (0:30)');
});

test('the box survives a reload and fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await stub(page, { share: 'none' });
  await toMorning(page);
  await page.goto('/'); // a reload, without the playtest switch
  await expect(page.getByRole('heading', { name: 'The next morning', level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send this to Tom' })).toBeVisible();
  await page.getByText('See what it says').click();
  await expect(page.locator('#share-text')).toContainText('Time on each screen');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('a save with broken screen visits starts fresh', async ({ page }) => {
  await page.goto('/?t=epilogue');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  for (const visits of [[], [['nowhere', Date.now()]], [['posting', Date.now()], ['about', Date.now() - 60_000]], 'x']) {
    await page.goto('/');
    await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify({ ...v, visits })]);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Allocation coordinator (temporary)');
  }
  await page.goto('/');
  await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(v)]);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The next morning');
});
