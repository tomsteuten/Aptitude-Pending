// Progression rules and the versioned saved state. The event list is the single factual history.
import { details, example, items, recordedChoice, cardRecorded, bedCount, applicants, elleryIndex, type ItemId } from './content';
import { validSignature, type Signature } from './signature';

export const saveVersion = 14;
export const storageKey = 'aptitude-pending:v14';
export const stage1Screens = ['posting', 'about', 'example', 'avail', 'judge', 'choice', 'receipt', 'rota', 'criterion', 'm1', 'style', 'm2', 'tile', 'm3', 'status', 'offer', 'assignment', 'returned', 'withdrawn'] as const;
export const stage2Screens = ['s2-brief', 's2-messages', 's2-timetable', 's2-board', 's2-end'] as const;
export const stage3Screens = ['s3-brief', 's3-records', 's3-p1', 's3-p1r', 's3-p2', 's3-end'] as const;
export const stage4Screens = ['s4-brief', 's4-record', 's4-call', 's4-item', 's4-end'] as const;
export const epilogueScreens = ['epilogue'] as const;
export const screens = [...stage1Screens, ...stage2Screens, ...stage3Screens, ...stage4Screens, ...epilogueScreens] as const;
export type Screen = typeof screens[number];
export type Stage2Screen = typeof stage2Screens[number];
export const isStage2Screen = (v: unknown): v is Stage2Screen => (stage2Screens as readonly unknown[]).includes(v);
export type Stage3Screen = typeof stage3Screens[number];
export const isStage3Screen = (v: unknown): v is Stage3Screen => (stage3Screens as readonly unknown[]).includes(v);
export type Stage4Screen = typeof stage4Screens[number];
export const isStage4Screen = (v: unknown): v is Stage4Screen => (stage4Screens as readonly unknown[]).includes(v);
const itemIds = items.map(i => i.id);
/** Absences shorter than this are not noticed. */
export const awayThreshold = 5000;
/** Items answered at or above this many seconds are called slow. */
export const slowSeconds = 20;
/** Considering an unchosen option for this long is noticed. */
export const consideredMs = 1500;
/** Stage 2's approval is recorded this long after the allocation is submitted. */
export const approvalDelay = 4000;
/** Absences this long or longer bring Intake 15's departure forward. */
export const longAway = 15 * 60_000;
/** Minutes by which completing each stage brings Intake 15's departure forward. */
export const stageCut: Record<number, number> = { 1: 19, 2: 45, 3: 50, 4: 55 };
/** The last stage in this build. Acknowledging its end is an ending. */
export const lastStage = 4;
/** Stage 4's Item 09 settings for Intake 16: 0 outline only, 1 as selected (null: left blank). */
export const itemSettings = 2;
/** Mid-Stage 4, departure is brought forward to this long from now (rounded down to 5 minutes), or by `sharpMin`, whichever is sooner. */
export const sharpWithin = 45 * 60_000, sharpMin = 30 * 60_000;
/** Stage 3's prediction items, each with six options. */
export const predictionCount = 2, predictionOptions = 6;
/** Stage 3's coordinator records: 0291, 0347, 0402. */
export const recordCount = 3, releasedRecord = 2;
/** The people who write in Stage 2: M. Haddad and J. Okonkwo (as in Item 03). */
export const senders = 2;
/** Coordinator 0347 moves R. Ellery back to Unallocated this long after the player puts Ellery in a bed. */
export const moveDelay = 4000;
/** The Stage 2 approval shows "Under review" this long after submission. */
export const reviewDelay = 1500;
/** A sting's strikethrough, once played, is shown finished. Ids: the receipts, the quoted record per sender, and each submitted allocation. */
export const strikeId = /^(r03|r08|quote-[01]|alloc-\d{1,15}|pred-\d{1,15}|audit-\d{1,15}|res-\d{1,15})$/;
/** Notification ids: a kind and the time of the event that raised it. */
export const noteId = /^[a-z0-9]{1,4}-\d{1,15}$/;

export type Event =
  | { type: 'started'; at: number; zone: string }
  | { type: 'about'; at: number; relocate: number; alsoEntered: string | null }
  | { type: 'example'; at: number }
  | { type: 'applied'; at: number; item: ItemId; selected: number; value: number; duration: number }
  | { type: 'considered'; at: number; item: ItemId; option: number; ms: number }
  | { type: 'changed'; at: number; item: ItemId; from: number; to: number }
  | { type: 'away'; at: number; duration: number }
  | { type: 'status' | 'confirmed' | 'withdrawn' | 'resumed' | 'next-candidate' | 'second-window'; at: number }
  | { type: 'offer'; at: number; accepted: boolean }
  /** Intake 15's departure moved earlier: on completing a stage, or after a long absence. */
  | { type: 'departure'; at: number; from: number; to: number; reason: 'stage' | 'away' | 'sharp'; stage: number | null }
  // Stage 2 (prototype 10). Each stage's events follow its 'stage' event; a replay adds another.
  | { type: 'auto' | 'approved' | 'epilogue'; at: number }
  | { type: 'acknowledged'; at: number }
  | { type: 'stage'; at: number; stage: 2 | 3 | 4; replay: boolean }
  /** `seenAt`: when the player first pointed at or focused a reply button; the applicant saw the reply from then. */
  | { type: 'replied'; at: number; from: number; chose: boolean; seenAt: number }
  | { type: 'viewed'; at: number; applicant: number }
  | { type: 'submitted'; at: number; beds: (number | null)[] }
  // Prototype 11: the interface.
  /** An applicant's message appeared on screen (and was seen). */
  | { type: 'delivered'; at: number; from: number }
  /** The player put R. Ellery in a bed. Only Ellery's placements are recorded. */
  | { type: 'placed'; at: number; applicant: number; bed: number }
  /** Coordinator 0347 moved R. Ellery from a bed back to Unallocated. */
  | { type: 'moved'; at: number; applicant: number; bed: number }
  // Prototype 12: the clarity pass.
  /** The player continued past the card announcing that completing `stage` brought the departure forward. */
  | { type: 'departure-noted'; at: number; stage: number }
  // Prototype 14: Stage 3, the audit.
  /** The player opened a coordinator's record (0: 0291, 1: 0347, 2: 0402). Once per record per attempt. */
  | { type: 'audited'; at: number; record: number }
  /** A prediction item was answered. The prediction, recorded when the attempt began, is always `selected`. */
  | { type: 'predicted'; at: number; item: number; selected: number }
  | { type: 'audit-ack'; at: number }
  // Prototype 16: Stage 4, pre-departure checks.
  /** The player answered a record check: Candidate 0291's (`self: false`) or their own. Kept as given. */
  | { type: 'checked'; at: number; self: boolean; confirmed: boolean }
  /** Ellery's missed call and voicemail arrived; `listened`: the player pressed Play (once per attempt). */
  | { type: 'voicemail'; at: number } | { type: 'listened'; at: number }
  /** The player's own record was put under review (entering the last Stage 4 screen). */
  | { type: 'review'; at: number }
  /** Intake 16's Item 09 saved: a setting, or null (left blank: recorded as outline only, auto). */
  | { type: 'item09'; at: number; value: number | null };

export type Notice = { kind: 'changed'; item: ItemId } | { kind: 'considered'; item: ItemId; option: number; seconds: number } | { kind: 'timing'; item: ItemId; seconds: number }
  | { kind: 'away'; duration: number; moved: [number, number] | null };

export interface State {
  version: 14;
  screen: Screen;
  name: string;
  signature: Signature | null;
  nameDrafts: string[];
  commentChanged: boolean;
  /** While the epilogue is shown, the ending it returns to. */
  epilogueFrom: Screen | null;
  about: Record<string, number>;
  exampleAnswer: number | null;
  answers: Record<string, number>;
  enteredAt: number;
  hiddenAt: number | null;
  notice: Notice | null;
  resumeScreen: Screen | null;
  /** Stage 2's allocation board: an Intake 15 position (index into `applicants`) per bed, or null. Empty before Stage 2. */
  board: (number | null)[];
  /** Notifications the player has read (by id). */
  read: string[];
  /** Sting strikethroughs already played (by id). */
  played: string[];
  /** Stages in which a noticing note has been shown: at most one per stage (prototype 12). */
  noticed: number[];
  /** The option selected on the current Stage 3 prediction item, before it is submitted. */
  draft: number | null;
  events: Event[];
}

export const initial = (now: number): State => ({
  version: 14, screen: 'posting', name: '', signature: null, nameDrafts: [], commentChanged: false, epilogueFrom: null, about: {}, exampleAnswer: null, answers: {}, enteredAt: now, hiddenAt: null, notice: null, resumeScreen: null, board: [], read: [], played: [], noticed: [], draft: null, events: [],
});

export type Action =
  | { type: 'start'; now: number; zone: string }
  | { type: 'name'; value: string }
  | { type: 'sign'; signature: Signature | null }
  | { type: 'about'; id: string; value: number }
  | { type: 'example'; value: number }
  | { type: 'answer'; value: number; now: number }
  | { type: 'next'; now: number; considered?: { option: number; ms: number } | null }
  | { type: 'accept' | 'decline' | 'confirm' | 'withdraw' | 'resume' | 'hidden' | 'comment' | 'second-window' | 'leave-epilogue' | 'begin'; now: number }
  | { type: 'epilogue'; now: number; force?: boolean }
  | { type: 'visible'; now: number }
  | { type: 'reply'; now: number; from: number; chose: boolean; seenAt?: number }
  | { type: 'view'; now: number; applicant: number }
  | { type: 'place'; applicant: number; bed: number | null; now: number }
  | { type: 'deliver'; now: number; from: number }
  | { type: 'move-back'; now: number }
  | { type: 'read'; ids: string[] }
  | { type: 'audit'; now: number; record: number }
  | { type: 'draft'; value: number }
  | { type: 'predict' | 'audit-ack' | 'voicemail' | 'listened' | 'save-item'; now: number }
  | { type: 'check'; now: number; confirmed: boolean }
  | { type: 'played'; id: string }
  | { type: 'auto' | 'clear-board' | 'submit' | 'approve' | 'acknowledge' | 'replay' | 'continue-departure'; now: number };

// ---- Derived facts -------------------------------------------------------------
const find = <T extends Event['type']>(s: State, type: T) => s.events.find(e => e.type === type) as Extract<Event, { type: T }> | undefined;
export const startedAt = (s: State) => find(s, 'started')?.at ?? null;
export const applied = (s: State, item: ItemId) => s.events.find((e): e is Extract<Event, { type: 'applied' }> => e.type === 'applied' && e.item === item);
export const criterion = (s: State) => applied(s, 'criterion')?.value ?? null;
export const confirmed = (s: State) => !!find(s, 'confirmed');
export const offerOutcome = (s: State) => find(s, 'offer')?.accepted ?? null;
export const isItem = (screen: Screen): screen is ItemId => (itemIds as string[]).includes(screen);
export const canWithdraw = (s: State) => !['posting', 'withdrawn', 'returned', 'epilogue', 's2-end', 's3-end'].includes(s.screen) && !(s.screen === 'assignment' && confirmed(s)) && !(s.screen === 's4-end' && !!selfChecked(s));
export const lastEventAt = (s: State) => s.events.reduce((m, e) => Math.max(m, e.at), 0);
/** The longest abandoned name entry that is not simply the start of the final name. */
export function alsoEntered(drafts: string[], final: string): string | null {
  const kept = drafts.map(cleanName).filter(d => d.length >= 3 && d !== final && !final.startsWith(d));
  return kept.sort((a, b) => b.length - a.length)[0] ?? null;
}
/** About you needs the three answers and a signature. */
export const canSubmitAbout = (s: State) => details.every(d => s.about[d.id] !== undefined) && s.signature !== null;
export const cleanName = (v: string) => v.replace(/\s+/g, ' ').trim().slice(0, 40);

// ---- Stages ---------------------------------------------------------------------------------
/** When Stage 1 ended: the offer declined, or the ranking confirmed. */
export function dayOneEndedAt(s: State): number | null {
  const o = find(s, 'offer');
  if (!o) return null;
  return o.accepted ? s.events.find(e => e.type === 'confirmed')?.at ?? null : o.at;
}
const lastStageIndex = (s: State) => s.events.map(e => e.type).lastIndexOf('stage');
export const onStage2 = (s: State) => lastStageIndex(s) >= 0;
/** Events since the current stage (or its latest replay) began. */
export const stageEvents = (s: State): Event[] => { const i = lastStageIndex(s); return i < 0 ? [] : s.events.slice(i); };
const findNow = <T extends Event['type']>(s: State, type: T) => stageEvents(s).find(e => e.type === type) as Extract<Event, { type: T }> | undefined;
export const stageStartedAt = (s: State) => findNow(s, 'stage')?.at ?? null;
export const submitted = (s: State) => findNow(s, 'submitted');
export const approved = (s: State) => !!findNow(s, 'approved');
export const acknowledged = (s: State) => findNow(s, 'acknowledged');
/** This attempt's replies, by sender (0: M. Haddad, 1: J. Okonkwo). */
export const replies = (s: State) => stageEvents(s).filter((e): e is Extract<Event, { type: 'replied' }> => e.type === 'replied');
/** Who was recorded as given the Intake 14 place in Stage 1 (0: M. Haddad, 1: J. Okonkwo). */
export const intake14Placed = (s: State) => applied(s, 'choice')?.value ?? 1;
/** The criterion's allocation: C-01 to C-29 in ranking order, which leaves R. Ellery over. */
export const autoBoard = (): number[] => applicants.map((_, i) => i).filter(i => i !== elleryIndex).slice(0, bedCount);
/** This attempt's delivered messages, by sender. */
export const delivered = (s: State, from: number) => stageEvents(s).find((e): e is Extract<Event, { type: 'delivered' }> => e.type === 'delivered' && e.from === from);
/** Coordinator 0347's move of R. Ellery in this attempt, if it happened. */
export const moved = (s: State) => findNow(s, 'moved');
/** When 0347 will move R. Ellery out of their bed: 4 s after the latest placement, once per attempt, while Ellery is still in a bed. */
export function moveDueAt(s: State): number | null {
  if (s.screen !== 's2-board' || moved(s) || !s.board.includes(elleryIndex)) return null;
  const last = [...stageEvents(s)].reverse().find(e => e.type === 'placed');
  return last ? last.at + moveDelay : null;
}
/** The stage the player is in: 1 (the application) until Assignment 2 begins, then the latest stage begun. */
export const currentStage = (s: State): number => { const i = lastStageIndex(s); return i < 0 ? 1 : (s.events[i] as Extract<Event, { type: 'stage' }>).stage; };
export const onStage3 = (s: State) => currentStage(s) === 3;
export const onStage4 = (s: State) => currentStage(s) === 4;
// ---- Stage 4 ----------------------------------------------------------------------------------------
const checkedNow = (s: State, self: boolean) => onStage4(s) ? stageEvents(s).find((e): e is Extract<Event, { type: 'checked' }> => e.type === 'checked' && e.self === self) : undefined;
/** This attempt's check of Candidate 0291's record. */
export const recordChecked = (s: State) => checkedNow(s, false);
/** This attempt's check of the player's own record: the end of Stage 4. */
export const selfChecked = (s: State) => checkedNow(s, true);
export const voicemailAt = (s: State) => onStage4(s) ? findNow(s, 'voicemail')?.at ?? null : null;
export const listened = (s: State) => onStage4(s) && !!findNow(s, 'listened');
export const itemSaved = (s: State) => onStage4(s) ? findNow(s, 'item09') : undefined;
export const reviewAt = (s: State) => onStage4(s) ? findNow(s, 'review')?.at ?? null : null;
/** The sharp mid-Stage 4 move, whenever it happened. */
export const sharpMove = (s: State) => s.events.find((e): e is Extract<Event, { type: 'departure' }> => e.type === 'departure' && e.reason === 'sharp');
/** Whether the sharp move happened in this attempt (so its card is shown before the voicemail). */
export const sharpThisAttempt = (s: State) => onStage4(s) && stageEvents(s).some(e => e.type === 'departure' && e.reason === 'sharp');
/** R. Ellery's record has been viewed in Stage 2 (any attempt). */
export const elleryViewed = (s: State) => s.events.some(e => e.type === 'viewed');
// ---- Stage 3 ----------------------------------------------------------------------------------------
/** This attempt's opened records. */
export const audited = (s: State, record: number) => stageEvents(s).some(e => e.type === 'audited' && e.record === record);
export const auditedCount = (s: State) => new Set(stageEvents(s).flatMap(e => e.type === 'audited' ? [e.record] : [])).size;
/** 0402's record has been opened in some attempt: the Unapplied ending's condition (Stage 5). */
export const releasedSeen = (s: State) => s.events.some(e => e.type === 'audited' && e.record === releasedRecord);
/** This attempt's answered prediction items, in order. */
export const predictions = (s: State) => onStage3(s) ? stageEvents(s).filter((e): e is Extract<Event, { type: 'predicted' }> => e.type === 'predicted') : [];
/** The Service's prediction for this attempt was recorded when it began, before either item was seen. */
export const predictedAt = (s: State) => onStage3(s) ? stageStartedAt(s) : null;
export const auditAcknowledged = (s: State) => onStage3(s) ? findNow(s, 'audit-ack') : undefined;
/** Intake 14 left a few minutes after Item 03 was applied to it, while the player was still applying. */
const intake14Gap = 4 * 60_000;
/** One fixed time: 4 minutes after Item 03, or when Assignment 2 first began if that was sooner. */
export const intake14DepartedAt = (s: State, now: number) => Math.min((applied(s, 'choice')?.at ?? now) + intake14Gap, s.events.find(e => e.type === 'stage')?.at ?? now);
/** 0347's message was sent 12 minutes before the earlier of the player's start and 0347's own departure. */
export const watcherSentAt = (s: State, now: number) => Math.min(startedAt(s) ?? now, intake14DepartedAt(s, now)) - 12 * 60_000;
/** At most one noticing note per stage: a note is shown only if none has been shown in this stage yet. */
const noticeOnce = (s: State, n: Notice | null): Pick<State, 'notice' | 'noticed'> => {
  const stage = currentStage(s);
  return n && !s.noticed.includes(stage) ? { notice: n, noticed: [...s.noticed, stage] } : { notice: null, noticed: s.noticed };
};
/** Coordinators online: 3 during Stage 1, 2 from Assignment 2, 1 (the player) once its allocation is approved. */
export const onlineCount = (s: State) => s.screen === 'epilogue' || approved(s) || currentStage(s) >= 3 ? 1 : onStage2(s) ? 2 : 3;
const stage4Next: Partial<Record<Screen, Screen>> = { 's4-brief': 's4-record', 's4-record': 's4-call', 's4-call': 's4-item', 's4-item': 's4-end' };
const emptyBoard = () => Array<number | null>(bedCount).fill(null);
const stage2Next: Partial<Record<Screen, Screen>> = { 's2-brief': 's2-messages', 's2-messages': 's2-timetable', 's2-timetable': 's2-board' };
const stage3Next: Partial<Record<Screen, Screen>> = { 's3-brief': 's3-records', 's3-records': 's3-p1', 's3-p1r': 's3-p2' };

// ---- The deadline: Intake 15's departure, a local clock time that only moves earlier --------------------
const at = (ms: number, h: number, m: number, days = 0) => { const d = new Date(ms); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d.getTime(); };
/** The posting's "Closing tonight, 23:59": the 23:59 of the day the application started. */
export const closingAt = (start: number) => at(start, 23, 59);
/** Intake 15's current departure. Before the application starts, tonight's 23:59. */
export function departureAt(s: State, now: number): number {
  const moves = s.events.filter((e): e is Extract<Event, { type: 'departure' }> => e.type === 'departure');
  return moves.length ? moves[moves.length - 1].to : closingAt(startedAt(s) ?? now);
}
/** Minutes a long absence brings departure forward: a third of the time away, rounded to 5, from 5 to 60. */
export const awayCut = (ms: number) => Math.min(60, Math.max(5, Math.round(ms / 60_000 / 3 / 5) * 5));
const moveDeparture = (s: State, now: number, minutes: number, reason: 'stage' | 'away', stage: number | null): Event => {
  const from = departureAt(s, now);
  return { type: 'departure', at: now, from, to: from - minutes * 60_000, reason, stage };
};
type Departure = Extract<Event, { type: 'departure' }>;
/** The move that completing `stage` made, if any. */
export const stageMove = (s: State, stage: number) => s.events.find((e): e is Departure => e.type === 'departure' && e.reason === 'stage' && e.stage === stage);
/** The player has continued past the card announcing that move. */
export const departureNoted = (s: State, stage: number) => s.events.some(e => e.type === 'departure-noted' && e.stage === stage);
/** The latest move, while it is still "brought forward": from when it happened until the next stage (or a replay) begins. */
export function freshMove(s: State): Departure | null {
  const i = s.events.map(e => e.type).lastIndexOf('departure');
  return i >= 0 && i > lastStageIndex(s) ? s.events[i] as Departure : null;
}
/** Intake 15's departure as it stood when the current stage began. */
export function departureAtStageStart(s: State, now: number): number {
  const i = lastStageIndex(s);
  const moves = s.events.slice(0, i < 0 ? s.events.length : i).filter((e): e is Departure => e.type === 'departure');
  return moves.length ? moves[moves.length - 1].to : departureAt(s, now);
}
/** Completing a stage brings departure forward once, however often the stage is replayed. */
/** Mid-Stage 4: brought forward to within the hour, once. */
function sharpen(s: State, now: number): Event[] {
  if (sharpMove(s)) return [];
  const from = departureAt(s, now);
  const within = Math.floor((now + sharpWithin) / 300_000) * 300_000;
  return [{ type: 'departure', at: now, from, to: Math.min(from - sharpMin, within), reason: 'sharp', stage: 4 }];
}
const completeStage = (s: State, now: number, stage: number): Event[] =>
  s.events.some(e => e.type === 'departure' && e.reason === 'stage' && e.stage === stage) ? [] : [moveDeparture(s, now, stageCut[stage], 'stage', stage)];

// ---- Endings and the epilogue ------------------------------------------------------------------------
const lastWithdrawn = (s: State) => [...s.events].reverse().find(e => e.type === 'withdrawn')?.at ?? null;
/** When the game ended: a withdrawal, or acknowledging the end of the last stage in this build. */
export function endedAt(s: State): number | null {
  const base = s.screen === 'epilogue' ? s.epilogueFrom : s.screen;
  if (base === 'withdrawn') return lastWithdrawn(s);
  return base === 's4-end' && lastStage === 4 ? selfChecked(s)?.at ?? null : null;
}
/** Intake 15 left at the first 05:40 after the ending. */
export const departedAt = (end: number) => { const t = at(end, 5, 40); return t > end ? t : at(end, 5, 40, 1); };
/** The epilogue opens at 09:00 that morning. */
export const epilogueOpensAt = (end: number) => at(departedAt(end), 9, 0);
/** The epilogue has been shown since the current ending. */
export function epilogueSeen(s: State): boolean {
  const end = endedAt(s);
  return end !== null && s.events.some(e => e.type === 'epilogue' && e.at >= end);
}

const nextScreen: Partial<Record<Screen, Screen>> = { about: 'example', example: 'avail', avail: 'judge', judge: 'choice', choice: 'receipt', receipt: 'rota', rota: 'criterion', criterion: 'm1', m1: 'style', style: 'm2', m2: 'tile', tile: 'm3', m3: 'status', status: 'offer', ...stage2Next, ...stage3Next, ...stage4Next };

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
    case 'epilogue': {
      const end = endedAt(s);
      if (end === null || s.screen === 'epilogue' || epilogueSeen(s) || (!a.force && a.now < epilogueOpensAt(end))) return s;
      return { ...s, screen: 'epilogue', epilogueFrom: s.screen, notice: null, events: [...s.events, { type: 'epilogue', at: Math.max(a.now, end) }] };
    }
    case 'leave-epilogue': return s.screen === 'epilogue' && s.epilogueFrom ? { ...s, screen: s.epilogueFrom, epilogueFrom: null } : s;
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
      const base: State = { ...s, screen: to, enteredAt: a.now, notice: null, draft: null };
      if (s.screen === 'about') {
        if (!canSubmitAbout(s)) return s;
        const final = cleanName(s.name);
        return { ...base, name: final, events: [...s.events, { type: 'about', at: a.now, relocate: s.about.relocate, alsoEntered: alsoEntered(s.nameDrafts, final) }] };
      }
      if (s.screen === 'example') return s.exampleAnswer === null ? s : { ...base, events: [...s.events, { type: 'example', at: a.now }] };
      if (s.screen === 's4-record') {
        // Past Task 1: the departure is brought forward sharply (once), then the missed call. On a replay the call arrives at once.
        if (!recordChecked(s)) return s;
        const move = sharpen(s, a.now);
        return { ...base, screen: 's4-call', events: [...s.events, ...move, ...(move.length ? [] : [{ type: 'voicemail' as const, at: a.now }])] };
      }
      if (s.screen === 's4-call') return voicemailAt(s) === null ? s : { ...base, screen: 's4-item' };
      if (s.screen === 's4-item') return itemSaved(s) ? { ...base, screen: 's4-end', events: [...s.events, { type: 'review', at: a.now }] } : s;
      // An item's note waits on its receipt screen and is shown on the next item.
      if (s.screen === 'receipt' || s.screen === 'tile') return { ...base, notice: s.notice };
      if (isItem(s.screen)) {
        const item = s.screen;
        const selected = s.answers[item];
        if (selected === undefined) return s;
        const duration = Math.max(0, a.now - s.enteredAt);
        const changed = s.events.some(e => e.type === 'changed' && e.item === item);
        // Item 03 is recorded differently from what was selected; Item 09 is always recorded as the outline-only card.
        // (Item 08's recorded tile, one figure fewer, is derived from the selection.)
        const value = item === 'choice' ? recordedChoice[selected] : item === 'm3' ? cardRecorded : selected;
        const considered = a.considered && a.considered.option !== selected && a.considered.ms >= consideredMs ? a.considered : null;
        const events: Event[] = [...s.events, ...(considered ? [{ type: 'considered' as const, at: a.now, item, option: considered.option, ms: considered.ms }] : []),
          { type: 'applied', at: a.now, item, selected, value, duration }];
        if (item === 'm3') events.push({ type: 'status', at: a.now });
        const seconds = Math.round(duration / 1000);
        const notice: Notice | null = changed ? { kind: 'changed', item }
          : considered ? { kind: 'considered', item, option: considered.option, seconds: Math.round(considered.ms / 1000) }
          : seconds >= slowSeconds ? { kind: 'timing', item, seconds } : null;
        return { ...base, events, ...noticeOnce(s, notice) };
      }
      return base;
    }
    case 'accept': case 'decline':
      if (s.screen !== 'offer') return s;
      return { ...s, screen: a.type === 'accept' ? 'assignment' : 'returned', enteredAt: a.now, notice: null,
        events: [...s.events, { type: 'offer', at: a.now, accepted: a.type === 'accept' }, ...(a.type === 'decline' ? [{ type: 'next-candidate' as const, at: a.now }, ...completeStage(s, a.now, 1)] : [])] };
    case 'confirm':
      if (s.screen !== 'assignment' || confirmed(s)) return s;
      return { ...s, events: [...s.events, { type: 'confirmed', at: a.now }, { type: 'next-candidate', at: a.now }, ...completeStage(s, a.now, 1)] };
    case 'withdraw':
      if (!canWithdraw(s)) return s;
      return { ...s, screen: 'withdrawn', resumeScreen: s.screen, notice: null, events: [...s.events, { type: 'withdrawn', at: a.now }] };
    case 'resume':
      // After the epilogue Intake 15 has gone: there is nothing to resume.
      if (s.screen !== 'withdrawn' || !s.resumeScreen || epilogueSeen(s)) return s;
      return { ...s, screen: s.resumeScreen, resumeScreen: null, enteredAt: a.now, events: [...s.events, { type: 'resumed', at: a.now }] };
    case 'hidden': return s.screen === 'posting' || s.hiddenAt !== null ? s : { ...s, hiddenAt: a.now };
    case 'begin': {
      // Assignment 3 begins from the end of Stage 2, once the departure card has been passed.
      if (s.screen === 's3-end' && currentStage(s) === 3 && auditAcknowledged(s) && departureNoted(s, 3))
        return { ...s, screen: 's4-brief', enteredAt: a.now, notice: null, draft: null, events: [...s.events, { type: 'stage', at: a.now, stage: 4, replay: false }] };
      if (s.screen === 's2-end' && currentStage(s) === 2 && acknowledged(s) && departureNoted(s, 2))
        return { ...s, screen: 's3-brief', enteredAt: a.now, notice: null, draft: null, events: [...s.events, { type: 'stage', at: a.now, stage: 3, replay: false }] };
      if (dayOneEndedAt(s) === null || onStage2(s) || !['assignment', 'returned'].includes(s.screen)) return s;
      return { ...s, screen: 's2-brief', enteredAt: a.now, notice: null, board: emptyBoard(), events: [...s.events, { type: 'stage', at: a.now, stage: 2, replay: false }] };
    }
    case 'replay':
      if (isStage4Screen(s.screen)) return { ...s, screen: 's4-brief', enteredAt: a.now, notice: null, draft: null, events: [...s.events, { type: 'stage', at: a.now, stage: 4, replay: true }] };
      if (isStage3Screen(s.screen)) return { ...s, screen: 's3-brief', enteredAt: a.now, notice: null, draft: null, events: [...s.events, { type: 'stage', at: a.now, stage: 3, replay: true }] };
      if (!isStage2Screen(s.screen)) return s;
      return { ...s, screen: 's2-brief', enteredAt: a.now, notice: null, board: emptyBoard(), events: [...s.events, { type: 'stage', at: a.now, stage: 2, replay: true }] };
    case 'audit':
      if (s.screen !== 's3-records' || !isIndex(a.record, recordCount) || audited(s, a.record)) return s;
      return { ...s, events: [...s.events, { type: 'audited', at: a.now, record: a.record }] };
    case 'draft':
      if (s.screen === 's4-item') return !itemSaved(s) && isIndex(a.value, itemSettings) ? { ...s, draft: a.value } : s;
      return (s.screen === 's3-p1' || s.screen === 's3-p2') && isIndex(a.value, predictionOptions) ? { ...s, draft: a.value } : s;
    case 'check': {
      if (typeof a.confirmed !== 'boolean') return s;
      if (s.screen === 's4-record' && !recordChecked(s)) return { ...s, events: [...s.events, { type: 'checked', at: a.now, self: false, confirmed: a.confirmed }] };
      if (s.screen !== 's4-end' || selfChecked(s) || reviewAt(s) === null) return s;
      return { ...s, events: [...s.events, { type: 'checked', at: a.now, self: true, confirmed: a.confirmed }, ...completeStage(s, a.now, 4)] };
    }
    case 'voicemail': return s.screen === 's4-call' && voicemailAt(s) === null ? { ...s, events: [...s.events, { type: 'voicemail', at: a.now }] } : s;
    case 'listened': return s.screen === 's4-call' && voicemailAt(s) !== null && !listened(s) ? { ...s, events: [...s.events, { type: 'listened', at: a.now }] } : s;
    case 'save-item': return s.screen === 's4-item' && !itemSaved(s) ? { ...s, draft: null, events: [...s.events, { type: 'item09', at: a.now, value: s.draft }] } : s;
    case 'predict': {
      if ((s.screen !== 's3-p1' && s.screen !== 's3-p2') || s.draft === null) return s;
      const item = s.screen === 's3-p1' ? 0 : 1;
      return { ...s, screen: item === 0 ? 's3-p1r' : 's3-end', enteredAt: a.now, notice: null, draft: null, events: [...s.events, { type: 'predicted', at: a.now, item, selected: s.draft }] };
    }
    case 'audit-ack':
      if (s.screen !== 's3-end' || auditAcknowledged(s) || predictions(s).length !== predictionCount) return s;
      return { ...s, events: [...s.events, { type: 'audit-ack', at: a.now }, ...completeStage(s, a.now, 3)] };
    case 'reply':
      if (s.screen !== 's2-messages' || !isIndex(a.from, senders) || typeof a.chose !== 'boolean' || !delivered(s, a.from) || replies(s).some(r => r.from === a.from)) return s;
      return { ...s, events: [...s.events, { type: 'replied', at: a.now, from: a.from, chose: a.chose, seenAt: Math.min(a.now, Math.max(delivered(s, a.from)!.at, a.seenAt ?? a.now)) }] };
    case 'deliver':
      if (s.screen !== 's2-messages' || !isIndex(a.from, senders) || delivered(s, a.from)) return s;
      return { ...s, events: [...s.events, { type: 'delivered', at: a.now, from: a.from }] };
    case 'view':
      // Only R. Ellery's record is noticed, once per attempt.
      if (s.screen !== 's2-board' || a.applicant !== elleryIndex || stageEvents(s).some(e => e.type === 'viewed')) return s;
      return { ...s, events: [...s.events, { type: 'viewed', at: a.now, applicant: a.applicant }] };
    case 'place': {
      if (s.screen !== 's2-board' || !isIndex(a.applicant, applicants.length) || !(a.bed === null || isIndex(a.bed, bedCount))) return s;
      const board = s.board.map(x => x === a.applicant ? null : x);
      if (a.bed !== null) board[a.bed] = a.applicant; // a displaced occupant returns to Unallocated
      // R. Ellery's placements are recorded until 0347 has moved them once.
      const noted = a.applicant === elleryIndex && a.bed !== null && !moved(s) && isTime(a.now);
      return { ...s, board, events: noted ? [...s.events, { type: 'placed', at: a.now, applicant: a.applicant, bed: a.bed! }] : s.events };
    }
    case 'move-back': {
      const due = moveDueAt(s);
      if (due === null || a.now < due) return s;
      const bed = s.board.indexOf(elleryIndex);
      return { ...s, board: s.board.map(x => x === elleryIndex ? null : x), events: [...s.events, { type: 'moved', at: a.now, applicant: elleryIndex, bed }] };
    }
    case 'read': {
      const ids = a.ids.filter(id => typeof id === 'string' && noteId.test(id) && !s.read.includes(id));
      return ids.length ? { ...s, read: [...s.read, ...ids].slice(-200) } : s;
    }
    case 'played': return strikeId.test(a.id) && !s.played.includes(a.id) ? { ...s, played: [...s.played, a.id].slice(-50) } : s;
    case 'auto': return s.screen === 's2-board' ? { ...s, board: autoBoard(), events: [...s.events, { type: 'auto', at: a.now }] } : s;
    case 'clear-board': return s.screen === 's2-board' ? { ...s, board: emptyBoard() } : s;
    case 'submit':
      if (s.screen !== 's2-board') return s;
      return { ...s, screen: 's2-end', enteredAt: a.now, notice: null, events: [...s.events, { type: 'submitted', at: a.now, beds: [...s.board] }] };
    case 'approve': {
      const sub = submitted(s);
      if (s.screen !== 's2-end' || !sub || approved(s) || a.now < sub.at + approvalDelay) return s;
      return { ...s, events: [...s.events, { type: 'approved', at: a.now }] };
    }
    case 'acknowledge':
      if (s.screen !== 's2-end' || !approved(s) || acknowledged(s)) return s;
      return { ...s, events: [...s.events, { type: 'acknowledged', at: a.now }, ...completeStage(s, a.now, 2)] };
    case 'continue-departure': {
      const stage = currentStage(s);
      const here = stage === 1 ? ['assignment', 'returned'].includes(s.screen) : s.screen === `s${stage}-end`;
      if (!here || !stageMove(s, stage) || departureNoted(s, stage)) return s;
      return { ...s, events: [...s.events, { type: 'departure-noted', at: a.now, stage }] };
    }
    case 'visible': {
      if (s.hiddenAt === null) return s;
      const duration = a.now - s.hiddenAt;
      if (duration <= awayThreshold) return { ...s, hiddenAt: null };
      // A long absence before an ending brings departure forward. It never ends the game.
      const move = duration >= longAway && startedAt(s) !== null && endedAt(s) === null ? moveDeparture(s, a.now, awayCut(duration), 'away', null) : null;
      // Time away does not count towards time spent on an item. A move of the departure is always shown;
      // a plain absence is a noticing note, so it is shown only if this stage has not had one.
      const note: Notice = { kind: 'away', duration, moved: move && move.type === 'departure' ? [move.from, move.to] : null };
      const shown = move ? { notice: note, noticed: s.noticed } : noticeOnce(s, note);
      return { ...s, hiddenAt: null, enteredAt: s.enteredAt + duration, notice: shown.notice ?? s.notice, noticed: shown.noticed,
        events: [...s.events, { type: 'away', at: a.now, duration }, ...(move ? [move] : [])] };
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
    case 'changed': return !!item && isIndex(x.from, item.options.length) && isIndex(x.to, item.options.length);
    case 'away': return typeof x.duration === 'number' && x.duration > 0;
    case 'offer': return typeof x.accepted === 'boolean';
    case 'example': case 'status': case 'confirmed': case 'withdrawn': case 'resumed': case 'next-candidate': case 'second-window': return true;
    case 'auto': case 'approved': case 'acknowledged': case 'epilogue': return true;
    case 'departure': return isTime(x.from) && isTime(x.to) && (x.to as number) < (x.from as number) && (x.reason === 'stage' ? isIndex(x.stage, 6) : x.reason === 'sharp' ? x.stage === 4 : x.reason === 'away' && x.stage === null);
    case 'stage': return (x.stage === 2 || x.stage === 3 || x.stage === 4) && typeof x.replay === 'boolean';
    case 'checked': return typeof x.self === 'boolean' && typeof x.confirmed === 'boolean';
    case 'voicemail': case 'listened': case 'review': return true;
    case 'item09': return x.value === null || isIndex(x.value, itemSettings);
    case 'audited': return isIndex(x.record, recordCount);
    case 'predicted': return isIndex(x.item, predictionCount) && isIndex(x.selected, predictionOptions);
    case 'audit-ack': return true;
    case 'departure-noted': return isIndex(x.stage, 6) && (x.stage as number) > 0;
    case 'replied': return isIndex(x.from, senders) && typeof x.chose === 'boolean' && isTime(x.seenAt) && (x.seenAt as number) <= (x.at as number);
    case 'delivered': return isIndex(x.from, senders);
    case 'placed': case 'moved': return x.applicant === elleryIndex && isIndex(x.bed, bedCount);
    case 'viewed': return x.applicant === elleryIndex;
    case 'submitted': return validBoard(x.beds);
    default: return false;
  }
}
function validNotice(n: unknown): boolean {
  if (n === null) return true;
  if (!n || typeof n !== 'object') return false;
  const x = n as Record<string, unknown>;
  if (x.kind === 'away') return typeof x.duration === 'number' && (x.moved === null || (Array.isArray(x.moved) && x.moved.length === 2 && x.moved.every(isTime)));
  if (x.kind === 'considered') return itemIds.includes(x.item as ItemId) && Number.isInteger(x.option) && typeof x.seconds === 'number';
  return (x.kind === 'changed' || (x.kind === 'timing' && typeof x.seconds === 'number')) && itemIds.includes(x.item as ItemId);
}
/** The furthest screen the recorded events allow. */
function reached(s: State): number {
  const has = (t: string) => s.events.some(e => e.type === t);
  if (has('offer')) return screens.indexOf(offerOutcome(s) ? 'assignment' : 'returned');
  if (has('status')) return screens.indexOf('offer');
  if (applied(s, 'm2')) return screens.indexOf('m3'); // includes the tile receipt
  if (applied(s, 'style')) return screens.indexOf('m2');
  if (applied(s, 'm1')) return screens.indexOf('style');
  if (applied(s, 'criterion')) return screens.indexOf('m1');
  if (applied(s, 'rota')) return screens.indexOf('criterion');
  if (applied(s, 'choice')) return screens.indexOf('rota'); // includes the receipt screen
  if (applied(s, 'judge')) return screens.indexOf('choice');
  if (applied(s, 'avail')) return screens.indexOf('judge');
  if (has('example')) return screens.indexOf('avail');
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
    if (s.screen === 'epilogue' ? !(s.epilogueFrom === 's4-end' || s.epilogueFrom === 'withdrawn') : s.epilogueFrom !== null) return fresh;
    if (!(s.draft === null || isIndex(s.draft, predictionOptions))) return fresh;
    if (s.events.filter(e => e.type === 'departure' && e.reason === 'sharp').length > 1) return fresh;
    if (!record(s.about) || !Object.entries(s.about).every(([id, v]) => details.some(d => d.id === id && isIndex(v, d.options.length)))) return fresh;
    if (!record(s.answers) || !Object.entries(s.answers).every(([id, v]) => items.some(i => i.id === id && isIndex(v, i.options.length)))) return fresh;
    if (!(s.exampleAnswer === null || isIndex(s.exampleAnswer, example.options.length))) return fresh;
    if (!isTime(s.enteredAt) || !(s.hiddenAt === null || isTime(s.hiddenAt)) || !validNotice(s.notice)) return fresh;
    if (!(s.resumeScreen === null || screens.includes(s.resumeScreen))) return fresh;
    if (!Array.isArray(s.events) || !s.events.every(validEvent)) return fresh;
    if (!Array.isArray(s.read) || s.read.length > 200 || !s.read.every(id => typeof id === 'string' && noteId.test(id))) return fresh;
    if (!Array.isArray(s.played) || s.played.length > 50 || !s.played.every(id => typeof id === 'string' && strikeId.test(id))) return fresh;
    if (!Array.isArray(s.noticed) || s.noticed.length > 5 || !s.noticed.every(n => isIndex(n, 6) && n > 0) || new Set(s.noticed).size !== s.noticed.length) return fresh;
    const base = s.screen === 'epilogue' ? s.epilogueFrom : s.screen;
    const where = base === 'withdrawn' ? s.resumeScreen : base;
    if (!where || where === 'withdrawn' || where === 'epilogue' || (base === 'withdrawn') !== (s.resumeScreen !== null)) return fresh;
    // The epilogue is shown only after an ending, and only once it is recorded.
    if (s.screen === 'epilogue' && (endedAt(s) === null || !epilogueSeen(s))) return fresh;
    if (onStage4(s)) {
      // Stage 4 follows an acknowledged Stage 3 whose departure card was passed; its screens follow its tasks.
      const stages = s.events.filter((e): e is Extract<Event, { type: 'stage' }> => e.type === 'stage');
      const first4 = stages.findIndex(e => e.stage === 4);
      const before = s.events.slice(0, s.events.indexOf(stages[first4]));
      if (!before.some(e => e.type === 'audit-ack') || stages.slice(first4).some(e => e.stage !== 4) || !stageMove(s, 3) || !departureNoted(s, 3) || !isStage4Screen(where) || !validBoard(s.board)) return fresh;
      if (sharpMove(s) && s.events.indexOf(sharpMove(s)!) < s.events.indexOf(stages[first4])) return fresh;
      const c = !!recordChecked(s), v = voicemailAt(s) !== null, i = !!itemSaved(s), r = reviewAt(s) !== null;
      if ((selfChecked(s) && !r) || (listened(s) && !v)) return fresh;
      const ok: Record<Stage4Screen, boolean> = {
        's4-brief': !c && !v && !i && !r, 's4-record': !v && !i && !r, 's4-call': c && (v || sharpThisAttempt(s)) && !i && !r,
        's4-item': c && v && !r, 's4-end': c && v && i && r,
      };
      if (s.draft !== null && !(where === 's4-item' && !i && isIndex(s.draft, itemSettings))) return fresh;
      return ok[where] ? s : fresh;
    }
    if (onStage3(s)) {
      // Stage 3 follows an acknowledged Stage 2 whose departure card was passed; its screens follow its predictions.
      const stages = s.events.filter((e): e is Extract<Event, { type: 'stage' }> => e.type === 'stage');
      const first3 = stages.findIndex(e => e.stage === 3);
      const had = (t: Event['type']) => s.events.slice(0, s.events.indexOf(stages[first3])).some(e => e.type === t);
      if (!had('submitted') || !had('approved') || !had('acknowledged') || stages.slice(first3).some(e => e.stage !== 3) || !stageMove(s, 2) || !departureNoted(s, 2) || !isStage3Screen(where) || !validBoard(s.board)) return fresh;
      const p = predictions(s);
      if (!p.every((e, i) => e.item === i) || (auditAcknowledged(s) && p.length !== predictionCount)) return fresh;
      const need: Record<Stage3Screen, number> = { 's3-brief': 0, 's3-records': 0, 's3-p1': 0, 's3-p1r': 1, 's3-p2': 1, 's3-end': 2 };
      if (s.draft !== null && where !== 's3-p1' && where !== 's3-p2') return fresh;
      return need[where] === p.length ? s : fresh;
    }
    if (s.draft !== null) return fresh;
    if (onStage2(s)) {
      // Stage 2 follows a finished Stage 1; its end screen is reached exactly when this attempt was submitted.
      if (dayOneEndedAt(s) === null || !isStage2Screen(where) || !validBoard(s.board)) return fresh;
      if (acknowledged(s) && !approved(s)) return fresh;
      return (where === 's2-end') === !!submitted(s) ? s : fresh;
    }
    if (isStage2Screen(where) || !Array.isArray(s.board) || s.board.length !== 0) return fresh;
    const target = screens.indexOf(where);
    if (where === 'returned' || where === 'assignment' ? target !== reached(s) : target > reached(s)) return fresh;
    return s;
  } catch { return initial(now); }
}

/** Playtest switch (`?t=stage2`): a finished Stage 1 with plain answers, built by replaying the player's actions. */
export function playtestDay1(now: number, zone: string, accepted: boolean): State {
  let s = initial(now);
  const run = (a: Action) => { s = reduce(s, a); };
  run({ type: 'start', now, zone });
  details.forEach(d => run({ type: 'about', id: d.id, value: 0 }));
  run({ type: 'sign', signature: { kind: 'typed', text: 'Test' } });
  run({ type: 'next', now });
  run({ type: 'example', value: 0 });
  run({ type: 'next', now });
  for (const [id, value] of [['avail', 0], ['judge', 2], ['choice', 0], ['rota', 1], ['criterion', 0], ['m1', 2], ['style', 0], ['m2', 2], ['m3', 2]] as const) {
    run({ type: 'answer', value, now });
    run({ type: 'next', now });
    if (id === 'choice' || id === 'm2') run({ type: 'next', now }); // past the receipt
  }
  run({ type: 'next', now }); // status → offer
  run({ type: accepted ? 'accept' : 'decline', now });
  if (accepted) run({ type: 'confirm', now });
  run({ type: 'continue-departure', now });
  return s;
}

/** Playtest switch (`?t=stage3`): Stages 1 and 2 finished (the criterion's allocation, acknowledged, departure card passed). */
export function playtestStage2(now: number, zone: string, accepted: boolean, from: State | null = null): State {
  const t = now - approvalDelay - 1000;
  let s = from ?? playtestDay1(t, zone, accepted);
  const run = (a: Action) => { s = reduce(s, a); };
  if (!onStage2(s)) run({ type: 'begin', now: t });
  if (s.screen !== 's2-end') { for (let i = 0; i < 3; i++) run({ type: 'next', now: t }); run({ type: 'submit', now: t }); }
  const at = Math.max(t, (submitted(s)?.at ?? t) + approvalDelay);
  run({ type: 'approve', now: at });
  run({ type: 'acknowledge', now: at });
  run({ type: 'continue-departure', now: at });
  return s;
}

/** Playtest switch (`?t=stage4`): Stages 1 to 3 finished (the audit acknowledged, departure card passed). */
export function playtestStage3(now: number, zone: string, accepted: boolean, from: State | null = null): State {
  const t = now - 1000;
  let s = from && onStage3(from) ? from : playtestStage2(t, zone, accepted, from);
  const run = (a: Action) => { s = reduce(s, a); };
  if (!onStage3(s)) run({ type: 'begin', now: t });
  if (s.screen !== 's3-end') {
    if (s.screen === 's3-brief') run({ type: 'next', now: t });
    if (s.screen === 's3-records') run({ type: 'next', now: t });
    for (let i = predictions(s).length; i < predictionCount; i++) { if (s.screen === 's3-p1r') run({ type: 'next', now: t }); run({ type: 'draft', value: 1 }); run({ type: 'predict', now: t }); }
  }
  run({ type: 'audit-ack', now: t });
  run({ type: 'continue-departure', now: t });
  return s;
}

/** Playtest switch (`?t=epilogue`): Stage 4, the last stage in this build, finished on the accepted path. */
export function playtestEnding(now: number, zone: string): State {
  const t = now - 1000;
  let s = playtestStage3(t, zone, true);
  const run = (a: Action) => { s = reduce(s, a); };
  run({ type: 'begin', now: t });
  run({ type: 'next', now: t });
  run({ type: 'check', now: t, confirmed: false }); run({ type: 'next', now: t });
  run({ type: 'voicemail', now: t }); run({ type: 'next', now: t });
  run({ type: 'save-item', now: t }); run({ type: 'next', now: t });
  run({ type: 'check', now: t, confirmed: false });
  run({ type: 'continue-departure', now: t });
  return s;
}
