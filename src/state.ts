// Progression rules and the versioned saved state. The event list is the single factual history; everything the
// player sees after the fact (the departure, the ending, the truth) is derived from it.
import { items, relationships, example, rotation, figures, type PersonId, type Ending } from './content';
import { validSignature, type Signature } from './signature';

export const saveVersion = 30;
export const storageKey = 'aptitude-pending:v30';
/** Older saves (the overhaul, the four-stage game) start fresh. */
export const oldStorageKeys = ['aptitude-pending:v24', 'aptitude-pending:v23', 'aptitude-pending:v22'];

export const screens = ['posting', 'about', 'example', 'i1', 'i2', 'i3', 'i4', 'i5', 'assessed', 'offer', 'coach', 'truth'] as const;
export type Screen = typeof screens[number];
export const stage1Screens: readonly Screen[] = screens.slice(0, 9);
export const stage2Screens: readonly Screen[] = ['offer', 'coach', 'truth'];
export const itemScreens: readonly Screen[] = ['i1', 'i2', 'i3', 'i4', 'i5'];
export const itemIndex = (s: Screen) => itemScreens.indexOf(s);

const minute = 60_000;
/** On entering the offer, the departure: this far from now, rounded up to the minute. */
export const offerLead = 5 * minute;
/** `&fast`: the departure about this far away (rounded up to the minute). */
export const fastLead = minute;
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

export type Response = 'accept' | 'mark' | 'decline';
export const responses: readonly Response[] = ['accept', 'mark', 'decline'];
export type DepReason = 'offer' | 'fast';

export type Event =
  | { type: 'started'; at: number; zone: string }
  /** About you signed; the example comment changed; the assessment; the offer opened; the truth opened. */
  | { type: 'about' | 'comment' | 'assessed' | 'offered' | 'truth'; at: number }
  /** Items 01–05 (`item` 0–4), with the time taken. Item 04 is recorded differently from `value` (see `recorded4`). */
  | { type: 'answered'; at: number; item: number; value: number; ms: number }
  /** Intake 15's departure moved earlier (or, if it had already passed, was set: `from` null). */
  | { type: 'departure'; at: number; from: number | null; to: number; reason: DepReason }
  /** The player's response to the offer. */
  | { type: 'response'; at: number; choice: Response }
  /** The departure time passed before the player responded: the coach left at `time`. */
  | { type: 'left'; at: number; time: number };

export interface State {
  version: 30;
  screen: Screen;
  /** When the posting was first opened; the closing time follows from it. */
  openedAt: number;
  closing: number;
  /** When the current screen was entered. */
  enteredAt: number;
  // About you, kept while it is filled in.
  name: string;
  contactName: string;
  /** Index into `relationships`, or -1. */
  rel: number;
  declared: boolean;
  signature: Signature | null;
  exampleAnswer: number;
  /** Notifications read, and sting strikethroughs already played (by id). */
  read: string[];
  played: string[];
  events: Event[];
}

export const initial = (now: number): State => ({
  version: 30, screen: 'posting', openedAt: now, closing: closingTime(now), enteredAt: now,
  name: '', contactName: '', rel: -1, declared: false, signature: null, exampleAnswer: -1,
  read: [], played: [], events: [],
});

// ---- Derived ---------------------------------------------------------------------------------------
type Of<T extends Event['type']> = Event extends infer E ? E extends { type: infer U } ? T extends U ? E & { type: T } : never : never : never;
export const find = <T extends Event['type']>(s: State, type: T) => s.events.find(e => e.type === type) as Of<T> | undefined;
export const has = (s: State, type: Event['type']) => s.events.some(e => e.type === type);
export const answer = (s: State, item: number) => { const e = s.events.find(x => x.type === 'answered' && x.item === item) as Of<'answered'> | undefined; return e ?? null; };
/** Item 04: who was recorded (the opposite of the selection; Neither records J. Okonkwo). */
export function recorded4(s: State): PersonId | null { const a = answer(s, 3); return a === null ? null : a.value === 1 ? 'haddad' : 'okonkwo'; }
/** Item 04: who got no place, and so is spared (the person chosen; after Neither, M. Haddad). */
export const spared = (s: State): PersonId | null => { const r = recorded4(s); return r === null ? null : r === 'haddad' ? 'okonkwo' : 'haddad'; };
export const choseNeither = (s: State) => answer(s, 3)?.value === 2;
/** Item 02's answer: how people are notified, and how the truth arrives. 0 in person, 1 in writing, 2 by phone, 3 through someone else. */
export const methodIndex = (s: State) => answer(s, 1)?.value ?? 1;
export const item1Correct = (s: State) => answer(s, 0)?.value === rotation.correct;
export const item3Correct = (s: State) => answer(s, 2)?.value === figures.correct;
/** Item 05's answer, as it reads in a sentence: "order of application". */
export const rule = (s: State) => items[4].options[answer(s, 4)?.value ?? 0].toLowerCase();

/** The departure (or, before the assessment, the posting's closing time, which is the same). */
export function departureAt(s: State) { let t = s.closing; for (const e of s.events) if (e.type === 'departure') t = e.to; return t; }
export const lastMove = (s: State) => [...s.events].reverse().find(e => e.type === 'departure') as Of<'departure'> | undefined;

export function ending(s: State): Ending | null {
  const left = find(s, 'left'); if (left) return 'left';
  const r = find(s, 'response');
  if (!r) return null;
  return r.choice === 'accept' ? 'stayed' : r.choice === 'mark' ? 'mark' : 'declined';
}
/** The clock is real from the offer until the player responds (or the coach leaves). */
export const clockLive = (s: State) => has(s, 'offered') && !find(s, 'response') && !has(s, 'left');
/** When Intake 15 left: at the approval, when the time passed, or (declined) as scheduled. Null if it did not. */
export function departedAt(s: State): number | null {
  const k = ending(s);
  if (k === 'mark' || k === null) return null;
  if (k === 'left') return find(s, 'left')!.time;
  if (k === 'stayed') return Math.min(find(s, 'response')!.at, departureAt(s));
  return departureAt(s);
}

// ---- Actions ----------------------------------------------------------------------------------------
export type Action =
  | { type: 'field'; field: 'name' | 'contactName'; value: string }
  | { type: 'select'; field: 'rel' | 'exampleAnswer'; value: number }
  | { type: 'declare'; value: boolean }
  | { type: 'sign'; signature: Signature | null }
  | { type: 'start'; now: number; zone: string }
  | { type: 'answer'; value: number; now: number; ms?: number }
  | { type: 'about' | 'comment' | 'next' | 'left' | 'fast' | 'truth'; now: number }
  | { type: 'respond'; choice: Response; now: number }
  | { type: 'read'; ids: string[] }
  | { type: 'played'; id: string };

export const maxName = 30;
export const aboutErrors = (s: State, text: { name: string; contact: string; rel: string; declare: string; sign: string }) => ({
  name: !s.name.trim() ? text.name : '',
  contact: !s.contactName.trim() ? text.contact : '',
  rel: s.rel < 0 ? text.rel : '',
  declare: !s.declared ? text.declare : '',
  sign: !s.signature ? text.sign : '',
});
export const aboutValid = (s: State) => !!s.name.trim() && !!s.contactName.trim() && s.rel >= 0 && s.declared && !!s.signature;

/** Move the departure earlier (never later). */
function move(s: State, to: number, reason: DepReason, now: number): State {
  const from = departureAt(s);
  if (to >= from) return s;
  return push(s, { type: 'departure', at: now, from, to, reason });
}
const push = (s: State, e: Event): State => ({ ...s, events: [...s.events, e] });
const go = (s: State, screen: Screen, now: number): State => ({ ...s, screen, enteredAt: now });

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
    case 'comment': return s.screen === 'example' && !has(s, 'comment') ? push(s, { type: 'comment', at: a.now }) : s;
    case 'answer': {
      const i = itemIndex(s.screen);
      if (i < 0 || answer(s, i) || !(Number.isInteger(a.value) && a.value >= 0 && a.value < items[i].options.length)) return s;
      return push(s, { type: 'answered', at: a.now, item: i, value: a.value, ms: Math.max(0, a.ms ?? a.now - s.enteredAt) });
    }
    case 'next': return next(s, a.now);
    case 'respond': return clockLive(s) && s.screen === 'offer' && a.now < departureAt(s) ? go(push(s, { type: 'response', at: a.now, choice: a.choice }), 'coach', a.now) : s;
    case 'left': {
      if (!clockLive(s) || a.now < departureAt(s)) return s;
      return go(push(s, { type: 'left', at: a.now, time: departureAt(s) }), 'coach', a.now);
    }
    case 'fast': return clockLive(s) ? move(s, ceilTo(a.now + fastLead, minute), 'fast', a.now) : s;
    case 'truth': return s.screen === 'coach' && ending(s) ? go(has(s, 'truth') ? s : push(s, { type: 'truth', at: a.now }), 'truth', a.now) : s;
  }
}

/** Entering the offer: the departure is brought forward to 5 minutes from now (or set, if it has already passed). */
function enterOffer(s: State, now: number): State {
  if (has(s, 'offered')) return go(s, 'offer', now);
  let t = push(s, { type: 'offered', at: now });
  const target = ceilTo(now + offerLead, minute);
  t = departureAt(t) > target ? move(t, target, 'offer', now) : push(t, { type: 'departure', at: now, from: null, to: target, reason: 'offer' });
  return go(t, 'offer', now);
}

/** The way on from each screen, where the player has done what it asks. */
function next(s: State, now: number): State {
  const i = itemIndex(s.screen);
  switch (s.screen) {
    case 'example': return s.exampleAnswer >= 0 ? go(has(s, 'comment') ? s : push(s, { type: 'comment', at: now }), 'i1', now) : s;
    case 'i5': return answer(s, 4) ? go(has(s, 'assessed') ? s : push(s, { type: 'assessed', at: now }), 'assessed', now) : s;
    case 'assessed': return enterOffer(s, now);
    default: return i >= 0 && answer(s, i) ? go(s, itemScreens[i + 1], now) : s;
  }
}

/** A typed mark that is the same as the typed signature is not a mark. */
export const isOwnSignature = (s: State, mark: string) => s.signature?.kind === 'typed' && s.signature.text.trim().toLowerCase() === mark.trim().toLowerCase();

// ---- Restore ----------------------------------------------------------------------------------------
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 8.64e15;
const isInt = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const isStr = (v: unknown, max: number) => typeof v === 'string' && v.length <= max;
const isIds = (v: unknown, re: RegExp) => Array.isArray(v) && v.length <= 200 && v.every(x => typeof x === 'string' && re.test(x));
const plain = ['about', 'comment', 'assessed', 'offered', 'truth'];
const keysOk = (e: Record<string, unknown>, keys: string[]) => Object.keys(e).length === keys.length && keys.every(k => k in e);

export function validEvent(e: unknown): e is Event {
  if (!isObj(e) || !isTime(e.at)) return false;
  switch (e.type) {
    case 'started': return keysOk(e, ['type', 'at', 'zone']) && isStr(e.zone, 64);
    case 'answered': return keysOk(e, ['type', 'at', 'item', 'value', 'ms']) && isInt(e.item, 0, 4) && isInt(e.value, 0, items[e.item as number].options.length - 1) && isTime(e.ms);
    case 'departure': return keysOk(e, ['type', 'at', 'from', 'to', 'reason']) && (e.from === null || isTime(e.from)) && isTime(e.to) && ['offer', 'fast'].includes(e.reason as string);
    case 'response': return keysOk(e, ['type', 'at', 'choice']) && (responses as readonly unknown[]).includes(e.choice);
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
      && typeof v.declared === 'boolean' && (v.signature === null || validSignature(v.signature)) && isInt(v.exampleAnswer, -1, example.options.length - 1)
      && isIds(v.read, /^[a-z0-9]{1,4}-\d{1,15}$/) && isIds(v.played, /^[a-z0-9-]{1,24}$/)
      && Array.isArray(v.events) && v.events.length <= 100 && v.events.every(validEvent)
      && Object.keys(v).length === Object.keys(initial(0)).length;
    if (!ok) return initial(now);
    const s = v as unknown as State;
    // The history must hang together: one of each event (departures aside), in time order, and the screen reached.
    const seen = new Set<string>();
    let last = 0;
    for (const e of s.events) {
      const key = e.type === 'answered' ? `answered-${e.item}` : e.type;
      if (e.type !== 'departure' && seen.has(key)) return initial(now);
      seen.add(key);
      if (e.at < last) return initial(now);
      last = e.at;
    }
    if (has(s, 'response') && has(s, 'left')) return initial(now);
    const needs: Partial<Record<Screen, boolean>> = {
      example: has(s, 'about'), assessed: has(s, 'assessed'), offer: has(s, 'offered'), coach: ending(s) !== null, truth: has(s, 'truth'),
    };
    if (needs[s.screen] === false) return initial(now);
    const i = itemIndex(s.screen);
    if (i >= 0 && !(has(s, 'about') && itemScreens.slice(0, i).every((_, k) => answer(s, k)))) return initial(now);
    return s;
  } catch { return initial(now); }
}

// ---- Playtest switches -------------------------------------------------------------------------------
export interface PlaytestAnswers { rel: number; via: number; chose: number }
const defaults: PlaytestAnswers = { rel: 4, via: 1, chose: 0 };
/** Stage 1 filled in (`?t=offer`): Sam; contact Alex, friend; Items 01 and 03 correct; Item 02 In writing; Item 04 M. Haddad;
 * Item 05 Order of application; a typed signature. Then the offer opens. */
export function playtestOffer(now: number, zone: string, o: PlaytestAnswers = defaults): State {
  const t0 = now - 4 * minute;
  let s = initial(t0);
  s = reduce(s, { type: 'start', now: t0, zone });
  s = { ...s, name: 'Sam', contactName: 'Alex', rel: o.rel, declared: true, signature: { kind: 'typed', text: 'Sam' }, exampleAnswer: 0 };
  s = reduce(s, { type: 'about', now: t0 });
  s = reduce(s, { type: 'next', now: t0 });
  for (const v of [rotation.correct, o.via, figures.correct, o.chose, 0]) { s = reduce(s, { type: 'answer', value: v, now: t0, ms: 5000 }); s = reduce(s, { type: 'next', now: t0 }); }
  return reduce(s, { type: 'next', now });
}
/** An ending (`?t=end`), at the truth. */
export function playtestEnd(now: number, zone: string, endingKind: Ending, o: PlaytestAnswers = defaults): State {
  let s = playtestOffer(now - (endingKind === 'left' ? 8 : 2) * minute, zone, o);
  if (endingKind === 'left') s = reduce(s, { type: 'left', now: departureAt(s) });
  else s = reduce(s, { type: 'respond', choice: endingKind === 'stayed' ? 'accept' : endingKind === 'mark' ? 'mark' : 'decline', now: now - minute });
  return reduce(s, { type: 'truth', now });
}
