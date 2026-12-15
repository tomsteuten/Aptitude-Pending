// The story in the town: who is where in each act, what can be used, the objectives, and every state change.
import * as C from './content';
import { addLog, clock, moveDeparture, notPlaced, held, type State, type EndingKind } from './state';
import { esc, talk, toast, announce, dismissToast, type Line } from './ui';
import { byId, propById } from './map';
import type { Look } from './sprites';

export interface GameApi {
  s: State;
  save(): void;
  refresh(): void;
  openPhone(view?: string): void;
  openPanel(view: string): void;
  departureCard(from: number, to: number): void;
  sound(name: string): void;
  /** Start the Intake 14 or 15 coach leaving. */
  coachLeaves(): void;
  glitch(): Promise<void>;
  walkActor(id: string, x: number, y: number, then?: () => void): void;
  fadeActor(id: string): void;
  playerTile(): [number, number];
}

export interface NpcSpec { id: string; name: string; look: Look; x: number; y: number; dir: number; label?: string; outline?: boolean; avoid?: boolean }
/** `first`: offered before anything else in reach (the act's one thing to do). */
export interface Interactable { id: string; label: string; tiles: [number, number][]; run: () => void; name: string; first?: boolean }
export interface Objective { text: string; done?: boolean; optional?: boolean; place?: [number, number]; phone?: string }

// ---- Derived facts ---------------------------------------------------------------------------------------------------
export const sel03 = (s: State) => s.answers.choice;
/** Who boarded Intake 14 (0 Haddad, 1 Okonkwo), by what 0347 recorded. */
export const gone = (s: State) => C.recordedChoice[sel03(s) ?? 0];
export const stayer = (s: State) => 1 - gone(s);
export const goneName = (s: State) => C.senderNames[gone(s)];
export const stayerName = (s: State) => C.senderNames[stayer(s)];
export const contact = (s: State) => esc(s.contact || 'your contact');
export const declined = (s: State) => s.accepted === false;
export const criterion = (s: State) => s.answers.criterion ?? 0;
export const leftOver = (s: State) => notPlaced(s);
export const elleryPlaced = (s: State) => s.seats.includes(C.elleryIndex);
/** Who takes a released seat: the person not placed, passed over if it is Ellery and the player confirmed Ellery's record. */
export function releasedTo(s: State): number | null {
  const n = notPlaced(s);
  return n === C.elleryIndex && s.checks.ellery === 'confirmed' ? null : n;
}
export function boarded(s: State): number {
  const e = s.ending;
  if (!e) return 0;
  switch (e.kind) {
    case 'unapplied': return 0;
    case 'kept': case 'early': return 29;
    case 'exchange': return 30;
    default: return 29 + (e.taker === null ? 0 : 1);
  }
}
/** Did this applicant board Intake 15? */
export function boardedIntake15(s: State, i: number): boolean {
  const e = s.ending;
  if (!e || e.kind === 'unapplied') return false;
  return s.seats.includes(i) || e.taker === i;
}

// ---- Who is where ------------------------------------------------------------------------------------------------------
export function npcs(s: State): NpcSpec[] {
  const out: NpcSpec[] = [];
  const f = s.flags;
  const L = C.looks;
  const goneIdx = sel03(s) === undefined ? -1 : gone(s);
  const stay = sel03(s) === undefined ? -1 : stayer(s);
  const steward = (x: number, y: number) => out.push({ id: 'steward', name: C.steward.name, look: L.steward, x, y, dir: 0 });

  if (s.act === 1) {
    // Haddad and the children on Wren Street, Okonkwo by the launderette, until Intake 14 takes one of them.
    if (goneIdx !== 0 || !f.goneWalking) out.push({ id: 'haddad', name: 'M. Haddad', look: L.haddad, x: 18, y: 8, dir: 0 });
    out.push({ id: 'sami', name: 'Sami', look: L.sami, x: 16, y: 8, dir: 1 }, { id: 'leila', name: 'Leila', look: L.leila, x: 17, y: 9, dir: 3 });
    if (goneIdx !== 1 || !f.goneWalking) out.push({ id: 'okonkwo', name: 'J. Okonkwo', look: { ...L.okonkwo, bag: '#5a4a3a' }, x: 17, y: 20, dir: 0 });
    steward(51, 9);
    if (sel03(s) !== undefined && !f.watcherSeen1) out.push({ id: 'watcher', name: 'Coordinator 0347', look: L.watcher, x: 14, y: 14 - 2, dir: 3, label: C.watcherLabel, avoid: true });
  }
  if (s.act === 2) {
    const st = C.item03People[stay];
    out.push({ id: st.id, name: st.name, look: stay === 1 ? { ...L.okonkwo, bag: '#5a4a3a' } : L.haddad, x: 51, y: 11, dir: 3 });
    if (stay === 0) out.push({ id: 'sami', name: 'Sami', look: L.sami, x: 50, y: 12, dir: 2 }, { id: 'leila', name: 'Leila', look: L.leila, x: 52, y: 12, dir: 1 });
    for (const r of C.residents) out.push({ id: r.id, name: r.name, look: L[r.id], x: r.spot[0], y: r.spot[1], dir: r.dir, label: C.applicantLabel(r.name),
      outline: f.approved && C.applicants.indexOf(r.name) === leftOver(s) });
    out.push({ id: 'ellery', name: C.ellery, look: L.ellery, x: 6, y: 27, dir: 0, label: `${C.ellery} · Candidate 0291`, outline: f.approved && !elleryPlaced(s) });
    steward(51, 9);
    if (!f.watcherSeen2) out.push({ id: 'watcher', name: 'Coordinator 0347', look: L.watcher, x: 56, y: 12, dir: 1, label: C.watcherLabel, avoid: true });
  }
  if (s.act === 3) {
    if (!f.voicemail) out.push({ id: 'ellery', name: C.ellery, look: L.ellery, x: 6, y: 27, dir: 3, label: `${C.ellery} · Candidate 0291`, outline: !elleryPlaced(s) });
    steward(51, 9);
    if (!f.watcherSeen3) out.push({ id: 'watcher', name: 'Coordinator 0347', look: L.watcher, x: 20, y: 30, dir: 1, label: C.watcherLabel, avoid: true });
  }
  if (s.act === 4) {
    steward(47, 34);
    if (!f.watcherSeen4) out.push({ id: 'watcher', name: 'Coordinator 0347', look: L.watcher, x: 56, y: 32, dir: 1, label: C.watcherLabel, avoid: true });
  }
  if (s.act === 5 && (s.answers.news ?? 0) === 2 && !f.truthOpened)
    out.push({ id: 'contact', name: s.contact || 'Your contact', look: L.watcher, x: 10, y: 6, dir: 1, label: s.contact || 'Your contact' });
  if (s.act === 6) {
    const st = C.item03People[stay];
    out.push({ id: st.id, name: st.name, look: stay === 1 ? L.okonkwo : L.haddad, x: st.spot[0] + (stay === 0 ? 2 : 0), y: st.spot[1], dir: 0 });
    if (stay === 0) out.push({ id: 'sami', name: 'Sami', look: L.sami, x: 16, y: 8, dir: 1 }, { id: 'leila', name: 'Leila', look: L.leila, x: 17, y: 9, dir: 3 });
    if (!elleryGoneMorning(s)) out.push({ id: 'ellery', name: C.ellery, look: L.ellery, x: 6, y: 27, dir: 0, label: `${C.ellery} · Candidate 0291` });
    for (let i = 0; i < 3; i++) out.push({ id: `queue${i}`, name: 'Queue', look: { ...L.queue, coat: ['#4e5560', '#6a4a3a', '#3a4a6a'][i] }, x: 44 + i, y: 10 + (i % 2), dir: 3 });
    out.push({ id: 'next', name: C.morning.next, look: L.next, x: 48, y: 12, dir: 0 });
  }
  return out;
}
/** In the morning, Ellery is gone if they took a seat tonight (boarded Intake 15). */
export const elleryGoneMorning = (s: State) => boardedIntake15(s, C.elleryIndex);

/** Which windows are lit (someone is home). */
export function litBuildings(s: State): Set<string> {
  const lit = new Set<string>();
  const homeOf: Record<string, string> = {};
  for (const b of ['canal5', 'kaur', 'w16', 'mbeki', 'moreau', 'w15', 'tanaka', 'w19', 'ibrahim', 'l21', 'reyes']) homeOf[b] = byId(b).resident!;
  for (const [b, who] of Object.entries(homeOf)) {
    const i = C.applicants.indexOf(who);
    if (s.act === 6 ? !boardedIntake15(s, i) : true) lit.add(b);
  }
  const goneIdx = sel03(s) === undefined ? -1 : gone(s);
  const goneGone = s.flags.intake14Gone || s.act > 1;
  if (!(goneIdx === 0 && goneGone)) lit.add('haddad');
  if (!(goneIdx === 1 && goneGone)) lit.add('launderette');
  if (s.act < 6) { lit.add('centre'); lit.add('services'); lit.add('home'); }
  if (s.act <= 2) lit.add('colesworths');
  if (s.act === 1) lit.add('pharmacy');
  if (s.act >= 3 && s.act < 6) lit.add('h0402');
  return lit;
}

// ---- Interactions ----------------------------------------------------------------------------------------------------
const npcTalk = (g: GameApi, lines: Line[], choices?: string[]) => talk({ lines, choices });
const said = (who: string, text: string, portraitName?: string | null, outlined = false): Line => ({ who: esc(who), text: esc(text), portrait: portraitName === undefined ? who : portraitName, outlined });

export function interactables(g: GameApi): Interactable[] {
  const s = g.s, f = s.flags, out: Interactable[] = [];
  const door = (id: string, label: string, run: () => void) => { const b = byId(id); out.push({ id: `door:${id}`, name: b.name, label, tiles: [[b.door.x, b.door.y]], run }); };
  const prop = (id: string, label: string, name: string, run: () => void) => { const p = propById(id); const t: [number, number][] = []; for (let y = p.y; y < p.y + (p.h ?? 1); y++) for (let x = p.x; x < p.x + (p.w ?? 1); x++) t.push([x, y]); out.push({ id: `prop:${id}`, name, label, tiles: t, run }); };
  const person = (id: string, name: string, run: () => void) => out.push({ id: `npc:${id}`, name, label: C.prompt.talk(name), tiles: [], run });

  // People (tiles are filled in by the game from the actors' positions)
  if (s.act === 1) {
    person('haddad', 'M. Haddad', () => talkHaddad(g));
    person('sami', 'Sami', () => void npcTalk(g, [said('Sami', C.item03Lines.kids[0][1], null)]));
    person('leila', 'Leila', () => void npcTalk(g, [said('Leila', C.item03Lines.kids[1][1], null)]));
    person('okonkwo', 'J. Okonkwo', () => talkOkonkwo(g));
    person('passenger', C.intake14.passenger, () => void npcTalk(g, [said(C.intake14.passenger, C.intake14.passengerLine, null)]));
  }
  if (s.act === 2) {
    const st = stayerName(s);
    person(C.item03People[stayer(s)].id, st, () => talkStayer(g));
    person('sami', 'Sami', () => void npcTalk(g, [said('Sami', 'Are we going on the next one?', null)]));
    person('leila', 'Leila', () => void npcTalk(g, [said('Leila', "I'm cold.", null)]));
    for (const r of C.residents) person(r.id, r.name, () => talkResident(g, r.name));
    person('ellery', C.ellery, () => talkEllery(g));
  }
  if (s.act === 3) person('ellery', C.ellery, () => talkEllery(g));
  if (s.act === 5) person('contact', s.contact || 'Your contact', () => g.openPanel('truth'));
  if (s.act === 6) {
    person(C.item03People[stayer(s)].id, stayerName(s), () => void npcTalk(g, [said(stayerName(s), C.epilogue.chosenLine)]));
    person('sami', 'Sami', () => void npcTalk(g, [said('Sami', 'The telly is just a picture of a bird.', null)]));
    person('leila', 'Leila', () => void npcTalk(g, [said('Leila', 'Mum says we stay in today.', null)]));
    person('ellery', C.ellery, () => void npcTalk(g, [said(C.ellery, elleryMorningLine(s))]));
    for (let i = 0; i < 3; i++) person(`queue${i}`, 'Queue', () => void npcTalk(g, [said('Queue', C.morning.queue, null)]));
    person('next', C.morning.next, () => void npcTalk(g, [said(C.morning.next, C.morning.nextLine, null)]));
  }
  person('steward', C.steward.name, () => void npcTalk(g, [said(C.steward.name, [C.steward.act1, C.steward.act2, C.steward.act3, C.steward.act4][Math.min(3, s.act - 1)], null)]));
  // Coordinator 0347 is never something to talk to: they leave before you reach them.

  // Doors
  door('home', s.act === 5 ? C.prompt.enter('your flat') : C.prompt.enter('your flat'), () => homeDoor(g));
  door('centre', C.prompt.enter('the Allocation Centre'), () => centreDoor(g));
  door('haddad', C.prompt.knock("M. Haddad's door"), () => knock(g, 0));
  door('launderette', C.prompt.knock("J. Okonkwo's door"), () => knock(g, 1));
  door('h0402', s.act >= 3 && s.act < 6 ? C.prompt.enter('17 Allotment Lane') : C.prompt.knock('17 Allotment Lane'), () => door0402(g));
  door('colesworths', C.prompt.read('the notice'), () => notice(g, 'Colesworths', C.notices.colesworths));
  door('pharmacy', C.prompt.read('the notice'), () => notice(g, 'Northgate Pharmacy', C.notices.pharmacy));
  door('bank', C.prompt.read('the notice'), () => notice(g, 'Harbour Bank', C.notices.bank));
  door('services', C.prompt.read('the notice'), () => void talk({ lines: [{ who: 'Northgate Services', text: esc(C.timetable.boards), portrait: null }] }));
  for (const id of ['canal5', 'kaur', 'w16', 'mbeki', 'moreau', 'w15', 'tanaka', 'w19', 'ibrahim', 'l21', 'reyes']) {
    const b = byId(id);
    door(id, C.prompt.knock(b.sign.split(' · ')[0]), () => residentDoor(g, b.resident!));
  }
  prop('phonebox', s.flags.ringing ? C.prompt.answer : C.prompt.read('the phone box'), 'Phone box', () => phoneBox(g));
  prop('timetable', C.prompt.read('the timetable'), 'Transport timetable', () => { if (s.act === 2 && !f.timetable) { f.timetable = true; g.save(); g.refresh(); } g.openPanel('timetable'); });
  prop('depsign', s.act === 4 ? C.prompt.coach : C.prompt.read('the sign'), 'Departure point', () => s.act === 4 ? g.openPanel('final') : notice(g, 'Departure point', [C.timetable.boards]));
  prop('shelter', C.prompt.read('the bus timetable'), 'Bus shelter', () => notice(g, 'Bus shelter', C.notices.shelter));
  prop('letterbox', s.act === 5 && (s.answers.news ?? 0) === 0 && !f.truthOpened ? C.prompt.letter : C.prompt.read('your letterbox'), 'Your letterbox', () => letterbox(g));
  prop('hive1', C.prompt.hives, 'The hives', () => hives(g));
  prop('hive2', C.prompt.hives, 'The hives', () => hives(g));
  prop('gate', C.prompt.read('the gate'), 'The allotment gate', () => gate(g));
  if (s.act === 4 || s.act === 1 && f.coach14) out.push({ id: 'coach', name: 'The coach', label: s.act === 4 ? C.prompt.coach : C.prompt.read('the coach'), tiles: [], run: () => s.act === 4 ? g.openPanel('final') : notice(g, 'Intake 14', ['The coach is waiting. Its destination board is blank.']) });
  return out;
}

function notice(_g: GameApi, where: string, byAct: string[]) {
  void talk({ lines: [{ who: esc(where), text: esc(byAct[Math.min(byAct.length - 1, _g.s.act - 1)]), portrait: null }] });
}

async function talkHaddad(g: GameApi) {
  const s = g.s;
  s.flags.metHaddad = true; g.save(); g.refresh();
  if (sel03(s) === undefined) {
    await talk({ lines: [...C.item03Lines.haddad.map(t => said('M. Haddad', t)), ...C.item03Lines.kids.map(([w, t]) => said(w, t, null))] });
  } else await talk({ lines: [said('M. Haddad', stayer(s) === 0 ? C.item03Lines.stayed[0] : C.item03Lines.leaving)] });
}
async function talkOkonkwo(g: GameApi) {
  const s = g.s;
  s.flags.metOkonkwo = true; g.save(); g.refresh();
  if (sel03(s) === undefined) await talk({ lines: C.item03Lines.okonkwo.map(t => said('J. Okonkwo', t)) });
  else await talk({ lines: [said('J. Okonkwo', stayer(s) === 1 ? C.item03Lines.stayed[1] : C.item03Lines.leaving)] });
}
async function talkStayer(g: GameApi) {
  const s = g.s, st = stayer(s), who = stayerName(s);
  if (s.flags.replied) {
    await talk({ lines: [said(who, s.flags.repliedChose ? C.answerBack(st, true) : C.answerBack(st, false))] });
    return;
  }
  const m = C.message(st);
  const choice = await talk({ lines: [said(who, m.text)], choices: [C.messagePage.chose, C.messagePage.didNot] });
  if (choice < 0) return;
  s.flags.replied = true; s.flags.repliedChose = choice === 0;
  addLog(s, C.stage2Log.replied(who));
  g.save(); g.refresh();
  await talk({ lines: [{ ...said(who, C.answerBack(st, choice === 0)), note: `You said: ${choice === 0 ? C.messagePage.chose : C.messagePage.didNot}.` }] });
}
async function talkResident(g: GameApi, name: string) {
  const s = g.s, i = C.applicants.indexOf(name);
  const words = C.additionalInfo(name) ?? '';
  const out = s.flags.approved && i === leftOver(s);
  s.flags[`met:${name}`] = true; g.save();
  await talk({ lines: [{ ...said(name, words, name, out), note: esc(C.applicantLabel(name)) }, ...(C.residentLines[name] ? [said(name, C.residentLines[name], name, out)] : [])] });
}
async function talkEllery(g: GameApi) {
  const s = g.s;
  const out = !elleryPlaced(s);
  if (s.act === 2) {
    s.flags.metEllery = true; g.save(); g.refresh();
    await talk({ lines: C.elleryLines.act2.map(t => ({ ...said(C.ellery, t, C.ellery, out && !!s.flags.approved), note: esc(`${C.ellery} · Candidate 0291 · Intake 15 applicant, position 30`) })) });
  } else {
    const first = !s.flags.rec0291;
    s.flags.rec0291 = true; g.save(); g.refresh();
    if (first) await talk({ lines: C.elleryLines.act3.map(t => said(C.ellery, t, C.ellery, out)) });
    else await talk({ lines: [said(C.ellery, C.elleryLines.again, C.ellery, out)] });
    if (first) g.openPhone('record:0291');
  }
}
function elleryMorningLine(s: State): string {
  const e = C.epilogue.ellery, k = s.ending?.kind, conf = s.checks.ellery === 'confirmed';
  if (k === 'unapplied') return conf ? e.unappliedConfirmed : e.unapplied;
  if (k === 'early') return e.leftEarly;
  const taker = s.ending?.taker ?? null;
  if (k === 'kept') return elleryPlaced(s) ? e.placed : conf ? e.keptConfirmed : e.kept;
  if (k === 'exchange') return taker === C.elleryIndex ? (conf ? e.givenConfirmed : e.given) : (conf ? e.gaveConfirmed(C.applicants[taker!]) : e.gave(C.applicants[taker!]));
  if (taker === C.elleryIndex) return e.released;
  if (taker === null && !elleryPlaced(s) && conf) return e.passedOver;
  if (taker !== null) return e.wentTo(C.applicants[taker]);
  return elleryPlaced(s) ? e.placed : e.kept;
}
export const elleryMorning = elleryMorningLine;

function homeDoor(g: GameApi) {
  const s = g.s;
  if (s.act === 5) { arriveHome(g); return; }
  void talk({ lines: [{ who: 'Your flat', text: esc(s.act === 6 ? 'The kettle is still warm. The radio is just hiss.' : 'Your flat. Your phone has everything you need tonight.'), portrait: null }] });
}
function centreDoor(g: GameApi) {
  const s = g.s;
  if (s.act === 1) { void talk({ lines: [{ who: C.centre.title, text: esc(C.centre.closedAct1), portrait: null }] }); return; }
  if (s.act === 2 && !s.flags.reported) { s.flags.reported = true; addLog(s, C.stage2Log.started); g.save(); g.refresh(); }
  g.openPanel('centre');
}
async function knock(g: GameApi, who: 0 | 1) {
  const s = g.s;
  const hasGone = sel03(s) !== undefined && gone(s) === who && (s.act > 1 || s.flags.intake14Gone);
  if (hasGone) {
    await talk({ lines: [{ who: esc(C.senderNames[who]), text: esc(s.act === 6 ? C.goneDoor.morning : C.goneDoor.knock), portrait: null }] });
    if (s.act === 2) g.openPhone('thread');
    return;
  }
  await talk({ lines: [{ who: esc(C.senderNames[who]), text: esc('Someone is home. The television is on.'), portrait: null }] });
}
async function residentDoor(g: GameApi, who: string) {
  const s = g.s, i = C.applicants.indexOf(who);
  if (s.act === 6 && boardedIntake15(s, i)) { await talk({ lines: [{ who: esc(who), text: esc(C.morning.boarded(who)), portrait: who, outlined: false }] }); return; }
  const line = s.act === 6 ? C.morning.stayedHome(who) : 'A light is on. Nobody comes to the door.';
  await talk({ lines: [{ who: esc(who), text: esc(line), portrait: s.act === 6 ? who : null, outlined: s.act === 6 }] });
}
async function door0402(g: GameApi) {
  const s = g.s;
  if (s.act < 3) { await talk({ lines: [{ who: '17 Allotment Lane', text: 'Nobody answers. The curtains are drawn.', portrait: null }] }); return; }
  if (s.act === 6) { await talk({ lines: [{ who: esc(C.h0402.sign), text: 'The door is shut now.', portrait: null }] }); return; }
  await talk({ lines: [{ who: esc(C.h0402.sign), text: esc(C.h0402.door), portrait: null }, { who: esc(C.h0402.sign), text: esc(C.h0402.table), portrait: null }] });
  if (s.act === 3) {
    if (!s.flags.rec0402) { s.flags.rec0402 = true; addLog(s, C.stage3Log.viewed); g.save(); g.refresh(); }
    g.openPhone('record:0402');
  }
}
async function phoneBox(g: GameApi) {
  const s = g.s;
  if (s.flags.ringing) {
    s.flags.ringing = false; s.flags.voicemail = true; s.times.voicemail = Date.now();
    dismissToast(C.phoneBox.ringing);
    addLog(s, C.stage3Log.voicemail, true);
    g.save(); g.refresh();
    g.openPhone('voicemail');
    return;
  }
  await talk({ lines: [{ who: 'Phone box', text: esc(s.act >= 3 ? 'The receiver is warm. Coins in the return slot.' : 'A working phone box. Calls 60p.'), portrait: null }] });
}
async function letterbox(g: GameApi) {
  const s = g.s;
  if (s.act === 5 && (s.answers.news ?? 0) === 0) { g.openPanel('truth'); return; }
  await talk({ lines: [{ who: 'Your letterbox', text: s.act === 6 ? 'A leaflet: Northgate Services is hiring.' : 'Empty.', portrait: null }] });
}
async function hives(g: GameApi) {
  const s = g.s;
  g.sound('bees');
  await talk({ lines: [{ who: 'The hives', text: esc(C.hivesLine[s.act >= 3 ? 1 : 0]), portrait: null }] });
}
async function gate(g: GameApi) {
  const s = g.s;
  if (s.act === 6 && elleryGoneMorning(s)) {
    await talk({ lines: [{ who: esc(C.epilogue.from), text: esc(elleryMorningLine(s)), portrait: null, note: esc(C.epilogue.sentBefore) }] });
    return;
  }
  await talk({ lines: [{ who: 'Allotment gate', text: esc(C.ellerySign), portrait: null }] });
}

// ---- Act 5: home, and the truth arriving the way the player chose ---------------------------------------------------------
export function arriveHome(g: GameApi) {
  const s = g.s, m = s.answers.news ?? 0;
  if (s.act !== 5 || s.flags.truthOpened) return;
  if (!s.flags.home) { s.flags.home = true; g.save(); g.refresh(); }
  if (m === 0) { if (!s.flags.letterSeen) { s.flags.letterSeen = true; g.save(); toast(C.truthTown.letterbox, '', { label: C.prompt.letter, run: () => g.openPanel('truth') }); announce(C.truthTown.letterbox); g.refresh(); } return; }
  if (m === 2) return; // they are at the door: talk to them
  if (!s.flags.truthRang) {
    s.flags.truthRang = true; g.save();
    g.sound(m === 1 ? 'buzz' : 'notice');
    const line = m === 1 ? C.truthTown.ringing(contact(s)) : C.truthTown.relayed;
    toast(line, '', { label: 'Open', run: () => g.openPanel('truth') });
    announce(line.replace(/<[^>]+>/g, ''));
    g.refresh();
  }
}

// ---- Objectives --------------------------------------------------------------------------------------------------------------
export function objectives(s: State): Objective[] {
  const f = s.flags;
  const P = (id: string): [number, number] => { const p = C.places.find(q => q.id === id)!; return [p.x, p.y]; };
  switch (s.act) {
    case 1: {
      const list: Objective[] = [
        { text: 'Read the posting on your phone', done: s.step !== 'posting', phone: 'main' },
        { text: 'Fill in About you', done: !['posting', 'about'].includes(s.step), phone: 'main' },
        { text: s.step === 'item' ? `Answer the items (Item ${C.items[s.item].number} of 08)` : 'Answer the items (01 to 08)', done: ['result', 'offer', 'done'].includes(s.step), phone: 'main' },
      ];
      if (s.step === 'item' && s.item === 2 || f.metHaddad || f.metOkonkwo) {
        list.push({ text: 'Talk to M. Haddad (Wren Street)', optional: true, done: !!f.metHaddad, place: P('haddad') });
        list.push({ text: 'Talk to J. Okonkwo (the launderette)', optional: true, done: !!f.metOkonkwo, place: P('launderette') });
      }
      list.push({ text: 'Read your result and the offer', done: s.step === 'done', phone: 'main' });
      return list;
    }
    case 2: return [
      { text: 'Report to the Allocation Centre', done: !!f.reported, place: P('centre') },
      { text: `Answer ${stayerName(s)}`, done: !!f.replied, place: [51, 12] },
      { text: 'Check the transport timetable', done: !!f.timetable, place: P('departure') },
      { text: 'Allocate seats at the Centre terminal', done: !!f.approved, place: P('centre') },
      { text: `Visit R. Ellery at the allotments`, optional: true, done: !!f.metEllery, place: P('allotments') },
      { text: `Knock at ${goneName(s)}'s door`, optional: true, done: !!f.threadSeen, place: gone(s) === 0 ? P('haddad') : P('launderette') },
    ];
    case 3: return [
      { text: "Review Candidate 0291's record (R. Ellery, the allotments)", done: !!f.rec0291, place: P('allotments') },
      { text: "Review Candidate 0402's record (17 Allotment Lane)", done: !!f.rec0402, place: P('h0402') },
      { text: "Review Candidate 0347's record (on your phone)", done: !!f.rec0347, phone: 'records' },
      { text: "Confirm accuracy of Candidate 0291's record", done: s.checks.ellery !== null, phone: 'check:0291' },
      ...(s.checks.ellery !== null ? [{ text: f.voicemail ? 'Answer the phone box on High Street' : 'The phone box on High Street is ringing', done: !!f.voicemail, place: P('phonebox') } as Objective] : []),
      ...(f.voicemail ? [{ text: 'Review your own record', done: s.checks.own !== null, phone: 'check:0418' } as Objective] : []),
    ];
    case 4: return [{ text: 'Open the final allocation at the departure point', done: false, place: P('departure') }];
    case 5: return [{ text: C.truthTown.goHome.replace('.', ''), done: !!(f.home || f.truthOpened), place: P('home') }];
    case 6: return [
      { text: 'Read the notice on your phone', done: !!f.noticeRead, phone: 'notice' },
      { text: `Listen to the voicemail`, done: !!f.morningVoicemail, phone: 'voicemail-contact' },
      { text: `Call ${s.contact || 'your contact'}`, done: !!f.called, phone: 'voicemail-contact' },
      { text: 'Read Northgate Today', done: !!f.newsRead, phone: 'news' },
      { text: `Visit ${stayerName(s)}`, optional: true, place: C.item03People[stayer(s)].spot },
      { text: 'Visit the allotments', optional: true, place: P('allotments') },
    ];
  }
}

// ---- State changes -------------------------------------------------------------------------------------------------------------
/** Item 03 is answered: the header names the coach, the recorded person is called, the Intake 14 coach waits. */
export function item03Recorded(g: GameApi) {
  const s = g.s;
  if (!s.named) {
    s.named = true;
    addLog(s, C.deadline.closing.named(clock(s.dep)), true);
  }
  addLog(s, `${goneName(s)} notified: place offered.`);
  addLog(s, `${stayerName(s)} notified: no place.`);
  addLog(s, C.ui.notes.r03.line);
  s.flags.coach14 = true;
  g.save();
}
/** After the receipt is read: the recorded person walks to the coach with a bag. */
export function startIntake14Walk(g: GameApi) {
  const s = g.s;
  if (s.flags.goneWalking) return;
  s.flags.goneWalking = true;
  g.save();
  g.refresh();
}
/** The offer is answered: Act 1 ends; Intake 14 leaves; Assignment 2 begins. */
export function answerOffer(g: GameApi, accept: boolean) {
  const s = g.s;
  s.accepted = accept;
  s.step = 'done';
  addLog(s, accept ? 'Offer accepted.' : 'Offer declined.', true);
  const m = moveDeparture(s, 19);
  addLog(s, C.deadline.change(clock(m.from), clock(m.to)), true);
  s.flags.msgEllery1 = true;
  s.flags.intake14Gone = true;
  addLog(s, C.intake14.boarded(goneName(s)));
  addLog(s, C.intake14.departed, true);
  s.act = 2;
  g.save();
  g.coachLeaves();
  g.departureCard(m.from, m.to);
  g.sound('flap');
  g.refresh();
}
export function placeEllery(g: GameApi, seat: number) {
  const s = g.s;
  const out = s.seats[seat];
  s.seats[seat] = C.elleryIndex;
  s.flags.elleryWasPlaced = true;
  g.save();
  return out;
}
/** Coordinator 0347 moves Ellery back, once. */
export function watcherMoves(g: GameApi, seat: number, back: number) {
  const s = g.s;
  if (s.flags.approved || s.flags.watcherMoved || s.seats[seat] !== C.elleryIndex) return false;
  s.seats[seat] = back;
  s.flags.watcherMoved = true;
  addLog(s, C.ui.movedLog, true);
  g.save();
  return true;
}
export function approve(g: GameApi) {
  const s = g.s;
  if (s.flags.approved) return;
  s.flags.approved = true;
  s.times.approved = Date.now();
  addLog(s, C.notifiedLine([C.applicants[leftOver(s)]]), true);
  addLog(s, C.stage2Log.approved, true);
  g.save();
  g.sound('stamp');
  g.refresh();
}
export function beginAct3(g: GameApi) {
  const s = g.s;
  if (s.act !== 2) return;
  const m = moveDeparture(s, 45);
  addLog(s, C.deadline.change(clock(m.from), clock(m.to)), true);
  s.act = 3;
  addLog(s, C.stage3Log.started);
  g.save();
  g.departureCard(m.from, m.to);
  g.sound('flap');
  g.refresh();
}
export function checkEllery(g: GameApi, confirm: boolean) {
  const s = g.s;
  if (s.checks.ellery) return;
  s.checks.ellery = confirm ? 'confirmed' : 'not';
  s.times.ellery = Date.now();
  addLog(s, confirm ? C.stage3Log.elleryConfirmed : C.stage3Log.elleryNot, true);
  // The departure moves sharply, to within the hour; then the phone box rings.
  const now = Date.now();
  const to = Math.min(s.dep - 30 * 60_000, now + 50 * 60_000);
  const m = moveDeparture(s, Math.round((s.dep - to) / 60_000));
  addLog(s, C.deadline.change(clock(m.from), clock(m.to)), true);
  s.flags.ringing = true;
  g.save();
  g.departureCard(m.from, m.to);
  g.sound('flap');
  window.setTimeout(() => { if (s.flags.ringing) { toast(C.phoneBox.ringing); announce(C.phoneBox.ringing); g.sound('ring'); } }, 1200);
  g.refresh();
}
export function checkOwn(g: GameApi, confirm: boolean) {
  const s = g.s;
  if (s.checks.own) return;
  s.checks.own = confirm ? 'confirmed' : 'not';
  s.times.own = Date.now();
  addLog(s, C.stage3Log.review(declined(s)));
  addLog(s, confirm ? C.stage3Log.selfConfirmed : C.stage3Log.selfNot, true);
  s.times.watcherMessage = Date.now();
  g.save();
  g.refresh();
}
export function beginAct4(g: GameApi) {
  const s = g.s;
  if (s.act !== 3) return;
  const m = moveDeparture(s, 55);
  addLog(s, C.deadline.change(clock(m.from), clock(m.to)), true);
  s.act = 4;
  addLog(s, C.departureLog.opened);
  g.save();
  g.departureCard(m.from, m.to);
  g.sound('flap');
  g.refresh();
}
/** Every ending ends here: recorded in the player's name, then home for the truth. */
export function end(g: GameApi, kind: EndingKind, taker: number | null) {
  const s = g.s;
  if (s.ending) return;
  s.ending = { kind, taker, at: Date.now() };
  s.times.withdrawAct = s.act;
  switch (kind) {
    case 'kept': addLog(s, C.departureLog.confirmed, true); break;
    case 'released':
      addLog(s, C.departureLog.confirmed, true); addLog(s, C.departureLog.released, true);
      if (taker !== null) addLog(s, C.departureLog.allocated(C.applicantName(taker))); break;
    case 'exchange': addLog(s, C.departureLog.given(C.applicantName(taker!)), true); break;
    case 'unapplied': addLog(s, C.departureLog.submitted); addLog(s, C.departureLog.notApplied, true); addLog(s, C.departureLog.unprocessed, true); break;
    case 'withdraw': case 'early': addLog(s, 'Application withdrawn.', true); if (taker !== null) addLog(s, C.departureLog.allocated(C.applicantName(taker))); break;
  }
  s.act = 5;
  g.save();
  if (kind !== 'unapplied' && kind !== 'early') g.coachLeaves();
  g.refresh();
}

export const departureLine = (s: State): string => held(s) ? C.deadline.held : '';
