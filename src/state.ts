// Progression rules and the versioned saved state. The event list is the single factual history.
import { details, example, items, type ItemId } from './content';

export const saveVersion = 4;
export const storageKey = 'aptitude-pending:v4';
export const screens = ['posting', 'about', 'example', 'choice', 'criterion', 'count', 'status', 'offer', 'assignment', 'returned', 'withdrawn'] as const;
export type Screen = typeof screens[number];
const itemIds = items.map(i => i.id);
/** Absences shorter than this are not noticed. */
export const awayThreshold = 5000;
/** Items answered at or above this many seconds are called slow. */
export const slowSeconds = 20;

export type Event =
  | { type: 'started'; at: number; zone: string }
  | { type: 'about'; at: number; relocate: number }
  | { type: 'example'; at: number }
  | { type: 'applied'; at: number; item: ItemId; value: number; duration: number }
  | { type: 'changed'; at: number; item: ItemId; from: number; to: number }
  | { type: 'away'; at: number; duration: number }
  | { type: 'status' | 'confirmed' | 'withdrawn' | 'resumed' | 'next-candidate'; at: number }
  | { type: 'offer'; at: number; accepted: boolean };

export type Notice = { kind: 'changed'; item: ItemId } | { kind: 'timing'; item: ItemId; seconds: number } | { kind: 'away'; duration: number };

export interface State {
  version: 4;
  screen: Screen;
  name: string;
  about: Record<string, number>;
  exampleAnswer: number | null;
  answers: Record<string, number>;
  enteredAt: number;
  hiddenAt: number | null;
  notice: Notice | null;
  resumeScreen: Screen | null;
  events: Event[];
}

export const initial = (now: number): State => ({
  version: 4, screen: 'posting', name: '', about: {}, exampleAnswer: null, answers: {}, enteredAt: now, hiddenAt: null, notice: null, resumeScreen: null, events: [],
});

export type Action =
  | { type: 'start'; now: number; zone: string }
  | { type: 'name'; value: string }
  | { type: 'about'; id: string; value: number }
  | { type: 'example'; value: number }
  | { type: 'answer'; value: number; now: number }
  | { type: 'next' | 'accept' | 'decline' | 'confirm' | 'withdraw' | 'resume' | 'hidden'; now: number }
  | { type: 'visible'; now: number };

// ---- Derived facts -------------------------------------------------------------
const find = <T extends Event['type']>(s: State, type: T) => s.events.find(e => e.type === type) as Extract<Event, { type: T }> | undefined;
export const startedAt = (s: State) => find(s, 'started')?.at ?? null;
export const applied = (s: State, item: ItemId) => s.events.find((e): e is Extract<Event, { type: 'applied' }> => e.type === 'applied' && e.item === item);
export const criterion = (s: State) => applied(s, 'criterion')?.value ?? null;
export const confirmed = (s: State) => !!find(s, 'confirmed');
export const offerOutcome = (s: State) => find(s, 'offer')?.accepted ?? null;
export const isItem = (screen: Screen): screen is ItemId => (itemIds as string[]).includes(screen);
export const canWithdraw = (s: State) => !['posting', 'withdrawn', 'returned'].includes(s.screen) && !(s.screen === 'assignment' && confirmed(s));
export const cleanName = (v: string) => v.replace(/\s+/g, ' ').trim().slice(0, 40);

const nextScreen: Partial<Record<Screen, Screen>> = { about: 'example', example: 'choice', choice: 'criterion', criterion: 'count', count: 'status', status: 'offer' };

// ---- Reducer -----------------------------------------------------------------------
export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'start':
      if (s.screen !== 'posting') return s;
      return { ...s, screen: 'about', enteredAt: a.now, events: startedAt(s) ? s.events : [...s.events, { type: 'started', at: a.now, zone: a.zone }] };
    case 'name': return s.screen === 'about' ? { ...s, name: a.value.slice(0, 40) } : s;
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
        if (!details.every(d => s.about[d.id] !== undefined)) return s;
        return { ...base, name: cleanName(s.name), events: [...s.events, { type: 'about', at: a.now, relocate: s.about.relocate }] };
      }
      if (s.screen === 'example') return s.exampleAnswer === null ? s : { ...base, events: [...s.events, { type: 'example', at: a.now }] };
      if (isItem(s.screen)) {
        const item = s.screen;
        const value = s.answers[item];
        if (value === undefined) return s;
        const duration = Math.max(0, a.now - s.enteredAt);
        const changed = s.events.some(e => e.type === 'changed' && e.item === item);
        const events: Event[] = [...s.events, { type: 'applied', at: a.now, item, value, duration }];
        if (item === 'count') events.push({ type: 'status', at: a.now });
        return { ...base, events, notice: changed ? { kind: 'changed', item } : { kind: 'timing', item, seconds: Math.round(duration / 1000) } };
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
function validEvent(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false;
  const x = e as Record<string, unknown>;
  if (!isTime(x.at)) return false;
  const item = items.find(i => i.id === x.item);
  switch (x.type) {
    case 'started': return typeof x.zone === 'string';
    case 'about': return isIndex(x.relocate, details[0].options.length);
    case 'applied': return !!item && isIndex(x.value, item.options.length) && typeof x.duration === 'number' && x.duration >= 0;
    case 'changed': return !!item && isIndex(x.from, item.options.length) && isIndex(x.to, item.options.length);
    case 'away': return typeof x.duration === 'number' && x.duration > 0;
    case 'offer': return typeof x.accepted === 'boolean';
    case 'example': case 'status': case 'confirmed': case 'withdrawn': case 'resumed': case 'next-candidate': return true;
    default: return false;
  }
}
function validNotice(n: unknown): boolean {
  if (n === null) return true;
  if (!n || typeof n !== 'object') return false;
  const x = n as Record<string, unknown>;
  if (x.kind === 'away') return typeof x.duration === 'number';
  return (x.kind === 'changed' || (x.kind === 'timing' && typeof x.seconds === 'number')) && itemIds.includes(x.item as ItemId);
}
/** The furthest screen the recorded events allow. */
function reached(s: State): number {
  const has = (t: string) => s.events.some(e => e.type === t);
  if (has('offer')) return screens.indexOf(offerOutcome(s) ? 'assignment' : 'returned');
  if (has('status')) return screens.indexOf('offer');
  if (applied(s, 'criterion')) return screens.indexOf('count');
  if (applied(s, 'choice')) return screens.indexOf('criterion');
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
    if (!record(s.about) || !Object.entries(s.about).every(([id, v]) => details.some(d => d.id === id && isIndex(v, d.options.length)))) return fresh;
    if (!record(s.answers) || !Object.entries(s.answers).every(([id, v]) => items.some(i => i.id === id && isIndex(v, i.options.length)))) return fresh;
    if (!(s.exampleAnswer === null || isIndex(s.exampleAnswer, example.options.length))) return fresh;
    if (!isTime(s.enteredAt) || !(s.hiddenAt === null || isTime(s.hiddenAt)) || !validNotice(s.notice)) return fresh;
    if (!(s.resumeScreen === null || screens.includes(s.resumeScreen))) return fresh;
    if (!Array.isArray(s.events) || !s.events.every(validEvent)) return fresh;
    const where = s.screen === 'withdrawn' ? s.resumeScreen : s.screen;
    if (!where || where === 'withdrawn' || (s.screen === 'withdrawn') !== (s.resumeScreen !== null)) return fresh;
    const target = screens.indexOf(where);
    if (where === 'returned' || where === 'assignment' ? target !== reached(s) : target > reached(s)) return fresh;
    return s;
  } catch { return initial(now); }
}
