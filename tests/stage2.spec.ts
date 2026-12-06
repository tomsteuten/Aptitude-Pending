import { test, expect, type Page } from '@playwright/test';
import { heading, pill, main, log, evening, saved, toOffer, respond, openTruth } from './helpers';

// Stage 2, the offer and the truth (docs/stage-2.md). ?t=offer fills in Stage 1: Sam; contact Alex, friend; Item 02 In writing;
// Item 04 M. Haddad (J. Okonkwo recorded); Item 05 Order of application; a typed signature "Sam".
test.use({ reducedMotion: 'reduce' });
/** The offer opens just after 19:59:30, so its departure (5 minutes on, rounded up to the minute) is 20:05. */
const t0 = new Date(evening(19, 59).getTime() + 30_000);
const offer = async (page: Page, extra = '') => { await page.clock.install({ time: t0 }); await page.goto(`./?t=offer${extra}`); await heading(page, 'Offer · Allocation coordinator'); };

test('the offer: the departure brought forward to 5 minutes, the contact on file, 0347’s message and the Service’s line', async ({ page }) => {
  await page.clock.install({ time: t0 });
  await toOffer(page, { about: { contact: '<img src=x onerror=alert(1)>', rel: 'Parent' } });
  await expect(pill(page).locator('.dep-time')).toHaveText('20:05');
  await expect(pill(page).locator('del')).toHaveText('23:59');
  await expect(page.locator('#toasts .toast')).toContainText('Intake 15 departure brought forward');
  await expect(log(page)).toContainText('Intake 15 departure: 23:59 → 20:05 · offer made');
  await expect(main(page)).toContainText('The position of Allocation coordinator is offered to you. Start: now.');
  await expect(main(page).locator('.tracked del')).toContainText('Emergency contact');
  await expect(main(page).locator('.tracked ins')).toHaveText('Contact on file');
  await expect(main(page)).toContainText('<img src=x onerror=alert(1)>, parent · verified earlier today');
  await expect(main(page).locator('img[src="x"]')).toHaveCount(0);
  await expect(main(page)).toContainText('Intake 15: 31 applicants · 30 places (Item 03). It departs at 20:05 on a coordinator\'s approval.');
  await expect(main(page).locator('[data-thread="m0347"]')).toContainText("It's fine here. You'll see. Accept.");
  await expect(main(page)).toContainText('We do not choose. You choose. We apply.');
  await expect(main(page)).toContainText('Intake 15 departs on your approval, at 20:05: 30 places, filled in the order of your rule (Item 05: greatest need). Applicant 31 is notified: no place.');
  await page.getByRole('button', { name: /coach\.webp/ }).click();
  await expect(page.getByRole('dialog')).toContainText("Intake 15's coach is waiting at the departure point.");
  await page.keyboard.press('Escape');
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText('Message from Coordinator 0347');
});

test('0347’s message types without reduced motion, then the response appears', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  await page.goto('./?t=offer');
  await expect(page.locator('.typing')).toContainText('Coordinator 0347 is typing…');
  await expect(page.getByRole('heading', { name: 'Your response' })).toBeVisible({ timeout: 10_000 });
  await page.close();
});

test('the button follows the option; nothing chosen asks for a choice; reload keeps the offer', async ({ page }) => {
  await offer(page);
  await page.locator('#submit-response').click();
  await expect(page.locator('#response-error')).toHaveText('Choose how to respond.');
  await page.getByRole('radio', { name: /^Decline/ }).check();
  await expect(page.locator('#submit-response')).toHaveText('Decline the offer');
  await expect(page.locator('#submit-response')).toHaveClass(/danger/);
  await page.getByRole('radio', { name: /^Sign with a mark/ }).check();
  await expect(page.locator('#submit-response')).toHaveText('Submit your mark');
  await expect(page.locator('#mark-pad')).toBeVisible();
  await page.getByRole('radio', { name: /^Accept/ }).check();
  await expect(page.locator('#submit-response')).toHaveText('Approve with your signature');
  await expect(page.locator('#mark-pad')).toBeHidden();
  await page.reload();
  await heading(page, 'Offer · Allocation coordinator');
  await expect(main(page)).toContainText("It's fine here. You'll see. Accept.");
  await expect(page.getByRole('heading', { name: 'Your response' })).toBeVisible();
});

test('You stayed: approved with the signature; the coach leaves; the truth in a letter; the record, Haddad, the last line', async ({ page }) => {
  await offer(page);
  await respond(page, 'accept');
  await heading(page, /^Intake 15 departed at (19:59|20:0\d)\.$/);
  await expect(log(page)).toContainText('Intake 15 approved by Coordinator 0418.');
  await expect(pill(page)).toContainText('Intake 15 coach departed');
  await expect(main(page)).toContainText('You have a letter.');
  await page.reload();
  await heading(page, /^Intake 15 departed at/);
  await page.getByRole('button', { name: 'Open it' }).click();
  await heading(page, 'A letter · delivered by hand');
  const letter = page.locator('.letter');
  await expect(letter).toContainText("It's Alex. I'm Coordinator 0347.");
  await expect(letter).toContainText('I changed your answer on Item 04. M. Haddad got no place, so M. Haddad is still here.');
  await expect(letter).toContainText('The figure you crossed out on Item 03 was a place on Intake 15. That place was yours.');
  await expect(letter).toContainText('Thirty went tonight, in the order you chose: order of application.');
  await expect(letter).toContainText('You put me down as your emergency, Sam. So I treated it as one.');
  await expect(page.getByRole('heading', { name: 'You stayed', level: 2 })).toBeVisible();
  const record = page.locator('.coordinator');
  await expect(record.getByRole('heading', { name: 'Coordinator 0347' })).toBeVisible();
  await expect(record).toContainText('Alex · emergency contact of Candidate 0418');
  await expect(record).toContainText('on duty, with Coordinator 0418');
  await expect(main(page)).toContainText('A message from M. Haddad');
  await expect(main(page)).toContainText('Sami and Leila are asleep on the sofa.');
  await expect(main(page)).toContainText('06:12 · Candidate 0419 started the assessment. Item 04 · awaiting approval: Coordinator 0418');
  await expect(log(page)).toContainText('Alex is Coordinator 0347.');
  await page.reload();
  await expect(page.locator('.end')).toBeVisible();
  await expect(letter).toContainText("It's Alex. I'm Coordinator 0347.");
});

test('Nobody went tonight: a mark is required, the typed signature is refused, a drawn mark is not applied', async ({ page }) => {
  await offer(page);
  await page.getByRole('radio', { name: /^Sign with a mark/ }).check();
  await page.locator('#submit-response').click();
  await expect(page.locator('#response-error')).toHaveText('Draw or type a mark.');
  await page.getByRole('textbox', { name: 'Or type a mark instead' }).fill(' sam ');
  await page.locator('#submit-response').click();
  await expect(page.locator('#response-error')).toHaveText('That is your signature. Draw or type a different mark.');
  await page.getByRole('textbox', { name: 'Or type a mark instead' }).fill('');
  const box = (await page.locator('#mark-pad').boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20); await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + 50, { steps: 5 }); await page.mouse.move(box.x + 140, box.y + 25, { steps: 5 }); await page.mouse.up();
  await expect(page.locator('#mark-pad path')).toHaveCount(1);
  await page.locator('#submit-response').click();
  await heading(page, 'Intake 15 did not depart.');
  await expect(main(page)).toContainText('No valid approval.');
  await expect(pill(page)).toContainText('Intake 15 · did not depart');
  await expect(log(page)).toContainText('Mark does not match the signature on file. Response could not be applied.');
  await openTruth(page);
  await expect(main(page)).toContainText("You drew your own mark. It couldn't be applied, so nobody went tonight.");
  await expect(page.getByRole('heading', { name: 'Nobody went tonight', level: 2 })).toBeVisible();
  await expect(page.locator('.coordinator')).toContainText('allocated · Intake 16');
  await expect(main(page)).toContainText('Intake 15 · rescheduled. Allocation coordinator · re-advertised (5th time).');
});

test('You declined: the coach departs on 0347’s approval; the header names the time until it passes', async ({ page }) => {
  await offer(page);
  await respond(page, 'decline');
  await heading(page, "Intake 15 departs at 20:05, on Coordinator 0347's approval.");
  await expect(log(page)).toContainText('Position declined.');
  await expect(pill(page)).toContainText('Intake 15 coach departs');
  await page.clock.runFor(7 * 60_000);
  await expect(pill(page)).toContainText('Intake 15 coach departed');
  await openTruth(page);
  await expect(main(page)).toContainText("You said no. You came last, so you were never going anywhere. I'll keep signing.");
  await expect(page.getByRole('heading', { name: 'You declined', level: 2 })).toBeVisible();
  await expect(main(page)).toContainText('Allocation coordinator · re-advertised (5th time). Coordinators on duty: 0347.');
});

test('The coach left: the departure passes before a response, and the coach leaves without it', async ({ page }) => {
  await offer(page);
  await expect(pill(page).locator('.dep-time')).toHaveText('20:05');
  await page.clock.runFor(60_000);
  await expect(pill(page)).toHaveClass(/urgent/);
  await page.getByRole('radio', { name: /^Accept/ }).check();
  await page.clock.runFor(5 * 60_000);
  await heading(page, 'Intake 15 departed at 20:05. Approved by Coordinator 0347, for Candidate 0418.');
  await expect(pill(page)).toContainText('Intake 15 coach departed');
  await expect(log(page)).toContainText('Intake 15 departed at 20:05. Approved by Coordinator 0347, for Candidate 0418.');
  expect((await saved(page)).events.some(e => e.type === 'response')).toBe(false);
  await openTruth(page);
  await expect(main(page)).toContainText("You didn't answer, so they asked me. Thirty went. My name's on it, not yours.");
  await expect(page.getByRole('heading', { name: 'The coach left', level: 2 })).toBeVisible();
  await expect(page.locator('.coordinator')).toContainText('approved Intake 15 for Candidate 0418');
  await expect(main(page)).toContainText('Intake 16 · departs tomorrow. Coordinators on duty: 0347.');
});

test('a reload after the departure passed goes to The coach left', async ({ page }) => {
  await offer(page);
  await page.clock.runFor(6 * 60_000);
  await page.reload();
  await heading(page, /Approved by Coordinator 0347, for Candidate 0418\.$/);
});

test('&fast sets the departure about a minute away', async ({ page }) => {
  await offer(page, '&fast');
  await expect(pill(page).locator('.dep-time')).toHaveText('20:01');
  await expect(log(page)).toContainText('· playtest');
  await page.clock.runFor(90_000);
  await heading(page, /^Intake 15 departed at 20:01\./);
});

// The four Item 02 media: the same words, framed differently.
for (const [via, title, coachLine, button, extra] of [
  ['writing', 'A letter · delivered by hand', 'You have a letter.', 'Open it', "It's Alex. I'm Coordinator 0347."],
  ['phone', 'Voicemail · Alex · transcribed', 'Missed call · Alex.', 'Open it', "It's Alex. I'm Coordinator 0347."],
  ['person', 'At the door', "Alex: I'm outside.", 'Open the door', "Don't go to the departure point."],
  ['someone', 'Message from Coordinator 0347 · on behalf of Alex', 'Message from Coordinator 0347, on behalf of Alex.', 'Open it', "Coordinator 0347 is me. It's Alex."],
] as const) {
  test(`Item 02 ${via}: the truth arrives the same way`, async ({ page }) => {
    await offer(page, `&via=${via}`);
    await respond(page, 'accept');
    await expect(main(page)).toContainText(coachLine);
    await page.getByRole('button', { name: button }).click();
    await heading(page, title);
    await expect(page.locator('main .eyebrow')).toHaveText('From Alex');
    await expect(main(page)).toContainText(extra);
    if (via === 'phone') {
      await page.locator('#bell').click();
      await expect(page.locator('#bell-panel')).toContainText('Missed call · Alex');
    }
  });
}

// Each relationship's closing line, via ?t=end.
for (const [rel, line] of [
  ['partner', "I wasn't losing you to a form, Sam."],
  ['parent', "I've signed things for you since you were five, Sam. One more."],
  ['child', 'You looked after me, Sam. My turn.'],
  ['sibling', "You'd have done it for me, Sam. You'd have been worse at it."],
  ['friend', 'You put me down as your emergency, Sam. So I treated it as one.'],
  ['other', 'You put my name down, Sam. I took it seriously.'],
] as const) {
  test(`closing line: ${rel}`, async ({ page }) => {
    await page.goto(`./?t=end&rel=${rel}`);
    await expect(page.locator('[data-reveal]')).toContainText(line);
    await expect(page).toHaveURL(/\/Aptitude-Pending\/$/);
  });
}

test('?t=end variants: J. Okonkwo chosen, and Neither', async ({ page }) => {
  await page.goto('./?t=end&chose=okonkwo&ending=declined');
  await expect(main(page)).toContainText('I changed your answer on Item 04. J. Okonkwo got no place, so J. Okonkwo is still here.');
  await expect(main(page)).toContainText('A message from J. Okonkwo');
  await expect(main(page)).toContainText('My mother and I are still here.');
  await page.goto('./?t=end&chose=neither&ending=mark&via=phone');
  await heading(page, 'Voicemail · Alex · transcribed');
  await expect(main(page)).toContainText("You chose neither. I couldn't record neither, so I recorded J. Okonkwo, and M. Haddad is still here.");
  await expect(main(page)).toContainText("“You didn't choose me. You didn't choose anyone.");
});

test('the truth appears paragraph by paragraph without reduced motion, then the end', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  await page.goto('./?t=end');
  await expect(page.locator('[data-step]').first()).toBeVisible();
  await expect(page.locator('[data-step]').last()).toBeHidden();
  await expect(page.locator('.end')).toBeHidden();
  await expect(page.locator('.end')).toBeVisible({ timeout: 10_000 });
  await page.close();
});

test('Start a new application confirms on the page before clearing', async ({ page }) => {
  await page.goto('./?t=end');
  await page.getByRole('button', { name: 'Start a new application' }).click();
  await expect(main(page)).toContainText('This clears your answers, your signature and tonight’s record on this browser.');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('button', { name: 'Start a new application' })).toBeFocused();
  await page.getByRole('button', { name: 'Start a new application' }).click();
  await page.getByRole('button', { name: 'Clear and start again' }).click();
  await heading(page, 'Allocation coordinator (temporary)');
});
