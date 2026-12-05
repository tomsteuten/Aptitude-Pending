import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Stage 4, Departure (prototype 19; phase 9 review changes in prototype 20): one screen, four endings, the next morning straight after. Wording in docs/stage-4.md.
const key = 'aptitude-pending:v23';
const feed = (page: Page) => page.locator('#feed');
const departure = (page: Page) => page.locator('#dep-board');
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const evening = (h = 19, m = 30) => new Date(2026, 10, 28, h, m);
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const main = (page: Page) => page.locator('main');
const c30 = (page: Page) => page.locator('#c30');
const choice = (page: Page, name: string) => page.getByRole('listitem', { name });
const morning = (page: Page) => page.getByRole('button', { name: 'Continue →' });
async function axe(page: Page, where: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map(v => `${where}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

/** Play Stage 3 from ?t=stage3: confirm R. Ellery's record, or strike every line and correct it; then open the final allocation. */
async function toDeparture(page: Page, opts: { confirm?: boolean; url?: string } = {}) {
  const confirm = opts.confirm ?? true;
  await page.goto(opts.url ?? '/?t=stage3');
  await page.getByRole('button', { name: 'Begin' }).click();
  if (!confirm) { const strike = page.getByRole('button', { name: /^Remove from record: / }); while (await strike.count()) await strike.first().click(); }
  await page.getByRole('button', { name: confirm ? 'Confirm accuracy' : 'Submit correction' }).click();
  await page.getByRole('button', { name: 'Continue →' }).click();
  if (await page.getByRole('heading', { name: "Confirm accuracy of Candidate 0291's record", level: 1 }).count()) await page.getByRole('button', { name: 'Continue →' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue →' }).click(); // past the voicemail
  await page.getByRole('button', { name: 'Continue →' }).click(); // past the player's own record
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Open final allocation' }).click();
  await heading(page, 'Final allocation');
}
const correctedLine = "You corrected R. Ellery's record, in your name: 3 lines removed, viewed by Coordinator 0347.";
const confirmedLine = "You confirmed R. Ellery's record as it stood.";

// ---- The screen -----------------------------------------------------------------------------------------------

test('the end of Stage 3 opens Departure: the checks, the Service, the player\'s place, four plain options, then the board', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page);
  await expect(main(page).locator('.eyebrow').first()).toHaveText('Intake 15 / Departure');
  await expect(main(page)).toContainText("Intake 15's coach is waiting at the departure point.");
  await expect(page.locator('.bed-grid > li')).toHaveCount(29);
  await expect(page.getByRole('region', { name: 'Your place' }).locator('#c30')).toBeVisible();
  await expect(c30(page)).toContainText('C-30');
  await expect(c30(page)).toContainText('Candidate 0418 · You');
  await expect(c30(page)).toContainText('Reserved · under review');
  await expect(c30(page).locator('.portrait.out')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Not placed (1)' })).toBeVisible();
  await expect(page.locator('.not-placed')).toContainText('R. Ellery (0291)');
  const records = page.getByRole('region', { name: 'Your record check' });
  // The encounter's outcome is stated plainly, with what it now means (prototype 24).
  await expect(records.locator('.records-line')).toHaveText(confirmedLine);
  await expect(records.locator('#ellery-check')).toHaveText('Confirmed by you · 19:30. A confirmed record is a basis for allocation: if your place is released, R. Ellery is passed over. You can still give it to them yourself.');
  await expect(records.locator('#own-check')).toHaveText('Under review · no basis. Your place stays yours unless you give it up.');
  const service = page.getByRole('region', { name: 'From the Service' });
  await expect(service).not.toContainText('A place is protection'); // cut in phase 14
  await expect(service.locator('.service-key')).toHaveText('We do not choose. You choose. We apply.');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Confirm the final allocation', 'Give your place', 'Draw a response instead', 'Withdraw your application']);
  await expect(choice(page, 'Confirm the final allocation')).toContainText('Intake 15 leaves as you approved it. Your place stays yours.');
  // The choices come before the bed list (prototype 20).
  const top = async (sel: string) => (await page.locator(sel).boundingBox())!.y;
  expect(await top('#decision')).toBeLessThan(await top('.final-board'));
  expect(await top('.your-place')).toBeLessThan(await top('#decision'));
  await expect(choice(page, 'Withdraw your application')).toContainText('Your place is released. No one is left to take it. R. Ellery (0291) is passed over: you confirmed their record.');
  await expect(page.getByRole('button', { name: 'Give my place and confirm' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Submit response' })).toBeDisabled();
  await expect(page.locator('aside').getByRole('button', { name: 'Withdraw application' })).toBeVisible();
  await expect(feed(page)).toContainText('Final allocation opened · Intake 15.');
  await expect(page.getByRole('button', { name: 'Replay Assignment 3 from its start' })).toHaveCount(0);
  await page.reload();
  await heading(page, 'Final allocation');
  await expect(page.getByRole('heading', { name: 'Your decision' })).toBeVisible();
});

test('on the declined path bed C-30 is the place held for the coordinator, and that is the player', async ({ page }) => {
  await page.goto('/?t=stage4-declined');
  await heading(page, 'Final allocation');
  await expect(main(page)).toContainText('Bed C-30 is held for the coordinator. That is you.');
  await expect(c30(page)).toContainText('Held for the coordinator · under review');
});

test('invalid Departure saves start fresh', async ({ page }) => {
  await page.goto('/?t=stage4');
  await expect(page.getByRole('heading', { name: 'Final allocation', level: 1 })).toBeVisible();
  const saved = await page.evaluate(k => localStorage.getItem(k)!, key);
  const v = JSON.parse(saved);
  const final = (x: object) => ({ type: 'final', at: Date.now(), to: null, response: null, ...x });
  for (const broken of [
    { ...v, events: [...v.events, final({ ending: 'coordinator' }), final({ ending: 'coordinator' })] }, // decided twice
    { ...v, events: [...v.events, final({ ending: 'exchange', to: 0 })] }, // A. Moreau already has a bed
    { ...v, events: [...v.events, final({ ending: 'unapplied' })] }, // no response
    { ...v, events: [...v.events, { type: 'unapplied', at: Date.now() }] }, // a result with no submission
    { ...v, events: [...v.events, final({ ending: 'leave' })] }, // no such ending
    { ...v, events: v.events.filter((e: { type: string }) => e.type !== 'receipt') }, // Stage 3 not finished
    { ...v, events: [...v.events, { type: 'struck', at: Date.now(), line: 0, on: false }] }, // the encounter after Stage 3
    { ...v, screen: 's3-end' }, // back into Stage 3
    { ...v, screen: 'epilogue', epilogueFrom: 's4-final' }, // no decision yet
    { ...v, response: { kind: 'typed', text: '' } },
  ]) {
    await page.goto('/');
    await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, JSON.stringify(broken)]);
    await page.reload();
    await heading(page, 'Allocation coordinator (temporary)');
  }
  await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, saved]);
  await page.reload();
  await heading(page, 'Final allocation');
});

// ---- Prototype 23: boarding, Item 07 quoted back, the initials beside the faces ---------------------------------

test('Departure: boarding has been called, the Service quotes Item 07 back, and the initials stay beside each face', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page);
  await expect(main(page).locator('.lead')).toHaveText("Intake 15's coach is waiting at the departure point. Boarding has been called.");
  const service = page.getByRole('region', { name: 'From the Service' });
  // ?t=stage3 answered Item 07 "By clear rules I can follow", with the criterion Order of application.
  await expect(service.locator('.service-style')).toHaveText('Your working style (Item 07): by clear rules you can follow. The rule is yours: Order of application, from your Item 05.');
  await expect(service.locator('p')).toHaveText([/^Intake 15 is held/, /^Your working style/, 'We do not choose. You choose. We apply.']);
  await expect(service).not.toContainText(/\bI\b/);
  // The playtest switch initialled beside R. Ellery with "T".
  const left = page.locator('.not-placed');
  await expect(left.locator('.initialled-by')).toHaveCount(1);
  await expect(left.getByRole('img', { name: 'Your initials: T' })).toBeVisible();
  await expect(left).toContainText(/Initialled by you · \d{2}:\d{2}/);
  // One line beside each face, in their own words (phase 14): Ellery's last sentence.
  await expect(left.locator('.own-line')).toHaveText(['Someone will need to feed the bees.']);
});

test('the declined path keeps the boarding line, then says bed C-30 is the player', async ({ page }) => {
  await toDeparture(page, { url: '/?t=stage3-declined' });
  await expect(main(page).locator('.lead')).toHaveText("Intake 15's coach is waiting at the departure point. Boarding has been called. Bed C-30 is held for the coordinator. That is you.");
});

test('each Item 07 answer has its own line at Departure', async ({ page }) => {
  const lines = [
    ['Case by case, using my judgement', 'Your working style (Item 07): case by case, using your judgement. This is the case.'],
    ['Agreed with the team', 'Your working style (Item 07): agreed with the team. Coordinators online: 1 · you.'],
    ['Left to someone more senior', 'Your working style (Item 07): left to someone more senior. There is no one more senior.'],
  ];
  for (const [answer, line] of lines) {
    // Rewrite the saved Item 07 answer of a filled-in game: the line follows it.
    await page.goto('/?t=stage4');
    await heading(page, 'Final allocation');
    const i = ['By clear rules I can follow', ...lines.map(l => l[0])].indexOf(answer);
    await page.evaluate(([k, v]) => {
      const s = JSON.parse(localStorage.getItem(k as string)!);
      for (const e of s.events) if (e.type === 'applied' && e.item === 'style') { e.selected = v; e.value = v; }
      localStorage.setItem(k as string, JSON.stringify(s));
      Storage.prototype.setItem = () => {}; // the page's own save on leaving would overwrite the edit
    }, [key, i]);
    await page.goto('/');
    await expect(page.locator('.service-style')).toHaveText(line);
    await page.evaluate(() => localStorage.clear());
  }
});

async function showAll(page: Page) {
  const all = page.getByRole('button', { name: 'Show all', exact: true });
  if (await all.count()) await all.click();
}
async function farewell(page: Page) {
  await showAll(page);
  await morning(page).click();
  await heading(page, 'R. Ellery (0291)');
  await morning(page).click(); // deliver outstanding lines
  await expect(page.locator('#farewell-thread .said')).toHaveCount(2);
}
async function toMorning(page: Page) {
  await farewell(page);
  await morning(page).click();
  await heading(page, 'The next morning');
  await morning(page).click(); // reveal signature if not already shown
}
for (const decision of ['coordinator','exchange','withdraw','unapplied'] as const) {
  test(`${decision}: saved ending, live Ellery, morning and final posting, no loop`, async ({ page }) => {
    await page.clock.install({ time: evening(20,44) });
    await page.goto('/?t=stage4');
    if (decision === 'exchange') {
      await page.getByRole('radio', { name: 'R. Ellery (0291)' }).check();
      await page.getByRole('button', { name: 'Give my place and confirm' }).click();
    } else if (decision === 'withdraw') await choice(page,'Withdraw your application').getByRole('button',{name:'Withdraw application'}).click();
    else if (decision === 'unapplied') {
      await page.getByRole('button',{name:'Type instead'}).click();
      await page.getByLabel('Your response').fill('<b>no</b>');
      await page.getByRole('button',{name:'Submit response'}).click();
      await expect(page.locator('#outcome')).toContainText('Written response: “<b>no</b>”.');
      await page.reload(); await page.clock.fastForward(2500);
      await expect(page.locator('#not-applied')).toHaveText('Response could not be applied.');
    } else {
      await page.getByRole('button',{name:'Confirm final allocation'}).focus(); await page.keyboard.press('Enter');
      await expect(page.locator('#outcome')).toContainText('Your place was released on review.');
    }
    if (decision !== 'unapplied') {
      await expect(departure(page)).toContainText('Intake 15 departed 20:44');
      await expect(page.locator('#departure-boarding')).toBeVisible();
      await page.clock.runFor(650);
      const count = await page.locator('.boarding-count').textContent();
      await page.reload(); expect(Number((await page.locator('.boarding-count').textContent())!.split(' ')[0])).toBeGreaterThanOrEqual(Number(count!.split(' ')[0]));
      await showAll(page);
      await expect(page.locator('.boarding-count')).toHaveText('30 of 30 boarded');
      await expect(page.locator('#departure-boarding .boarding-list > li').last()).toContainText('R. Ellery (0291)C-30 · Boarded');
      await expect(page.locator('#departure-boarding')).toContainText('Candidate 0418 · YouNot boarded');
    } else { await expect(departure(page).locator('.dep-time')).toHaveText('—'); await expect(page.locator('#departure-boarding')).toHaveCount(0); }
    await farewell(page);
    await expect(page.locator('#farewell-thread')).toContainText(decision === 'unapplied' ? 'Nothing went.' : decision === 'exchange' ? "You gave me yours, not someone else's." : 'They gave me your place.');
    await page.getByLabel('Write to R. Ellery').fill('<img src=x onerror=alert(1)>');
    await page.reload(); await expect(page.getByLabel('Write to R. Ellery')).toHaveValue('<img src=x onerror=alert(1)>');
    await page.getByRole('button',{name:'Send',exact:true}).click();
    await page.reload(); await page.clock.runFor(1300);
    await expect(page.locator('#farewell-thread')).toContainText("Thank you. I'll keep that.");
    await expect(page.locator('#farewell-thread img')).toHaveCount(0);
    await expect(page.locator('.chat-status')).toHaveText('Offline');
    await expect(page.getByRole('button',{name:'Send',exact:true})).toHaveCount(0);
    await morning(page).click(); await heading(page,'The next morning');
    await expect(main(page)).toContainText('Candidate 0419 started the assessment at 06:12.');
    await page.reload(); await heading(page,'The next morning');
    await page.clock.runFor(1700);
    if (decision === 'unapplied') { await expect(page.locator('#intake16')).toHaveCount(0); await expect(main(page)).toContainText('Intake 15 did not depart.'); }
    else { await expect(page.locator('#intake16')).toContainText('06:31 · Intake 16 allocation approved · Coordinator 0418'); await expect(main(page)).toContainText('Intake 15 departed at 20:44'); }
    await morning(page).click(); await heading(page,'Allocation coordinator (temporary)');
    await expect(main(page)).toContainText(decision === 'unapplied' ? 'Vacancy under review. Applications are paused.' : 'Re-advertised (5th time) · Previous appointees: 0291, 0347, 0402, 0418');
    await expect(main(page).getByRole('button')).toHaveCount(1);
    await expect(page.getByRole('button',{name:'View your application'})).toHaveCount(0);
    await page.reload(); await heading(page,'Allocation coordinator (temporary)');
    await expect(main(page).getByRole('button')).toHaveCount(1);
    await page.getByRole('button',{name:'Start a new application'}).click(); await page.getByRole('button',{name:'Clear and start again'}).click();
    await expect(main(page)).toContainText('Re-advertised (4th time)');
  });
}
test('confirmed Ellery: own place stays solid; exchange still gives it to Ellery; withdrawal passes them over', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await toDeparture(page);
  await page.getByRole('button',{name:'Confirm final allocation'}).click(); await showAll(page);
  await expect(page.locator('#outcome')).toContainText('Your place is kept: your review had no basis.');
  await expect(page.locator('#departure-boarding .boarding-list').last()).toContainText('Candidate 0418 · YouC-30 · Boarded');
  await farewell(page); await expect(page.locator('#farewell-thread')).toContainText('You confirmed my record first.');
  await page.goto('/?t=stage3'); await toDeparture(page); // fresh ended game
  await page.getByRole('radio',{name:'R. Ellery (0291)'}).check(); await page.getByRole('button',{name:'Give my place and confirm'}).click();
  await farewell(page); await expect(page.locator('#farewell-thread')).toContainText('You confirmed my record, then gave me your place.');
  await page.goto('/?t=stage3'); await toDeparture(page);
  await choice(page,'Withdraw your application').getByRole('button',{name:'Withdraw application'}).click();
  await showAll(page); await expect(page.locator('.boarding-count')).toHaveText('29 of 29 boarded');
  await farewell(page); await expect(page.locator('#farewell-thread')).toHaveText(/They passed me over\.\s*You'd confirmed my record\./);
});
test('reduced motion boards at once; every closing screen fits 390×844, keyboard and axe', async ({ page }) => {
  await page.setViewportSize({width:390,height:844}); await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?t=stage4'); await page.getByRole('button',{name:'Confirm final allocation'}).click();
  await expect(page.locator('.boarding-count')).toHaveText('30 of 30 boarded');
  await expect(page.getByRole('button',{name:'Show all',exact:true})).toHaveCount(0);
  expect(await fits(page)).toBe(true); await axe(page,'boarding');
  await morning(page).focus(); await page.keyboard.press('Enter'); await heading(page,'R. Ellery (0291)');
  await page.getByLabel('Write to R. Ellery').fill('Thank you.'); await page.getByRole('button',{name:'Send',exact:true}).focus(); await page.keyboard.press('Enter');
  await morning(page).click(); expect(await fits(page)).toBe(true); await axe(page,'farewell');
  await morning(page).click(); await heading(page,'The next morning'); expect(await page.evaluate(()=>scrollY)).toBe(0); await morning(page).click();
  expect(await fits(page)).toBe(true); await axe(page,'morning');
  await morning(page).click(); expect(await fits(page)).toBe(true); await axe(page,'posting');
  await page.screenshot({path:'test-results/ending-phone.png',fullPage:true});
});
test('boarding finishes naturally and screenshots at desktop and phone', async ({ page }) => {
  await page.clock.install({time:evening()}); await page.setViewportSize({width:1280,height:900});
  await page.goto('/?t=stage4'); await page.getByRole('button',{name:'Confirm final allocation'}).click();
  await page.clock.runFor(9500); await expect(page.locator('.boarding-count')).toHaveText('30 of 30 boarded');
  await page.screenshot({path:'test-results/ending-boarding-desktop.png',fullPage:true});
  await farewell(page); await page.screenshot({path:'test-results/ending-chat-desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844}); await page.screenshot({path:'test-results/ending-chat-phone.png',fullPage:true});
  await morning(page).click(); await page.clock.runFor(1700); await page.screenshot({path:'test-results/ending-morning-phone.png',fullPage:true});
  await morning(page).click(); await page.setViewportSize({width:1280,height:900}); await page.screenshot({path:'test-results/ending-posting-desktop.png',fullPage:true});
});
test('Unapplied drawn response keeps its frozen bar static under reduced motion', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'reduce'}); await page.goto('/?t=stage4');
  const pad = page.locator('#response-pad'); await pad.scrollIntoViewIfNeeded(); const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x+30,box.y+30); await page.mouse.down(); await page.mouse.move(box.x+120,box.y+60,{steps:6}); await page.mouse.up();
  await page.getByRole('button',{name:'Submit response'}).click();
  await expect(page.locator('#outcome')).toContainText('Drawn response: 1 stroke.');
  expect(await page.locator('.spinner').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});
