// The town edition's state: one object, saved to localStorage, validated field by field on restore (hard rule 2).

export const saveVersion = 1;
export const storageKey = 'aptitude-pending-town-v1';

export type Act = 1 | 2 | 3 | 4 | 5 | 6; // application, orientation, night shift, departure, the truth, the morning
export type Dir = 0 | 1 | 2 | 3; // down, left, right, up
export type Check = 'confirmed' | 'not';
export type EndingKind = 'kept' | 'released' | 'exchange' | 'unapplied' | 'withdraw' | 'early';
export interface Ending { kind: EndingKind; taker: number | null; at: number }
export interface LogLine { at: number; text: string; key?: boolean }
export interface Move { from: number; to: number }

export interface State {
  v: number;
  act: Act;
  x: number; y: number; dir: Dir;
  /** Act 1's step on the phone: posting → about → example → item (0..7) → result → offer → done. */
  step: 'posting' | 'about' | 'example' | 'item' | 'result' | 'offer' | 'done';
  item: number;
  name: string;
  contact: string;
  relationship: number; // index into the relationship options
  details: number[]; // relocate, dependants, health
  /** The signature: drawn strokes (points in a 300 × 100 box) or a typed name. */
  sig: { kind: 'drawn'; strokes: number[][] } | { kind: 'typed'; text: string } | null;
  answers: Record<string, number>;
  /** Times answers were recorded (for receipts). */
  answeredAt: Record<string, number>;
  accepted: boolean | null; // the offer
  /** Intake 15's departure, as epoch ms. */
  dep: number;
  /** The header names the coach (Item 03 onwards). */
  named: boolean;
  moves: Move[];
  log: LogLine[];
  flags: Record<string, boolean>;
  /** Times of notable events, by key (approvedAt, voicemailAt, ...). */
  times: Record<string, number>;
  /** Act 2's board: seat → applicant index (29 seats); the one left is not placed. */
  seats: number[];
  checks: { ellery: Check | null; own: Check | null };
  ending: Ending | null;
  /** The drawn or typed response at Departure, described. */
  response: string | null;
  sound: boolean;
}

export const seatCount = 29;
export const applicantCount = 30;

export function fresh(now = Date.now()): State {
  return {
    v: saveVersion, act: 1, x: 9, y: 7, dir: 0, step: 'posting', item: 0,
    name: '', contact: '', relationship: -1, details: [-1, -1, -1], sig: null,
    answers: {}, answeredAt: {}, accepted: null,
    dep: anchor(now), named: false, moves: [], log: [], flags: {}, times: {},
    seats: Array.from({ length: seatCount }, (_, i) => i),
    checks: { ellery: null, own: null }, ending: null, response: null, sound: true,
  };
}

/** Tonight's 23:59, local time. Before 04:00 counts as the evening before (people play late). */
export function anchor(now: number): number {
  const d = new Date(now);
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  d.setHours(23, 59, 0, 0);
  return d.getTime();
}

// ---- Validation ------------------------------------------------------------------------------------------------
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isInt = (v: unknown, lo: number, hi: number): v is number => isNum(v) && Number.isInteger(v) && v >= lo && v <= hi;
const isStr = (v: unknown, max = 200): v is string => typeof v === 'string' && v.length <= max;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const steps = ['posting', 'about', 'example', 'item', 'result', 'offer', 'done'];
const endings = ['kept', 'released', 'exchange', 'unapplied', 'withdraw', 'early'];

export function restore(raw: unknown): State | null {
  if (!isObj(raw) || raw.v !== saveVersion) return null;
  const s = raw;
  if (!isInt(s.act, 1, 6) || !isInt(s.x, 0, 59) || !isInt(s.y, 0, 41) || !isInt(s.dir, 0, 3)) return null;
  if (!isStr(s.step) || !steps.includes(s.step) || !isInt(s.item, 0, 7)) return null;
  if (!isStr(s.name, 40) || !isStr(s.contact, 40) || !isInt(s.relationship, -1, 5)) return null;
  if (!Array.isArray(s.details) || s.details.length !== 3 || !s.details.every(d => isInt(d, -1, 3))) return null;
  if (s.sig !== null) {
    if (!isObj(s.sig)) return null;
    if (s.sig.kind === 'typed') { if (!isStr(s.sig.text, 60)) return null; }
    else if (s.sig.kind === 'drawn') {
      const st = s.sig.strokes;
      if (!Array.isArray(st) || st.length > 200 || !st.every(p => Array.isArray(p) && p.length <= 2000 && p.every(isNum))) return null;
    } else return null;
  }
  const numRecord = (r: unknown, lo: number, hi: number) => isObj(r) && Object.keys(r).length < 60 && Object.values(r).every(v => isInt(v, lo, hi));
  if (!numRecord(s.answers, 0, 5) || !isObj(s.answeredAt) || !Object.values(s.answeredAt).every(isNum)) return null;
  if (!(s.accepted === null || typeof s.accepted === 'boolean')) return null;
  if (!isNum(s.dep) || typeof s.named !== 'boolean') return null;
  if (!Array.isArray(s.moves) || s.moves.length > 20 || !s.moves.every(m => isObj(m) && isNum(m.from) && isNum(m.to))) return null;
  if (!Array.isArray(s.log) || s.log.length > 400 || !s.log.every(l => isObj(l) && isNum(l.at) && isStr(l.text, 400) && (l.key === undefined || typeof l.key === 'boolean'))) return null;
  if (!isObj(s.flags) || !Object.values(s.flags).every(v => typeof v === 'boolean')) return null;
  if (!isObj(s.times) || !Object.values(s.times).every(isNum)) return null;
  if (!Array.isArray(s.seats) || s.seats.length !== seatCount || !s.seats.every(v => isInt(v, 0, applicantCount - 1)) || new Set(s.seats).size !== seatCount) return null;
  if (!isObj(s.checks) || ![s.checks.ellery, s.checks.own].every(c => c === null || c === 'confirmed' || c === 'not')) return null;
  if (s.ending !== null) {
    if (!isObj(s.ending) || !isStr(s.ending.kind) || !endings.includes(s.ending.kind) || !(s.ending.taker === null || isInt(s.ending.taker, 0, 29)) || !isNum(s.ending.at)) return null;
  }
  if (!(s.response === null || isStr(s.response, 200)) || typeof s.sound !== 'boolean') return null;
  return s as unknown as State;
}

export function load(): State | null {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? restore(JSON.parse(raw)) : null;
  } catch { return null; }
}
export function save(s: State): boolean {
  try { localStorage.setItem(storageKey, JSON.stringify(s)); return true; } catch { return false; }
}
export function clear(): void { try { localStorage.removeItem(storageKey); } catch { /* storage unavailable */ } }

// ---- Helpers -------------------------------------------------------------------------------------------------
export const notPlaced = (s: State): number => {
  for (let i = 0; i < applicantCount; i++) if (!s.seats.includes(i)) return i;
  return applicantCount - 1;
};
export function addLog(s: State, text: string, key = false, at = Date.now()): void {
  s.log.push({ at, text, ...(key ? { key } : {}) });
  if (s.log.length > 300) s.log.splice(0, s.log.length - 300);
}
export const clock = (t: number) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export const held = (s: State, now = Date.now()) => s.dep <= now;
/** Bring the departure forward by `minutes`, never later than it was. Returns the move. */
export function moveDeparture(s: State, minutes: number): Move {
  const from = s.dep, to = s.dep - minutes * 60_000;
  s.dep = to;
  const m = { from, to };
  s.moves.push(m);
  if (s.moves.length > 20) s.moves.shift();
  return m;
}
