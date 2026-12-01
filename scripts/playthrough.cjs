#!/usr/bin/env node
/**
 * Plays the DEPLOYED game end to end and saves a numbered full-page screenshot of every screen,
 * with a one-line caption file beside each one. Not part of the test suite.
 *
 *   node scripts/playthrough.cjs [outDir] [--only=<run>[,<run>]] [--viewport=desktop|phone] [--url=<base url>]
 *
 * Runs (each is a fresh browser context, so a fresh save):
 *   coordinator  accept Stage 1, confirm the final allocation          (the player keeps bed C-30)
 *   exchange     accept Stage 1, give the place to R. Ellery
 *   unapplied    accept Stage 1, submit a drawn response (the freeze)
 *   withdraw     accept Stage 1, withdraw at Departure
 *   declined     DECLINE Stage 1, then play on to the final allocation and confirm it
 * Viewports: desktop 1280x900, phone 390x844.
 *
 * Output: one flat folder, files named  <run>-<viewport>-<NNN>.png  and  <run>-<viewport>-<NNN>.txt  (the caption).
 * A caption states only what the player did and the screen's own heading, e.g. "Clicked Accept · Offer of position".
 * Time: every context starts at Sat 28 Nov 2026 19:30 (Europe/London) on page.clock; the clock then runs forward on its own
 * and is fast-forwarded where the game waits (an applicant typing, the Unapplied freeze).
 * The screenshots are not for committing: the default output folder is outside the repository.
 */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const args = process.argv.slice(2);
const flag = (name) => (args.find((a) => a.startsWith(`--${name}=`)) || '').split('=')[1];
const OUT = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(os.tmpdir(), 'aptitude-pending-playthrough'));
const BASE = flag('url') || 'https://tomsteuten.github.io/Aptitude-Pending/';
const ONLY = flag('only') ? flag('only').split(',') : null;
const VIEWPORTS = { desktop: { width: 1280, height: 900 }, phone: { width: 390, height: 844 } };
const ONLY_VP = flag('viewport') ? flag('viewport').split(',') : Object.keys(VIEWPORTS);
const START = '2026-11-28T19:30:00Z'; // 19:30 local in Europe/London in November

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------------------------------------------
// Screenshot + caption
// ---------------------------------------------------------------------------------------------------------------
/** The screen's own heading: the first heading in the main column. */
const headingOf = (page) => page.evaluate(() => (document.querySelector('main h1, main h2')?.innerText || '').replace(/\s+/g, ' ').trim());

function recorder(page, run, vp, errors) {
  let n = 0;
  /** Full-page screenshot of the screen as it is now. The caption is the player's action, then the screen's heading. */
  async function snap(action, { wait = 450 } = {}) {
    await sleep(wait);
    // A full-page capture from a scrolled page leaves the sticky header in the middle of it: start from the top.
    await page.evaluate(() => window.scrollTo(0, 0));
    // Lazy images far below the fold never load on their own: load them all, then wait (briefly) for fonts and pictures.
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
      const done = Promise.all([document.fonts.ready, ...[...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))]);
      await Promise.race([done, new Promise((r) => setTimeout(r, 6000))]);
    });
    await sleep(60);
    const heading = await headingOf(page);
    const caption = `${action} · ${heading || 'No heading'}`;
    n += 1;
    const id = `${run}-${vp}-${String(n).padStart(3, '0')}`;
    await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true });
    fs.writeFileSync(path.join(OUT, `${id}.txt`), caption + '\n');
    process.stdout.write(`  ${id}  ${caption}\n`);
  }
  return { snap, count: () => n, errors };
}

// ---------------------------------------------------------------------------------------------------------------
// Small helpers over the page
// ---------------------------------------------------------------------------------------------------------------
const button = (page, name, exact = false) => page.getByRole('button', { name, exact });
const h1 = (page, name) => page.getByRole('heading', { name, level: 1 }).waitFor({ state: 'visible', timeout: 15000 });
async function press(page, name, exact = false) {
  const b = button(page, name, exact);
  await b.first().scrollIntoViewIfNeeded();
  await b.first().click();
}
/** Draw a short scribble on an SVG pad (signature or response). */
async function scribble(page, selector) {
  const pad = page.locator(selector);
  await pad.scrollIntoViewIfNeeded();
  const box = await pad.boundingBox();
  const pts = [[0.12, 0.62], [0.22, 0.3], [0.32, 0.7], [0.42, 0.34], [0.52, 0.68], [0.64, 0.4], [0.76, 0.62], [0.88, 0.35]];
  await page.mouse.move(box.x + box.width * pts[0][0], box.y + box.height * pts[0][1]);
  await page.mouse.down();
  for (const [x, y] of pts.slice(1)) await page.mouse.move(box.x + box.width * x, box.y + box.height * y, { steps: 5 });
  await page.mouse.up();
}
const radioIn = (page, group, option) => page.getByRole('group', { name: group }).getByRole('radio', { name: option });
const hasCard = (page) => page.locator('#dep-card').count();

// ---------------------------------------------------------------------------------------------------------------
// Stage 1: the application
// ---------------------------------------------------------------------------------------------------------------
async function stage1(page, rec, decline) {
  const { snap } = rec;
  await page.goto(BASE);
  await h1(page, /./);
  await snap('Opened the game');

  await press(page, 'Start application');
  await h1(page, 'About you');
  await snap('Clicked Start application');
  await page.getByLabel('First name').fill('Sam');
  await radioIn(page, 'Can you relocate at short notice?', 'Yes').check();
  await radioIn(page, 'How many dependants would relocate with you?', 'None').check();
  await radioIn(page, 'How would you describe your health?', 'Good').check();
  await scribble(page, '#pad');
  await snap('Typed a first name, selected Yes, None and Good, drew a signature');
  await press(page, 'Continue');

  await h1(page, /./);
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await snap('Selected Find another chair');
  await press(page, 'Begin items');

  const item = async (option, caption = `Selected ${option}`, opts = {}) => {
    await page.getByRole('radio', { name: option, exact: true }).check();
    await snap(caption, opts);
    await press(page, 'Submit response');
  };
  await item('Immediately');
  await item('Offer to help with their work');
  await item('M. Haddad');

  await h1(page, 'Response recorded');
  await snap('Clicked Submit response', { wait: 2200 });
  await press(page, 'Continue');

  await item('4');
  await item('Order of application');
  for (const id of ['m1', 'style', 'm2', 'm3']) {
    if (id === 'style') { await item('By clear rules I can follow'); continue; }
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await snap('Selected Option C');
    await press(page, 'Submit response');
    if (id === 'm2') {
      await h1(page, 'Response recorded');
      await snap('Clicked Submit response', { wait: 2200 });
      await press(page, 'Continue');
    }
  }

  await h1(page, 'Application status');
  await snap('Clicked Submit response');
  await press(page, 'Continue');

  await h1(page, /./);
  await snap('Clicked Continue');
  if (decline) {
    await press(page, 'Decline');
    await h1(page, 'Application returned');
    await snap('Clicked Decline', { wait: 900 });
  } else {
    await press(page, 'Accept');
    await h1(page, 'Your first assignment');
    await snap('Clicked Accept');
    await press(page, 'Confirm ranking');
    await page.locator('#confirmed').waitFor();
    await snap('Clicked Confirm ranking', { wait: 900 });
  }
  if (await hasCard(page)) {
    await press(page, 'Continue', true);
    await page.locator('#cliffhanger').waitFor();
    await snap('Clicked Continue');
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Stage 2: the allocation
// ---------------------------------------------------------------------------------------------------------------
async function stage2(page, rec) {
  const { snap } = rec;
  await press(page, 'Begin Assignment 2');
  await h1(page, 'Intake 15 orientation');
  await snap('Clicked Begin Assignment 2');
  await press(page, 'Begin');

  await h1(page, 'Messages');
  await snap('Clicked Begin');
  await page.clock.fastForward(8000);
  await page.locator('.mail').first().getByRole('button', { name: 'I chose you' }).click();
  await sleep(300);
  await page.clock.fastForward(8000); // the applicant types, then answers back
  await snap('Waited 8 seconds, clicked I chose you, waited 8 seconds');
  await page.locator('.mail').nth(1).getByRole('button', { name: "I didn't choose you" }).click();
  await sleep(300);
  await page.clock.fastForward(8000);
  await snap("Clicked I didn't choose you, waited 8 seconds");
  // Continue; if a reply is still being typed, the first press delivers it.
  await press(page, 'Continue →', true);
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await press(page, 'Continue →', true);

  await h1(page, 'Transport timetable');
  await snap('Clicked Continue →');
  await press(page, 'Continue to allocation');

  await h1(page, 'Bed allocation');
  await snap('Clicked Continue to allocation');
  await press(page, /Auto-allocate/);
  await snap('Clicked Auto-allocate by criterion: Order of application');
  await press(page, 'Submit allocation');
  await sleep(300);
  await snap('Clicked Submit allocation');
  await press(page, 'Approve allocation');
  await sleep(1200);
  await snap('Clicked Approve allocation', { wait: 1000 });
  const go = button(page, 'Continue', true);
  if (await go.count()) await go.click();
  await page.getByText('Assignment 3 begins now.').waitFor();
  await snap('Clicked Continue');
}

// ---------------------------------------------------------------------------------------------------------------
// Stage 3: the night shift
// ---------------------------------------------------------------------------------------------------------------
async function stage3(page, rec) {
  const { snap } = rec;
  await press(page, 'Begin Assignment 3');
  await h1(page, 'Night shift');
  await snap('Clicked Begin Assignment 3');
  await press(page, 'Begin');

  await h1(page, 'Coordinator records');
  await snap('Clicked Begin');
  for (const n of ['0291', '0347', '0402']) await page.getByRole('article', { name: new RegExp(`^Candidate ${n}`) }).getByRole('button', { name: 'Open record' }).click();
  await snap('Clicked Open record on each of the three records');
  await press(page, 'Continue to record check');

  await h1(page, "Confirm accuracy of Candidate 0291's record");
  await snap('Clicked Continue to record check');
  await press(page, 'Do not confirm');
  await sleep(300);
  await snap('Clicked Do not confirm');
  await press(page, 'Continue →', true);

  if (await hasCard(page)) {
    await snap('Clicked Continue →');
    await press(page, 'Continue', true);
  }
  await page.getByText('Missed call · R. Ellery (0291)').waitFor();
  await snap('Clicked Continue', { wait: 800 });
  await press(page, 'Continue →', true);

  await h1(page, "Confirm accuracy of Candidate 0418's record");
  await snap('Clicked Continue →');
  await press(page, 'Do not confirm');
  await sleep(300);
  await snap('Clicked Do not confirm');
  await press(page, 'Continue', true);

  await page.getByRole('button', { name: 'Open final allocation' }).waitFor();
  await snap('Clicked Continue');
  await press(page, 'Open final allocation');
}

// ---------------------------------------------------------------------------------------------------------------
// Stage 4: the final allocation, the four endings, and the next morning
// ---------------------------------------------------------------------------------------------------------------
async function stage4(page, rec, ending) {
  const { snap } = rec;
  await h1(page, 'Final allocation');
  await snap('Clicked Open final allocation', { wait: 800 });

  if (ending === 'coordinator') {
    await press(page, 'Confirm final allocation');
    await page.locator('#outcome').waitFor();
    await snap('Clicked Confirm final allocation', { wait: 800 });
  } else if (ending === 'exchange') {
    await page.getByRole('radio', { name: 'R. Ellery (0291)' }).check();
    await snap('Selected R. Ellery (0291)');
    await press(page, 'Give my place and confirm');
    await page.locator('#outcome').waitFor();
    await snap('Clicked Give my place and confirm', { wait: 800 });
  } else if (ending === 'unapplied') {
    await scribble(page, '#response-pad');
    await snap('Drew a response');
    await press(page, 'Submit response');
    await page.locator('#outcome').waitFor();
    await snap('Clicked Submit response', { wait: 600 });
    await page.clock.fastForward(2500);
    await page.locator('#not-applied').waitFor();
    await snap('Waited 2.5 seconds', { wait: 800 });
  } else if (ending === 'withdraw') {
    await page.getByRole('listitem', { name: 'Withdraw your application' }).getByRole('button', { name: 'Withdraw application' }).click();
    await h1(page, 'Application withdrawn');
    await snap('Clicked Withdraw application', { wait: 800 });
  }

  await press(page, 'Continue →', true);
  await h1(page, 'The next morning');
  await snap('Clicked Continue →', { wait: 800 });
}

// ---------------------------------------------------------------------------------------------------------------
// Runs
// ---------------------------------------------------------------------------------------------------------------
const RUNS = {
  coordinator: { decline: false, ending: 'coordinator' },
  exchange: { decline: false, ending: 'exchange' },
  unapplied: { decline: false, ending: 'unapplied' },
  withdraw: { decline: false, ending: 'withdraw' },
  declined: { decline: true, ending: 'coordinator' },
};

async function play(browser, run, vp) {
  const spec = RUNS[run];
  const context = await browser.newContext({
    viewport: VIEWPORTS[vp], deviceScaleFactor: vp === 'phone' ? 2 : 1, locale: 'en-GB', timezoneId: 'Europe/London',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000); // fail fast, and keep the screen the run died on
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()}: ${r.url()}`); });
  await page.clock.install({ time: new Date(START) });
  const rec = recorder(page, run, vp, errors);
  console.log(`\n== ${run} / ${vp}`);
  try {
    await stage1(page, rec, spec.decline);
    await stage2(page, rec);
    await stage3(page, rec);
    await stage4(page, rec, spec.ending);
  } catch (e) {
    // Keep the screen the run died on, so the failure can be looked at.
    await rec.snap(`FAILED: ${String(e.message).split('\n')[0]}`, { wait: 100 }).catch(() => {});
    errors.push(`FAILED: ${e.message}`);
  }
  await context.close();
  if (errors.length) console.log(`  ! ${run}/${vp}: ${[...new Set(errors)].join(' | ')}`);
  return { run, vp, screens: rec.count(), errors };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const executablePath = process.env.CHROMIUM_PATH || ['/usr/bin/chromium', '/opt/pw-browsers/chromium'].find((p) => fs.existsSync(p));
  const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
  const runs = Object.keys(RUNS).filter((r) => !ONLY || ONLY.includes(r));
  const jobs = runs.flatMap((r) => ONLY_VP.map((v) => [r, v]));
  const results = [];
  // Two at a time (a desktop and a phone context), to be gentle on the site and the proxy.
  for (let i = 0; i < jobs.length; i += 2) results.push(...(await Promise.all(jobs.slice(i, i + 2).map(([r, v]) => play(browser, r, v)))));
  await browser.close();
  console.log(`\nSaved to ${OUT}`);
  for (const r of results) console.log(`  ${r.run.padEnd(12)} ${r.vp.padEnd(8)} ${String(r.screens).padStart(3)} screens${r.errors.length ? `   (${r.errors.length} problems)` : ''}`);
  if (results.some((r) => r.errors.some((e) => e.startsWith('FAILED')))) process.exitCode = 1;
})();
