// Progression rules and the versioned saved state. The event list is the single factual history; everything the
// player sees after the fact (the count, the seat, the departure, the ending) is derived from it.
import { startCount, threshold, personIds, a2 as a2Text, people, items, relationships, about as aboutText, example, type PersonId } from './content';
import { validSignature, type Signature } from './signature';

export const saveVersion = 24;
export const storageKey = 'aptitude-pending:v24';
/** Older saves (the four-stage game) start fresh. */
export const oldStorageKeys = ['aptitude-pending:v23', 'aptitude-pending:v22'];

export const screens = ['posting', 'about', 'example', 'i1', 'i2', 'i3', 'r3', 'i4', 'i5', 'assessed', 'offer',
  'a1', 'ellery', 'a2', 'a3', 'turn', 'departure', 'departed', 'morning'] as const;
export type Screen = typeof screens[number];
export const stage1Screens: readonly Screen[] = screens.slice(0, 11);
export const stage2Screens: readonly Screen[] = ['a1', 'ellery', 'a2', 'a3'];
export const stage3Screens: readonly Screen[] = ['turn', 'departure', 'departed', 'morning'];
export const itemScreens: readonly Screen[] = ['i1', 'i2', 'i3', 'i4', 'i5'];
export const itemIndex = (s: Screen) => itemScreens.indexOf(s);

const minute = 60_000;
/** The departure on accepting: this long from now, rounded up to 5 minutes. */
export const acceptLead = 25 * minute;
/** Each response that cannot be applied brings the departure forward this much; the voicemail by `voicemailCut`. */
export const unappliedCut = 3 * minute, voicemailCut = 4 * minute;
/** Entering the departure point: at most this far away, rounded up to the minute. */
export const boardingLead = 4 * minute;
/** `&fast`: the departure this far away. */
export const fastLead = 3 * minute;
/** The struck old time stays in the header this long after a move. */
export const freshMs = 90_000;
/** The departure pill takes the alert outline when less than this remains. */
export const urgentMs = 5 * minute;

export const ceilTo = (ms: number, step: number) => Math.ceil(ms / step) * step;
/** The posting's closing time: 23:59 tonight, or 45 minutes after it opens (rounded up to 5 minutes) if that is sooner than 45 minutes away or past. */
export function closingTime(openedAt: number) {
  const d = new Date(openedAt); d.setHours(23, 59, 0, 0);
  return d.getTime() - openedAt < 45 * minute ? ceilTo(openedAt + 45 * minute, 5 * minute) : d.getTime();
}

export type Ask = 'stop' | 'trust';
export type Choice = 'board' | 'give' | 'stay' | 'revoke';
export type Ending = 'coordinator' | 'exchange' | 'stayed' | 'revoked' | 'left' | 'declined';
export type DepReason = 'accept' | 'unapplied' | 'boarding' | 'fast';

export type Event =
  | { type: 'started'; at: number; zone: string }
  | { type: 'about' | 'comment' | 'disputed' | 'assessed' | 'notes' | 'voicemail' | 'turn' | 'record' | 'boarding'; at: number }
  /** Items 01–05 (`item` 0–4), with the time taken. Item 03 is recorded differently from `value` (see `recorded3`). */
  | { type: 'answered'; at: number; item: number; value: number; ms: number }
  | { type: 'offer'; at: number; accepted: boolean }
  /** Intake 15's departure moved earlier (or, once on accepting, was set: `from` null). */
  | { type: 'departure'; at: number; from: number | null; to: number; reason: DepReason }
  /** Assignment 1: the people ticked for seat C-28. Two cannot be applied. */
  | { type: 'a1'; at: number; picks: PersonId[] }
  | { type: 'reply'; at: number; ask: Ask }
  /** Assignment 2: the candidate number entered (four digits). */
  | { type: 'a2'; at: number; number: string }
  /** Assignment 3: initials adopted, or the player's own mark (which cannot be applied). */
  | { type: 'a3'; at: number; adopt: boolean }
  | { type: 'final'; at: number; choice: Choice; to: PersonId | null }
  /** The departure time passed before the player decided: the coach left at `time`. */
  | { type: 'left'; at: number; time: number };

export interface State {
  version: 24;
  screen: Screen;
  /** When the posting was first opened; the closing time follows from it. */
  openedAt: number;
  closing: number;
  /** When the current screen was entered (Item 03's time taken). */
  enteredAt: number;
  // About you, kept while it is filled in.
  name: string;
  contactName: string;
  /** Index into `relationships`, or -1. */
  rel: number;
  relocate: number;
  health: number;
  declared: boolean;
  signature: Signature | null;
  exampleAnswer: number;
  /** Notifications read, and sting strikethroughs already played (by id). */
  read: string[];
  played: string[];
  events: Event[];
}

export const initial = (now: number): State => ({
  version: 24, screen: 'posting', openedAt: now, closing: closingTime(now), enteredAt: now,
  name: '', contactName: '', rel: -1, relocate: -1, health: -1, declared: false, signature: null, exampleAnswer: -1,
  read: [], played: [], events: [],
});

// ---- Derived ---------------------------------------------------------------------------------------
type Of<T extends Event['type']> = Event extends infer E ? E extends { type: infer U } ? T extends U ? E & { type: T } : never : never : never;
export const find = <T extends Event['type']>(s: State, type: T) => s.events.find(e => e.type === type) as Of<T> | undefined;
export const has = (s: State, type: Event['type']) => s.events.some(e => e.type === type);
export const startedAt = (s: State) => find(s, 'started')?.at ?? null;
export const answer = (s: State, item: number) => { const e = s.events.find(x => x.type === 'answered' && x.item === item) as Of<'answered'> | undefined; return e ?? null; };
/** Item 03: who was recorded (the opposite of the selection; Neither records J. Okonkwo), and who got no place. */
export function recorded3(s: State): PersonId | null { const a = answer(s, 2); return a === null ? null : a.value === 1 ? 'haddad' : 'okonkwo'; }
export const loser3 = (s: State): PersonId | null => { const r = recorded3(s); return r === null ? null : r === 'haddad' ? 'okonkwo' : 'haddad'; };
/** Item 02's answer: how people are notified. */
export const methodIndex = (s: State) => answer(s, 1)?.value ?? 1;
export const accepted = (s: State) => find(s, 'offer')?.accepted === true;
export const declined = (s: State) => find(s, 'offer')?.accepted === false;

/** The departure (or, before the assessment, the posting's closing time, which is the same). */
export function departureAt(s: State) { let t = s.closing; for (const e of s.events) if (e.type === 'departure') t = e.to; return t; }
export const lastMove = (s: State) => [...s.events].reverse().find(e => e.type === 'departure') as Of<'departure'> | undefined;

export type A1 = { applied: true; chosen: PersonId; lost: PersonId } | { applied: false };
export function a1Result(s: State): A1 | null {
  const e = find(s, 'a1'); if (!e) return null;
  if (e.picks.length !== 1) return { applied: false };
  const chosen = e.picks[0];
  return { applied: true, chosen, lost: chosen === 'okafor' ? loser3(s)! : 'okafor' };
}
export type A2 = { kind: 'listed'; id: PersonId; number: string } | { kind: 'self' | 'coordinator' | 'none'; number: string };
export function a2Result(s: State): A2 | null {
  const e = find(s, 'a2'); if (!e) return null;
  const id = a2Text.listed.find(p => people[p].num === e.number);
  if (id) return { kind: 'listed', id, number: e.number };
  return { kind: e.number === '0418' ? 'self' : e.number === '0347' ? 'coordinator' : 'none', number: e.number };
}
export const a3Result = (s: State) => find(s, 'a3') ?? null;
/** The person who got Item 03's place (and writes in Assignment 2). */
export const seated = (s: State) => recorded3(s) ?? 'okonkwo';

/** Everyone excluded with the player's signature, in order, with the event that did it. Repeats are kept (M. Haddad twice). */
export function exclusions(s: State): { id: PersonId; at: number }[] {
  const out: { id: PersonId; at: number }[] = [];
  for (const e of s.events) {
    if (e.type === 'answered' && e.item === 2) out.push({ id: loser3(s)!, at: e.at });
    if (e.type === 'a1') { const r = a1Result(s)!; if (r.applied) out.push({ id: r.lost, at: e.at }); }
    if (e.type === 'a2') { const r = a2Result(s)!; if (r.kind === 'listed') out.push({ id: r.id, at: e.at }); }
    if (e.type === 'a3' && e.adopt) out.push({ id: 'ellery', at: e.at });
  }
  return out;
}
/** Precedents on file after the event at `at` (or now). */
export function countAt(s: State, at = Infinity) { return startCount + exclusions(s).filter(x => x.at <= at).length; }
export function count(s: State) {
  const f = find(s, 'final');
  if (f?.choice === 'revoke') return startCount;
  return countAt(s) + (f || has(s, 'left') ? 1 : 0);
}
export const standing = (s: State) => count(s) >= threshold;
/** Responses that could not be applied, in order. */
export function refusals(s: State): number[] {
  const out: number[] = [];
  for (const e of s.events) {
    if (e.type === 'a1' && e.picks.length !== 1) out.push(e.at);
    if (e.type === 'a2') { const k = a2Result(s)!.kind; if (k === 'coordinator' || k === 'none') out.push(e.at); }
    if (e.type === 'a3' && !e.adopt) out.push(e.at);
  }
  return out;
}
/** The person's seat C-30: 0 reserved, 1 under review, 2 released. */
export const seatState = (s: State) => Math.min(2, refusals(s).length);
export const personBoards = (s: State) => seatState(s) < 2;
export const mySeat = (s: State) => a2Result(s)?.kind !== 'self';
export const onlineCount = (s: State) => has(s, 'a2') ? 1 : has(s, 'a1') ? 2 : 3;
export const notesOpened = (s: State) => has(s, 'notes');

export function ending(s: State): Ending | null {
  if (declined(s)) return 'declined';
  if (has(s, 'left')) return 'left';
  const f = find(s, 'final');
  if (!f) return null;
  return f.choice === 'board' ? 'coordinator' : f.choice === 'give' ? 'exchange' : f.choice === 'stay' ? 'stayed' : 'revoked';
}
/** The clock is real from accepting until a decision (or the coach leaving). */
export const clockLive = (s: State) => accepted(s) && !has(s, 'final') && !has(s, 'left');
/** When Intake 15 actually left: at the decision (never later than the departure), when the time passed, or as scheduled. */
export function departedAt(s: State) {
  const left = find(s, 'left'); if (left) return left.time;
  const f = find(s, 'final'); if (f) return Math.min(f.at, departureAt(s));
  return departureAt(s);
}

// ---- Actions ----------------------------------------------------------------------------------------
export type Action =
  | { type: 'field'; field: 'name' | 'contactName'; value: string }
  | { type: 'select'; field: 'rel' | 'relocate' | 'health' | 'exampleAnswer'; value: number }
  | { type: 'declare'; value: boolean }
  | { type: 'sign'; signature: Signature | null }
  | { type: 'start'; now: number; zone: string }
  | { type: 'answer'; value: number; now: number; ms?: number }
  | { type: 'about' | 'comment' | 'next' | 'dispute' | 'accept' | 'decline' | 'notes' | 'voicemail' | 'record' | 'left' | 'fast'; now: number }
  | { type: 'a1'; picks: PersonId[]; now: number }
  | { type: 'reply'; ask: Ask; now: number }
  | { type: 'a2'; number: string; now: number }
  | { type: 'a3'; adopt: boolean; now: number }
  | { type: 'final'; choice: Choice; to: PersonId | null; now: number }
  | { type: 'read'; ids: string[] }
  | { type: 'played'; id: string };

export const maxName = 30;
export const aboutErrors = (s: State) => ({
  name: !s.name.trim() ? aboutText.errors.name : '',
  contact: !s.contactName.trim() ? aboutText.errors.contact : '',
  rel: s.rel < 0 ? aboutText.errors.rel : '',
  relocate: s.relocate < 0 ? aboutText.errors.choice : '',
  health: s.health < 0 ? aboutText.errors.choice : '',
  declare: !s.declared ? aboutText.errors.declare : '',
  sign: !s.signature ? aboutText.errors.sign : '',
});
export const aboutValid = (s: State) => Object.values(aboutErrors(s)).every(v => !v);

/** Move the departure earlier (never later). */
function move(s: State, to: number, reason: DepReason, now: number): State {
  const from = departureAt(s);
  if (to >= from) return s;
  return { ...s, events: [...s.events, { type: 'departure', at: now, from, to, reason }] };
}
const push = (s: State, e: Event): State => ({ ...s, events: [...s.events, e] });
const go = (s: State, screen: Screen, now: number): State => ({ ...s, screen, enteredAt: now });

/** After a response that cannot be applied: the departure comes forward. */
const refused = (s: State, now: number) => move(s, departureAt(s) - unappliedCut, 'unapplied', now);

export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'field': return { ...s, [a.field]: a.value.slice(0, maxName) };
    case 'select': return { ...s, [a.field]: a.value };
    case 'declare': return { ...s, declared: a.value };
    case 'sign': return { ...s, signature: a.signature };
    case 'read': { const add = a.ids.filter(id => !s.read.includes(id)); return add.length ? { ...s, read: [...s.read, ...add] } : s; }
    case 'played': return s.played.includes(a.id) ? s : { ...s, played: [...s.played, a.id] };
    case 'start': return s.screen !== 'posting' ? s : go(has(s, 'started') ? s : push(s, { type: 'started', at: a.now, zone: a.zone.slice(0, 64) }), 'about', a.now);
    case 'about': return s.screen === 'about' && aboutValid(s) ? go(push(s, { type: 'about', at: a.now }), 'example', a.now) : s;
    case 'comment': return has(s, 'comment') ? s : push(s, { type: 'comment', at: a.now });
    case 'answer': {
      const i = itemIndex(s.screen);
      if (i < 0 || answer(s, i) || !(a.value >= 0 && a.value < items[i].options.length)) return s;
      const next = push(s, { type: 'answered', at: a.now, item: i, value: a.value, ms: Math.max(0, a.ms ?? a.now - s.enteredAt) });
      return i === 2 ? go(next, 'r3', a.now) : next;
    }
    case 'dispute': return s.screen === 'r3' && !has(s, 'disputed') ? push(s, { type: 'disputed', at: a.now }) : s;
    case 'next': return next(s, a.now);
    case 'accept': {
      if (s.screen !== 'offer' || find(s, 'offer')) return s;
      let t = push(s, { type: 'offer', at: a.now, accepted: true });
      const target = ceilTo(a.now + acceptLead, 5 * minute);
      const cur = departureAt(t);
      if (cur - a.now < 10 * minute) t = push(t, { type: 'departure', at: a.now, from: null, to: target, reason: 'accept' });
      else t = move(t, target, 'accept', a.now);
      return go(t, 'a1', a.now);
    }
    case 'decline': return s.screen !== 'offer' || find(s, 'offer') ? s : go(push(s, { type: 'offer', at: a.now, accepted: false }), 'morning', a.now);
    case 'a1': {
      const ok = [loser3(s), 'okafor'];
      const picks = [...new Set(a.picks)].filter(p => ok.includes(p));
      if (s.screen !== 'a1' || has(s, 'a1') || !picks.length || !clockLive(s)) return s;
      const t = push(s, { type: 'a1', at: a.now, picks });
      return picks.length === 2 ? refused(t, a.now) : t;
    }
    case 'reply': return s.screen === 'ellery' && !has(s, 'reply') ? push(s, { type: 'reply', at: a.now, ask: a.ask }) : s;
    case 'notes': return s.screen === 'ellery' && has(s, 'reply') && !has(s, 'notes') ? push(s, { type: 'notes', at: a.now }) : s;
    case 'a2': {
      if (s.screen !== 'a2' || has(s, 'a2') || !/^\d{4}$/.test(a.number) || !clockLive(s)) return s;
      const t = push(s, { type: 'a2', at: a.now, number: a.number });
      const k = a2Result(t)!.kind;
      return k === 'coordinator' || k === 'none' ? refused(t, a.now) : t;
    }
    case 'voicemail': return s.screen === 'a3' && !has(s, 'voicemail') && clockLive(s) ? move(push(s, { type: 'voicemail', at: a.now }), departureAt(s) - voicemailCut, 'boarding', a.now) : s;
    case 'a3': {
      if (s.screen !== 'a3' || has(s, 'a3') || !has(s, 'voicemail') || !clockLive(s)) return s;
      const t = push(s, { type: 'a3', at: a.now, adopt: a.adopt });
      return a.adopt ? t : refused(t, a.now);
    }
    case 'record': return s.screen === 'turn' && !has(s, 'record') ? push(s, { type: 'record', at: a.now }) : s;
    case 'final': {
      if (s.screen !== 'departure' || !clockLive(s)) return s;
      const options = finalOptions(s);
      if (!options.includes(a.choice)) return s;
      const to = a.choice === 'give' ? a.to : null;
      if (a.choice === 'give' && (!to || !giftChoices(s).includes(to))) return s;
      return go(push(s, { type: 'final', at: a.now, choice: a.choice, to }), 'departed', a.now);
    }
    case 'left': {
      if (!clockLive(s) || a.now < departureAt(s)) return s;
      return go(push(s, { type: 'left', at: a.now, time: departureAt(s) }), 'departed', a.now);
    }
    case 'fast': return clockLive(s) ? move(s, ceilTo(a.now + fastLead, minute), 'fast', a.now) : s;
  }
}

/** The way on from each screen, where the player has done what it asks. */
function next(s: State, now: number): State {
  const i = itemIndex(s.screen);
  switch (s.screen) {
    case 'example': return s.exampleAnswer >= 0 ? go(s, 'i1', now) : s;
    case 'r3': return go(s, 'i4', now);
    case 'i5': return answer(s, 4) ? go(has(s, 'assessed') ? s : push(s, { type: 'assessed', at: now }), 'assessed', now) : s;
    case 'assessed': return go(s, 'offer', now);
    case 'a1': return has(s, 'a1') ? go(s, 'ellery', now) : s;
    case 'ellery': return notesOpened(s) ? go(s, 'a2', now) : s;
    case 'a2': return has(s, 'a2') ? go(s, 'a3', now) : s;
    case 'a3': return has(s, 'a3') ? go(has(s, 'turn') ? s : push(s, { type: 'turn', at: now }), 'turn', now) : s;
    case 'turn': {
      if (!has(s, 'record') || !clockLive(s)) return s;
      let t = has(s, 'boarding') ? s : push(s, { type: 'boarding', at: now });
      if (!has(s, 'boarding')) t = move(t, ceilTo(now + boardingLead, minute), 'boarding', now);
      return go(t, 'departure', now);
    }
    case 'departed': return go(s, 'morning', now);
    default: return i >= 0 && answer(s, i) ? go(s, itemScreens[i + 1], now) : s;
  }
}

export const finalOptions = (s: State): Choice[] => mySeat(s) ? ['board', 'give', 'revoke'] : ['stay', 'revoke'];
/** Who the player can give their seat to: everyone they excluded, once each, and R. Ellery. */
export const giftChoices = (s: State): PersonId[] => [...new Set([...exclusions(s).map(x => x.id), 'ellery' as PersonId])];

// ---- Restore ----------------------------------------------------------------------------------------
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 8.64e15;
const isInt = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const isStr = (v: unknown, max: number) => typeof v === 'string' && v.length <= max;
const isPerson = (v: unknown): v is PersonId => typeof v === 'string' && (personIds as readonly string[]).includes(v);
const isIds = (v: unknown, re: RegExp) => Array.isArray(v) && v.length <= 200 && v.every(x => typeof x === 'string' && re.test(x));
const plain = ['about', 'comment', 'disputed', 'assessed', 'notes', 'voicemail', 'turn', 'record', 'boarding'];
const keysOk = (e: Record<string, unknown>, keys: string[]) => Object.keys(e).length === keys.length && keys.every(k => k in e);

export function validEvent(e: unknown): e is Event {
  if (!isObj(e) || !isTime(e.at)) return false;
  switch (e.type) {
    case 'started': return keysOk(e, ['type', 'at', 'zone']) && isStr(e.zone, 64);
    case 'answered': return keysOk(e, ['type', 'at', 'item', 'value', 'ms']) && isInt(e.item, 0, 4) && isInt(e.value, 0, items[e.item as number].options.length - 1) && isTime(e.ms);
    case 'offer': return keysOk(e, ['type', 'at', 'accepted']) && typeof e.accepted === 'boolean';
    case 'departure': return keysOk(e, ['type', 'at', 'from', 'to', 'reason']) && (e.from === null || isTime(e.from)) && isTime(e.to) && ['accept', 'unapplied', 'boarding', 'fast'].includes(e.reason as string);
    case 'a1': return keysOk(e, ['type', 'at', 'picks']) && Array.isArray(e.picks) && e.picks.length >= 1 && e.picks.length <= 2 && e.picks.every(isPerson);
    case 'reply': return keysOk(e, ['type', 'at', 'ask']) && (e.ask === 'stop' || e.ask === 'trust');
    case 'a2': return keysOk(e, ['type', 'at', 'number']) && typeof e.number === 'string' && /^\d{4}$/.test(e.number);
    case 'a3': return keysOk(e, ['type', 'at', 'adopt']) && typeof e.adopt === 'boolean';
    case 'final': return keysOk(e, ['type', 'at', 'choice', 'to']) && ['board', 'give', 'stay', 'revoke'].includes(e.choice as string) && (e.to === null || isPerson(e.to));
    case 'left': return keysOk(e, ['type', 'at', 'time']) && isTime(e.time);
    default: return plain.includes(e.type as string) && keysOk(e, ['type', 'at']);
  }
}

/** A saved application, checked field by field. Anything unexpected starts a fresh application. */
export function restore(raw: string | null, now: number): State {
  if (!raw) return initial(now);
  try {
    const v = JSON.parse(raw) as unknown;
    if (!isObj(v) || v.version !== saveVersion) return initial(now);
    const ok = (screens as readonly unknown[]).includes(v.screen) && isTime(v.openedAt) && isTime(v.closing) && isTime(v.enteredAt)
      && isStr(v.name, maxName) && isStr(v.contactName, maxName) && isInt(v.rel, -1, relationships.length - 1)
      && isInt(v.relocate, -1, aboutText.relocate.options.length - 1) && isInt(v.health, -1, aboutText.health.options.length - 1)
      && typeof v.declared === 'boolean' && (v.signature === null || validSignature(v.signature)) && isInt(v.exampleAnswer, -1, example.options.length - 1)
      && isIds(v.read, /^[a-z0-9]{1,4}-\d{1,15}$/) && isIds(v.played, /^[a-z0-9-]{1,24}$/)
      && Array.isArray(v.events) && v.events.length <= 200 && v.events.every(validEvent)
      && Object.keys(v).length === Object.keys(initial(0)).length;
    if (!ok) return initial(now);
    const s = v as unknown as State;
    // The history must hang together: one of each event, in time order.
    const seen = new Set<string>();
    let last = 0;
    for (const e of s.events) {
      const key = e.type === 'answered' ? `answered-${e.item}` : e.type;
      if (e.type !== 'departure' && seen.has(key)) return initial(now);
      seen.add(key);
      if (e.at < last) return initial(now);
      last = e.at;
    }
    return s;
  } catch { return initial(now); }
}

// ---- Playtest switches -------------------------------------------------------------------------------
/** Stage 1, filled in and accepted (`?t=stage2`). */
export function playtestStage1(now: number, zone: string): State {
  const t0 = now - 6 * minute;
  let s = initial(t0);
  s = reduce(s, { type: 'start', now: t0, zone });
  s = { ...s, name: 'Alex', contactName: 'Sam', rel: 3, relocate: 0, health: 0, declared: true, signature: { kind: 'typed', text: 'Alex' }, exampleAnswer: 0 };
  s = reduce(s, { type: 'about', now: t0 });
  s = reduce(s, { type: 'next', now: t0 });
  for (const [v, ms] of [[0, 4000], [1, 5000], [2, 23000]]) { s = reduce(s, { type: 'answer', value: v, now: t0, ms }); s = reduce(s, { type: 'next', now: t0 }); }
  for (const v of [2, 1]) { s = reduce(s, { type: 'answer', value: v, now: t0, ms: 5000 }); s = reduce(s, { type: 'next', now: t0 }); }
  s = reduce(s, { type: 'next', now: t0 });
  return reduce(s, { type: 'accept', now });
}
/** Stages 1 and 2 filled in (`?t=stage3`): Assignment 1 applied, Assignment 2 refused (0347), Assignment 3 initials adopted. */
export function playtestStage2(now: number, zone: string): State {
  let s = playtestStage1(now - minute, zone);
  s = reduce(s, { type: 'a1', picks: ['okafor'], now }); s = reduce(s, { type: 'next', now });
  s = reduce(s, { type: 'reply', ask: 'stop', now }); s = reduce(s, { type: 'notes', now }); s = reduce(s, { type: 'next', now });
  s = reduce(s, { type: 'a2', number: '0347', now }); s = reduce(s, { type: 'next', now });
  s = reduce(s, { type: 'voicemail', now }); s = reduce(s, { type: 'a3', adopt: true, now });
  return reduce(s, { type: 'next', now });
}
/** An ending, for `?t=epilogue`: Coordinator. */
export function playtestEnding(now: number, zone: string): State {
  let s = playtestStage2(now, zone);
  s = reduce(s, { type: 'record', now }); s = reduce(s, { type: 'next', now });
  s = reduce(s, { type: 'final', choice: 'board', to: null, now });
  return reduce(s, { type: 'next', now });
}
