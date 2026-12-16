// The story, in order (docs/chat/script.md). The portal and the chat run in one script: the runner shows a portal page,
// the contact talks while the player fills it in, and the script waits for whichever the story needs next.
import type { Runner } from './engine';
import { classify, quoteOf, dog, onlyYou, mentionsLighthouse, names } from './text';

export const relationships = ['Parent', 'Partner', 'Sibling', 'Friend', 'Son or daughter'];
export const item1Options = ['M. Haddad', 'J. Okonkwo', 'Neither, until more information is available'];
export const item2Options = ['Order of application', 'Greatest need', 'Lottery'];
export type Ending = 'approved' | 'removed' | 'refused';
export const departs = '05:40';

export const hhmm = (t: number) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** Facts the pages need, filled in as the story goes. */
export interface Facts { name: string; contact: string; rel: number; signedAt: number | null; ending: Ending | null; listSize: number }

export async function story(r: Runner, facts: Facts) {
  // ---- Part 1 · The application ----
  r.page('posting');
  await r.awaitPortal('posting', {});
  r.page('about');
  const about = await r.awaitPortal('about', { name: 'Sam', contact: 'Alex', rel: '0' });
  facts.name = about.data.name; facts.contact = about.data.contact; facts.rel = Number(about.data.rel) || 0;
  const C = facts.contact, N = facts.name, parent = facts.rel === 0;
  let trust = 0;

  r.page('verify1');
  await r.pause(2000);
  await r.say('are you on the northgate services site right now');
  const first = await r.choose(['How do you know that?', 'Yeah, applying for a job. Why?'], 'verify1');
  if (first === 0) await r.say('it says you\'re online. on their thing. it shows who\'s applying');
  else if (first === 1) await r.say('tonight?? from where');
  else { await r.say('please answer me'); await r.say('just tell me where you are'); }
  if (first !== -1) await r.say('where are you right now');
  const where = await r.choose(['Home', 'Why are you being weird?']);
  if (where === 0) { await r.say('ok'); await r.typing(1800); await r.say('ok'); }
  else { await r.say('sorry. it\'s been a long week'); await r.say('where are you'); await r.choose(['Home.']); await r.say('ok'); }

  const v1 = await r.awaitPortal('verify1', { memory: 'A beach, I think. Sand in my shoes.' });
  r.page('item1', { banner: 'Thank you. You have been confirmed as a person.' });
  await r.pause(1500);
  await r.say('what did it just ask you');
  if (await r.choose(['My earliest memory. Weird question.', 'Nothing. Just a form.']) === 0) {
    await r.say('what did you put', quoteOf(v1.data.memory));
    if (mentionsLighthouse(v1.data.memory)) { await r.say('…the lighthouse. yes'); await r.say('ok. that\'s something'); trust++; }
    else { await r.say('that\'s not your earliest memory'); await r.say(`your earliest memory is the lighthouse. ${parent ? 'i was there.' : 'you told me a hundred times.'}`); }
  } else await r.say('it asked you something. they always ask something first');

  await r.say('can i ask you something. humour me');
  if (await r.choose(['Go on', 'I\'m kind of busy']) === 1) await r.say('it\'ll take a second');
  await r.say('what did we call the dog');
  const dogKind = classify(await r.type('a name', 'Biscuit'), dog.right);
  if (dogKind === 'right') { await r.say(dog.replies.right); trust += 2; }
  else {
    await r.say(dog.replies[dogKind]);
    await r.say('we never had a dog');
    const d = await r.choose(['Yes we did.', 'I was joking.', 'What\'s going on?']);
    if (d === 0) { await r.say('no. we didn\'t'); await r.say('that\'s ok. that\'s ok'); trust--; }
    else if (d === 1) await r.say('right. course');
    else { await r.say('i don\'t know yet'); trust++; }
  }

  const i1 = await r.awaitPortal('item1', { choice: '0' });
  r.page('declaration');
  await r.pause(1200);
  await r.say('who did you pick');
  await r.choose([item1Options[Number(i1.data.choice)] ?? item1Options[0], 'Does it matter?']);
  await r.say('they\'re both real people. whatever you pick, one of them goes tonight and one doesn\'t');
  if (await r.choose(['Goes where?', 'It\'s just a test question.']) === 0) await r.say('nobody knows. that\'s the point');
  else await r.say('nothing on that site is a test');

  if (trust >= 1) await r.say('please. don\'t sign anything tonight. i\'ll explain');
  else { await r.awaitSign(); await r.say('don\'t'); }
  let askedOnlyYou = false;
  const wait = await r.choose(['Why not?', 'Okay. I\'ll wait.'], 'declaration');
  if (wait === 0) await r.say('because that\'s what they need. someone who says yes');
  else if (wait === 1) {
    await r.say('thank you');
    await onlyYouCheck();
    await r.say('ok. sign it if you want. i don\'t think it matters now');
  } else { await r.say('ok'); await r.say('ok. then i need you to listen to me very carefully'); }

  const decl = await r.awaitPortal('declaration', { sig: 'typed', signer: 'Sam' });
  facts.signedAt = decl.at;
  r.header('coach');
  r.page('item2', { banner: `Declaration signed ${hhmm(decl.at)}. Confirmed: person.` });

  // ---- Part 2 · What the contact knows ----
  r.mark('part2');
  await r.pause(1500);
  await r.say(`${N}. last week i watched you get on a coach.`);
  const coach = await r.choose(['That\'s not funny.', 'I\'m at home. I told you.', 'Which coach?']);
  await r.say(['i know', 'i know you think that', 'intake 13. tuesday, 05:40. you had the window seat. you waved'][coach]);
  await r.say('nobody on it has come back. nobody\'s heard anything');
  await r.say('and tonight your name comes up on their site, applying for a job');
  if (!askedOnlyYou) await onlyYouCheck('so i need to know. type something only you would know. anything');
  await r.say('but close is what they\'d make');
  await r.say('first they took the people. then everything the people ever typed. forms. messages. the shopping app. photos');
  await r.choose(['What are you saying?', 'You think I\'m not me.']);
  await r.say('i think you\'re what they made out of you');
  const what = await r.choose(['I\'m real.', 'What am I, then?', 'Then why are you still talking to me?']);
  await r.say([
    'you feel real. that\'s the worst part',
    'someone applying for a job. they need a person to sign for the coaches. you ticked the box that says you\'re one',
    'because you\'re the closest thing to you i\'ve got',
  ][what]);

  await r.awaitPortal('item2', { choice: '0' });
  r.page('verify2');
  await r.pause(1200);
  await r.say('they asked me that one too');
  await r.say('when i put my name down');
  await r.choose(['Put your name down for what?', '…']);
  await r.say('i\'ll tell you in a minute');

  const v2 = await r.awaitPortal('verify2', { someone: C || 'Alex' });
  r.page('offer', { banner: 'Confirmed: person. Human basis: self-declared.' });
  await r.pause(1200);
  await r.say('what did it ask this time');
  if (await r.choose(['Who would come for me.', 'Nothing.']) === 0) {
    await r.say('what did you put', quoteOf(v2.data.someone));
    if (names(v2.data.someone, C)) { await r.say('…you put me'); await r.say('you put me'); }
    else { await r.say('ok'); await r.say('i would have, you know'); }
  } else await r.say('ok');

  // ---- Part 3 · The list ----
  r.mark('part3');
  await r.say('they offered it to you. of course they did');
  const offer = await r.awaitPortal('offer', { accept: '1' });
  let ending: Ending, at = offer.at;
  if (offer.data.accept !== '1') ending = 'refused';
  else {
    r.page('list');
    await r.pause(1500);
    await r.say('it\'s me. on the list');
    await r.say('i put my name down this morning. i want to go where you went');
    const go = await r.choose(['Don\'t go.', 'Why?', 'Okay.'], 'list');
    if (go === 0) { await r.say('you don\'t get to say that. you\'re not'); await r.typing(1500); await r.say('sorry'); }
    else if (go === 1) await r.say('because if there\'s anything at the other end, you\'re there');
    else if (go === 2) await r.say('okay');
    if (go !== -1) await r.say('it\'s your list now. i\'m not going to tell you what to do. i\'ve done enough of that tonight');
    r.mark('end');
    const list = await r.awaitPortal('list', { action: 'approve', remove: '0', sig: 'typed', signer: 'Sam' });
    ending = list.data.action !== 'approve' ? 'refused' : list.data.remove === '1' ? 'removed' : 'approved';
    at = list.at;
  }
  facts.ending = ending;
  facts.listSize = ending === 'removed' ? 29 : 30;
  r.page('result', { ending, at });
  if (ending !== 'refused') r.stamp();
  await r.pause(1500);
  r.focusChat();
  if (ending === 'approved') {
    await r.say('thank you');
    await r.say('if it\'s you at the other end, i\'ll tell you everything');
    await r.say(`see you soon ${N}`);
    await r.choose(['See you soon.'], undefined, 'Not delivered');
  } else if (ending === 'removed') {
    await r.say('you took me off');
    await r.say('that\'s what you\'d have done');
    await r.say('that\'s exactly what you\'d have done');
    await r.say(parent ? 'you always looked after me, even when it was my job' : 'you always did that. looked after me first');
    await r.say(`goodnight ${N}`);
  } else {
    await r.say('they\'ll make another one');
    await r.say('but this one said no');
    await r.say('i\'m keeping this one');
  }
  await r.pause(2500, true);
  r.page('record', { ending });

  async function onlyYouCheck(ask = 'type something only you would know. anything') {
    askedOnlyYou = true;
    await r.say(ask);
    const t = onlyYou(C);
    const typed = await r.type('something only you would know', 'The lighthouse.');
    const kind = classify(typed, t.right);
    if (kind === 'right') { await r.say(t.replies.right); return; }
    if (kind === 'other') await r.say('…', quoteOf(typed));
    else await r.say(t.replies[kind]);
    await r.say('that\'s close. it\'s so close');
  }
}

/** The boarding list: 29 names, then the contact. */
export const listNames = [
  'A. Moreau', 'L. Brennan', 'S. Varga', 'T. Lindqvist', 'P. Achebe', 'R. Castell', 'D. Nakamura', 'E. Fitzroy', 'H. Osei', 'K. Duarte',
  'M. Haddad', 'N. Petrov', 'O. Quinn', 'F. Adeyemi', 'G. Sorensen', 'I. Kowalski', 'B. Okafor', 'C. Lambert', 'V. Ruiz', 'W. Chen',
  'Y. Haas', 'Z. Mensah', 'J. Doyle', 'U. Bianchi', 'Q. Farouk', 'X. Novak', 'E. Lund', 'T. Mbeki', 'S. Rahman',
];
