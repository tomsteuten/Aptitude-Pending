import { test, expect, type Page } from '@playwright/test';
import { throughTheEnding } from './ending';
import AxeBuilder from '@axe-core/playwright';

// The truth (v2 phase 4): after every ending the emergency contact gets in touch, the way the player chose in Item 07, and
// explains everything in plain words; then 0347's record, and the next morning. Wording in docs/stage-4.md#the-truth.
const key = 'aptitude-pending:v37';
const feed = (page: Page) => page.locator('#feed');
const main = (page: Page) => page.locator('main');
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
const evening = (h = 19, m = 30) => new Date(2026, 10, 28, h, m);
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const words = (page: Page) => page.locator('#truth-words [data-step]');
const visibleWords = (page: Page) => page.locator('#truth-words [data-step]:not([hidden])');
const record = (page: Page) => page.getByRole('region', { name: 'Coordinator 0347' });
type SoundState = { played: string[] };
const sound = (page: Page) => page.evaluate(() => (window as unknown as { __sound: () => SoundState }).__sound());
async function axe(page: Page, where: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map(v => `${where}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}
/** Change what was saved (the emergency contact, Item 07), then reload. */
async function edit(page: Page, change: (v: { contact: string; events: { type: string; contact?: string; item?: string; selected?: number; value?: number }[] }) => void) {
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  change(v);
  await put(page, JSON.stringify(v));
}
/** Save a state and reload; the page's own save on leaving is blocked, so it does not overwrite it. */
async function put(page: Page, saved: string) {
  await page.goto('/'); // not the playtest switch, which would fill in a fresh save again
  await page.evaluate(([k, s]) => { localStorage.setItem(k, s); Storage.prototype.setItem = () => {}; }, [key, saved]);
  await page.reload();
}
const via = (n: number) => (v: Parameters<Parameters<typeof edit>[1]>[0]) => { const e = v.events.find(x => x.type === 'applied' && x.item === 'news')!; e.selected = n; e.value = n; };

// ---- The arrival and the reveal ------------------------------------------------------------------------------

test('Coordinator: a letter arrives at 05:52; opened by keyboard, the words appear one at a time, then 0347\'s record and the next morning', async ({ page }) => {
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await expect(page.locator('#arrival')).toHaveText('You have a letter. 05:52');
  await expect(feed(page)).not.toContainText('Coordinator 0347.'); // nothing is logged until the truth opens
  await page.locator('#bell').click(); // listed in the bell, already read
  await expect(page.locator('#bell-panel')).toContainText('You have a letter.From Alex');
  await page.locator('#bell').click();
  const open = page.getByRole('button', { name: 'Open it' });
  await open.focus();
  await page.keyboard.press('Enter');
  await heading(page, 'A letter · delivered by hand');
  await expect(page.locator('h1')).toBeFocused();
  await expect(main(page).locator('.eyebrow').first()).toHaveText('From Alex');
  await expect(feed(page).locator('strong').first()).toHaveText('Alex is Coordinator 0347.');
  // One paragraph at a time, about a second apart; 0347's record and Continue after the last.
  await expect(visibleWords(page)).toHaveCount(1);
  await expect(visibleWords(page)).toHaveText(["It's Alex. I'm Coordinator 0347."]);
  await expect(page.locator('#truth-words')).toHaveAttribute('aria-live', 'polite');
  await expect(record(page)).toBeHidden();
  await page.clock.runFor(1000);
  await expect(visibleWords(page)).toHaveCount(2);
  await page.clock.runFor(12_000);
  await expect(visibleWords(page)).toHaveCount(12);
  await expect(words(page)).toHaveText([
    "It's Alex. I'm Coordinator 0347.",
    "They came to my door this morning with the posting, and said you'd be applying tonight. So I applied too, to be there when you did. I came last, so they offered me the job, and I took it. Then I referred you, so your application would come to me.",
    "The coach doesn't save anyone. It's how the Interruption takes them. The people who boarded never came back. Ellery's sister, Mara, had a place.",
    /It was looking for someone who signs\. The Service can put your signature on a record\. It still needs someone to approve the decision\.$/,
    'I changed your answer and approved it myself. The record carried your signature. M. Haddad got no place, so M. Haddad is still here. J. Okonkwo went with Intake 14.',
    /^Answers that don't match can't be scored, so you came last\. On Item 04 I took a figure off your answer, too\./,
    /^Coordinators stay while they're needed\. .* I told you to accept, because it kept you here\.$/,
    "You signed. 29 went tonight, in the order you chose: order of application. You're still here, and so am I, until they're done with us. I'm sorry. I couldn't find a way that didn't cost anyone.",
    /^Mara was on Intake 13\. So were you\. I watched the coach go, last week\./,
    /It believes it's a person, and that's all the Service checks\. You signed to say you were one\.$/,
    "I came anyway. You're what's left.",
    // No first name was given: the closing line drops ", {first}".
    'You put me down as your emergency. So I treated it as one.',
  ]);
  await expect(record(page)).toBeVisible();
  await expect(record(page)).toContainText('NameAlex · emergency contact of Candidate 0418');
  await expect(record(page)).toContainText('Appliedthis morning · ranked last');
  await expect(record(page)).toContainText('RecordedItem 01 · Item 04 · Candidate 0418');
  await expect(record(page)).toContainText('StatusOn duty, with Coordinator 0418');
  await expect(page.locator('#dep-board .visually-hidden')).toHaveText('Intake 15 departed 05:40.');
  // A reload shows everything at once, and logs nothing new.
  await page.reload();
  await heading(page, 'A letter · delivered by hand');
  await expect(visibleWords(page)).toHaveCount(12);
  await expect(feed(page).getByText('Alex is Coordinator 0347.')).toHaveCount(1);
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
  // The Item 03 person still here writes once, before Ellery.
  const chosen = page.locator('#chosen-message');
  await expect(chosen).toContainText('Message from M. Haddad');
  await expect(chosen.locator('q')).toHaveText('Nobody who left on Intake 14 is answering.');
  await expect(chosen.locator('.portrait.out')).toHaveCount(1);
  const top = async (sel: string) => (await page.locator(sel).boundingBox())!.y;
  expect(await top('#chosen-message')).toBeLessThan(await top('#ellery-message'));
  await page.locator('#bell').click();
  await expect(page.locator('#bell-panel')).toContainText('Message from M. HaddadNobody who left on Intake 14 is answering.');
  // Back to the ending: the letter can be read again, all at once.
  await throughTheEnding(page);
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Final allocation');
  await page.getByRole('button', { name: 'Open it' }).click();
  await expect(visibleWords(page)).toHaveCount(12);
  await expect(feed(page).getByText('Alex is Coordinator 0347.')).toHaveCount(1);
});

test('under reduced motion the words are shown all at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await page.getByRole('button', { name: 'Open it' }).click();
  await expect(visibleWords(page)).toHaveCount(12);
  await expect(record(page)).toBeVisible();
});

test('By phone: a missed call, with the phone buzz after the stamp; the voicemail is a transcript, with no audio', async ({ page }) => {
  await page.goto('/?t=stage4');
  await edit(page, via(1));
  await page.mouse.click(5, 300); // a returning player's first gesture: sound resumes
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await expect(page.locator('#arrival')).toHaveText(/^Missed call · Alex \d{2}:\d{2}$/);
  await expect.poll(async () => (await sound(page)).played).toEqual(expect.arrayContaining(['stamp', 'buzz']));
  const played = (await sound(page)).played;
  expect(played.lastIndexOf('buzz')).toBeGreaterThan(played.lastIndexOf('stamp'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Open it' }).click();
  await heading(page, 'Voicemail · Alex · transcribed');
  await expect(page.getByRole('region', { name: 'Transcript' })).toContainText("It's Alex. I'm Coordinator 0347.");
  await expect(page.locator('main audio')).toHaveCount(0);
});

test('In writing, there is no buzz', async ({ page }) => {
  await page.goto('/?t=stage4');
  await page.mouse.click(5, 300);
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await expect.poll(async () => (await sound(page)).played).toContain('stamp');
  await page.waitForTimeout(1600);
  expect((await sound(page)).played).not.toContain('buzz');
});

test('player-entered names are shown as text, never markup', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?t=stage4');
  await edit(page, v => { v.contact = '<i>Al</i>'; v.events.find(e => e.type === 'about')!.contact = '<i>Al</i>'; via(2)(v); });
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await expect(page.locator('#arrival')).toContainText("<i>Al</i>: I'm outside.");
  await page.getByRole('button', { name: 'Open the door' }).click();
  await expect(main(page)).toContainText("It's <i>Al</i>. I'm Coordinator 0347.");
  await expect(main(page).locator('i')).toHaveCount(0);
  await expect(feed(page)).toContainText('<i>Al</i> is Coordinator 0347.');
});

// ---- Every variant, through the playtest switch ----------------------------------------------------------------

const truth = async (page: Page, query = '') => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/?t=truth${query}`);
  await expect(page.locator('h1')).toBeVisible();
};

test('?t=truth opens the truth at once, with the first name, and leaves nothing unread', async ({ page }) => {
  await truth(page);
  await heading(page, 'A letter · delivered by hand');
  await expect(words(page).last()).toHaveText('You put me down as your emergency, Sam. So I treated it as one.');
  await expect(page.locator('#bell')).toHaveAccessibleName('Notifications');
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
});

test('the four frames, by Item 07', async ({ page }) => {
  await truth(page, '&via=person');
  await heading(page, 'At the door');
  await expect(page.locator('.thread .msg p')).toHaveText(["I'm outside.", "Don't go to the departure point."]);
  await expect(main(page)).toContainText('Alex says:');
  await truth(page, '&via=someone');
  await heading(page, 'Message from Coordinator 0347 · on behalf of Alex');
  await expect(words(page).first()).toHaveText("Coordinator 0347 is me. It's Alex.");
  await truth(page, '&via=phone');
  await heading(page, 'Voicemail · Alex · transcribed');
});

test('the closing line follows the relationship', async ({ page }) => {
  for (const [rel, line] of [
    ['partner', "I wasn't losing you to a form, Sam."], ['parent', "I've signed things for you since you were five, Sam. One more."],
    ['child', "You looked after me when I was small, Sam. I'm not small now. My turn."], ['sibling', "You'd have done it for me, Sam. You'd have been worse at it."],
    ['other', 'You put my name down, Sam. I took it seriously.'],
  ]) {
    await truth(page, `&rel=${rel}`);
    await expect(words(page).last()).toHaveText(line);
  }
});

test('Item 03, the declined offer and 0347 moving Ellery each have their sentence', async ({ page }) => {
  await truth(page, '&chose=okonkwo');
  await expect(main(page)).toContainText('I changed your answer and approved it myself. The record carried your signature. J. Okonkwo got no place, so J. Okonkwo is still here. M. Haddad went with Intake 14.');
  for (const chose of ['neither', 'refer']) {
    await truth(page, `&chose=${chose}`);
    await expect(main(page)).toContainText("You didn't choose anyone. I recorded J. Okonkwo and approved it myself. The record carried your signature. M. Haddad is still here. J. Okonkwo went with Intake 14.");
  }
  await expect(main(page)).not.toContainText('moved them back');
  await expect(main(page)).not.toContainText('You said no');
  await truth(page, '&declined&moved');
  await expect(main(page)).toContainText('When you gave Ellery a bed, I moved them back. That was me too.');
  await expect(words(page).nth(7)).toHaveText('You said no, and they kept you anyway. They always need someone to sign.');
  await expect(words(page).nth(8)).toHaveText(/^You signed\./);
});

test('every ending has its own words and its own status on 0347\'s record', async ({ page }) => {
  const cases: [string, RegExp | string, string][] = [
    ['released', "You told them the truth about yourself, so they released your seat. It went to R. Ellery. Ellery wanted to find Mara. Now they will, wherever that is. 30 went tonight, in your order. But you'll never be on a coach.", 'On duty'],
    ['exchange', "You gave your seat to K. Mbeki. K. Mbeki went tonight. You don't have a seat any more. You'll never be on a coach.", 'On duty'],
    ['exchange-ellery', "You gave your seat to R. Ellery. Ellery went tonight. Ellery wanted to find Mara. Now they will, wherever that is. You don't have a seat any more. You'll never be on a coach.", 'On duty'],
    ['unapplied', /^You made your own mark\. It couldn't be applied\. You stopped Intake 15\./, 'Allocated · Intake 16'],
    ['withdraw', "You withdrew, so your seat went to R. Ellery. I confirmed the boarding list after you withdrew. You're not a coordinator any more, and you'll never have a seat. It cost Ellery. Ellery wanted to find Mara. Now they will, wherever that is.", 'On duty'],
    ['withdraw-early', "You withdrew before it was over, so your seat went to R. Ellery. Someone still had to sign for Intake 15, so I did. You'll never have a seat now. It cost Ellery. Ellery wanted to find Mara. Now they will, wherever that is.", 'On duty'],
  ];
  for (const [ending, text, status] of cases) {
    await truth(page, `&ending=${ending}`);
    await expect(words(page).nth(7), ending).toHaveText(text);
    await expect(record(page).locator('dd').last(), ending).toHaveText(status);
  }
});

test('exchange to K. Mbeki: the next morning counts them, and Ellery stays', async ({ page }) => {
  await truth(page, '&ending=exchange');
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(main(page)).toContainText('29 boarded.');
  await expect(page.locator('#ellery-message q')).toHaveText('You gave your place to K. Mbeki. Good. Someone should have it. 0419 took over at six.');
  await expect(page.locator('#ellery-message .portrait.out')).toHaveCount(1);
});

// ---- Withdrawing ---------------------------------------------------------------------------------------------

test('withdrawing in Assignment 3: the contact gets in touch beside Resume; once read, there is no resuming', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?t=stage3');
  await page.locator('aside').getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(page.locator('#arrival')).toHaveText('You have a letter. 05:52');
  await expect(page.getByRole('button', { name: 'Resume application' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue →' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Open it' }).click();
  await expect(words(page).nth(7)).toHaveText(/^You withdrew before it was over, so your seat went to R\. Ellery\./);
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
  await expect(main(page)).toContainText('30 boarded.');
  await expect(page.locator('#ellery-message q')).toHaveText("They gave me your place. I'm going. My neighbour has the bees. I'm sorry it was yours.");
  await throughTheEnding(page);
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Open it' })).toBeVisible();
});

// ---- Phase 4b: withdrawing during the application (the short truth) --------------------------------------------

test('withdrawing on the example item: nothing released, the contact comes to the door, and the short truth', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: evening() });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start application' }).click();
  await page.getByLabel('Their first name').fill('Alex');
  await page.getByRole('group', { name: 'Relationship to you' }).getByRole('radio', { name: 'Parent' }).check();
  for (const [q, a] of [['Can you relocate at short notice?', 'Yes'], ['How many dependants would relocate with you?', 'None'], ['How would you describe your health?', 'Good']])
    await page.getByRole('group', { name: q }).getByRole('radio', { name: a }).check();
  await page.getByRole('button', { name: 'Sign by typing your name' }).click();
  await page.getByLabel('Type your name to sign').fill('Test');
  await page.getByRole('button', { name: 'Continue' }).click();
  await heading(page, 'Example item');
  await page.locator('aside').getByRole('button', { name: 'Withdraw application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(main(page)).toContainText('Your application has been withdrawn.');
  await expect(main(page)).not.toContainText('released');
  await expect(feed(page)).toContainText('Withdrawn.');
  await expect(feed(page)).not.toContainText('Place released.');
  // Item 07 not reached: the contact chooses to come in person. The header still shows the posting's closing time.
  await expect(page.locator('#arrival')).toHaveText("Alex: I'm outside. 05:52");
  await expect(page.locator('#dep-board .visually-hidden')).toHaveText('Applications close 23:59 (your time).');
  await expect(page.getByRole('button', { name: 'Resume application' })).toBeVisible();
  await page.reload();
  await heading(page, 'Application withdrawn');
  // Opened by keyboard.
  await page.getByRole('button', { name: 'Open the door' }).focus();
  await page.keyboard.press('Enter');
  await heading(page, 'At the door');
  await expect(words(page)).toHaveText([
    "It's Alex. I'm Coordinator 0347.",
    /^They came to my door this morning with the posting/,
    /^The coach doesn't save anyone\./,
    /^The Service isn't people\. .* It was looking for someone who signs\.$/, // the short truth ends before the signature explanation
    "You walked away. You never approved Intake 15. I signed for it. You had no place, so you're still here.",
    /^Mara was on Intake 13\. So were you\./,
    /^So when they said you'd be applying tonight, I knew it wouldn't be you\./,
    "I came anyway. You're what's left.",
    "I've signed things for you since you were five. One more.",
  ]);
  await expect(record(page).locator('dd')).toContainText(['Candidate 0418', 'On duty']);
  await expect(record(page)).not.toContainText('Item 01');
  await expect(page.locator('#dep-board .visually-hidden')).toHaveText('Intake 15 departed 05:40.');
  await page.reload();
  await heading(page, 'At the door');
  await page.getByRole('button', { name: 'Continue →' }).click();
  await heading(page, 'The next morning');
  await expect(main(page)).toContainText('29 boarded.');
  await expect(page.locator('#chosen-message')).toHaveCount(0);
  await expect(page.locator('#ellery-message q')).toHaveText('You left before they could make you choose. 0419 took over at six.');
  await expect(page.locator('#ellery-message .portrait.out')).toHaveCount(1);
  await throughTheEnding(page);
  await page.getByRole('button', { name: 'View your application' }).click();
  await heading(page, 'Application withdrawn');
  await expect(page.getByRole('button', { name: 'Resume application' })).toHaveCount(0);
});

test('?t=truth&ending=withdraw-application: only the paragraphs that have happened, by where the player withdrew', async ({ page }) => {
  const ending = /^You walked away\. You never approved Intake 15\./;
  const reveal = /^Mara was on Intake 13\. So were you\./;
  // On the offer: Items 01 and 04 answered, Item 03 too (a letter). No "You said no". Then the reveal and the closing line.
  await truth(page, '&ending=withdraw-application');
  await heading(page, 'A letter · delivered by hand');
  await expect(words(page)).toHaveCount(11);
  await expect(words(page).nth(4)).toHaveText(/^I changed your answer and approved it myself\./);
  await expect(words(page).nth(5)).toHaveText(/^Answers that don't match can't be scored/);
  await expect(words(page).nth(6)).toHaveText(ending);
  await expect(words(page).nth(7)).toHaveText(reveal);
  await expect(main(page)).not.toContainText('Coordinators stay');
  await expect(record(page).locator('dd').nth(4)).toHaveText('Item 01 · Item 04 · Candidate 0418');
  await expect(record(page).locator('dd').last()).toHaveText('On duty');
  await page.getByRole('button', { name: 'Continue →' }).click();
  await expect(main(page)).toContainText('29 boarded.');
  await expect(page.locator('#chosen-message q')).toHaveText('Nobody who left on Intake 14 is answering.');
  await expect(page.locator('#ellery-message q')).toHaveText('You left before they could make you choose. 0419 took over at six.');
  // On Item 03: Item 01 answered, Item 03 not yet, so the contact comes to the door.
  await truth(page, '&ending=withdraw-application&at=news&via=phone');
  await heading(page, 'At the door');
  await expect(words(page)).toHaveCount(10);
  await expect(words(page).nth(4)).toHaveText(/^I changed your answer and approved it myself\./);
  await expect(words(page).nth(5)).toHaveText(ending);
  await expect(words(page).nth(6)).toHaveText(reveal);
  await expect(record(page).locator('dd').nth(4)).toHaveText('Item 01 · Candidate 0418');
  // On Item 01: paragraphs 1–4, then the ending, the reveal and the closing line.
  await truth(page, '&ending=withdraw-application&at=choice');
  await heading(page, 'At the door');
  await expect(words(page)).toHaveCount(9);
  await expect(words(page).nth(4)).toHaveText(ending);
  await expect(words(page).nth(5)).toHaveText(reveal);
  await expect(record(page).locator('dd').nth(4)).toHaveText('Candidate 0418');
});

test('withdrawing after the offer still releases the seat; before it, nothing', async ({ page }) => {
  await page.goto('/?t=stage2');
  const v = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  // Back to Item 02, before the offer.
  const cut = v.events.findIndex((e: { type: string; item?: string }) => e.type === 'applied' && e.item === 'criterion');
  await put(page, JSON.stringify({ ...v, screen: 'criterion', board: [], answers: {}, events: v.events.slice(0, cut) }));
  await heading(page, 'Allocation criterion');
  await page.locator('aside').getByRole('button', { name: 'Withdraw application' }).click();
  await expect(main(page)).toContainText('Your application has been withdrawn.');
  await expect(page.locator('#arrival')).toHaveText("Alex: I'm outside. 05:52");
  await page.goto('/?t=stage2');
  await page.locator('aside').getByRole('button', { name: 'Withdraw application' }).click();
  await expect(main(page)).toContainText('Your place in Intake 15 has been released to the next applicant.');
  await expect(feed(page)).toContainText('Withdrawn. Place released.');
});

test('the short truth fits on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const q of ['', '&at=choice']) {
    await truth(page, `&ending=withdraw-application${q}`);
    expect(await fits(page), q).toBe(true);
    await expect(page.getByRole('button', { name: 'Continue →' })).toBeVisible();
    await page.getByRole('button', { name: 'Continue →' }).click();
    await heading(page, 'The next morning');
    expect(await fits(page), q).toBe(true);
  }
});

// ---- Saves, phone, accessibility ------------------------------------------------------------------------------

test('invalid truth saves start fresh', async ({ page }) => {
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  const ended = JSON.parse(await page.evaluate(k => localStorage.getItem(k)!, key));
  await page.getByRole('button', { name: 'Open it' }).click();
  const opened = await page.evaluate(k => localStorage.getItem(k)!, key);
  for (const broken of [
    { ...ended, screen: 'truth', epilogueFrom: 's4-final' }, // never opened
    { ...ended, screen: 'epilogue', epilogueFrom: 's4-final', events: [...ended.events, { type: 'epilogue', at: Date.now() }] }, // the morning before the truth
    { ...ended, screen: 'truth', epilogueFrom: null, events: [...ended.events, { type: 'truth', at: Date.now() }] },
  ]) {
    await put(page, JSON.stringify(broken));
    await heading(page, 'Allocation coordinator (temporary)');
  }
  await put(page, opened);
  await heading(page, 'A letter · delivered by hand');
});

test('the arrival and the truth fit on a phone, in every frame', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: evening() });
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await expect(page.locator('#arrival')).toBeVisible();
  expect(await fits(page)).toBe(true);
  await expect(page.locator('#status-row .status-text')).toHaveText('Departure · Final allocation');
  for (const v of ['writing', 'phone', 'person', 'someone']) {
    await truth(page, `&via=${v}&ending=withdraw`);
    expect(await fits(page), v).toBe(true);
    await expect(page.locator('#status-row .status-text')).toHaveText('Candidate 0418');
    await expect(page.getByRole('button', { name: 'Continue →' })).toBeVisible();
  }
});

test('the arrival and every frame of the truth have no serious or critical axe violations', async ({ page }) => {
  await page.goto('/?t=stage4');
  await page.getByRole('button', { name: 'Confirm final allocation' }).click();
  await axe(page, 'arrival');
  for (const v of ['writing', 'phone', 'person', 'someone']) {
    await truth(page, `&via=${v}`);
    await axe(page, `truth ${v}`);
  }
});
