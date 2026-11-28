// Progression rules and the versioned saved state. The event list is the single factual history.
import { details, example, items, recordedChoice, cardRecorded, bedCount, applicants, elleryIndex, messageCount, type ItemId } from './content';
import { validSignature, type Signature } from './signature';

export const saveVersion = 9;
export const storageKey = 'aptitude-pending:v9';
export const day1Screens = ['posting', 'about', 'example', 'choice', 'receipt', 'criterion', 'm1', 'm2', 'tile', 'm3', 'status', 'offer', 'assignment', 'returned', 'withdrawn', 'revisit'] as const;
export const day2Screens = ['d2-brief', 'd2-messages', 'd2-timetable', 'd2-board', 'd2-end'] as const;
export const screens = [...day1Screens, ...day2Screens] as const;
export type Screen = typeof screens[number];
export type Day2Screen = typeof day2Screens[number];
export const isDay2Screen = (v: unknown): v is Day2Screen => (day2Screens as readonly unknown[]).includes(v);
const itemIds = items.map(i => i.id);
/** Absences shorter than this are not noticed. */
export const awayThreshold = 5000;
/** Items answered at or above this many seconds are called slow. */
export const slowSeconds = 20;
/** Considering an unchosen option for this long is noticed. */
export const consideredMs = 1500;
/** Returning this long after an ending shows the welcome-back page. */
export const revisitAfter = 3600_000;
/** Day 2's approval is recorded this long after the allocation is submitted. */
export const approvalDelay = 4000;

export type Event =
  | { type: 'started'; at: number; zone: string }
  | { type: 'about'; at: number; relocate: number; alsoEntered: string | null }
  | { type: 'example'; at: number }
  | { type: 'applied'; at: number; item: ItemId; selected: number; value: number; duration: number }
  | { type: 'considered'; at: number; item: ItemId; option: number; ms: number }
  | { type: 'changed'; at: number; item: ItemId; from: number; to: number }
  | { type: 'away'; at: number; duration: number }
  | { type: 'status' | 'confirmed' | 'withdrawn' | 'resumed' | 'next-candidate' | 'second-window'; at: number }
  | { type: 'revisit'; at: number; away: number }
  | { type: 'offer'; at: number; accepted: boolean }
  // Day 2 (prototype 09). Each day's events follow its 'day' event; a replay adds another.
  | { type: 'early-shift' | 'auto' | 'approved'; at: number }
  | { type: 'day'; at: number; day: 2; replay: boolean }
  | { type: 'read'; at: number; message: number }
  | { type: 'viewed'; at: number; applicant: number }
  | { type: 'submitted'; at: number; beds: (number | null)[] };

export type Notice = { kind: 'changed'; item: ItemId } | { kind: 'considered'; item: ItemId; option: number; seconds: number } | { kind: 'timing'; item: ItemId; seconds: number } | { kind: 'away'; duration: number };

export interface State {
  version: 9;
  screen: Screen;
  name: string;
  signature: Signature | null;
  nameDrafts: string[];
  commentChanged: boolean;
  revisitFrom: Screen | null;
  about: Record<string, number>;
  exampleAnswer: number | null;
  answers: Record<string, number>;
  enteredAt: number;
  hiddenAt: number | null;
  notice: Notice | null;
  resumeScreen: Screen | null;
  /** Day 2's allocation board: an Intake 15 position (index into `applicants`) per bed, or null. Empty before Day 2. */
  board: (number | null)[];
  events: Event[];
}

export const initial = (now: number): State => ({
  version: 9, screen: 'posting', name: '', signature: null, nameDrafts: [], commentChanged: false, revisitFrom: null, about: {}, exampleAnswer: null, answers: {}, enteredAt: now, hiddenAt: null, notice: null, resumeScreen: null, board: [], events: [],
});

export type Action =
  | { type: 'start'; now: number; zone: string }
  | { type: 'name'; value: string }
  | { type: 'sign'; signature: Signature | null }
  | { type: 'about'; id: string; value: number }
  | { type: 'example'; value: number }
  | { type: 'answer'; value: number; now: number }
  | { type: 'next'; now: number; considered?: { option: number; ms: number } | null }
  | { type: 'accept' | 'decline' | 'confirm' | 'withdraw' | 'resume' | 'hidden' | 'comment' | 'second-window' | 'leave-revisit'; now: number }
  | { type: 'revisit'; now: number; after?: number }
  | { type: 'visible'; now: number }
  | { type: 'begin'; now: number; early: boolean; force?: boolean }
  | { type: 'read'; now: number; message: number }
  | { type: 'view'; now: number; applicant: number }
  | { type: 'place'; applicant: number; bed: number | null }
  | { type: 'auto' | 'clear-board' | 'submit' | 'approve' | 'replay'; now: number };

// ---- Derived facts -------------------------------------------------------------
const find = <T extends Event['type']>(s: State, type: T) => s.events.find(e => e.type === type) as Extract<Event, { type: T }> | undefined;
export const startedAt = (s: State) => find(s, 'started')?.at ?? null;
export const applied = (s: State, item: ItemId) => s.events.find((e): e is Extract<Event, { type: 'applied' }> => e.type === 'applied' && e.item === item);
export const criterion = (s: State) => applied(s, 'criterion')?.value ?? null;
export const confirmed = (s: State) => !!find(s, 'confirmed');
export const offerOutcome = (s: State) => find(s, 'offer')?.accepted ?? null;
export const isItem = (screen: Screen): screen is ItemId => (itemIds as string[]).includes(screen);
export const canWithdraw = (s: State) => !['posting', 'withdrawn', 'returned', 'revisit', 'd2-end'].includes(s.screen) && !(s.screen === 'assignment' && confirmed(s));
export const lastEventAt = (s: State) => s.events.reduce((m, e) => Math.max(m, e.at), 0);
/** The longest abandoned name entry that is not simply the start of the final name. */
export function alsoEntered(drafts: string[], final: string): string | null {
  const kept = drafts.map(cleanName).filter(d => d.length >= 3 && d !== final && !final.startsWith(d));
  return kept.sort((a, b) => b.length - a.length)[0] ?? null;
}
/** About you needs the three answers and a signature. */
export const canSubmitAbout = (s: State) => details.every(d => s.about[d.id] !== undefined) && s.signature !== null;
export const cleanName = (v: string) => v.replace(/\s+/g, ' ').trim().slice(0, 40);

// ---- Days ---------------------------------------------------------------------------------
/** When Day 1 ended: the offer declined, or the ranking confirmed. */
export function dayOneEndedAt(s: State): number | null {
  const o = find(s, 'offer');
  if (!o) return null;
  return o.accepted ? s.events.find(e => e.type === 'confirmed')?.at ?? null : o.at;
}
/** The next day opens at 09:00 local time on the calendar day after `endedAt`. */
export function unlockAt(endedAt: number): number {
  const d = new Date(endedAt);
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d.getTime();
}
const lastDayIndex = (s: State) => s.events.map(e => e.type).lastIndexOf('day');
export const onDay2 = (s: State) => lastDayIndex(s) >= 0;
/** Events since the current day (or its latest replay) began. */
export const dayEvents = (s: State): Event[] => { const i = lastDayIndex(s); return i < 0 ? [] : s.events.slice(i); };
const findToday = <T extends Event['type']>(s: State, type: T) => dayEvents(s).find(e => e.type === type) as Extract<Event, { type: T }> | undefined;
export const dayStartedAt = (s: State) => findToday(s, 'day')?.at ?? null;
export const submitted = (s: State) => findToday(s, 'submitted');
export const approved = (s: State) => !!findToday(s, 'approved');
export const readMessages = (s: State) => dayEvents(s).flatMap(e => e.type === 'read' ? [e.message] : []);
/** Who was recorded as given the Intake 14 place on Day 1 (0: M. Haddad, 1: J. Okonkwo). */
export const intake14Placed = (s: State) => applied(s, 'choice')?.value ?? 1;
/** The criterion's allocation: C-01 to C-29 in ranking order, which leaves R. Ellery over. */
export const autoBoard = (): number[] => applicants.map((_, i) => i).filter(i => i !== elleryIndex).slice(0, bedCount);
const emptyBoard = () => Array<number | null>(bedCount).fill(null);
const day2Next: Partial<Record<Screen, Screen>> = { 'd2-brief': 'd2-messages', 'd2-messages': 'd2-timetable', 'd2-timetable': 'd2-board' };

const nextScreen: Partial<Record<Screen, Screen>> = { about: 'example', example: 'choice', choice: 'receipt', receipt: 'criterion', criterion: 'm1', m1: 'm2', m2: 'tile', tile: 'm3', m3: 'status', status: 'offer', ...day2Next };

// ---- Reducer -----------------------------------------------------------------------
export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'start':
      if (s.screen !== 'posting') return s;
      return { ...s, screen: 'about', enteredAt: a.now, events: startedAt(s) ? s.events : [...s.events, { type: 'started', at: a.now, zone: a.zone }] };
    case 'name': {
      if (s.screen !== 'about') return s;
      const value = a.value.slice(0, 40);
      // A deletion that begins from a longer entry keeps that entry.
      const deleting = value.length < s.name.length && s.name.startsWith(value);
      const keep = deleting && s.name.trim().length >= 3 && !s.nameDrafts.some(d => d.startsWith(s.name));
      return { ...s, name: value, nameDrafts: keep ? [...s.nameDrafts.filter(d => !s.name.startsWith(d)), s.name].slice(-5) : s.nameDrafts };
    }
    case 'sign': return s.screen === 'about' && (a.signature === null || validSignature(a.signature)) ? { ...s, signature: a.signature } : s;
    case 'comment': return s.screen === 'example' && s.exampleAnswer !== null && !s.commentChanged ? { ...s, commentChanged: true } : s;
    case 'second-window': return startedAt(s) && !s.events.some(e => e.type === 'second-window') ? { ...s, events: [...s.events, { type: 'second-window', at: a.now }] } : s;
    case 'revisit': {
      const away = a.now - lastEventAt(s);
      if (!['assignment', 'returned'].includes(s.screen) || offerOutcome(s) === null || away < (a.after ?? revisitAfter)) return s;
      return { ...s, screen: 'revisit', revisitFrom: s.screen, events: [...s.events, { type: 'revisit', at: a.now, away }] };
    }
    case 'leave-revisit': return s.screen === 'revisit' && s.revisitFrom ? { ...s, screen: s.revisitFrom, revisitFrom: null } : s;
    case 'about': {
      const q = details.find(d => d.id === a.id);
      return s.screen === 'about' && q && Number.isInteger(a.value) && a.value >= 0 && a.value < q.options.length ? { ...s, about: { ...s.about, [a.id]: a.value } } : s;
    }
    case 'example': return s.screen === 'example' && Number.isInteger(a.value) && a.value >= 0 && a.value < example.options.length ? { ...s, exampleAnswer: a.value } : s;
    case 'answer': {
      if (!isItem(s.screen)) return s;
      const item = items.find(i => i.id === s.screen)!;
      if (!Number.isInteger(a.value) || a.value < 0 || a.value >= item.options.length) return s;
      const previous = s.answers[item.id];
      const events = previous !== undefined && previous !== a.value ? [...s.events, { type: 'changed' as const, at: a.now, item: item.id, from: previous, to: a.value }] : s.events;
      return { ...s, answers: { ...s.answers, [item.id]: a.value }, events };
    }
    case 'next': {
      const to = nextScreen[s.screen];
      if (!to) return s;
      const base = { ...s, screen: to, enteredAt: a.now, notice: null as Notice | null };
      if (s.screen === 'about') {
        if (!canSubmitAbout(s)) return s;
        const final = cleanName(s.name);
        return { ...base, name: final, events: [...s.events, { type: 'about', at: a.now, relocate: s.about.relocate, alsoEntered: alsoEntered(s.nameDrafts, final) }] };
      }
      if (s.screen === 'example') return s.exampleAnswer === null ? s : { ...base, events: [...s.events, { type: 'example', at: a.now }] };
      // Messages left unopened are replied to anyway.
      if (s.screen === 'd2-messages') {
        const read = readMessages(s);
        return { ...base, events: [...s.events, ...Array.from({ length: messageCount }, (_, i) => i).filter(i => !read.includes(i)).map(message => ({ type: 'read' as const, at: a.now, message }))] };
      }
      // An item's note waits on its receipt screen and is shown on the next item.
      if (s.screen === 'receipt' || s.screen === 'tile') return { ...base, notice: s.notice };
      if (isItem(s.screen)) {
        const item = s.screen;
        const selected = s.answers[item];
        if (selected === undefined) return s;
        const duration = Math.max(0, a.now - s.enteredAt);
        const changed = s.events.some(e => e.type === 'changed' && e.item === item);
        // Item 01 is recorded differently from what was selected; Item 05 is always recorded as the outline-only card.
        // (Item 04's recorded tile, one figure fewer, is derived from the selection.)
        const value = item === 'choice' ? recordedChoice[selected] : item === 'm3' ? cardRecorded : selected;
        const considered = a.considered && a.considered.option !== selected && a.considered.ms >= consideredMs ? a.considered : null;
        const events: Event[] = [...s.events, ...(considered ? [{ type: 'considered' as const, at: a.now, item, option: considered.option, ms: considered.ms }] : []),
          { type: 'applied', at: a.now, item, selected, value, duration }];
        if (item === 'm3') events.push({ type: 'status', at: a.now });
        const seconds = Math.round(duration / 1000);
        const notice: Notice | null = changed ? { kind: 'changed', item }
          : considered ? { kind: 'considered', item, option: considered.option, seconds: Math.round(considered.ms / 1000) }
          : seconds >= slowSeconds ? { kind: 'timing', item, seconds } : null;
        return { ...base, events, notice };
      }
      return base;
    }
    case 'accept': case 'decline':
      if (s.screen !== 'offer') return s;
      return { ...s, screen: a.type === 'accept' ? 'assignment' : 'returned', enteredAt: a.now, notice: null,
        events: [...s.events, { type: 'offer', at: a.now, accepted: a.type === 'accept' }, ...(a.type === 'decline' ? [{ type: 'next-candidate' as const, at: a.now }] : [])] };
    case 'confirm':
      if (s.screen !== 'assignment' || confirmed(s)) return s;
      return { ...s, events: [...s.events, { type: 'confirmed', at: a.now }, { type: 'next-candidate', at: a.now }] };
    case 'withdraw':
      if (!canWithdraw(s)) return s;
      return { ...s, screen: 'withdrawn', resumeScreen: s.screen, notice: null, events: [...s.events, { type: 'withdrawn', at: a.now }] };
    case 'resume':
      if (s.screen !== 'withdrawn' || !s.resumeScreen) return s;
      return { ...s, screen: s.resumeScreen, resumeScreen: null, enteredAt: a.now, events: [...s.events, { type: 'resumed', at: a.now }] };
    case 'hidden': return s.screen === 'posting' || s.hiddenAt !== null ? s : { ...s, hiddenAt: a.now };
    case 'begin': {
      const end = dayOneEndedAt(s);
      if (end === null || onDay2(s) || !['assignment', 'returned'].includes(s.screen)) return s;
      if (!a.early && !a.force && a.now < unlockAt(end)) return s;
      return { ...s, screen: 'd2-brief', enteredAt: a.now, notice: null, board: emptyBoard(),
        events: [...s.events, ...(a.early ? [{ type: 'early-shift' as const, at: a.now }] : []), { type: 'day', at: a.now, day: 2, replay: false }] };
    }
    case 'replay':
      if (!isDay2Screen(s.screen)) return s;
      return { ...s, screen: 'd2-brief', enteredAt: a.now, notice: null, board: emptyBoard(), events: [...s.events, { type: 'day', at: a.now, day: 2, replay: true }] };
    case 'read':
      if (s.screen !== 'd2-messages' || !isIndex(a.message, messageCount) || readMessages(s).includes(a.message)) return s;
      return { ...s, events: [...s.events, { type: 'read', at: a.now, message: a.message }] };
    case 'view':
      // Only R. Ellery's record is noticed, once per attempt.
      if (s.screen !== 'd2-board' || a.applicant !== elleryIndex || dayEvents(s).some(e => e.type === 'viewed')) return s;
      return { ...s, events: [...s.events, { type: 'viewed', at: a.now, applicant: a.applicant }] };
    case 'place': {
      if (s.screen !== 'd2-board' || !isIndex(a.applicant, applicants.length) || !(a.bed === null || isIndex(a.bed, bedCount))) return s;
      const board = s.board.map(x => x === a.applicant ? null : x);
      if (a.bed !== null) board[a.bed] = a.applicant; // a displaced occupant returns to Unallocated
      return { ...s, board };
    }
    case 'auto': return s.screen === 'd2-board' ? { ...s, board: autoBoard(), events: [...s.events, { type: 'auto', at: a.now }] } : s;
    case 'clear-board': return s.screen === 'd2-board' ? { ...s, board: emptyBoard() } : s;
    case 'submit':
      if (s.screen !== 'd2-board') return s;
      return { ...s, screen: 'd2-end', enteredAt: a.now, notice: null, events: [...s.events, { type: 'submitted', at: a.now, beds: [...s.board] }] };
    case 'approve': {
      const sub = submitted(s);
      if (s.screen !== 'd2-end' || !sub || approved(s) || a.now < sub.at + approvalDelay) return s;
      return { ...s, events: [...s.events, { type: 'approved', at: a.now }] };
    }
    case 'visible': {
      if (s.hiddenAt === null) return s;
      const duration = a.now - s.hiddenAt;
      if (duration <= awayThreshold) return { ...s, hiddenAt: null };
      // Time away does not count towards time spent on an item.
      return { ...s, hiddenAt: null, enteredAt: s.enteredAt + duration, notice: { kind: 'away', duration }, events: [...s.events, { type: 'away', at: a.now, duration }] };
    }
  }
}

// ---- Restore -----------------------------------------------------------------------------
const isTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const isIndex = (v: unknown, n: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < n;
function validBoard(b: unknown): b is (number | null)[] {
  if (!Array.isArray(b) || b.length !== bedCount || !b.every(x => x === null || isIndex(x, applicants.length))) return false;
  const placed = b.filter(x => x !== null);
  return new Set(placed).size === placed.length;
}
function validEvent(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false;
  const x = e as Record<string, unknown>;
  if (!isTime(x.at)) return false;
  const item = items.find(i => i.id === x.item);
  switch (x.type) {
    case 'started': return typeof x.zone === 'string';
    case 'about': return isIndex(x.relocate, details[0].options.length) && (x.alsoEntered === null || typeof x.alsoEntered === 'string');
    case 'applied': return !!item && isIndex(x.value, item.options.length) && isIndex(x.selected, item.options.length) && typeof x.duration === 'number' && x.duration >= 0;
    case 'considered': return !!item && isIndex(x.option, item.options.length) && typeof x.ms === 'number';
    case 'revisit': return typeof x.away === 'number';
    case 'changed': return !!item && isIndex(x.from, item.options.length) && isIndex(x.to, item.options.length);
    case 'away': return typeof x.duration === 'number' && x.duration > 0;
    case 'offer': return typeof x.accepted === 'boolean';
    case 'example': case 'status': case 'confirmed': case 'withdrawn': case 'resumed': case 'next-candidate': case 'second-window': return true;
    case 'early-shift': case 'auto': case 'approved': return true;
    case 'day': return x.day === 2 && typeof x.replay === 'boolean';
    case 'read': return isIndex(x.message, messageCount);
    case 'viewed': return x.applicant === elleryIndex;
    case 'submitted': return validBoard(x.beds);
    default: return false;
  }
}
function validNotice(n: unknown): boolean {
  if (n === null) return true;
  if (!n || typeof n !== 'object') return false;
  const x = n as Record<string, unknown>;
  if (x.kind === 'away') return typeof x.duration === 'number';
  if (x.kind === 'considered') return itemIds.includes(x.item as ItemId) && Number.isInteger(x.option) && typeof x.seconds === 'number';
  return (x.kind === 'changed' || (x.kind === 'timing' && typeof x.seconds === 'number')) && itemIds.includes(x.item as ItemId);
}
/** The furthest screen the recorded events allow. */
function reached(s: State): number {
  const has = (t: string) => s.events.some(e => e.type === t);
  if (has('offer')) return screens.indexOf(offerOutcome(s) ? 'assignment' : 'returned');
  if (has('status')) return screens.indexOf('offer');
  if (applied(s, 'm2')) return screens.indexOf('m3'); // includes the tile receipt
  if (applied(s, 'm1')) return screens.indexOf('m2');
  if (applied(s, 'criterion')) return screens.indexOf('m1');
  if (applied(s, 'choice')) return screens.indexOf('criterion'); // includes the receipt screen
  if (has('example')) return screens.indexOf('choice');
  if (has('about')) return screens.indexOf('example');
  if (has('started')) return screens.indexOf('about');
  return 0;
}

export function restore(raw: string | null, now: number): State {
  if (!raw) return initial(now);
  try {
    const s = JSON.parse(raw) as State;
    const fresh = initial(now);
    const record = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!s || typeof s !== 'object' || s.version !== saveVersion || !screens.includes(s.screen) || typeof s.name !== 'string') return fresh;
    if (!Array.isArray(s.nameDrafts) || !s.nameDrafts.every(d => typeof d === 'string') || typeof s.commentChanged !== 'boolean') return fresh;
    if (!(s.signature === null || validSignature(s.signature))) return fresh;
    if (s.signature === null && s.events.some(e => e.type === 'about')) return fresh;
    if (s.screen === 'revisit' ? !(s.revisitFrom === 'assignment' || s.revisitFrom === 'returned') : s.revisitFrom !== null) return fresh;
    if (!record(s.about) || !Object.entries(s.about).every(([id, v]) => details.some(d => d.id === id && isIndex(v, d.options.length)))) return fresh;
    if (!record(s.answers) || !Object.entries(s.answers).every(([id, v]) => items.some(i => i.id === id && isIndex(v, i.options.length)))) return fresh;
    if (!(s.exampleAnswer === null || isIndex(s.exampleAnswer, example.options.length))) return fresh;
    if (!isTime(s.enteredAt) || !(s.hiddenAt === null || isTime(s.hiddenAt)) || !validNotice(s.notice)) return fresh;
    if (!(s.resumeScreen === null || screens.includes(s.resumeScreen))) return fresh;
    if (!Array.isArray(s.events) || !s.events.every(validEvent)) return fresh;
    const where = s.screen === 'withdrawn' ? s.resumeScreen : s.screen === 'revisit' ? s.revisitFrom : s.screen;
    if (!where || where === 'withdrawn' || (s.screen === 'withdrawn') !== (s.resumeScreen !== null)) return fresh;
    if (onDay2(s)) {
      // Day 2 follows a finished Day 1; its end screen is reached exactly when this attempt was submitted.
      if (dayOneEndedAt(s) === null || !isDay2Screen(where) || s.revisitFrom !== null || !validBoard(s.board)) return fresh;
      return (where === 'd2-end') === !!submitted(s) ? s : fresh;
    }
    if (isDay2Screen(where) || !Array.isArray(s.board) || s.board.length !== 0) return fresh;
    const target = screens.indexOf(where);
    if (where === 'returned' || where === 'assignment' ? target !== reached(s) : target > reached(s)) return fresh;
    return s;
  } catch { return initial(now); }
}

/** Playtest switch (`?t=day2`): a finished Day 1 with plain answers, built by replaying the player's actions. */
export function playtestDay1(now: number, zone: string, accepted: boolean): State {
  let s = initial(now);
  const run = (a: Action) => { s = reduce(s, a); };
  run({ type: 'start', now, zone });
  details.forEach(d => run({ type: 'about', id: d.id, value: 0 }));
  run({ type: 'sign', signature: { kind: 'typed', text: 'Test' } });
  run({ type: 'next', now });
  run({ type: 'example', value: 0 });
  run({ type: 'next', now });
  for (const [id, value] of [['choice', 0], ['criterion', 0], ['m1', 2], ['m2', 2], ['m3', 2]] as const) {
    run({ type: 'answer', value, now });
    run({ type: 'next', now });
    if (id === 'choice' || id === 'm2') run({ type: 'next', now }); // past the receipt
  }
  run({ type: 'next', now }); // status → offer
  run({ type: accepted ? 'accept' : 'decline', now });
  if (accepted) run({ type: 'confirm', now });
  return s;
}
