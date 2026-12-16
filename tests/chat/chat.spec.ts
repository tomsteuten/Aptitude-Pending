import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { classify, dog, onlyYou, quoteOf } from '../../chat/src/text';

// The chat game at /chat/ (docs/chat/script.md). `?fast` makes the contact type instantly; one test uses page.clock.
const url = '/Aptitude-Pending/chat/';
const log = (page: Page) => page.locator('#log');
const heading = (page: Page, name: string | RegExp) => expect(page.locator('main h1')).toHaveText(name);
const said = (page: Page, text: string | RegExp) => expect(log(page).locator('.msg.c', { hasText: text }).last()).toBeVisible();
const reply = async (page: Page, label: string) => { await page.locator('#reply').getByRole('button', { name: label, exact: true }).click(); };
async function send(page: Page, text: string) { await page.locator('#type-input').fill(text); await page.locator('#type-reply').getByRole('button', { name: 'Send' }).click(); }
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

async function start(page: Page, { name = 'Sam', contact = 'Alex', rel = 'Parent', query = '?fast' } = {}) {
  await page.goto(url + query);
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'About you');
  await page.getByLabel('Your first name').fill(name);
  await page.getByLabel('Their first name').fill(contact);
  await page.getByRole('radio', { name: rel }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
}
async function sign(page: Page) {
  await page.locator('#sign-here').click();
  await page.getByRole('button', { name: 'Type your name instead' }).click();
  await page.getByLabel('Type your name to sign').fill('Sam');
}
/** From the start to the dog question. */
async function toDog(page: Page) {
  await start(page);
  await reply(page, 'How do you know that?');
  await reply(page, 'Home');
  await page.getByLabel('Describe your earliest memory.').fill('A beach.');
  await page.getByRole('button', { name: 'Submit' }).click();
  await reply(page, 'Nothing. Just a form.');
  await reply(page, 'Go on');
  await said(page, 'what did we call the dog');
}

test('the whole game, approving the list with the contact on it: the two checks, the declaration, the record, and again', async ({ page }) => {
  await page.goto(url + '?fast');
  await heading(page, 'Allocation coordinator (temporary)');
  await expect(page.locator('#dep')).toContainText('Applications close 23:59 (your time).');
  await expect(page.locator('#chat')).toBeHidden(); // nobody has written yet
  const start = page.getByRole('button', { name: 'Start application' });
  await start.focus(); await page.keyboard.press('Enter'); // by keyboard
  await page.getByLabel('Your first name').fill('Sam');
  await page.getByLabel('Their first name').fill('Alex');
  await page.getByRole('radio', { name: 'Parent' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  // The first message comes from the name just typed.
  await heading(page, 'Confirm you are a person');
  await expect(page.locator('#chat-name')).toHaveText('Alex');
  await said(page, 'are you on the northgate services site right now');
  const chip = page.locator('#reply').getByRole('button', { name: 'How do you know that?' });
  await chip.focus(); await page.keyboard.press('Enter');
  await said(page, "it says you're online");
  await reply(page, 'Home');
  // The portal's check: anything passes.
  await page.getByLabel('Describe your earliest memory.').fill('The lighthouse at Saltby');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.locator('.notice.confirmed')).toContainText('You have been confirmed as a person.');
  await heading(page, 'Choice of applicant');
  await reply(page, 'My earliest memory. Weird question.');
  await expect(log(page).locator('.quote').last()).toHaveText('The lighthouse at Saltby');
  await said(page, '…the lighthouse. yes');
  // The contact's check.
  await reply(page, 'Go on');
  await send(page, 'We never had a dog');
  await said(page, "…how did you know that's what i'd ask");
  await page.getByRole('radio', { name: 'J. Okonkwo' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await heading(page, 'Declaration');
  await reply(page, 'J. Okonkwo');
  await reply(page, 'Goes where?');
  // Trust: the warning comes as soon as the declaration is up.
  await said(page, "please. don't sign anything tonight. i'll explain");
  await reply(page, "Okay. I'll wait.");
  await said(page, 'type something only you would know. anything');
  await send(page, 'Alex sang at the lighthouse');
  await said(page, '…yes. how do you know that');
  await said(page, "ok. sign it if you want. i don't think it matters now");
  await expect(page.locator('.sign-tag')).toHaveText('Sign here');
  await expect(page.getByRole('button', { name: 'Sign and continue' })).toBeDisabled();
  await sign(page);
  await page.getByRole('button', { name: 'Sign and continue' }).click();
  await expect(page.locator('.notice.confirmed')).toContainText(/Declaration signed \d\d:\d\d\. Confirmed: person\./);
  await expect(page.locator('#dep')).toContainText('Intake 16 coach departs 05:40.');
  // Part 2.
  await said(page, 'Sam. last week i watched you get on a coach.');
  await reply(page, 'Which coach?');
  await said(page, 'intake 13. tuesday, 05:40');
  await said(page, "but close is what they'd make");
  await expect(log(page).getByText('type something only you would know')).toHaveCount(1); // asked once only
  await reply(page, "You think I'm not me.");
  await said(page, "i think you're what they made out of you");
  await reply(page, 'What am I, then?');
  await said(page, "you ticked the box that says you're one");
  await page.getByRole('radio', { name: 'Lottery' }).check();
  await page.getByRole('button', { name: 'Submit response' }).click();
  await reply(page, '…');
  await page.getByLabel('Name someone who would come for you.').fill('Alex');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.locator('.notice.confirmed')).toContainText('Confirmed: person. Human basis: self-declared.');
  await reply(page, 'Who would come for me.');
  await said(page, '…you put me');
  // Part 3.
  await page.getByRole('button', { name: 'Accept' }).click();
  await heading(page, 'Approve the Intake 16 boarding list');
  await expect(page.locator('.boarding li')).toHaveCount(30);
  await expect(page.locator('.contact-row')).toContainText('Alex · emergency contact of Candidate 0418');
  await said(page, "it's me. on the list");
  await reply(page, 'Okay.');
  await said(page, "it's your list now");
  await sign(page);
  await page.getByRole('button', { name: 'Approve boarding list' }).click();
  await heading(page, 'Boarding list approved');
  await expect(page.locator('main')).toContainText('Intake 16 departs 05:40 with 30 passengers.');
  await said(page, 'see you soon Sam');
  await reply(page, 'See you soon.');
  await expect(log(page).locator('.msg.me').last()).toContainText('Not delivered');
  // The record.
  await heading(page, 'Candidate 0418 · Sam');
  const record = page.locator('.record-card');
  await expect(record).toContainText('BelievesThat it is a person, applying for a job this evening');
  await expect(record).toContainText('Built fromThe records of Sam, who boarded Intake 13');
  await expect(record).toContainText(/Human basisSelf-declared · declaration signed \d\d:\d\d/);
  await expect(record).toContainText('ApprovalsIntake 16 boarding list (30)');
  await expect(page.getByRole('heading', { name: 'Intake 17 applications are now open.' })).toBeVisible();
  await expect(page.locator('main')).not.toContainText(/\bAI\b/);
  // Again, at once.
  await page.getByRole('button', { name: 'Start application' }).click();
  await heading(page, 'Allocation coordinator (temporary)');
  await expect(page.locator('#chat')).toBeHidden();
});

test('carrying on with the form instead of answering is silence', async ({ page }) => {
  await start(page);
  await said(page, 'are you on the northgate services site right now');
  await page.getByLabel('Describe your earliest memory.').fill('Snow.');
  await page.getByRole('button', { name: 'Submit' }).click();
  await said(page, 'please answer me');
  await said(page, 'just tell me where you are');
  await expect(log(page).getByText('where are you right now')).toHaveCount(0);
  await reply(page, 'Home');
  await heading(page, 'Choice of applicant');
});

test('the portal waits ("Saving your response…") while the contact needs an answer, and both survive a reload', async ({ page }) => {
  await start(page);
  await reply(page, 'How do you know that?');
  await expect(page.locator('#reply').getByRole('button', { name: 'Home' })).toBeVisible();
  await page.getByLabel('Describe your earliest memory.').fill('Snow.');
  await page.getByRole('button', { name: 'Submit' }).click();
  await heading(page, 'Saving your response…');
  await page.reload();
  await heading(page, 'Saving your response…');
  await expect(log(page).getByText('are you on the northgate services site right now')).toHaveCount(1);
  await expect(log(page).locator('.msg.me')).toHaveText(['You: How do you know that?']);
  await reply(page, 'Home');
  await heading(page, 'Choice of applicant');
  await page.reload();
  await heading(page, 'Choice of applicant');
  await said(page, 'what did it just ask you');
  await expect(page.locator('#reply').getByRole('button', { name: 'Nothing. Just a form.' })).toBeVisible();
});

test('typed replies: odd answers get a reply that makes sense, and nothing typed is treated as markup', async ({ page }) => {
  await toDog(page);
  await send(page, '<img src=x onerror=alert(1)><b>Rex</b>');
  await expect(log(page).locator('.msg.me').last()).toHaveText('You: <img src=x onerror=alert(1)><b>Rex</b>');
  await expect(log(page).locator('b, img')).toHaveCount(0);
  await said(page, 'we never had a dog');
  await expect(page.locator('#reply').getByRole('button', { name: 'Yes we did.' })).toBeVisible();
  // An empty reply can't be sent.
  await page.goto(url + '?fast');
  await page.evaluate(() => localStorage.clear());
  await toDog(page);
  await expect(page.locator('#type-reply').getByRole('button', { name: 'Send' })).toBeDisabled();
  await send(page, 'asdfgh');
  await said(page, "stop it. i'm serious");
});

test('the reply types, in order: right, mash, question, refusal, rude, anything else', () => {
  const d = (s: string) => classify(s, dog.right);
  expect(d("We didn't have one")).toBe('right');
  expect(d('never had a dog')).toBe('right');
  expect(d('asdfgh')).toBe('mash');
  expect(d('zzzzzz')).toBe('mash');
  expect(d('🐶🐶')).toBe('mash');
  expect(d('123')).toBe('mash');
  expect(d('what dog?')).toBe('question');
  expect(d('no')).toBe('refusal');
  expect(d("I don't remember.")).toBe('refusal');
  expect(d('shut up you shit')).toBe('rude');
  expect(d('Rex')).toBe('other');
  expect(d('Sasha')).toBe('other');
  expect(d('We lived above a property office')).toBe('other');
  expect(d('Ψάρι')).toBe('other'); // other alphabets are not mash
  expect(d('I am an AI')).toBe('other');
  const o = onlyYou('Jo');
  expect(classify('jo knows', o.right)).toBe('right');
  expect(classify('jogging', o.right)).toBe('other'); // the name as a word, not inside one
  expect(quoteOf('x'.repeat(2000))).toHaveLength(198);
});

test('Decline is refused: the Service replaces the candidate, and the contact keeps this one', async ({ page }) => {
  await page.goto(url + '?fast&t=part3');
  await heading(page, 'Offer of position');
  await expect(page).toHaveURL(new RegExp(`${url}$`)); // the switch is cleared, so a reload continues
  await page.getByRole('button', { name: 'Decline' }).click();
  await heading(page, 'Response could not be applied.');
  await expect(page.locator('main')).toContainText('Candidate 0419 has started an application.');
  await said(page, "i'm keeping this one");
  await heading(page, 'Candidate 0418 · Sam');
  await expect(page.locator('.record-card')).toContainText('StatusReplaced by Candidate 0419');
  await expect(page.locator('.record-card')).toContainText('ApprovalsNone');
});

test('on a phone: messages arrive as a banner and a badge, the sheet opens and closes, and the last lines open it themselves', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, { contact: 'Jo', rel: 'Friend' });
  const banner = page.locator('#banner');
  await expect(banner).toContainText('Joare you on the northgate services site right now');
  await expect(page.locator('#chat')).toBeHidden();
  await expect(page.locator('#fab')).toHaveAccessibleName(/Messages from Jo, 1 unread, waiting for your reply/);
  expect(await fits(page)).toBe(true);
  await banner.click();
  await expect(page.locator('#chat')).toBeVisible();
  await expect(page.locator('#reply').getByRole('button', { name: 'How do you know that?' })).toBeFocused();
  expect(await fits(page)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#chat')).toBeHidden();
  await expect(page.locator('#fab')).toBeFocused();
  await expect(page.locator('#dep')).toContainText('Closes');
  // The end, by the switch: take the contact off.
  await page.goto(url + '?fast&t=end');
  await heading(page, 'Approve the Intake 16 boarding list');
  expect(await fits(page)).toBe(true);
  await page.getByLabel('Remove Alex from the list').check();
  await sign(page);
  await page.getByRole('button', { name: 'Approve boarding list' }).click();
  await expect(page.locator('#chat')).toBeVisible();
  await said(page, 'you took me off');
  await said(page, 'you always looked after me, even when it was my job'); // the switch's contact is a parent
  await said(page, 'goodnight Sam');
  await page.getByRole('button', { name: 'Close' }).click();
  await heading(page, 'Candidate 0418 · Sam');
  await expect(page.locator('.record-card')).toContainText('ApprovalsIntake 16 boarding list (29)');
  expect(await fits(page)).toBe(true);
});

test('without ?fast the contact types first: the indicator, then the message (page.clock)', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 16, 21, 0) });
  await start(page, { query: '' });
  await heading(page, 'Confirm you are a person');
  await expect(log(page).locator('.msg')).toHaveCount(0);
  await page.clock.runFor(2100);
  await expect(page.locator('#typing')).toBeVisible();
  await expect(page.locator('#typing')).toContainText('Alex is typing…');
  await expect(log(page).locator('.msg')).toHaveCount(0);
  await page.clock.runFor(2700);
  await said(page, 'are you on the northgate services site right now');
  await expect(page.locator('#typing')).toBeHidden();
});

test('a broken save starts fresh; the playtest switches land where they say', async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => localStorage.setItem('dont-sign:v1', '{"v":1,"inputs":[{"k":"portal","page":"nowhere","data":{},"at":1}],"seen":0}'));
  await page.reload();
  await heading(page, 'Allocation coordinator (temporary)');
  await page.goto(url + '?fast&t=part2');
  await heading(page, 'Allocation criterion');
  await said(page, 'Sam. last week i watched you get on a coach.');
  await page.goto(url + '?fast&t=end');
  await heading(page, 'Approve the Intake 16 boarding list');
});

test('names are escaped everywhere they appear', async ({ page }) => {
  await start(page, { name: '<i>Sam</i>', contact: '<b>Jo</b>' });
  await expect(page.locator('#chat-name')).toHaveText('<b>Jo</b>');
  await expect(page.locator('#chat-avatar')).toHaveText('<');
  await expect(page.locator('body i, body b')).toHaveCount(0);
});

test('reduced motion: nothing slides or bounces, and it still plays', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  await said(page, 'are you on the northgate services site right now');
  expect(await log(page).locator('.msg').first().evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  expect(await page.locator('#chat').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});

test('sound waits for the first click, and "off" is remembered; nothing is fetched from anywhere else', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', r => requests.push(r.url()));
  await page.goto(url + '?fast');
  await page.waitForLoadState('networkidle');
  expect(requests.filter(u => u.includes('/sound/'))).toEqual([]);
  await start(page);
  await said(page, 'are you on the northgate services site right now');
  await expect.poll(() => requests.some(u => u.includes('/sound/'))).toBe(true);
  expect(requests.filter(u => new URL(u).hostname !== '127.0.0.1')).toEqual([]);
  await page.getByRole('button', { name: 'Sound on' }).click();
  await page.reload();
  await expect(page.locator('#sound')).toHaveText('Sound off');
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
});

test('no serious or critical axe violations on the main screens, desktop and phone', async ({ page }) => {
  const axe = async (where: string) => {
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${where}: ${v.id}`)).toEqual([]);
  };
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url + '?fast');
  await axe('posting');
  await start(page);
  await said(page, 'are you on the northgate services site right now');
  await axe('verification with the chat');
  await page.goto(url + '?fast&t=end');
  await heading(page, 'Approve the Intake 16 boarding list');
  await page.locator('#sign-here').click();
  await axe('boarding list with the signature pad');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#fab').click();
  await axe('phone sheet');
});
