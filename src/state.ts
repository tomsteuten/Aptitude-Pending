// Progression rules and the versioned saved state. The event list is the single factual history.
import { details, example, items, recordedChoice, cardRecorded, bedCount, applicants, elleryIndex, type ItemId } from './content';
import { validSignature, validInitials, type Signature } from './signature';

export const saveVersion = 23;
export const previousStorageKey = 'aptitude-pending:v22';
export const storageKey = 'aptitude-pending:v23';
export const stage1Screens = ['posting', 'about', 'example', 'avail', 'judge', 'choice', 'receipt', 'rota', 'criterion', 'm1', 'style', 'm2', 'tile', 'm3', 'status', 'offer', 'assignment', 'returned', 'withdrawn'] as const;
export const stage2Screens = ['s2-brief', 's2-messages', 's2-timetable', 's2-board', 's2-end'] as const;
export const stage3Screens = ['s3-brief', 's3-record', 's3-call', 's3-end'] as const;
export const stage4Screens = ['s4-final'] as const;
export const epilogueScreens = ['epilogue'] as const;
export const screens = [...stage1Screens, ...stage2Screens, ...stage3Screens, ...stage4Screens, ...epilogueScreens] as const;
export type Screen = typeof screens[number];
export type Stage2Screen = typeof stage2Screens[number];
export const isStage2Screen = (v: unknown): v is Stage2Screen => (stage2Screens as readonly unknown[]).includes(v);
export type Stage3Screen = typeof stage3Screens[number];
export const isStage3Screen = (v: unknown): v is Stage3Screen => (stage3Screens as readonly unknown[]).includes(v);
const itemIds = items.map(i => i.id);
/** Absences shorter than this are not noticed. */
export const awayThreshold = 5000;
/** Items answered at or above this many seconds are called slow. */
export const slowSeconds = 20;
/** Considering an unchosen option for this long is noticed. */
export const consideredMs = 1500;
/** Absences this long or longer bring Intake 15's departure forward. */
export const longAway = 15 * 60_000;
/** Minutes by which completing each stage brings Intake 15's departure forward. */
export const stageCut: Record<number, number> = { 1: 19, 2: 45, 3: 55 };
/** The Unapplied ending: the submission hangs this long before "Response could not be applied." (the game's one glitch). */
export const unappliedDelay = 2000;
/** Mid-Stage 3, departure is brought forward to this long from now (rounded down to 5 minutes), or by `sharpMin`, whichever is sooner. */
export const sharpWithin = 45 * 60_000, sharpMin = 30 * 60_000;
/** The contact lines on R. Ellery's record that the player can strike (prototype 24). */
export const contactLineCount = 3;
/** Longest reply to R. Ellery. */
export const maxReply = 200;
/** A draft counts (for Ellery's reaction to an erased one) once it has had this many characters. */
export const draftCounts = 3;
/** The people who write in Stage 2: M. Haddad and J. Okonkwo (as in Item 03). */
export const senders = 2;
/** Coordinator 0347 moves R. Ellery back to Unallocated this long after the player puts Ellery in a bed. */
export const moveDelay = 4000;
/** A sting's strikethrough, once played, is shown finished. Ids: the receipts, the quoted record per sender, and each submitted allocation. */
export const strikeId = /^(r03|r08|quote-[01]|res-\d{1,15}|c30-\d{1,15}|bl-\d{1,15}|bn-\d{1,15})$/;
/** Notification ids: a kind and the time of the event that raised it. */
export const noteId = /^[a-z0-9]{1,4}-\d{1,15}$/;

export type Event =
  | { type: 'disputed' | 'exchange-undone' | 'manual-edit'; at: number }
  | { type: 'exchange'; at: number; bed: number; incoming: number; outgoing: number | null }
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
  /** 'approved': the player approved this attempt's submitted allocation (since prototype 18), completing Stage 2. */
  | { type: 'auto' | 'approved' | 'epilogue'; at: number }
  | { type: 'stage'; at: number; stage: 2 | 3 | 4; replay: boolean }
  /** `seenAt`: when the player first pointed at or focused a reply button; the applicant saw the reply from then. */
  | { type: 'replied'; at: number; from: number; chose: boolean; seenAt: number }
  | { type: 'viewed'; at: number; applicant: number }
  /** An applicant's one line back after the player's reply arrived (prototype 18). */
  | { type: 'answered'; at: number; from: number }
  | { type: 'submitted'; at: number; beds: (number | null)[] }
  /** Prototype 22: the player returned to the board before approving. The submission is withdrawn quietly (not logged, not notified). */
  | { type: 'unsubmitted'; at: number }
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
  // Prototype 17: Stage 3, the night shift.
  // Prototype 24: the Ellery encounter. Recorded silently except the decision and a sent message.
  /** The player struck (`on`) or restored a contact line on R. Ellery's record. */
  | { type: 'struck'; at: number; line: number; on: boolean }
  /** Coordinator 0347's chip appeared on R. Ellery's record (after the first strike). */
  | { type: 'watched'; at: number }
  /** The player emptied a draft to Ellery (of at least `draftCounts` characters) without sending it. Once per attempt. */
  | { type: 'erased'; at: number }
  /** The player's one message to Ellery, exactly as typed (escaped wherever shown; it never leaves the browser). */
  | { type: 'sent'; at: number; text: string }
  /** One of Ellery's lines arrived. */
  | { type: 'said'; at: number; line: Said; rule: TextRule | null }
  /** The decision: `lines` struck (a correction), or none (Confirm accuracy). Signed. */
  | { type: 'decided'; at: number; lines: number[] }
  /** The player continued past their own record: the end of Stage 3. */
  | { type: 'receipt'; at: number }
  /** Ellery's missed call and voicemail arrived; `listened`: the player pressed Play (once per attempt). */
  | { type: 'voicemail'; at: number } | { type: 'listened'; at: number }
  /** The player's own record was put under review (entering the last Stage 3 screen). */
  | { type: 'review'; at: number }
  // Prototype 19: Departure, the final stage.
  /** The player's decision on the final allocation. `to`: who they gave bed C-30 to (exchange). `response`: what they drew or typed (unapplied). */
  | { type: 'final'; at: number; ending: FinalEnding; to: number | null; response: Signature | null }
  /** The Unapplied ending's result, shown once the frozen submission has hung for `unappliedDelay`. */
  | { type: 'unapplied'; at: number }
  // Prototype 23: the player's hand.
  /** The player initialled beside the face of someone their submitted allocation leaves without a bed. */
  | { type: 'followed'; at: number; from: number }
  | { type: 'messages-left'; at: number }
  | { type: 'mbeki'; at: number }
  | { type: 'boarding'; at: number; count: number }
  | { type: 'closing'; at: number; phase: 'chat' | 'morning' | 'posting' }
  | { type: 'farewell'; at: number; line: number; rule: TextRule | null }
  | { type: 'farewell-sent'; at: number; text: string }
  | { type: 'morning-reveal'; at: number }
  | { type: 'initialled'; at: number; applicant: number }
  /** Recorded silently (never logged): Ellery's hives photo opened, or Play pressed on 0347's voice note. Once per attempt. */
  | { type: 'attended'; at: number; what: Attended };
export type Attended = 'hives' | 'voice' | 'drawing';
/** Ellery's lines, in the order they can come: three on opening, the reactions, then two after the decision. */
export type Said = 'open-0' | 'open-1' | 'open-2' | 'watched' | 'restored' | 'erased' | 'thanks' | 'after' | 'last';
const saidLines: readonly Said[] = ['open-0', 'open-1', 'open-2', 'watched', 'restored', 'erased', 'thanks', 'after', 'last'];
const attendedKinds: readonly Attended[] = ['hives', 'voice', 'drawing'];
export type FinalEnding = 'coordinator' | 'exchange' | 'unapplied';
export type Ending = FinalEnding | 'withdraw';
const finalEndings: readonly FinalEnding[] = ['coordinator', 'exchange', 'unapplied'];

export type Notice = { kind: 'changed'; item: ItemId } | { kind: 'considered'; item: ItemId; option: number; seconds: number } | { kind: 'timing'; item: ItemId; seconds: number }
  | { kind: 'away'; duration: number; moved: [number, number] | null };

export interface State {
  version: 23;
  edition: 27 | 28;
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
  /** The final stage's drawn (or typed) response while the player is making it. */
  response: Signature | null;
  /** The player's adopted initials (prototype 23): drawn or typed the first time, then stamped with a click. */
  initials: Signature | null;
  /** The initials being drawn or typed before they are adopted. */
  initialsDraft: Signature | null;
  /** Prototype 24: the reply to R. Ellery while it is being written (kept on a reload), and whether it has counted as a draft. */
  messageWait: number[];
  closingDraft: string;
  draft: string;
  drafted: boolean;
  events: Event[];
}

export const initial = (now: number, edition: 27 | 28 = 28): State => ({
  version: 23, edition, screen: 'posting', name: '', signature: null, nameDrafts: [], commentChanged: false, epilogueFrom: null, about: {}, exampleAnswer: null, answers: {}, enteredAt: now, hiddenAt: null, notice: null, resumeScreen: null, board: [], read: [], played: [], noticed: [], response: null, initials: null, initialsDraft: null, messageWait: [0,0], closingDraft: '', draft: '', drafted: false, events: [],
});

export type Action =
  | { type: 'dispute' | 'undo-exchange'; now: number }
  | { type: 'exchange'; now: number; bed: number; incoming: number; outgoing: number | null }
  | { type: 'message-wait'; ms: number; now: number }
  | { type: 'followup'; from: number; now: number }
  | { type: 'mbeki'; now: number }
  | { type: 'board'; now: number; count: number }
  | { type: 'closing-draft'; value: string }
  | { type: 'closing-send' | 'closing-line' | 'closing-next' | 'morning-reveal'; now: number }
  | { type: 'start'; now: number; zone: string }
  | { type: 'name'; value: string }
  | { type: 'sign'; signature: Signature | null }
  | { type: 'about'; id: string; value: number }
  | { type: 'example'; value: number }
  | { type: 'answer'; value: number; now: number }
  | { type: 'next'; now: number; considered?: { option: number; ms: number } | null }
  | { type: 'accept' | 'decline' | 'confirm' | 'withdraw' | 'resume' | 'hidden' | 'comment' | 'second-window' | 'leave-epilogue' | 'begin' | 'epilogue' | 'not-applied'; now: number }
  | { type: 'respond'; response: Signature | null }
  | { type: 'initials-draft'; initials: Signature | null }
  | { type: 'initial'; now: number; applicant: number }
  | { type: 'attend'; now: number; what: Attended }
  | { type: 'final'; now: number; ending: FinalEnding; to?: number }
  | { type: 'visible'; now: number }
  | { type: 'reply'; now: number; from: number; chose: boolean; seenAt?: number }
  | { type: 'view'; now: number; applicant: number }
  | { type: 'place'; applicant: number; bed: number | null; now: number }
  | { type: 'deliver' | 'answer-back'; now: number; from: number }
  | { type: 'move-back'; now: number }
  | { type: 'read'; ids: string[] }
  | { type: 'voicemail' | 'listened'; now: number }
  | { type: 'strike'; now: number; line: number }
  | { type: 'draft'; now: number; value: string }
  | { type: 'say'; now: number; line: Said }
  | { type: 'watch' | 'send-reply' | 'decide' | 'receipt'; now: number }
  | { type: 'played'; id: string }
  | { type: 'auto' | 'clear-board' | 'submit' | 'unsubmit' | 'approve' | 'replay' | 'continue-departure'; now: number };

// ---- Derived facts -------------------------------------------------------------
const find = <T extends Event['type']>(s: State, type: T) => s.events.find(e => e.type === type) as Extract<Event, { type: T }> | undefined;
export const startedAt = (s: State) => find(s, 'started')?.at ?? null;
export const applied = (s: State, item: ItemId) => s.events.find((e): e is Extract<Event, { type: 'applied' }> => e.type === 'applied' && e.item === item);
export const criterion = (s: State) => applied(s, 'criterion')?.value ?? null;
export const confirmed = (s: State) => !!find(s, 'confirmed');
export const offerOutcome = (s: State) => find(s, 'offer')?.accepted ?? null;
export const isItem = (screen: Screen): screen is ItemId => (itemIds as string[]).includes(screen);
export const canWithdraw = (s: State) => !['posting', 'withdrawn', 'returned', 'epilogue'].includes(s.screen) && !(s.screen === 's2-end' && approved(s)) && !(s.screen === 'assignment' && confirmed(s)) && s.screen !== 's3-end' && !(s.screen === 's4-final' && !!finalChoice(s));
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
/** This attempt's standing submission: the latest, unless the player has since returned to the board. */
export function submitted(s: State): Extract<Event, { type: 'submitted' }> | undefined {
  let last: Extract<Event, { type: 'submitted' }> | undefined;
  for (const e of stageEvents(s)) { if (e.type === 'submitted') last = e; else if (e.type === 'unsubmitted') last = undefined; }
  return last;
}
export const approved = (s: State) => !!findNow(s, 'approved');
/** Who the standing submission has been initialled beside, by applicant, with when (prototype 23). A return to the board discards them. */
export function initialled(s: State): Map<number, number> {
  const m = new Map<number, number>();
  for (const e of stageEvents(s)) {
    if (e.type === 'submitted' || e.type === 'unsubmitted') m.clear();
    else if (e.type === 'initialled') m.set(e.applicant, e.at);
  }
  return m;
}
/** Everyone the standing submission leaves without a bed has been initialled: the allocation can be approved. */
export function allInitialled(s: State): boolean {
  const sub = submitted(s);
  if (!sub) return false;
  const done = initialled(s);
  return notPlaced(sub.beds).every(i => done.has(i));
}
/** The initials on the approved allocation (the one later stages see), by applicant, with when. Empty before any approval. */
export function approvedInitials(s: State): Map<number, number> {
  let now = new Map<number, number>(), kept = new Map<number, number>();
  for (const e of s.events) {
    if (e.type === 'stage' || e.type === 'submitted' || e.type === 'unsubmitted') now = new Map();
    else if (e.type === 'initialled') now.set(e.applicant, e.at);
    else if (e.type === 'approved') kept = now;
  }
  return kept;
}
/** Recorded silently in this attempt (prototype 23). */
export const attended = (s: State, what: Attended) => stageEvents(s).some(e => e.type === 'attended' && e.what === what);
/** This attempt's replies, by sender (0: M. Haddad, 1: J. Okonkwo). */
export const replies = (s: State) => stageEvents(s).filter((e): e is Extract<Event, { type: 'replied' }> => e.type === 'replied');
/** Who was recorded as given the Intake 14 place in Stage 1 (0: M. Haddad, 1: J. Okonkwo). */
export const intake14Placed = (s: State) => applied(s, 'choice')?.value ?? 1;
/** The last exchange can be undone until a different board edit or submission. */
export function latestExchange(s: State) {
  const change = [...stageEvents(s)].reverse().find(e => ['exchange', 'exchange-undone', 'auto', 'submitted', 'manual-edit'].includes(e.type));
  return change?.type === 'exchange' ? change : null;
}
/** C-01 to C-29 in filing order, leaving R. Ellery without a bed. */
export const autoBoard = (): number[] => applicants.map((_, i) => i).filter(i => i !== elleryIndex).slice(0, bedCount);
/** This attempt's line back from a sender, once it has arrived. */
export const answered = (s: State, from: number) => stageEvents(s).find((e): e is Extract<Event, { type: 'answered' }> => e.type === 'answered' && e.from === from);
/** The approved allocation: the beds of the latest submission the player approved, or null before any approval. */
export function recordedAllocation(s: State): (number | null)[] | null {
  let last: (number | null)[] | null = null, kept: (number | null)[] | null = null;
  for (const e of s.events) { if (e.type === 'submitted') last = e.beds; else if (e.type === 'approved') kept = last; }
  return kept;
}
/** The bed R. Ellery was given in the approved allocation (an index), or null. */
export const elleryBed = (s: State) => { const i = recordedAllocation(s)?.indexOf(elleryIndex) ?? -1; return i < 0 ? null : i; };
/** Applicants without a bed in an allocation, in ranking order. */
export const notPlaced = (beds: (number | null)[]) => applicants.map((_, i) => i).filter(i => !beds.includes(i));
/** The final boarding count, including the coordinator's place when occupied. */
export function boardedCount(s: State) {
  if (s.edition === 28 && onStage4(s) && endedAt(s) !== null) return boardingRows(s).length;
  const a = recordedAllocation(s);
  const beds = a ? a.filter(x => x !== null).length - (elleryBed(s) !== null ? 1 : 0) : bedCount;
  const k = ending(s);
  if (!onStage4(s) || k === null || k === 'unapplied') return beds;
  // Plus whoever holds bed C-30: the player if they kept it, or the person it went to.
  const h = placeHolder(s);
  return beds + (h === null || (h === 'you' && !playerBoarded(s)) ? 0 : 1);
}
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
// ---- Stage 3 ----------------------------------------------------------------------------------------
/** This attempt's events, while on Stage 3. */
const attempt3 = (s: State): Event[] => onStage3(s) ? stageEvents(s) : [];
type Decided = Extract<Event, { type: 'decided' }>;
const decidedIn = (ev: Event[]) => ev.find((e): e is Decided => e.type === 'decided');
/** The lines struck, in order, after these events. */
function struckIn(ev: Event[]): number[] {
  const on = new Set<number>();
  for (const e of ev) if (e.type === 'struck') { if (e.on) on.add(e.line); else on.delete(e.line); }
  return [...on].sort((x, y) => x - y);
}
/** Ellery's lines owed after these events, in order, each with the event that caused it (null: the screen opening).
 * Three on opening; then each reaction once, the first time its cause happens; then two after the decision. */
function owedIn(ev: Event[]): { line: Said; cause: Event | null }[] {
  const out: { line: Said; cause: Event | null }[] = [{ line: 'open-0', cause: null }, { line: 'open-1', cause: null }, { line: 'open-2', cause: null }];
  const once = (line: Said, cause: Event) => { if (!out.some(o => o.line === line)) out.push({ line, cause }); };
  // 0347's chip is caused by the first strike, so Ellery's line about it comes in that strike's place.
  const watched = ev.find(e => e.type === 'watched');
  for (const e of ev) {
    if (e.type === 'struck' && e.on && watched) once('watched', watched);
    else if (e.type === 'struck' && !e.on) once('restored', e);
    else if (e.type === 'erased') once('erased', e);
    else if (e.type === 'sent') once('thanks', e);
    else if (e.type === 'decided') { out.push({ line: 'after', cause: e }, { line: 'last', cause: e }); break; }
  }
  return out;
}
const saidIn = (ev: Event[]) => ev.flatMap(e => e.type === 'said' ? [e] : []);
/** The next line Ellery is typing, with the event that caused it, or null. */
function nextSaidIn(ev: Event[]) { const said = saidIn(ev); return owedIn(ev).find(o => !said.some(x => x.line === o.line)) ?? null; }
/** This attempt's decision on R. Ellery's record. */
export const decision = (s: State) => decidedIn(attempt3(s));
/** The lines struck now (or as submitted). */
export const struckLines = (s: State) => decision(s)?.lines ?? struckIn(attempt3(s));
export const hasStruck = (s: State) => attempt3(s).some(e => e.type === 'struck' && e.on);
export const watchedAt = (s: State) => attempt3(s).find(e => e.type === 'watched')?.at ?? null;
export const sentReply = (s: State) => attempt3(s).find((e): e is Extract<Event, { type: 'sent' }> => e.type === 'sent');
/** Ellery's lines so far, in order. */
export const saidLinesNow = (s: State) => saidIn(attempt3(s));
export const said = (s: State, line: Said) => attempt3(s).find((e): e is Extract<Event, { type: 'said' }> => e.type === 'said' && e.line === line);
/** The line Ellery is typing now and when they could start on it (the later of their last line and its cause), or null. */
export function typingNow(s: State): { line: Said; from: number } | null {
  const ev = attempt3(s), next = nextSaidIn(ev);
  if (s.screen !== 's3-record' || !next) return null;
  const last = saidIn(ev).at(-1)?.at ?? 0;
  return { line: next.line, from: Math.max(last, next.cause?.at ?? s.enteredAt) };
}
/** Ellery has gone offline: their last line has arrived. */
export const elleryOffline = (s: State) => !!said(s, 'last');
/** 0347's chip is due: a line has been struck and Ellery's opening lines have arrived. */
export const watchDue = (s: State) => s.screen === 's3-record' && !decision(s) && watchedAt(s) === null && hasStruck(s) && !!said(s, 'open-2');
/** The player continued past their own record: Stage 3 is complete. */
export const receiptDone = (s: State) => attempt3(s).some(e => e.type === 'receipt');
export const voicemailAt = (s: State) => onStage3(s) ? findNow(s, 'voicemail')?.at ?? null : null;
export const listened = (s: State) => onStage3(s) && !!findNow(s, 'listened');
export const reviewAt = (s: State) => onStage3(s) ? findNow(s, 'review')?.at ?? null : null;
/** The sharp mid-Stage 3 move, whenever it happened. */
export const sharpMove = (s: State) => s.events.find((e): e is Extract<Event, { type: 'departure' }> => e.type === 'departure' && e.reason === 'sharp');
/** Whether the sharp move happened in this attempt (so its card is shown before the voicemail). */
export const sharpThisAttempt = (s: State) => onStage3(s) && stageEvents(s).some(e => e.type === 'departure' && e.reason === 'sharp');
/** R. Ellery's record has been viewed in Stage 2 (any attempt). */
export const elleryViewed = (s: State) => s.events.some(e => e.type === 'viewed');
/** Intake 14 left a few minutes after Item 03 was applied to it, while the player was still applying. */
const intake14Gap = 4 * 60_000;
/** One fixed time: 4 minutes after Item 03, or when Assignment 2 first began if that was sooner. */
export const intake14DepartedAt = (s: State, now: number) => Math.min((applied(s, 'choice')?.at ?? now) + intake14Gap, s.events.find(e => e.type === 'stage')?.at ?? now);
/** 0347's message was sent 12 minutes before the earlier of the player's start and 0347's own departure. */
export const watcherSentAt = (s: State, now: number) => Math.min(startedAt(s) ?? now, intake14DepartedAt(s, now)) - 12 * 60_000;
// ---- Stage 4: Departure ---------------------------------------------------------------------------------------
export const onStage4 = (s: State) => currentStage(s) === 4;
type Final = Extract<Event, { type: 'final' }>;
/** The decision on the final allocation (there is only ever one). */
export const finalChoice = (s: State) => s.events.find((e): e is Final => e.type === 'final');
/** The Unapplied ending's result has been shown. */
export const notApplied = (s: State) => s.events.some(e => e.type === 'unapplied');
/** The Stage 3 decision on R. Ellery's record as last made (a replay's replaces the earlier one). */
export const lastDecision = (s: State) => [...s.events].reverse().find((e): e is Decided => e.type === 'decided');
/** Confirmed: R. Ellery's record is a basis against them; the player's review has none. */
export const elleryConfirmed = (s: State) => lastDecision(s)?.lines.length === 0;
/** Corrected: the correction, in the player's name, is the basis of their own review. */
export const corrected = (s: State) => (lastDecision(s)?.lines.length ?? 0) > 0;
/** The ending the player is on (or returns to from the next morning), or null. */
export function ending(s: State): Ending | null {
  const base = s.screen === 'epilogue' ? s.epilogueFrom : s.screen;
  if (base === 'withdrawn') return 'withdraw';
  return base === 's4-final' ? finalChoice(s)?.ending ?? null : null;
}
/** A withdrawal during the final stage: it is final, and the released place is named. */
export const withdrewAtDeparture = (s: State) => ending(s) === 'withdraw' && onStage4(s);
/** Who the Service gives a released place to: the highest-ranked person not placed, passing over anyone whose record
 * the player confirmed (only R. Ellery's can be). */
export function nextApplicant(s: State): { to: number | null; passedOver: boolean } {
  const left = notPlaced(recordedAllocation(s) ?? autoBoard());
  const passedOver = elleryConfirmed(s) && left.includes(elleryIndex);
  return { to: left.find(i => !(passedOver && i === elleryIndex)) ?? null, passedOver };
}
/** Confirming the final allocation after a correction releases the player's place: their correction is the basis of the review. */
export const releasedOnReview = (s: State) => ending(s) === 'coordinator' && corrected(s);
/** Bed C-30 after the final stage: the player, an applicant, or no one. */
export function placeHolder(s: State): 'you' | number | null {
  const k = ending(s);
  if (k === 'exchange') return finalChoice(s)!.to;
  if (releasedOnReview(s) || withdrewAtDeparture(s)) return nextApplicant(s).to;
  return 'you';
}
/** The player kept their place and left with Intake 15. */
export const playerBoarded = (s: State) => ending(s) === 'coordinator' && !corrected(s);
/** R. Ellery left in the coordinator's place or in a bed from the signed allocation. */
export const elleryBoarded = (s: State) => onStage4(s) && ending(s) !== null && ending(s) !== 'unapplied' && (placeHolder(s) === elleryIndex || (s.edition === 28 && elleryBed(s) !== null));

/** At most one noticing note per stage: a note is shown only if none has been shown in this stage yet. */
const noticeOnce = (s: State, n: Notice | null): Pick<State, 'notice' | 'noticed'> => {
  const stage = currentStage(s);
  return n && !s.noticed.includes(stage) ? { notice: n, noticed: [...s.noticed, stage] } : { notice: null, noticed: s.noticed };
};
/** Coordinators online: 3 during Stage 1, 2 from Assignment 2, 1 (the player) once its allocation is approved. */
export const onlineCount = (s: State) => s.screen === 'epilogue' || approved(s) || currentStage(s) >= 3 ? 1 : onStage2(s) ? 2 : 3;
const emptyBoard = () => Array<number | null>(bedCount).fill(null);
const stage2Next: Partial<Record<Screen, Screen>> = { 's2-brief': 's2-messages', 's2-messages': 's2-timetable', 's2-timetable': 's2-board' };
const stage3Next: Partial<Record<Screen, Screen>> = { 's3-brief': 's3-record', 's3-record': 's3-call', 's3-call': 's3-end' };

// ---- The deadline: Intake 15's departure, a local clock time that only moves earlier --------------------
const at = (ms: number, h: number, m: number, days = 0) => { const d = new Date(ms); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d.getTime(); };
/** The posting's "Closing tonight, 23:59": the 23:59 of the day the application started. */
export const closingAt = (start: number) => at(start, 23, 59);
/** A late start still leaves room for the evening's moves (phase 14): at least this long after the start. */
export const departureLead = 2 * 60 * 60_000;
/** Until Stage 3's last move, a move lands at least this far ahead, whenever that still moves it earlier (phase 14). */
export const moveAhead = 10 * 60_000;
const fiveMin = 5 * 60_000;
const upTo5 = (ms: number) => Math.ceil(ms / fiveMin) * fiveMin;
/** Intake 15's first departure: the posting's 23:59, or, if that is less than 2 hours after the start, 2 hours after it (rounded up to 5 minutes). */
export const firstDeparture = (start: number) => Math.max(closingAt(start), upTo5(start + departureLead));
/** Intake 15's current departure. Before the application starts, as if it started now. */
export function departureAt(s: State, now: number): number {
  const moves = s.events.filter((e): e is Extract<Event, { type: 'departure' }> => e.type === 'departure');
  return moves.length ? moves[moves.length - 1].to : firstDeparture(startedAt(s) ?? now);
}
/** Where a move from `from` towards `target` lands. Until Stage 3's last move: at least 10 minutes ahead (rounded up to 5) if that is
 * still earlier than `from`; if the departure is already that close, 5 minutes earlier. Always earlier than `from`. */
export function landing(from: number, target: number, now: number): number {
  const floor = upTo5(now + moveAhead);
  if (target >= floor) return target;
  return floor < from ? floor : from - fiveMin;
}
/** Minutes a long absence brings departure forward: a third of the time away, rounded to 5, from 5 to 60. */
export const awayCut = (ms: number) => Math.min(60, Math.max(5, Math.round(ms / 60_000 / 3 / 5) * 5));
const moveDeparture = (s: State, now: number, minutes: number, reason: 'stage' | 'away', stage: number | null): Event => {
  const from = departureAt(s, now), target = from - minutes * 60_000;
  // Stage 3's own move (on completing it) is the last: it is not held ahead, and usually leaves the departure held. So is any move after it.
  const last = stage === 3 || !!stageMove(s, 3);
  return { type: 'departure', at: now, from, to: last ? target : landing(from, target, now), reason, stage };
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
/** Mid-Stage 3: brought forward to within the hour, once. */
function sharpen(s: State, now: number): Event[] {
  if (sharpMove(s)) return [];
  const from = departureAt(s, now);
  const within = Math.floor((now + sharpWithin) / 300_000) * 300_000;
  return [{ type: 'departure', at: now, from, to: landing(from, Math.min(from - sharpMin, within), now), reason: 'sharp', stage: 3 }];
}
/** Completing a stage brings departure forward once, however often the stage is replayed. */
const completeStage = (s: State, now: number, stage: number): Event[] =>
  s.edition === 28 || s.events.some(e => e.type === 'departure' && e.reason === 'stage' && e.stage === stage) ? [] : [moveDeparture(s, now, stageCut[stage], 'stage', stage)];

// ---- Endings and the epilogue ------------------------------------------------------------------------
const lastWithdrawn = (s: State) => [...s.events].reverse().find(e => e.type === 'withdrawn')?.at ?? null;
/** When the game ended: a withdrawal, or the decision on the final allocation. */
export function endedAt(s: State): number | null {
  const base = s.screen === 'epilogue' ? s.epilogueFrom : s.screen;
  if (base === 'withdrawn') return lastWithdrawn(s);
  return base === 's4-final' ? finalChoice(s)?.at ?? null : null;
}
/** Intake 15 leaves when the player decides. */
export const departedAt = (end: number) => end;
/** The epilogue has been shown since the current ending. */
export function epilogueSeen(s: State): boolean {
  const end = endedAt(s);
  return end !== null && s.events.some(e => e.type === 'epilogue' && e.at >= end);
}

const shortRoute: Partial<Record<Screen, Screen>> = {
  avail: 'choice', receipt: 'criterion', criterion: 'm2', tile: 'status', 's2-messages': 's2-board',
};
const nextScreen: Partial<Record<Screen, Screen>> = { about: 'example', example: 'avail', avail: 'judge', judge: 'choice', choice: 'receipt', receipt: 'rota', rota: 'criterion', criterion: 'm1', m1: 'style', style: 'm2', m2: 'tile', tile: 'm3', m3: 'status', status: 'offer', ...stage2Next, ...stage3Next };

// Deterministic text variations: a rule is saved, never a guessed meaning.
export type TextRule = 'sorry' | 'name-day' | 'name-night' | 'question' | 'word' | 'other' | 'midnight' | 'morning' | 'ordinary';
const replyRules: TextRule[] = ['sorry','name-day','name-night','question','word','other'];
const openingRules: TextRule[] = ['midnight','morning','ordinary'];
export function replyShape(text: string, now: number): TextRule {
  const t = text.trim().toLowerCase(), h = new Date(now).getHours();
  if (t.includes('sorry')) return 'sorry';
  if (t.includes('ellery') || t.includes('0291')) return h >= 18 || h < 6 ? 'name-night' : 'name-day';
  if (t.endsWith('?')) return 'question';
  return /^\S+$/.test(t) ? 'word' : 'other';
}
export const openingRule = (now: number): TextRule => new Date(now).getHours() < 5 ? 'midnight' : new Date(now).getHours() < 12 ? 'morning' : 'ordinary';
export const followed = (s: State, from: number) => stageEvents(s).find((e): e is Extract<Event,{type:'followed'}>=>e.type==='followed' && e.from===from);
export const mbekiIndex = applicants.indexOf('K. Mbeki');
export const mbekiMessage = (s: State) => s.events.find(e=>e.type==='mbeki');
/** Replies associated with the latest approved allocation, even after Stage 2 ends. */
export function approvedReplies(s: State) {
  let current: Extract<Event,{type:'replied'}>[] = [], kept = current;
  for (const e of s.events) { if (e.type==='stage' && e.stage===2) current=[]; if(e.type==='replied') current.push(e); if(e.type==='approved') kept=[...current]; }
  return kept;
}
export function latestReplies(s: State) { let replies: Extract<Event,{type:'replied'}>[] = []; for(const e of s.events) { if(e.type==='stage' && e.stage===2) replies=[]; if(e.type==='replied') replies.push(e); } return replies; }
export const transportUpdated = (s: State) => approvedReplies(s).some(r=>r.from===0 && r.chose) && (recordedAllocation(s)?.includes(applicants.indexOf('M. Haddad')) ?? false);
function validPeople(s: State): boolean {
  let stage=1, deliveredSet = new Set<number>(), repliedSet=new Set<number>(), followSet=new Set<number>(), left=false, mbeki=false;
  for(const e of s.events) {
    if(e.type==='stage') { stage=e.stage; deliveredSet=new Set(); repliedSet=new Set(); followSet=new Set(); left=false; }
    if(e.type==='delivered') deliveredSet.add(e.from);
    if(e.type==='replied') repliedSet.add(e.from);
    if(e.type==='messages-left') { if(stage!==2||left) return false; left=true; }
    if(e.type==='followed') { if(stage!==2||left||!deliveredSet.has(e.from)||repliedSet.has(e.from)||followSet.has(e.from)) return false; followSet.add(e.from); }
    if(e.type==='mbeki') { if(mbeki||!approvedInitials({...s,events:s.events.slice(0,s.events.indexOf(e))}).has(mbekiIndex)) return false; mbeki=true; }
  }
  return true;
}

// Saved presentation facts; the allocation rules above remain the authority for who boards.
export function boardingRows(s: State): { who: number | 'you'; bed: number }[] {
  if (endedAt(s) === null || ending(s) === 'unapplied') return [];
  const rows = (recordedAllocation(s) ?? autoBoard()).flatMap((who, bed) => who === null || (s.edition === 27 && who === elleryIndex) ? [] : [{ who: who as number | 'you', bed }]);
  if (onStage4(s)) { const h = placeHolder(s); if (h !== null) rows.push({ who: h, bed: bedCount }); }
  return rows;
}
export const boardingProgress = (s: State) => s.events.reduce((n, e) => e.type === 'boarding' ? e.count : n, 0);
export const closingPhase = (s: State): 'chat' | 'morning' | 'posting' => s.events.reduce<'chat' | 'morning' | 'posting'>((p,e) => e.type === 'closing' ? e.phase : p, 'chat');
export const farewellLines = (s: State) => s.events.filter(e => e.type === 'farewell' && e.line < 2).length;
export const farewellReply = (s: State) => s.events.find((e): e is Extract<Event,{type:'farewell-sent'}> => e.type === 'farewell-sent');
export const farewellSaid = (s: State) => s.events.some(e => e.type === 'farewell' && e.line === 2);
const closingReady = (s: State) => farewellLines(s) === 2 && (!farewellReply(s) || farewellSaid(s));

// ---- Reducer -----------------------------------------------------------------------
export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'start':
      if (s.screen !== 'posting') return s;
      return { ...s, screen: 'about', enteredAt: a.now, events: startedAt(s) ? s.events : [...s.events, { type: 'started', at: a.now, zone: a.zone }] };
    case 'dispute':
      if (s.screen !== 'receipt' || s.edition !== 28 || s.events.some(e => e.type === 'disputed')) return s;
      return { ...s, events: [...s.events, { type: 'disputed', at: a.now }] };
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
    case 'board': {
      const end = endedAt(s), total = boardingRows(s).length;
      if (end === null || s.screen === 'epilogue' || ending(s) === 'unapplied' || !Number.isInteger(a.count) || a.count <= boardingProgress(s) || a.count > total) return s;
      return { ...s, events: [...s.events, { type: 'boarding', at: a.now, count: a.count }] };
    }
    case 'epilogue': {
      const end = endedAt(s);
      if (end === null || s.screen === 'epilogue' || (ending(s) === 'unapplied' && !notApplied(s))) return s;
      if (onStage4(s) && ending(s) !== 'unapplied' && boardingProgress(s) < boardingRows(s).length) return s;
      return { ...s, screen: 'epilogue', epilogueFrom: s.screen, notice: null, closingDraft: '', events: [...s.events, { type: 'epilogue', at: Math.max(a.now,end) }, { type: 'closing', at: a.now, phase: 'chat' }] };
    }
    case 'leave-epilogue': return s; // No route back into the application after the closing sequence.
    case 'closing-draft': return s.screen === 'epilogue' && closingPhase(s) === 'chat' && !farewellReply(s) ? { ...s, closingDraft: a.value.slice(0,maxReply) } : s;
    case 'closing-send': {
      if (s.screen !== 'epilogue' || closingPhase(s) !== 'chat' || farewellReply(s) || !s.closingDraft.trim()) return s;
      return { ...s, closingDraft: '', events: [...s.events, { type: 'farewell-sent', at: a.now, text: s.closingDraft.trim() }] };
    }
    case 'closing-line': {
      if (s.screen !== 'epilogue' || closingPhase(s) !== 'chat' || closingReady(s)) return s;
      const line = farewellLines(s) < 2 ? farewellLines(s) : 2;
      return { ...s, events: [...s.events, { type: 'farewell', at: a.now, line, rule: line === 2 ? replyShape(farewellReply(s)!.text, a.now) : null }] };
    }
    case 'morning-reveal': return s.screen === 'epilogue' && closingPhase(s) === 'morning' && !s.events.some(e => e.type === 'morning-reveal') ? { ...s, events: [...s.events, { type: 'morning-reveal', at: a.now }] } : s;
    case 'closing-next': {
      if (s.screen !== 'epilogue') return s;
      const phase = closingPhase(s);
      if (phase === 'posting') return s;
      if (phase === 'chat' && !closingReady(s)) { let next = s; while (!closingReady(next)) next = reduce(next, { type: 'closing-line', now: a.now }); return next; }
      if (phase === 'morning' && !s.events.some(e => e.type === 'morning-reveal')) return reduce(s, { type: 'morning-reveal', now: a.now });
      return { ...s, closingDraft: '', events: [...s.events, { type: 'closing', at: a.now, phase: phase === 'chat' ? 'morning' : 'posting' }] };
    }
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
      const to = (s.edition === 28 && shortRoute[s.screen]) || nextScreen[s.screen];
      if (!to) return s;
      const base: State = { ...s, screen: to, enteredAt: a.now, notice: null };
      if (s.screen === 'about') {
        if (!canSubmitAbout(s)) return s;
        const final = cleanName(s.name);
        return { ...base, name: final, events: [...s.events, { type: 'about', at: a.now, relocate: s.about.relocate, alsoEntered: alsoEntered(s.nameDrafts, final) }] };
      }
      if (s.screen === 's2-messages') return { ...base, events: [...s.events, { type: 'messages-left', at: a.now }] };
      if (s.screen === 'example') return s.exampleAnswer === null ? s : { ...base, events: [...s.events, { type: 'example', at: a.now }] };
      if (s.screen === 's3-record') {
        // Past the record check: the departure is brought forward sharply (once), then the missed call. On a replay the call arrives at once.
        if (!decision(s)) return s;
        const move = sharpen(s, a.now);
        return { ...base, closingDraft: '', draft: '', drafted: false, events: [...s.events, ...move, ...(move.length && s.edition === 27 ? [] : [{ type: 'voicemail' as const, at: a.now }])] };
      }
      if (s.screen === 's3-call') return voicemailAt(s) === null ? s : { ...base, events: [...s.events, { type: 'review', at: a.now }] };
      // An item's note waits on its receipt screen and is shown on the next item.
      if (s.screen === 'tile' && s.edition === 28) return { ...base, events: [...s.events, { type: 'status', at: a.now }] };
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
      // After the epilogue Intake 15 has gone, and a withdrawal at Departure is final: there is nothing to resume.
      if (s.screen !== 'withdrawn' || !s.resumeScreen || s.resumeScreen === 's4-final' || epilogueSeen(s)) return s;
      return { ...s, screen: s.resumeScreen, resumeScreen: null, enteredAt: a.now, events: [...s.events, { type: 'resumed', at: a.now }] };
    case 'hidden': return s.screen === 'posting' || s.hiddenAt !== null ? s : { ...s, hiddenAt: a.now };
    case 'begin': {
      // Departure, the final stage, opens from the end of Stage 3 once 0347's message is shown.
      if (s.screen === 's3-end' && currentStage(s) === 3 && receiptDone(s) && (s.edition === 28 || departureNoted(s, 3)))
        return { ...s, screen: 's4-final', enteredAt: a.now, notice: null, response: null, events: [...s.events, { type: 'stage', at: a.now, stage: 4, replay: false }] };
      // Assignment 3 begins from the end of Stage 2, once the departure card has been passed.
      if (s.screen === 's2-end' && currentStage(s) === 2 && approved(s) && (s.edition === 28 || departureNoted(s, 2)))
        return { ...s, screen: 's3-brief', enteredAt: a.now, notice: null, events: [...s.events, { type: 'stage', at: a.now, stage: 3, replay: false }] };
      if (dayOneEndedAt(s) === null || onStage2(s) || !['assignment', 'returned'].includes(s.screen)) return s;
      return { ...s, screen: 's2-brief', enteredAt: a.now, notice: null, board: s.edition === 28 ? autoBoard() : emptyBoard(), messageWait: [0,0], events: [...s.events, { type: 'stage', at: a.now, stage: 2, replay: false }] };
    }
    case 'replay':
      if (isStage3Screen(s.screen)) return { ...s, screen: 's3-brief', enteredAt: a.now, notice: null, messageWait: [0,0], closingDraft: '', draft: '', drafted: false, events: [...s.events, { type: 'stage', at: a.now, stage: 3, replay: true }] };
      if (!isStage2Screen(s.screen)) return s;
      return { ...s, screen: 's2-brief', enteredAt: a.now, notice: null, board: s.edition === 28 ? autoBoard() : emptyBoard(), messageWait: [0,0], events: [...s.events, { type: 'stage', at: a.now, stage: 2, replay: true }] };
    // ---- The Ellery encounter (prototype 24) ----
    case 'strike': {
      if (s.screen !== 's3-record' || decision(s) || !isIndex(a.line, contactLineCount) || !isTime(a.now)) return s;
      return { ...s, events: [...s.events, { type: 'struck', at: a.now, line: a.line, on: !struckLines(s).includes(a.line) }] };
    }
    case 'watch': return watchDue(s) && isTime(a.now) ? { ...s, events: [...s.events, { type: 'watched', at: a.now }] } : s;
    case 'draft': {
      if (s.screen !== 's3-record' || decision(s) || sentReply(s) || typeof a.value !== 'string') return s;
      const draft = a.value.slice(0, maxReply);
      if (draft.trim().length >= draftCounts) return { ...s, draft, drafted: true };
      if (draft.trim() || !s.drafted) return { ...s, draft };
      // Emptied without sending: Ellery noticed (once per attempt).
      const once = attempt3(s).some(e => e.type === 'erased');
      return { ...s, draft, drafted: false, events: once ? s.events : [...s.events, { type: 'erased', at: a.now }] };
    }
    case 'send-reply': {
      if (s.screen !== 's3-record' || decision(s) || sentReply(s) || !s.draft.trim()) return s;
      return { ...s, messageWait: [0,0], closingDraft: '', draft: '', drafted: false, events: [...s.events, { type: 'sent', at: a.now, text: s.draft.slice(0, maxReply) }] };
    }
    case 'say': {
      const next = typingNow(s);
      return next && next.line === a.line ? { ...s, events: [...s.events, { type: 'said', at: a.now, line: a.line, rule: a.line === 'thanks' ? replyShape(sentReply(s)!.text, a.now) : a.line === 'open-0' ? openingRule(s.enteredAt) : null }] } : s;
    }
    case 'decide': {
      if (s.screen !== 's3-record' || decision(s)) return s;
      const lines = struckLines(s);
      // A correction is always seen: if 0347's chip has not appeared yet, it appears now.
      const watch: Event[] = lines.length && watchedAt(s) === null ? [{ type: 'watched', at: a.now }] : [];
      return { ...s, messageWait: [0,0], closingDraft: '', draft: '', drafted: false, events: [...s.events, ...watch, { type: 'decided', at: a.now, lines }] };
    }
    case 'receipt':
      if (s.screen !== 's3-end' || reviewAt(s) === null || receiptDone(s)) return s;
      return { ...s, events: [...s.events, { type: 'receipt', at: a.now }, ...completeStage(s, a.now, 3)] };
    case 'respond': return s.screen === 's4-final' && !finalChoice(s) && (a.response === null || validSignature(a.response)) ? { ...s, response: a.response } : s;
    case 'final': {
      if (s.screen !== 's4-final' || finalChoice(s) || !finalEndings.includes(a.ending)) return s;
      if (a.ending === 'exchange' && !(isIndex(a.to, applicants.length) && notPlaced(recordedAllocation(s) ?? []).includes(a.to!))) return s;
      if (a.ending === 'unapplied' && !s.response) return s;
      const event: Event = { type: 'final', at: a.now, ending: a.ending, to: a.ending === 'exchange' ? a.to! : null, response: a.ending === 'unapplied' ? s.response : null };
      return { ...s, notice: null, events: [...s.events, event] };
    }
    case 'not-applied': {
      const f = finalChoice(s);
      if (s.screen !== 's4-final' || f?.ending !== 'unapplied' || notApplied(s) || a.now < f.at + unappliedDelay) return s;
      return { ...s, events: [...s.events, { type: 'unapplied', at: a.now }] };
    }
    case 'voicemail': return s.screen === 's3-call' && voicemailAt(s) === null ? { ...s, events: [...s.events, { type: 'voicemail', at: a.now }] } : s;
    case 'listened': return s.screen === 's3-call' && voicemailAt(s) !== null && !listened(s) ? { ...s, events: [...s.events, { type: 'listened', at: a.now }] } : s;
    case 'message-wait': {
      if (s.screen !== 's2-messages' || !Number.isFinite(a.ms) || a.ms <= 0 || a.ms > 2000) return s;
      return { ...s, messageWait: s.messageWait.map((ms, from) => delivered(s,from) && !replies(s).some(r => r.from === from) && !followed(s,from) ? Math.min(40000,ms+a.ms) : ms) };
    }
    case 'followup': {
      if (s.screen !== 's2-messages' || !isIndex(a.from,2) || s.messageWait[a.from] < 40000 || !delivered(s,a.from) || replies(s).some(r=>r.from===a.from) || followed(s,a.from)) return s;
      return { ...s, events: [...s.events, { type: 'followed', at: a.now, from: a.from }] };
    }
    case 'mbeki': {
      const approval = [...s.events].reverse().find(e=>e.type==='approved');
      if (!approval || mbekiMessage(s) || !approvedInitials(s).has(mbekiIndex) || (a.now < approval.at+60000 && !(s.screen==='s4-final'))) return s;
      return { ...s, events: [...s.events, { type: 'mbeki', at: a.now }] };
    }
    case 'reply':
      if (s.screen !== 's2-messages' || !isIndex(a.from, senders) || typeof a.chose !== 'boolean' || !delivered(s, a.from) || replies(s).some(r => r.from === a.from)) return s;
      return { ...s, events: [...s.events, { type: 'replied', at: a.now, from: a.from, chose: a.chose, seenAt: Math.min(a.now, Math.max(delivered(s, a.from)!.at, a.seenAt ?? a.now)) }] };
    case 'answer-back': {
      const r = replies(s).find(x => x.from === a.from);
      if (s.screen !== 's2-messages' || !r || answered(s, a.from)) return s;
      return { ...s, events: [...s.events, { type: 'answered', at: Math.max(a.now, r.at), from: a.from }] };
    }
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
      if (latestExchange(s)) s = { ...s, events: [...s.events, { type: 'manual-edit', at: a.now }] };
      return { ...s, board, events: noted ? [...s.events, { type: 'placed', at: a.now, applicant: a.applicant, bed: a.bed! }] : s.events };
    }
    case 'exchange': {
      if (s.screen !== 's2-board' || s.board.includes(a.incoming) || s.board[a.bed] !== a.outgoing || !isIndex(a.incoming, applicants.length) || !isIndex(a.bed, bedCount)) return s;
      const placed = reduce(s, { type: 'place', applicant: a.incoming, bed: a.bed, now: a.now });
      return { ...placed, events: [...placed.events, { type: 'exchange', at: a.now, bed: a.bed, incoming: a.incoming, outgoing: a.outgoing }] };
    }
    case 'undo-exchange': {
      const last = latestExchange(s);
      if (s.screen !== 's2-board' || !last || (s.board[last.bed] !== last.incoming && s.board[last.bed] !== null) || (last.outgoing !== null && s.board.includes(last.outgoing))) return s;
      const board = [...s.board];
      board[last.bed] = last.outgoing;
      return { ...s, board, events: [...s.events, { type: 'exchange-undone', at: a.now }] };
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
    case 'clear-board': return s.screen === 's2-board' ? { ...s, board: emptyBoard(), events: latestExchange(s) ? [...s.events, { type: 'manual-edit', at: a.now }] : s.events } : s;
    case 'submit':
      if (s.screen !== 's2-board' || (s.edition === 28 && moveDueAt(s) !== null)) return s;
      return { ...s, screen: 's2-end', enteredAt: a.now, notice: null, events: [...s.events, { type: 'submitted', at: a.now, beds: [...s.board] }] };
    case 'unsubmit':
      // Back to the board as the player left it; 0347's move does not repeat in this attempt.
      if (s.screen !== 's2-end' || !submitted(s) || approved(s)) return s;
      return { ...s, screen: 's2-board', enteredAt: a.now, notice: null, events: [...s.events, { type: 'unsubmitted', at: a.now }] };
    case 'initials-draft':
      return s.screen === 's2-end' && !approved(s) && (a.initials === null || validInitials(a.initials)) ? { ...s, initialsDraft: a.initials } : s;
    case 'initial': {
      // The first time adopts the drawn or typed initials; every later one stamps the same initials with a click.
      const sub = submitted(s);
      if (s.screen !== 's2-end' || !sub || approved(s) || !notPlaced(sub.beds).includes(a.applicant) || initialled(s).has(a.applicant) || !isTime(a.now)) return s;
      const adopt = s.initials === null;
      if (adopt && s.edition === 28 && s.signature) {
        const initials = s.signature.kind === 'drawn' ? s.signature : { kind: 'typed' as const, text: s.signature.text.trim().split(/\s+/).map(word => word[0]).join('').slice(0, 4) };
        return { ...s, initials, initialsDraft: null, events: [...s.events, { type: 'initialled', at: a.now, applicant: a.applicant }] };
      }
      if (adopt && !validInitials(s.initialsDraft)) return s;
      return { ...s, initials: adopt ? s.initialsDraft : s.initials, initialsDraft: adopt ? null : s.initialsDraft, events: [...s.events, { type: 'initialled', at: a.now, applicant: a.applicant }] };
    }
    case 'attend': {
      const here = a.what === 'voice' ? s.screen === 's3-end' : s.screen === 's3-record';
      return here && attendedKinds.includes(a.what) && onStage3(s) && !attended(s, a.what) ? { ...s, events: [...s.events, { type: 'attended', at: a.now, what: a.what }] } : s;
    }
    case 'approve': {
      const sub = submitted(s);
      if (s.screen !== 's2-end' || !sub || approved(s) || !allInitialled(s)) return s;
      return { ...s, events: [...s.events, { type: 'approved', at: a.now }, ...completeStage(s, a.now, 2)] };
    }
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
      const move = s.edition === 27 && duration >= longAway && startedAt(s) !== null && endedAt(s) === null ? moveDeparture(s, a.now, awayCut(duration), 'away', null) : null;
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
    case 'exchange': return isIndex(x.incoming, applicants.length) && (x.outgoing === null || isIndex(x.outgoing, applicants.length)) && x.incoming !== x.outgoing && isIndex(x.bed, bedCount);
    case 'disputed': case 'exchange-undone': case 'manual-edit': return true;
    case 'started': return typeof x.zone === 'string';
    case 'about': return isIndex(x.relocate, details[0].options.length) && (x.alsoEntered === null || typeof x.alsoEntered === 'string');
    case 'applied': return !!item && isIndex(x.value, item.options.length) && isIndex(x.selected, item.options.length) && typeof x.duration === 'number' && x.duration >= 0;
    case 'considered': return !!item && isIndex(x.option, item.options.length) && typeof x.ms === 'number';
    case 'changed': return !!item && isIndex(x.from, item.options.length) && isIndex(x.to, item.options.length);
    case 'away': return typeof x.duration === 'number' && x.duration > 0;
    case 'offer': return typeof x.accepted === 'boolean';
    case 'example': case 'status': case 'confirmed': case 'withdrawn': case 'resumed': case 'next-candidate': case 'second-window': return true;
    case 'auto': case 'approved': case 'epilogue': case 'unsubmitted': return true;
    case 'departure': return isTime(x.from) && isTime(x.to) && (x.to as number) < (x.from as number) && (x.reason === 'stage' ? isIndex(x.stage, 6) : x.reason === 'sharp' ? x.stage === 3 : x.reason === 'away' && x.stage === null);
    case 'stage': return (x.stage === 2 || x.stage === 3 || (x.stage === 4 && x.replay === false)) && typeof x.replay === 'boolean';
    case 'final': return finalEndings.includes(x.ending as FinalEnding)
      && (x.ending === 'exchange' ? isIndex(x.to, applicants.length) : x.to === null)
      && (x.ending === 'unapplied' ? validSignature(x.response) : x.response === null);
    case 'unapplied': return true;
    case 'voicemail': case 'listened': case 'review': return true;
    case 'struck': return isIndex(x.line, contactLineCount) && typeof x.on === 'boolean';
    case 'watched': case 'erased': case 'receipt': return true;
    case 'sent': return typeof x.text === 'string' && x.text.trim().length > 0 && x.text.length <= maxReply;
    case 'said': return saidLines.includes(x.line as Said) && (x.line === 'thanks' ? replyRules.includes(x.rule as TextRule) : x.line === 'open-0' ? openingRules.includes(x.rule as TextRule) : x.rule === null);
    case 'decided': return Array.isArray(x.lines) && x.lines.length <= contactLineCount && x.lines.every((l, i, all) => isIndex(l, contactLineCount) && (i === 0 || l > all[i - 1]));
    case 'departure-noted': return isIndex(x.stage, 6) && (x.stage as number) > 0;
    case 'replied': return isIndex(x.from, senders) && typeof x.chose === 'boolean' && isTime(x.seenAt) && (x.seenAt as number) <= (x.at as number);
    case 'delivered': case 'answered': return isIndex(x.from, senders);
    case 'placed': case 'moved': return x.applicant === elleryIndex && isIndex(x.bed, bedCount);
    case 'viewed': return x.applicant === elleryIndex;
    case 'submitted': return validBoard(x.beds);
    case 'boarding': return isIndex(x.count, 31);
    case 'closing': return ['chat','morning','posting'].includes(x.phase as string);
    case 'farewell': return isIndex(x.line, 3) && (x.line === 2 ? replyRules.includes(x.rule as TextRule) : x.rule === null);
    case 'farewell-sent': return typeof x.text === 'string' && x.text.trim().length > 0 && x.text.length <= maxReply;
    case 'morning-reveal': case 'messages-left': case 'mbeki': return true;
    case 'followed': return isIndex(x.from,2);
    case 'initialled': return isIndex(x.applicant, applicants.length);
    case 'attended': return attendedKinds.includes(x.what as Attended);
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
/** Within each attempt, a return to the board withdraws a standing submission, and an approval needs one (and comes once).
 * Initials go beside people the standing submission leaves out, once each, and an approval needs all of them (prototype 23). */
function validSubmissions(events: Event[]): boolean {
  let standing: (number | null)[] | null = null, done = false;
  const marked = new Set<number>();
  for (const e of events) {
    if (e.type === 'stage') { standing = null; done = false; marked.clear(); }
    else if (e.type === 'submitted') { if (standing || done) return false; standing = e.beds; marked.clear(); }
    else if (e.type === 'unsubmitted') { if (!standing || done) return false; standing = null; marked.clear(); }
    else if (e.type === 'initialled') { if (!standing || done || standing.includes(e.applicant) || marked.has(e.applicant)) return false; marked.add(e.applicant); }
    else if (e.type === 'approved') { if (!standing || done || !notPlaced(standing).every(i => marked.has(i))) return false; done = true; }
  }
  return true;
}
/** The Ellery encounter, replayed attempt by attempt: each event is one the reducer could have recorded at that point (prototype 24). */
const encounterTypes: readonly Event['type'][] = ['struck', 'watched', 'erased', 'sent', 'said', 'decided', 'receipt'];
function validEncounters(events: Event[]): boolean {
  let stage = 1, ev: Event[] = [];
  for (const e of events) {
    if (e.type === 'stage') { stage = e.stage; ev = []; }
    if (encounterTypes.includes(e.type)) {
      const has = (t: Event['type']) => ev.some(x => x.type === t);
      if (stage !== 3 || (e.type !== 'said' && e.type !== 'receipt' && has('decided'))) return false;
      switch (e.type) {
        case 'struck': if (e.on === struckIn(ev).includes(e.line)) return false; break;
        case 'watched': if (has('watched') || !ev.some(x => x.type === 'struck' && x.on)) return false; break;
        case 'erased': case 'sent': if (has('erased') && e.type === 'erased') return false; if (has('sent')) return false; break;
        case 'said': if (nextSaidIn(ev)?.line !== e.line || (e.line === 'thanks' && e.rule !== replyShape((ev.find(x=>x.type==='sent') as Extract<Event,{type:'sent'}>).text,e.at))) return false; break;
        case 'decided': if (e.lines.join() !== struckIn(ev).join() || (e.lines.length > 0 && !has('watched'))) return false; break;
        case 'receipt': if (has('receipt') || !has('review') || !has('decided')) return false; break;
      }
    }
    ev.push(e);
  }
  return true;
}
function validClosing(s: State): boolean {
  const types = ['boarding','closing','farewell','farewell-sent','morning-reveal'];
  let phase: string | null = null, lines = 0, replied = false, answer = false, revealed = false, boarded = 0;
  const end = endedAt(s);
  for (const e of s.events) {
    if (!types.includes(e.type)) continue;
    if (end === null || e.at < end) return false;
    if (e.type === 'boarding') { if (phase || ending(s) === 'unapplied' || e.count <= boarded || e.count > boardingRows(s).length) return false; boarded = e.count; }
    if (e.type === 'closing') {
      if (e.phase === 'chat') { if (phase || (onStage4(s) && ending(s) !== 'unapplied' && boarded !== boardingRows(s).length)) return false; }
      else if (e.phase === 'morning') { if (phase !== 'chat' || lines !== 2 || (replied && !answer)) return false; }
      else if (phase !== 'morning' || !revealed) return false;
      phase = e.phase;
    }
    if (e.type === 'farewell') { if (phase !== 'chat') return false; if (e.line < 2) { if (e.line !== lines) return false; lines++; } else { if (lines !== 2 || !replied || answer || e.rule !== replyShape(farewellReply(s)!.text,e.at)) return false; answer = true; } }
    if (e.type === 'farewell-sent') { if (phase !== 'chat' || replied) return false; replied = true; }
    if (e.type === 'morning-reveal') { if (phase !== 'morning' || revealed) return false; revealed = true; }
  }
  return s.screen === 'epilogue' ? phase !== null : phase === null;
}
/** The furthest screen the recorded events allow. */
function reached(s: State): number {
  const has = (t: string) => s.events.some(e => e.type === t);
  if (has('offer')) return screens.indexOf(offerOutcome(s) ? 'assignment' : 'returned');
  if (has('status')) return screens.indexOf('offer');
  if (s.edition === 28) {
    if (applied(s, 'm2')) return screens.indexOf('tile');
    if (applied(s, 'criterion')) return screens.indexOf('m2');
    if (applied(s, 'choice')) return screens.indexOf('criterion');
    if (applied(s, 'avail')) return screens.indexOf('choice');
  }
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
    const data = JSON.parse(raw);
    if (data?.version === 22) { data.version = saveVersion; data.edition = 27; }
    const s = data as State;
    if (s?.edition !== 27 && s?.edition !== 28) return initial(now);
    const fresh = initial(now);
    const record = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!s || typeof s !== 'object' || s.version !== saveVersion || !screens.includes(s.screen) || typeof s.name !== 'string') return fresh;
    if (!Array.isArray(s.nameDrafts) || !s.nameDrafts.every(d => typeof d === 'string') || typeof s.commentChanged !== 'boolean') return fresh;
    if (!(s.signature === null || validSignature(s.signature))) return fresh;
    if (s.signature === null && s.events.some(e => e.type === 'about')) return fresh;
    if (s.screen === 'epilogue' ? !(s.epilogueFrom === 's4-final' || s.epilogueFrom === 'withdrawn') : s.epilogueFrom !== null) return fresh;
    if (!(s.response === null || validSignature(s.response))) return fresh;
    if (!(s.initials === null || validInitials(s.initials)) || !(s.initialsDraft === null || validInitials(s.initialsDraft))) return fresh;

    if (s.events.filter(e => e.type === 'departure' && e.reason === 'sharp').length > 1) return fresh;
    if (!record(s.about) || !Object.entries(s.about).every(([id, v]) => details.some(d => d.id === id && isIndex(v, d.options.length)))) return fresh;
    if (!record(s.answers) || !Object.entries(s.answers).every(([id, v]) => items.some(i => i.id === id && isIndex(v, i.options.length)))) return fresh;
    if (!(s.exampleAnswer === null || isIndex(s.exampleAnswer, example.options.length))) return fresh;
    if (!isTime(s.enteredAt) || !(s.hiddenAt === null || isTime(s.hiddenAt)) || !validNotice(s.notice)) return fresh;
    if (!(s.resumeScreen === null || screens.includes(s.resumeScreen))) return fresh;
    if (!Array.isArray(s.events) || !s.events.every(validEvent) || !validSubmissions(s.events)) return fresh;
    if (s.initials === null && s.events.some(e => e.type === 'initialled')) return fresh;
    const objections = s.events.filter(e => e.type === 'disputed');
    if (objections.length > 1 || (objections.length && (s.edition !== 28 || !applied(s, 'choice')))) return fresh;
    if (!validEncounters(s.events)) return fresh;
    if (!Array.isArray(s.messageWait) || s.messageWait.length !== 2 || !s.messageWait.every(ms => typeof ms === 'number' && Number.isFinite(ms) && ms >= 0 && ms <= 40000) || !validPeople(s)) return fresh;
    if (typeof s.closingDraft !== 'string' || s.closingDraft.length > maxReply || (s.closingDraft && (s.screen !== 'epilogue' || closingPhase(s) !== 'chat' || farewellReply(s)))) return fresh;
    if (!validClosing(s)) return fresh;
    if (typeof s.draft !== 'string' || s.draft.length > maxReply || typeof s.drafted !== 'boolean' || (s.drafted && !s.draft.trim())) return fresh;
    if (!Array.isArray(s.read) || s.read.length > 200 || !s.read.every(id => typeof id === 'string' && noteId.test(id))) return fresh;
    if (!Array.isArray(s.played) || s.played.length > 50 || !s.played.every(id => typeof id === 'string' && strikeId.test(id))) return fresh;
    if (!Array.isArray(s.noticed) || s.noticed.length > 5 || !s.noticed.every(n => isIndex(n, 6) && n > 0) || new Set(s.noticed).size !== s.noticed.length) return fresh;
    const base = s.screen === 'epilogue' ? s.epilogueFrom : s.screen;
    const where = base === 'withdrawn' ? s.resumeScreen : base;
    if (!where || where === 'withdrawn' || where === 'epilogue' || (base === 'withdrawn') !== (s.resumeScreen !== null)) return fresh;
    // The epilogue is shown only after an ending, and only once it is recorded.
    if (s.screen === 'epilogue' && (endedAt(s) === null || !epilogueSeen(s))) return fresh;
    if (onStage4(s)) {
      // Departure follows a finished Stage 3 (its own record answered, its departure card passed), once, and is decided at most once.
      const stages = s.events.filter((e): e is Extract<Event, { type: 'stage' }> => e.type === 'stage');
      const first4 = stages.findIndex(e => e.stage === 4);
      const start = s.events.indexOf(stages[first4]);
      const before = s.events.slice(0, start);
      const f = finalChoice(s);
      const count = (t: Event['type']) => s.events.filter(e => e.type === t).length;
      if (first4 !== stages.length - 1 || !stages.slice(0, first4).some(e => e.stage === 3) || !before.some(e => e.type === 'approved')) return fresh;
      if (!before.some(e => e.type === 'receipt') || (s.edition === 27 && (!stageMove(s, 3) || !departureNoted(s, 3))) || where !== 's4-final' || !validBoard(s.board)) return fresh;
      if (count('final') > 1 || count('unapplied') > 1 || (notApplied(s) && f?.ending !== 'unapplied')) return fresh;
      if (f && (s.events.indexOf(f) < start || base === 'withdrawn' || (f.ending === 'exchange' && !notPlaced(recordedAllocation(s)!).includes(f.to!)))) return fresh;
      if (s.events.slice(start).some(e => e.type === 'resumed') || s.draft || s.drafted) return fresh;
      if (s.screen === 'epilogue' && ending(s) === 'unapplied' && !notApplied(s)) return fresh;
      return s;
    }
    if (onStage3(s)) {
      // Stage 3 follows an approved Stage 2 whose departure card was passed; its screens follow its checks.
      const stages = s.events.filter((e): e is Extract<Event, { type: 'stage' }> => e.type === 'stage');
      const first3 = stages.findIndex(e => e.stage === 3);
      const had = (t: Event['type']) => s.events.slice(0, s.events.indexOf(stages[first3])).some(e => e.type === t);
      if (!had('submitted') || !had('approved') || stages.slice(first3).some(e => e.stage !== 3) || (s.edition === 27 && (!stageMove(s, 2) || !departureNoted(s, 2))) || !isStage3Screen(where) || !validBoard(s.board)) return fresh;
      if (sharpMove(s) && s.events.indexOf(sharpMove(s)!) < s.events.indexOf(stages[first3])) return fresh;
      const c = !!decision(s), v = voicemailAt(s) !== null, r = reviewAt(s) !== null;
      if ((receiptDone(s) && !r) || (listened(s) && !v)) return fresh;
      // A draft to Ellery exists only while the encounter is open and nothing has been sent.
      if ((s.draft || s.drafted) && (where !== 's3-record' || c || !!sentReply(s))) return fresh;
      // Before the encounter opens, nothing in it has happened.
      if (where === 's3-brief' && attempt3(s).some(e => encounterTypes.includes(e.type))) return fresh;
      const ok: Record<Stage3Screen, boolean> = {
        's3-brief': !c && !v && !r, 's3-record': !v && !r,
        's3-call': c && (v || sharpThisAttempt(s)) && !r, 's3-end': c && v && r,
      };
      return ok[where] ? s : fresh;
    }
    if (onStage2(s)) {
      // Stage 2 follows a finished Stage 1; its end screen is reached exactly when this attempt was submitted.
      if (s.draft || s.drafted) return fresh;
      if (dayOneEndedAt(s) === null || !isStage2Screen(where) || !validBoard(s.board) || !validSubmissions(s.events)) return fresh;
      if (approved(s) && !submitted(s)) return fresh;
      // A line back follows the player's reply to that sender.
      if ([0, 1].some(f => answered(s, f) && !replies(s).some(r => r.from === f))) return fresh;
      return (where === 's2-end') === !!submitted(s) ? s : fresh;
    }
    if (s.draft || s.drafted) return fresh;
    if (isStage2Screen(where) || !Array.isArray(s.board) || s.board.length !== 0) return fresh;
    const target = screens.indexOf(where);
    if (where === 'returned' || where === 'assignment' ? target !== reached(s) : target > reached(s)) return fresh;
    return s;
  } catch { return initial(now); }
}

/** Playtest switch (`?t=stage2`): a finished Stage 1 with plain answers, built by replaying the player's actions. */
export function playtestDay1(now: number, zone: string, accepted: boolean, edition: State['edition'] = 28): State {
  let s = initial(now, edition);
  const run = (a: Action) => { s = reduce(s, a); };
  run({ type: 'start', now, zone });
  details.forEach(d => run({ type: 'about', id: d.id, value: 0 }));
  run({ type: 'sign', signature: { kind: 'typed', text: 'Test' } });
  run({ type: 'next', now });
  run({ type: 'example', value: 0 });
  run({ type: 'next', now });
  for (const [id, value] of [['avail', 0], ['judge', 2], ['choice', 0], ['rota', 1], ['criterion', 0], ['m1', 2], ['style', 0], ['m2', 2], ['m3', 2]] as const) {
    if (s.screen !== id) continue;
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

/** Playtest switch (`?t=stage3`, and `?t=epilogue`): Stages 1 and 2 finished (the criterion's allocation, approved, departure card passed). */
export function playtestStage2(now: number, zone: string, accepted: boolean, from: State | null = null, edition: State['edition'] = 28): State {
  const t = now - 1000;
  let s = from ?? playtestDay1(t, zone, accepted, edition);
  const run = (a: Action) => { s = reduce(s, a); };
  if (!onStage2(s)) run({ type: 'begin', now: t });
  if (s.screen !== 's2-end') { for (let i = 0; i < 3; i++) run({ type: 'next', now: t }); run({ type: 'auto', now: t }); run({ type: 'submit', now: t }); }
  const at = Math.max(t, submitted(s)?.at ?? t);
  // Initials "T", beside everyone left over (prototype 23).
  if (s.initials === null) run({ type: 'initials-draft', initials: { kind: 'typed', text: 'T' } });
  for (const i of notPlaced(submitted(s)?.beds ?? [])) run({ type: 'initial', now: at, applicant: i });
  run({ type: 'approve', now: at });
  run({ type: 'continue-departure', now: at });
  return s;
}

/** Playtest switch (`?t=stage4`): Stages 1–3 finished, R. Ellery's record corrected (all three lines struck, no reply sent), 0347's message shown. */
export function playtestStage3(now: number, zone: string, accepted: boolean, from: State | null = null, edition: State['edition'] = 28): State {
  const t = now - 1000;
  let s = from && currentStage(from) >= 3 ? from : playtestStage2(t, zone, accepted, from, edition);
  const run = (a: Action) => { s = reduce(s, a); };
  if (currentStage(s) < 3) run({ type: 'begin', now: t });
  if (s.screen === 's3-brief') run({ type: 'next', now: t });
  if (s.screen === 's3-record') {
    if (!decision(s)) { for (let l = 0; l < contactLineCount; l++) if (!struckLines(s).includes(l)) run({ type: 'strike', now: t, line: l }); run({ type: 'decide', now: t }); }
    run({ type: 'next', now: t });
  }
  if (s.screen === 's3-call') { if (voicemailAt(s) === null) run({ type: 'voicemail', now: t }); run({ type: 'next', now: t }); }
  if (s.screen === 's3-end') { if (!receiptDone(s)) run({ type: 'receipt', now: t }); run({ type: 'continue-departure', now: t }); }
  return s;
}

/** Playtest switch (`?t=epilogue`): the Coordinator ending, on the accepted path, after a correction (the place is released). */
export function playtestEnding(now: number, zone: string, edition: State['edition'] = 28): State {
  const t = now - 1000;
  let s = playtestStage3(t, zone, true, null, edition);
  s = reduce(s, { type: 'begin', now: t });
  return reduce(s, { type: 'final', now: t, ending: 'coordinator' });
}
