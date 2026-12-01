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
function recorder(page, run, vp, errors) {
  let n = 0;
  const list = [];
  /** Take a full-page screenshot of the screen as it is now, with a one-line caption. */
  async function snap(caption, { wait = 450 } = {}) {
    await sleep(wait);
    // A full-page capture from a scrolled page leaves the sticky header in the middle of it: start from the top.
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(60);
    // Everything visible has loaded: web font, portraits, tiles.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : i.decode().catch(() => 0))));
    });
    n += 1;
    const id = `${run}-${vp}-${String(n).padStart(3, '0')}`;
    await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true });
    fs.writeFileSync(path.join(OUT, `${id}.txt`), caption.replace(/\s+/g, ' ').trim() + '\n');
    list.push(id);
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
async function scribble(page, selector, seed = 0) {
  const pad = page.locator(selector);
  await pad.scrollIntoViewIfNeeded();
  const box = await pad.boundingBox();
  const pts = [[0.12, 0.62], [0.22, 0.3], [0.32, 0.7], [0.42, 0.34], [0.52, 0.68], [0.64, 0.4], [0.76, 0.62], [0.88, 0.35]];
  await page.mouse.move(box.x + box.width * pts[0][0], box.y + box.height * (pts[0][1] + seed));
  await page.mouse.down();
  for (const [x, y] of pts.slice(1)) await page.mouse.move(box.x + box.width * x, box.y + box.height * (y + seed), { steps: 5 });
  await page.mouse.up();
}
/** The text of the first match, whitespace collapsed ('' if there is none). Reads the DOM at once; it never waits. */
const textOf = (page, selector) => page.evaluate((sel) => (document.querySelector(sel)?.innerText || '').replace(/\s+/g, ' ').trim(), selector);
/** "23:59 → 23:40" from the departure card in the click path, if it is on the page ('' if not). */
const moved = (page) => page.evaluate(() => {
  const card = document.querySelector('#dep-card');
  const from = card?.querySelector('del')?.textContent?.trim(), to = card?.querySelector('strong')?.textContent?.trim();
  return from && to ? `${from} → ${to}` : '';
});
/** The first `n` sentences of a text. */
const sentences = (text, n) => (text.match(/[^.!?]+[.!?]+(?:["”])?/g) || [text]).slice(0, n).join(' ').trim();
const radioIn = (page, group, option) => page.getByRole('group', { name: group }).getByRole('radio', { name: option });

// ---------------------------------------------------------------------------------------------------------------
// Stage 1: the application
// ---------------------------------------------------------------------------------------------------------------
async function stage1(page, rec, decline) {
  const { snap } = rec;
  await page.goto(BASE);
  await h1(page, /./);
  await snap('Stage 1 · Vacancy posting: the first screen, before anything is started.');

  await press(page, 'Start application');
  await h1(page, 'About you');
  await snap('Stage 1 · About you: the form as it first opens. Sound switches on with this click, and a toast says so.');
  await page.getByLabel('First name').fill('Sam');
  await radioIn(page, 'Can you relocate at short notice?', 'Yes').check();
  await radioIn(page, 'How many dependants would relocate with you?', 'None').check();
  await radioIn(page, 'How would you describe your health?', 'Good').check();
  await scribble(page, '#pad');
  await snap('Stage 1 · About you, filled in, with a drawn signature on the declaration.');
  await press(page, 'Continue');

  await h1(page, /./);
  await page.getByRole('radio', { name: 'Find another chair' }).check();
  await snap('Stage 1 · Example item (not scored): an answer chosen, and an example response from a previous candidate appears.');
  await press(page, 'Begin items');

  const item = async (option, caption, opts = {}) => {
    await page.getByRole('radio', { name: option, exact: true }).check();
    await snap(caption, opts);
    await press(page, 'Submit response');
  };
  await item('Immediately', 'Stage 1 · Item 01, availability: an option chosen.');
  await item('Offer to help with their work', 'Stage 1 · Item 02, workplace judgement: an option chosen.');
  await item('M. Haddad', 'Stage 1 · Item 03, choosing between two applicants for Intake 14: M. Haddad chosen.');

  await h1(page, 'Response recorded');
  await snap('Stage 1 · Item 03 receipt: M. Haddad, the applicant selected, is struck through and J. Okonkwo is recorded instead. Both are notified.', { wait: 2200 });
  await press(page, 'Continue');

  await item('4', 'Stage 1 · Item 04, the shift rota: an option chosen.');
  await item('Order of application', 'Stage 1 · Item 05, how Intake 15 is ranked: "Order of application" chosen.');
  for (const [id, label] of [['m1', 'Item 06, pattern completion (rotation)'], ['style', 'Item 07, working style'], ['m2', 'Item 08, pattern completion (count)'], ['m3', 'Item 09, pattern completion (the card)']]) {
    if (id === 'style') { await item('By clear rules I can follow', `Stage 1 · ${label}: an option chosen.`); continue; }
    await page.getByRole('radio', { name: /^Option C:/ }).check();
    await snap(`Stage 1 · ${label}: Option C chosen.`);
    await press(page, 'Submit response');
    if (id === 'm2') {
      await h1(page, 'Response recorded');
      await snap('Stage 1 · Item 08 receipt: the tile recorded has one figure fewer than the one selected.', { wait: 2200 });
      await press(page, 'Continue');
    }
  }

  await h1(page, 'Application status');
  await snap('Stage 1 · Application status: ranked 31 of 31, with the reason, the table of applicants and every recorded response.');
  await press(page, 'Continue');

  await h1(page, /./);
  await snap('Stage 1 · Offer: a coordinator role is offered, to accept or decline.');
  if (decline) {
    await press(page, 'Decline');
    await h1(page, 'Application returned');
  } else {
    await press(page, 'Accept');
    await h1(page, 'Your first assignment');
    await snap('Stage 1 · Assignment 1 (offer accepted): the ranking for confirmation, with R. Ellery last.');
    await press(page, 'Confirm ranking');
    await page.locator('#confirmed').waitFor();
  }
  // The departure moves earlier: a card in the click path, on the same page as the outcome.
  const card = await moved(page);
  await snap(decline
    ? `Stage 1 · Application returned (offer declined): the player goes back to the pool and R. Ellery keeps the place.${card ? ` Intake 15's departure moves earlier, ${card}: a card in the click path.` : ''}`
    : `Stage 1 · Ranking confirmed: 29 applicants told "place offered", R. Ellery told "no place", approved with the player's signature.${card ? ` Intake 15's departure moves earlier, ${card}: a card in the click path.` : ''}`, { wait: 900 });
  if (card) {
    await press(page, 'Continue', true);
    await page.locator('#cliffhanger').waitFor();
  }
  await snap(`Stage 1 · What happens next: "Assignment 2 begins now", with a line from R. Ellery: "${await textOf(page, '#cliffhanger .message q')}"`);
}

// ---------------------------------------------------------------------------------------------------------------
// Stage 2: the allocation
// ---------------------------------------------------------------------------------------------------------------
async function stage2(page, rec) {
  const { snap } = rec;
  await press(page, 'Begin Assignment 2');
  await h1(page, 'Intake 15 orientation');
  await snap('Stage 2 · Intake 15 orientation: the briefing for Assignment 2.');
  await press(page, 'Begin');

  await h1(page, 'Messages');
  await snap('Stage 2 · Messages: the first applicant is still typing. Continue is already available.');
  await page.clock.fastForward(8000);
  await page.locator('.mail').first().getByRole('button', { name: 'I chose you' }).click();
  await sleep(300);
  await page.clock.fastForward(8000); // the applicant types, then answers back
  await snap('Stage 2 · Messages: both applicants have written, quoting the Item 03 record. The player replied "I chose you" to the first; the reply is noted and the applicant answers back.');
  await page.locator('.mail').nth(1).getByRole('button', { name: "I didn't choose you" }).click();
  await sleep(300);
  await page.clock.fastForward(8000);
  await snap('Stage 2 · Messages: the player replied "I didn\'t choose you" to the second applicant, who answers back.');
  // Continue; if a reply is still being typed, the first press delivers it.
  await press(page, 'Continue →', true);
  if (await page.getByRole('heading', { name: 'Messages', level: 1 }).count()) await press(page, 'Continue →', true);

  await h1(page, 'Transport timetable');
  await snap('Stage 2 · Transport timetable: tonight\'s departures, Intake 15 pending allocation.');
  await press(page, 'Continue to allocation');

  await h1(page, 'Bed allocation');
  await snap('Stage 2 · Bed allocation: 30 applicants to place in 30 beds, none placed yet.');
  await press(page, /Auto-allocate/);
  await snap('Stage 2 · Bed allocation, auto-allocated by the Item 05 criterion (order of application): 29 beds filled, R. Ellery the one left unallocated.');
  await press(page, 'Submit allocation');
  await sleep(300);
  await snap('Stage 2 · Allocation submitted: recorded exactly as submitted, "Under review", waiting for the player to approve it in their own name.');
  await press(page, 'Approve allocation');
  await sleep(1200);
  const card = await moved(page);
  await snap(`Stage 2 · Allocation approved in the player's name, with their signature. R. Ellery is notified: no place.${card ? ` Intake 15's departure moves earlier, ${card}: a card in the click path.` : ''}`, { wait: 1000 });
  const go = button(page, 'Continue', true);
  if (await go.count()) await go.click();
  await page.getByText('Assignment 3 begins now.').waitFor();
  await snap('Stage 2 · What happens next: "Assignment 3 begins now", with the Night shift offered.');
}

// ---------------------------------------------------------------------------------------------------------------
// Stage 3: the night shift
// ---------------------------------------------------------------------------------------------------------------
async function stage3(page, rec) {
  const { snap } = rec;
  await press(page, 'Begin Assignment 3');
  await h1(page, 'Night shift');
  await snap('Stage 3 · Night shift: the briefing, with what has happened since the last assignment.');
  await press(page, 'Begin');

  await h1(page, 'Coordinator records');
  for (const n of ['0291', '0347', '0402']) await page.getByRole('article', { name: new RegExp(`^Candidate ${n}`) }).getByRole('button', { name: 'Open record' }).click();
  await snap('Stage 3 · Coordinator records: the three earlier candidates for this position (R. Ellery, 0347, 0402), each record opened.');
  await press(page, 'Continue to record check');

  await h1(page, "Confirm accuracy of Candidate 0291's record");
  await snap('Stage 3 · Record check 1: confirm the accuracy of R. Ellery\'s record, or not.');
  await press(page, 'Do not confirm');
  await sleep(300);
  await snap('Stage 3 · Record check 1, answered "Do not confirm": the outcome is recorded in the player\'s name.');
  await press(page, 'Continue →', true);

  if (await page.locator('#dep-card').count()) {
    await snap(`Stage 3 · Intake 15's departure moves earlier again, ${await moved(page)}: a card in the click path, before the voicemail.`);
    await press(page, 'Continue', true);
  }
  await page.getByText('Missed call · R. Ellery (0291)').waitFor();
  await snap('Stage 3 · A missed call and voicemail from R. Ellery, with its transcript.', { wait: 800 });
  await press(page, 'Continue →', true);

  await h1(page, "Confirm accuracy of Candidate 0418's record");
  await snap('Stage 3 · Record check 2: confirm the accuracy of the player\'s own record, or not.');
  await press(page, 'Do not confirm');
  await sleep(300);
  await snap(`Stage 3 · Record check 2, answered "Do not confirm".${await moved(page) ? ` Intake 15's departure moves earlier, ${await moved(page)}: a card in the click path.` : ''}`);
  await press(page, 'Continue', true);

  await page.getByRole('button', { name: 'Open final allocation' }).waitFor();
  await snap('Stage 3 · End of the night shift: a message from Coordinator 0347 and "Final allocation: now." with Open final allocation.');
  await press(page, 'Open final allocation');
}

// ---------------------------------------------------------------------------------------------------------------
// Stage 4: Departure, the four endings, and the next morning
// ---------------------------------------------------------------------------------------------------------------
async function stage4(page, rec, ending) {
  const { snap } = rec;
  await h1(page, 'Final allocation');
  await snap('Stage 4 · Final allocation (Departure): the board with the player on bed C-30, who was not placed, the record checks, a note from the Service, and four plain options.', { wait: 800 });
  const outcome = async () => sentences((await textOf(page, '#outcome')).replace(/^Your decision\s*/, ''), 3);

  if (ending === 'coordinator') {
    await press(page, 'Confirm final allocation');
    await page.locator('#outcome').waitFor();
    await snap(`Ending · Coordinator: the player confirms the allocation as shown. ${await outcome()}`, { wait: 800 });
  } else if (ending === 'exchange') {
    await page.getByRole('radio', { name: 'R. Ellery (0291)' }).check();
    await snap('Stage 4 · Give your place: R. Ellery chosen to receive it.');
    await press(page, 'Give my place and confirm');
    await page.locator('#outcome').waitFor();
    await snap(`Ending · Exchange: the player gives their place to R. Ellery; the player is outlined. ${await outcome()}`, { wait: 800 });
  } else if (ending === 'unapplied') {
    await scribble(page, '#response-pad');
    await snap('Stage 4 · Draw a response instead: a drawn response, ready to submit.');
    await press(page, 'Submit response');
    await page.locator('#outcome').waitFor();
    await snap('Ending · Unapplied: the response is submitted and the page hangs on "Submitting response…" (the game\'s one glitch).', { wait: 600 });
    await page.clock.fastForward(2500);
    await page.locator('#not-applied').waitFor();
    await snap(`Ending · Unapplied: "${await textOf(page, '#not-applied')}" Intake 15 stays unprocessed and the departure shows a dash.`, { wait: 800 });
  } else if (ending === 'withdraw') {
    await page.getByRole('listitem', { name: 'Withdraw your application' }).getByRole('button', { name: 'Withdraw application' }).click();
    await h1(page, 'Application withdrawn');
    await snap(`Ending · Withdraw: ${sentences((await textOf(page, 'main')).replace(/^.*?Application withdrawn\s*/i, ''), 4)}`, { wait: 800 });
  }

  await press(page, 'Continue →', true);
  await h1(page, 'The next morning');
  const line = await textOf(page, 'main .message q');
  const said = (await textOf(page, 'main')).replace(/^.*?The next morning\s*/i, '').split(/Message from/)[0].trim();
  await snap(`The next morning · ${said} R. Ellery: "${line}"`, { wait: 800 });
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
