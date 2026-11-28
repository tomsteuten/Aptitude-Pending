// Progression rules and the versioned saved state.
import { items, policies, type ItemId } from './content';

export const saveVersion = 3;
export const storageKey = 'aptitude-pending:v3';
export const screens = ['intro', 'rate', 'allocation', 'applied', 'record', 'eligibility', 'complete'] as const;
export type Screen = typeof screens[number];
const itemIds = items.map(i => i.id);

/** E-4 version 1 is created this long after the first objection is logged. */
export const e4CreationDelay = 1000;
/** The response to the first objection is issued this long after it is logged. */
export const responseDelay = 2000;

export type LogEntry =
  | { type: 'confirmed' | 'reopened' | 'finished' | 'hold'; at: number }
  | { type: 'objection'; at: number; kind: 'bed' | 'e4' }
  | { type: 'answer-changed'; at: number; item: ItemId; from: number; to: number };

export interface State {
  version: 3;
  startedAt: number;
  screen: Screen;
  answers: Record<string, number>;
  answeredAt: Record<string, number>;
  appliedAt: number | null;
  objectionAt: number | null;
  e4HistoryViewedAt: number | null;
  secondObjectionAt: number | null;
  holdAt: number | null;
  historyOpen: string[];
  log: LogEntry[];
}

export const initial = (now: number): State => ({
  version: 3, startedAt: now, screen: 'intro', answers: {}, answeredAt: {}, appliedAt: null, objectionAt: null,
  e4HistoryViewedAt: null, secondObjectionAt: null, holdAt: null, historyOpen: [], log: [],
});

export type Action =
  | { type: 'navigate'; screen: Screen; now: number }
  | { type: 'answer'; id: string; value: number; now: number }
  | { type: 'history'; policy: string; now: number }
  | { type: 'object-bed' | 'object-e4' | 'hold' | 'confirm' | 'finish'; now: number };

// ---- Derived facts -------------------------------------------------------------
export const allAnswered = (s: State) => itemIds.every(id => s.answers[id] !== undefined);
export const applied = (s: State) => s.appliedAt !== null;
export const e4Exists = (s: State) => s.objectionAt !== null;
export const e4CreatedAt = (s: State) => s.objectionAt === null ? null : s.objectionAt + e4CreationDelay;
export const responseAt = (s: State) => s.objectionAt === null ? null : s.objectionAt + responseDelay;
export const reviewAccess = (s: State) => s.secondObjectionAt !== null;
export const held = (s: State) => s.holdAt !== null;
export const confirmed = (s: State) => s.log.some(e => e.type === 'confirmed');
export const hasCompleted = (s: State) => s.log.some(e => e.type === 'confirmed' || e.type === 'finished');
export const visiblePolicies = (s: State) => policies.filter(p => p.id !== 'E-4' || e4Exists(s));
export const answeredCorrectly = (s: State) => s.answers.allocation === items[1].correct;

/** In-world year Y: the session's year from May onwards, otherwise the year before. */
export const inWorldYear = (startedAt: number) => { const d = new Date(startedAt); return d.getMonth() >= 4 ? d.getFullYear() : d.getFullYear() - 1; };

// ---- Reducer ---------------------------------------------------------------------
function canEnter(s: State, screen: Screen): boolean {
  if (screen === 'complete') return false;
  if (screen === 'applied') return allAnswered(s);
  if (screen === 'record') return applied(s);
  if (screen === 'eligibility') return held(s);
  return true;
}

export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'navigate': {
      if (!canEnter(s, a.screen)) return s;
      const next: State = { ...s, screen: a.screen };
      if (a.screen === 'applied' && s.appliedAt === null) next.appliedAt = a.now;
      if (s.screen === 'complete' && a.screen === 'record') next.log = [...s.log, { type: 'reopened', at: a.now }];
      return next;
    }
    case 'answer': {
      const item = items.find(i => i.id === a.id);
      if (!item || !Number.isInteger(a.value) || a.value < 0 || a.value >= item.options.length) return s;
      const previous = s.answers[a.id];
      const log = applied(s) && previous !== undefined && previous !== a.value
        ? [...s.log, { type: 'answer-changed' as const, at: a.now, item: item.id, from: previous, to: a.value }] : s.log;
      return { ...s, answers: { ...s.answers, [a.id]: a.value }, answeredAt: s.answeredAt[a.id] === undefined ? { ...s.answeredAt, [a.id]: a.now } : s.answeredAt, log };
    }
    case 'history': {
      if (!visiblePolicies(s).some(p => p.id === a.policy)) return s;
      const open = !s.historyOpen.includes(a.policy);
      return { ...s, historyOpen: open ? [...s.historyOpen, a.policy] : s.historyOpen.filter(id => id !== a.policy),
        e4HistoryViewedAt: open && a.policy === 'E-4' && s.e4HistoryViewedAt === null ? a.now : s.e4HistoryViewedAt };
    }
    case 'object-bed':
      if (!applied(s) || s.objectionAt !== null || s.screen !== 'record') return s;
      return { ...s, objectionAt: a.now, log: [...s.log, { type: 'objection', at: a.now, kind: 'bed' }] };
    case 'object-e4':
      if (s.e4HistoryViewedAt === null || s.secondObjectionAt !== null || s.screen !== 'record') return s;
      return { ...s, secondObjectionAt: a.now, log: [...s.log, { type: 'objection', at: a.now, kind: 'e4' }] };
    case 'hold':
      if (!reviewAccess(s) || held(s)) return s;
      return { ...s, holdAt: a.now, log: [...s.log, { type: 'hold', at: a.now }] };
    case 'confirm':
      if (!applied(s) || held(s) || s.screen !== 'record') return s;
      return { ...s, screen: 'complete', log: [...s.log, { type: 'confirmed', at: a.now }] };
    case 'finish':
      if (!applied(s) || s.screen === 'complete') return s;
      return { ...s, screen: 'complete', log: [...s.log, { type: 'finished', at: a.now }] };
  }
}

// ---- Restore -------------------------------------------------------------------------
const isTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const isTimeOrNull = (v: unknown) => v === null || isTime(v);
function validEntry(e: unknown): e is LogEntry {
  if (!e || typeof e !== 'object') return false;
  const x = e as Record<string, unknown>;
  if (!isTime(x.at)) return false;
  switch (x.type) {
    case 'confirmed': case 'reopened': case 'finished': case 'hold': return true;
    case 'objection': return x.kind === 'bed' || x.kind === 'e4';
    case 'answer-changed': {
      const item = items.find(i => i.id === x.item);
      return !!item && [x.from, x.to].every(v => Number.isInteger(v) && (v as number) >= 0 && (v as number) < item.options.length);
    }
    default: return false;
  }
}

export function restore(raw: string | null, now: number): State {
  if (!raw) return initial(now);
  try {
    const s = JSON.parse(raw) as State;
    const fresh = initial(now);
    if (!s || typeof s !== 'object' || s.version !== saveVersion || !isTime(s.startedAt) || !screens.includes(s.screen)) return fresh;
    const record = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!record(s.answers) || !Object.entries(s.answers).every(([id, v]) => items.some(i => i.id === id && Number.isInteger(v) && v >= 0 && v < i.options.length))) return fresh;
    if (!record(s.answeredAt) || !Object.entries(s.answeredAt).every(([id, v]) => s.answers[id] !== undefined && isTime(v))) return fresh;
    if (![s.appliedAt, s.objectionAt, s.e4HistoryViewedAt, s.secondObjectionAt, s.holdAt].every(isTimeOrNull)) return fresh;
    if (!Array.isArray(s.historyOpen) || !s.historyOpen.every(id => policies.some(p => p.id === id))) return fresh;
    if (!Array.isArray(s.log) || !s.log.every(validEntry)) return fresh;
    // Each marker requires the one before it.
    if (s.appliedAt !== null && !allAnswered(s)) return fresh;
    if (s.objectionAt !== null && s.appliedAt === null) return fresh;
    if ((s.e4HistoryViewedAt !== null || s.historyOpen.includes('E-4')) && s.objectionAt === null) return fresh;
    if (s.secondObjectionAt !== null && s.e4HistoryViewedAt === null) return fresh;
    if (s.holdAt !== null && s.secondObjectionAt === null) return fresh;
    if (!canEnter(s, s.screen) && s.screen !== 'complete') return fresh;
    if (s.screen === 'complete' && !hasCompleted(s)) return fresh;
    return s;
  } catch { return initial(now); }
}
