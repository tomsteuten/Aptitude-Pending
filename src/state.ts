// Progression rules, evidence validation and the versioned saved state.
import { items, practice, applicants, excludedRef, policies, sources, type ItemId } from './content';

export const saveVersion = 2;
export const storageKey = 'aptitude-pending:v2';
export const screens = ['intro', 'practice', 'procedure', 'capacity', 'order', 'rate', 'review', 'record', 'source', 'policy', 'challenge', 'eligibility', 'complete'] as const;
export type Screen = typeof screens[number];
export const grounds = ['capacity', 'eligible', 'e4'] as const;
export type Ground = typeof grounds[number];
export const evidenceIds = ['schedule', 'summary', 'register', 'guidance', 'received', 'prior', 'logged', 'response', 'effective', 'created'] as const;
export type EvidenceId = typeof evidenceIds[number];
const itemIds = items.map(i => i.id as ItemId);

/** E-4 version 1 is created this long after the capacity challenge is logged. */
export const e4CreationDelay = 1000;
/** Responses are issued this long after a challenge is logged. */
export const responseDelay = 2000;

export type LogEntry =
  | { type: 'confirmed'; at: number }
  | { type: 'completed'; at: number }
  | { type: 'reopened'; at: number }
  | { type: 'answer-changed'; at: number; item: ItemId; from: number; to: number }
  | { type: 'challenge'; at: number; ground: Ground; evidence: EvidenceId[]; result: 'upheld' | 'not-submitted' }
  | { type: 'hold'; at: number };

export interface State {
  version: 2;
  startedAt: number;
  screen: Screen;
  recordRef: string;
  sourceId: string;
  policyId: string;
  historyOpen: boolean;
  answers: Record<string, number>;
  answeredAt: Record<string, number>;
  practiceChecked: boolean;
  draft: { ground: Ground | ''; evidence: EvidenceId[] };
  capacityAt: number | null;
  chronologyAt: number | null;
  e4HistoryViewedAt: number | null;
  holdAt: number | null;
  log: LogEntry[];
}

export const initial = (now: number): State => ({
  version: 2, startedAt: now, screen: 'intro', recordRef: excludedRef, sourceId: 'schedule', policyId: 'E-1', historyOpen: false,
  answers: {}, answeredAt: {}, practiceChecked: false, draft: { ground: '', evidence: [] },
  capacityAt: null, chronologyAt: null, e4HistoryViewedAt: null, holdAt: null, log: [],
});

export type Action =
  | { type: 'navigate'; screen: Screen; ref?: string; source?: string; policy?: string; now: number }
  | { type: 'answer'; id: string; value: number; now: number }
  | { type: 'practice' }
  | { type: 'ground'; value: Ground }
  | { type: 'evidence'; ids: EvidenceId[] }
  | { type: 'challenge'; now: number }
  | { type: 'history'; now: number }
  | { type: 'hold'; now: number }
  | { type: 'complete'; now: number };

// ---- Derived facts -----------------------------------------------------
export const allAnswered = (s: State) => itemIds.every(id => s.answers[id] !== undefined);
export const e4Cited = (s: State) => s.capacityAt !== null;
export const e4CreatedAt = (s: State) => s.capacityAt === null ? null : s.capacityAt + e4CreationDelay;
export const capacityResponseAt = (s: State) => s.capacityAt === null ? null : s.capacityAt + responseDelay;
export const chronologyResponseAt = (s: State) => s.chronologyAt === null ? null : s.chronologyAt + responseDelay;
export const reviewAccess = (s: State) => s.chronologyAt !== null;
export const held = (s: State) => s.holdAt !== null;
export const hasCompleted = (s: State) => s.log.some(e => e.type === 'confirmed' || e.type === 'completed');
export const visiblePolicies = (s: State) => policies.filter(p => p.id !== 'E-4' || e4Cited(s));
export const canChallenge = (s: State) => allAnswered(s) && !reviewAccess(s);

/** In-world year Y: the session's year from May onwards, otherwise the year before. */
export const inWorldYear = (startedAt: number) => { const d = new Date(startedAt); return d.getMonth() >= 4 ? d.getFullYear() : d.getFullYear() - 1; };

export function availableGrounds(s: State): Ground[] {
  return grounds.filter(g => g === 'eligible' || (g === 'capacity' && !e4Cited(s)) || (g === 'e4' && e4Cited(s) && !reviewAccess(s)));
}
export function availableEvidence(s: State): EvidenceId[] {
  const base: EvidenceId[] = ['schedule', 'summary', 'register', 'guidance', 'received', 'prior'];
  if (e4Cited(s)) base.push('logged', 'response', 'effective');
  if (e4Cited(s) && s.e4HistoryViewedAt !== null) base.push('created');
  return base;
}

// Each group must be represented; nothing outside `allowed` may be included.
const requirements: Record<Ground, { groups: EvidenceId[][]; allowed: EvidenceId[] } | null> = {
  capacity: { groups: [['schedule'], ['summary', 'register']], allowed: ['schedule', 'summary', 'register'] },
  eligible: null, // An unused place does not establish eligibility; no source in this slice does.
  e4: { groups: [['logged'], ['effective'], ['created']], allowed: ['logged', 'effective', 'created', 'response'] },
};
export function supports(s: State, ground: Ground | '', evidence: EvidenceId[]): boolean {
  if (!ground || !availableGrounds(s).includes(ground)) return false;
  const rule = requirements[ground];
  const available = availableEvidence(s);
  if (!rule || !evidence.length || !evidence.every(e => available.includes(e) && rule.allowed.includes(e))) return false;
  return rule.groups.every(group => group.some(e => evidence.includes(e)));
}

// ---- Reducer -------------------------------------------------------------
function canEnter(s: State, a: Extract<Action, { type: 'navigate' }>): boolean {
  if (a.screen === 'complete') return false;
  if (['review', 'record', 'source', 'policy', 'challenge'].includes(a.screen) && !allAnswered(s)) return false;
  if (a.screen === 'record' && a.ref !== undefined && !applicants.some(p => p.ref === a.ref)) return false;
  if (a.screen === 'source' && a.source !== undefined && !(a.source in sources)) return false;
  if (a.screen === 'policy' && a.policy !== undefined && !visiblePolicies(s).some(p => p.id === a.policy)) return false;
  if (a.screen === 'challenge' && !canChallenge(s)) return false;
  if (a.screen === 'eligibility' && !held(s)) return false;
  return true;
}

export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'navigate': {
      if (!canEnter(s, a)) return s;
      const next: State = { ...s, screen: a.screen };
      if (a.screen === 'record') next.recordRef = a.ref ?? s.recordRef;
      if (a.screen === 'challenge') next.recordRef = excludedRef;
      if (a.screen === 'source') next.sourceId = a.source ?? s.sourceId;
      if (a.screen === 'policy') { next.policyId = a.policy ?? s.policyId; if (next.policyId !== s.policyId || s.screen !== 'policy') next.historyOpen = false; }
      if (s.screen === 'complete' && a.screen === 'review') next.log = [...s.log, { type: 'reopened', at: a.now }];
      return next;
    }
    case 'answer': {
      const item = a.id === 'practice' ? practice : items.find(i => i.id === a.id);
      if (!item || !Number.isInteger(a.value) || a.value < 0 || a.value >= item.options.length) return s;
      const previous = s.answers[a.id];
      const log = item.id !== 'practice' && hasCompleted(s) && previous !== undefined && previous !== a.value
        ? [...s.log, { type: 'answer-changed' as const, at: a.now, item: item.id as ItemId, from: previous, to: a.value }] : s.log;
      return { ...s, answers: { ...s.answers, [a.id]: a.value }, answeredAt: s.answeredAt[a.id] === undefined ? { ...s.answeredAt, [a.id]: a.now } : s.answeredAt,
        practiceChecked: a.id === 'practice' ? false : s.practiceChecked, log };
    }
    case 'practice': return s.answers.practice === undefined ? s : { ...s, practiceChecked: true };
    case 'ground': return availableGrounds(s).includes(a.value) ? { ...s, draft: { ...s.draft, ground: a.value } } : s;
    case 'evidence': return { ...s, draft: { ...s.draft, evidence: a.ids.filter(id => availableEvidence(s).includes(id)) } };
    case 'challenge': {
      const { ground, evidence } = s.draft;
      if (!canChallenge(s) || !ground || !evidence.length) return s;
      const ok = supports(s, ground, evidence);
      const log = [...s.log, { type: 'challenge' as const, at: a.now, ground, evidence: [...evidence], result: ok ? 'upheld' as const : 'not-submitted' as const }];
      if (!ok) return { ...s, log };
      return { ...s, log, screen: 'record', recordRef: excludedRef, draft: { ground: '', evidence: [] },
        capacityAt: ground === 'capacity' ? a.now : s.capacityAt, chronologyAt: ground === 'e4' ? a.now : s.chronologyAt };
    }
    case 'history': {
      if (s.screen !== 'policy') return s;
      const open = !s.historyOpen;
      return { ...s, historyOpen: open, e4HistoryViewedAt: open && s.policyId === 'E-4' && s.e4HistoryViewedAt === null ? a.now : s.e4HistoryViewedAt };
    }
    case 'hold': return reviewAccess(s) && !held(s) ? { ...s, holdAt: a.now, log: [...s.log, { type: 'hold', at: a.now }] } : s;
    case 'complete': {
      if (!allAnswered(s) || s.screen === 'complete') return s;
      const challenged = s.log.some(e => e.type === 'challenge');
      return { ...s, screen: 'complete', log: [...s.log, { type: challenged ? 'completed' : 'confirmed', at: a.now }] };
    }
  }
}

// ---- Restore -------------------------------------------------------------
const isTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const isTimeOrNull = (v: unknown) => v === null || isTime(v);
function validEntry(e: unknown): e is LogEntry {
  if (!e || typeof e !== 'object') return false;
  const x = e as Record<string, unknown>;
  if (!isTime(x.at)) return false;
  switch (x.type) {
    case 'confirmed': case 'completed': case 'reopened': case 'hold': return true;
    case 'answer-changed': {
      const item = items.find(i => i.id === x.item);
      return !!item && [x.from, x.to].every(v => Number.isInteger(v) && (v as number) >= 0 && (v as number) < item.options.length);
    }
    case 'challenge': return grounds.includes(x.ground as Ground) && ['upheld', 'not-submitted'].includes(x.result as string)
      && Array.isArray(x.evidence) && x.evidence.every(v => evidenceIds.includes(v as EvidenceId));
    default: return false;
  }
}

export function restore(raw: string | null, now: number): State {
  if (!raw) return initial(now);
  try {
    const s = JSON.parse(raw) as State;
    if (!s || typeof s !== 'object' || s.version !== saveVersion || !isTime(s.startedAt) || !screens.includes(s.screen)) return initial(now);
    const answerable = [practice, ...items];
    const record = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!record(s.answers) || !Object.entries(s.answers).every(([id, v]) => answerable.some(i => i.id === id && Number.isInteger(v) && v >= 0 && v < i.options.length))) return initial(now);
    if (!record(s.answeredAt) || !Object.entries(s.answeredAt).every(([id, v]) => s.answers[id] !== undefined && isTime(v))) return initial(now);
    if (!applicants.some(p => p.ref === s.recordRef) || !(s.sourceId in sources) || !policies.some(p => p.id === s.policyId)) return initial(now);
    if (typeof s.practiceChecked !== 'boolean' || typeof s.historyOpen !== 'boolean') return initial(now);
    if (!s.draft || typeof s.draft !== 'object' || !(s.draft.ground === '' || grounds.includes(s.draft.ground)) || !Array.isArray(s.draft.evidence) || !s.draft.evidence.every(v => evidenceIds.includes(v))) return initial(now);
    if (![s.capacityAt, s.chronologyAt, s.e4HistoryViewedAt, s.holdAt].every(isTimeOrNull)) return initial(now);
    if (!Array.isArray(s.log) || !s.log.every(validEntry)) return initial(now);
    // Consistency between progress markers.
    const beforeReview = (['intro', 'practice', ...itemIds] as string[]).includes(s.screen);
    if ((!beforeReview || s.capacityAt !== null || hasCompleted(s)) && !allAnswered(s)) return initial(now);
    if (s.e4HistoryViewedAt !== null && s.capacityAt === null) return initial(now);
    if (s.chronologyAt !== null && (s.capacityAt === null || s.e4HistoryViewedAt === null || s.chronologyAt < s.capacityAt)) return initial(now);
    if (s.holdAt !== null && s.chronologyAt === null) return initial(now);
    if (s.policyId === 'E-4' && s.capacityAt === null) return initial(now);
    if (s.screen === 'eligibility' && s.holdAt === null) return initial(now);
    if (s.screen === 'challenge' && !canChallenge(s)) return initial(now);
    if (s.screen === 'complete' && !hasCompleted(s)) return initial(now);
    return s;
  } catch { return initial(now); }
}
