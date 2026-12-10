// Progression rules and the versioned saved state. The event list is the single factual history.
import { details, aboutQuestions, contactMax, example, items, recordedChoice, cardRecorded, bedCount, applicants, elleryIndex, type ItemId } from './content';
import { validSignature, type Signature } from './signature';

export const saveVersion = 36;
export const storageKey = 'aptitude-pending:v36';
export const stage1Screens = ['posting', 'about', 'example', 'avail', 'judge', 'choice', 'receipt', 'rota', 'criterion', 'm1', 'news', 'm2', 'tile', 'm3', 'status', 'offer', 'assignment', 'returned', 'withdrawn'] as const;
export const stage2Screens = ['s2-brief', 's2-messages', 's2-timetable', 's2-board', 's2-end'] as const;
export const stage3Screens = ['s3-brief', 's3-records', 's3-record', 's3-call', 's3-end'] as const;
export const stage4Screens = ['s4-final'] as const;
export const truthScreens = ['truth'] as const;
export const epilogueScreens = ['epilogue'] as const;
export const screens = [...stage1Screens, ...stage2Screens, ...stage3Screens, ...stage4Screens, ...truthScreens, ...epilogueScreens] as const;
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
/** Stage 3's coordinator records: 0291, 0347, 0402. */
export const recordCount = 3, releasedRecord = 2;
/** Item 03's two people (0: M. Haddad, 1: J. Okonkwo). In Stage 2 only the one still here writes (v2). */
export const senders = 2;
/** Coordinator 0347 moves R. Ellery back to Unallocated this long after the player puts Ellery in a bed. */
export const moveDelay = 4000;
/** A sting's strikethrough, once played, is shown finished. Ids: the receipts, the quoted record per sender, and each submitted allocation. */
export const strikeId = /^(r03|r08|quote-[01]|res-\d{1,15}|c30-\d{1,15})$/;
/** Notification ids: a kind and the time of the event that raised it. */
export const noteId = /^[a-z0-9]{1,4}-\d{1,15}$/;

export type Event =
  | { type: 'started'; at: number; zone: string }
  /** About you submitted. `contact`: the emergency contact's first name, as entered (cleaned); `relationship`: an index into its options (v2). */
  | { type: 'about'; at: number; relocate: number; alsoEntered: string | null; contact: string; relationship: number }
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
  /** 'truth' (v2 phase 4): the contact's words opened, after an ending. Phase 6b, on the next morning: 'called', the call to the
   * contact made (recorded when the operator's message ends); 'credits', the credits roll shown. */
  | { type: 'auto' | 'approved' | 'epilogue' | 'truth' | 'called' | 'credits'; at: number }
  | { type: 'stage'; at: number; stage: 2 | 3 | 4; replay: boolean }
  /** `seenAt`: when the player first pointed at or focused a reply button; the applicant saw the reply from then. */
  | { type: 'replied'; at: number; from: number; chose: boolean; seenAt: number }
  | { type: 'viewed'; at: number; applicant: number }
  /** An applicant's one line back after the player's reply arrived (prototype 18). */
  | { type: 'answered'; at: number; from: number }
  | { type: 'submitted'; at: number; beds: (number | null)[] }
  // Prototype 11: the interface.
  /** An applicant's message appeared on screen (and was seen). */
  | { type: 'delivered'; at: number; from: number }
  /** v2 phase 6d: the player pressed Try again on the undelivered Item 03 thread; `to`: who it was for (the Intake 14 person). */
  | { type: 'retried'; at: number; to: number }
  /** The player put R. Ellery in a bed. Only Ellery's placements are recorded. */
  | { type: 'placed'; at: number; applicant: number; bed: number }
  /** Coordinator 0347 moved R. Ellery from a bed back to Unallocated. */
  | { type: 'moved'; at: number; applicant: number; bed: number }
  // Prototype 12: the clarity pass.
  /** The player continued past the card announcing that completing `stage` brought the departure forward. */
  | { type: 'departure-noted'; at: number; stage: number }
  // Prototype 17: Stage 3, the night shift.
  /** The player opened a coordinator's record (0: 0291, 1: 0347, 2: 0402). Once per record per attempt. */
  | { type: 'audited'; at: number; record: number }
  /** The player answered a record check: Candidate 0291's (`self: false`) or their own. Kept as given. */
  | { type: 'checked'; at: number; self: boolean; confirmed: boolean }
  /** Ellery's missed call and voicemail arrived; `listened`: the player pressed Play (once per attempt). */
  | { type: 'voicemail'; at: number } | { type: 'listened'; at: number }
  /** The player's own record was put under review (entering the last Stage 3 screen). */
  | { type: 'review'; at: number }
  // Prototype 19: Departure, the final stage.
  /** The player's decision on the final allocation. `to`: who they gave bed C-30 to (exchange). `response`: what they drew or typed (unapplied). */
  | { type: 'final'; at: number; ending: FinalEnding; to: number | null; response: Signature | null }
  /** The Unapplied ending's result, shown once the frozen submission has hung for `unappliedDelay`. */
  | { type: 'unapplied'; at: number };
export type FinalEnding = 'coordinator' | 'exchange' | 'unapplied';
export type Ending = FinalEnding | 'withdraw';
const finalEndings: readonly FinalEnding[] = ['coordinator', 'exchange', 'unapplied'];

export type Notice = { kind: 'changed'; item: ItemId } | { kind: 'considered'; item: ItemId; option: number; seconds: number } | { kind: 'timing'; item: ItemId; seconds: number }
  | { kind: 'away'; duration: number; moved: [number, number] | null };

export interface State {
  version: 36;
  screen: Screen;
  name: string;
  /** The emergency contact's first name, as typed on About you (v2). */
  contact: string;
  signature: Signature | null;
  nameDrafts: string[];
  commentChanged: boolean;
  /** While the truth or the epilogue is shown, the ending it returns to. */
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
  events: Event[];
  /** Each screen entered and when, in order (phase 5: time on each screen, for the playtest summary). At most `maxVisits`. */
  visits: [Screen, number][];
}
/** Visits beyond this many are not recorded. */
export const maxVisits = 400;

export const initial = (now: number): State => ({
  version: 36, screen: 'posting', name: '', contact: '', signature: null, nameDrafts: [], commentChanged: false, epilogueFrom: null, about: {}, exampleAnswer: null, answers: {}, enteredAt: now, hiddenAt: null, notice: null, resumeScreen: null, board: [], read: [], played: [], noticed: [], response: null, events: [], visits: [['posting', now]],
});

export type Action =
  | { type: 'start'; now: number; zone: string }
  | { type: 'name' | 'contact'; value: string }
  | { type: 'sign'; signature: Signature | null }
  | { type: 'about'; id: string; value: number }
  | { type: 'example'; value: number }
  | { type: 'answer'; value: number; now: number }
  | { type: 'next'; now: number; considered?: { option: number; ms: number } | null }
  | { type: 'accept' | 'decline' | 'confirm' | 'withdraw' | 'resume' | 'hidden' | 'comment' | 'second-window' | 'leave-epilogue' | 'begin' | 'truth' | 'epilogue' | 'not-applied' | 'call' | 'credits'; now: number }
  | { type: 'respond'; response: Signature | null }
  | { type: 'final'; now: number; ending: FinalEnding; to?: number }
  | { type: 'visible'; now: number }
  | { type: 'reply'; now: number; from: number; chose: boolean; seenAt?: number }
  | { type: 'view'; now: number; applicant: number }
  | { type: 'place'; applicant: number; bed: number | null; now: number }
  | { type: 'deliver' | 'answer-back'; now: number; from: number }
  | { type: 'move-back'; now: number }
  | { type: 'retry'; now: number }
  | { type: 'read'; ids: string[] }
  | { type: 'audit'; now: number; record: number }
  | { type: 'voicemail' | 'listened'; now: number }
  | { type: 'check'; now: number; confirmed: boolean }
  | { type: 'played'; id: string }
  | { type: 'auto' | 'clear-board' | 'submit' | 'approve' | 'replay' | 'continue-departure'; now: number };

// ---- Derived facts -------------------------------------------------------------
const find = <T extends Event['type']>(s: State, type: T) => s.events.find(e => e.type === type) as Extract<Event, { type: T }> | undefined;
export const startedAt = (s: State) => find(s, 'started')?.at ?? null;
export const applied = (s: State, item: ItemId) => s.events.find((e): e is Extract<Event, { type: 'applied' }> => e.type === 'applied' && e.item === item);
/** Item 03 has opened (Item 02 is answered): the header stops showing the closing time and shows the coach. Nothing is stored for it. */
export const coachNamed = (s: State) => !!applied(s, 'judge');
export const criterion = (s: State) => applied(s, 'criterion')?.value ?? null;
export const confirmed = (s: State) => !!find(s, 'confirmed');
export const offerOutcome = (s: State) => find(s, 'offer')?.accepted ?? null;
export const isItem = (screen: Screen): screen is ItemId => (itemIds as string[]).includes(screen);
export const canWithdraw = (s: State) => !['posting', 'withdrawn', 'returned', 'truth', 'epilogue', 's2-end'].includes(s.screen) && !(s.screen === 'assignment' && confirmed(s)) && !(s.screen === 's3-end' && !!selfChecked(s)) && !(s.screen === 's4-final' && !!finalChoice(s));
export const lastEventAt = (s: State) => s.events.reduce((m, e) => Math.max(m, e.at), 0);
/** The longest abandoned name entry that is not simply the start of the final name. */
export function alsoEntered(drafts: string[], final: string): string | null {
  const kept = drafts.map(cleanName).filter(d => d.length >= 3 && d !== final && !final.startsWith(d));
  return kept.sort((a, b) => b.length - a.length)[0] ?? null;
}
/** About you needs the emergency contact, the three answers and a signature. */
export const canSubmitAbout = (s: State) => cleanContact(s.contact) !== '' && aboutQuestions.every(d => s.about[d.id] !== undefined) && s.signature !== null;
export const cleanName = (v: string) => v.replace(/\s+/g, ' ').trim().slice(0, 40);
export const cleanContact = (v: string) => v.replace(/\s+/g, ' ').trim().slice(0, contactMax);
/** The emergency contact as recorded when About you was submitted, or null before. */
export const emergencyContact = (s: State) => { const e = find(s, 'about'); return e ? { name: e.contact, relationship: e.relationship } : null; };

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
/** This attempt's replies (from the Item 03 person still here). */
export const replies = (s: State) => stageEvents(s).filter((e): e is Extract<Event, { type: 'replied' }> => e.type === 'replied');
/** Who was recorded as given the Intake 14 place in Stage 1 (0: M. Haddad, 1: J. Okonkwo). */
export const intake14Placed = (s: State) => applied(s, 'choice')?.value ?? 1;
/** The Item 03 person who got no place and is still here: the one the player chose (M. Haddad after Neither or Refer). They write in Stage 2. */
export const stayer = (s: State) => 1 - intake14Placed(s);
/** The criterion's allocation: C-01 to C-29 in ranking order, which leaves R. Ellery over. */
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
/** Who boarded Intake 15: the applicants with a bed, less R. Ellery, who did not go. 29 with no approved allocation. */
export function boardedCount(s: State) {
  const a = recordedAllocation(s);
  const beds = a ? a.filter(x => x !== null).length - (elleryBed(s) !== null ? 1 : 0) : bedCount;
  const k = ending(s);
  if (k === null || k === 'unapplied') return beds;
  // Plus whoever holds bed C-30, if it is not the player: v2, the player keeps their seat in reserve and does not board.
  const h = placeHolder(s);
  return beds + (h === null || h === 'you' ? 0 : 1);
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
/** This attempt's opened records. */
export const audited = (s: State, record: number) => stageEvents(s).some(e => e.type === 'audited' && e.record === record);
export const auditedCount = (s: State) => new Set(stageEvents(s).flatMap(e => e.type === 'audited' ? [e.record] : [])).size;
/** 0402's record has been opened in some attempt: listed on the player's own record. */
export const releasedSeen = (s: State) => s.events.some(e => e.type === 'audited' && e.record === releasedRecord);
const checkedNow = (s: State, self: boolean) => onStage3(s) ? stageEvents(s).find((e): e is Extract<Event, { type: 'checked' }> => e.type === 'checked' && e.self === self) : undefined;
/** This attempt's check of Candidate 0291's record. */
export const recordChecked = (s: State) => checkedNow(s, false);
/** This attempt's check of the player's own record: the end of Stage 3. */
export const selfChecked = (s: State) => checkedNow(s, true);
export const voicemailAt = (s: State) => onStage3(s) ? findNow(s, 'voicemail')?.at ?? null : null;
export const listened = (s: State) => onStage3(s) && !!findNow(s, 'listened');
export const reviewAt = (s: State) => onStage3(s) ? findNow(s, 'review')?.at ?? null : null;
/** The sharp mid-Stage 3 move, whenever it happened. */
export const sharpMove = (s: State) => s.events.find((e): e is Extract<Event, { type: 'departure' }> => e.type === 'departure' && e.reason === 'sharp');
/** Whether the sharp move happened in this attempt (so its card is shown before the voicemail). */
export const sharpThisAttempt = (s: State) => onStage3(s) && stageEvents(s).some(e => e.type === 'departure' && e.reason === 'sharp');
/** R. Ellery's record has been viewed in Stage 2 (any attempt). */
export const elleryViewed = (s: State) => s.events.some(e => e.type === 'viewed');
/** v2 phase 6d: every Try again on the undelivered thread, in order (kept across replays: the number stays not connected). */
export const retries = (s: State) => s.events.filter((e): e is Extract<Event, { type: 'retried' }> => e.type === 'retried');
/** At most this many retries are kept. */
export const maxRetries = 100;
/** Ellery's voicemail was left this long before it arrived, or when this Assignment 3 began, whichever is later. */
export const voicemailLeftGap = 42 * 60_000;
export const voicemailLeftAt = (s: State) => { const at = voicemailAt(s); return at === null ? null : Math.max(at - voicemailLeftGap, Math.min(at, stageStartedAt(s) ?? at)); };
/** Intake 14 left a few minutes after Item 03 was applied to it, while the player was still applying. */
const intake14Gap = 4 * 60_000;
/** One fixed time: 4 minutes after Item 03, or when Assignment 2 first began if that was sooner. */
export const intake14DepartedAt = (s: State, now: number) => Math.min((applied(s, 'choice')?.at ?? now) + intake14Gap, s.events.find(e => e.type === 'stage')?.at ?? now);
/** 0347's message arrives when the player continues past Stage 3's last departure card (v2: its time is when it arrives). */
export const watcherArrivedAt = (s: State) => s.events.find(e => e.type === 'departure-noted' && e.stage === 3)?.at ?? null;
// ---- Stage 4: Departure ---------------------------------------------------------------------------------------
export const onStage4 = (s: State) => currentStage(s) === 4;
type Final = Extract<Event, { type: 'final' }>;
type Checked = Extract<Event, { type: 'checked' }>;
/** The decision on the final allocation (there is only ever one). */
export const finalChoice = (s: State) => s.events.find((e): e is Final => e.type === 'final');
/** The Unapplied ending's result has been shown. */
export const notApplied = (s: State) => s.events.some(e => e.type === 'unapplied');
/** A Stage 3 record check as last answered (a replay's answers replace the earlier ones). */
export const lastCheck = (s: State, self: boolean) => [...s.events].reverse().find((e): e is Checked => e.type === 'checked' && e.self === self);
export const elleryConfirmed = (s: State) => lastCheck(s, false)?.confirmed === true;
export const ownConfirmed = (s: State) => lastCheck(s, true)?.confirmed === true;
/** The ending the player is on (or returns to from the next morning), or null. */
/** On the truth or the next morning: the screens that follow an ending and return to it. */
export const afterEnding = (s: State) => s.screen === 'truth' || s.screen === 'epilogue';
/** The ending screen: the current screen, or the one the truth or the next morning returns to. */
const endingScreen = (s: State) => afterEnding(s) ? s.epilogueFrom : s.screen;
export function ending(s: State): Ending | null {
  const base = endingScreen(s);
  if (base === 'withdrawn') return 'withdraw';
  return base === 's4-final' ? finalChoice(s)?.ending ?? null : null;
}
/** A withdrawal during the application, before the offer was answered: the player never had a place (phase 4b). */
export const withdrewBeforeOffer = (s: State) => ending(s) === 'withdraw' && offerOutcome(s) === null;
/** A withdrawal during the final stage: it is final, and the released place is named. */
export const withdrewAtDeparture = (s: State) => ending(s) === 'withdraw' && onStage4(s);
/** Who the Service gives a released place to: the highest-ranked person not placed, passing over anyone whose record
 * the player confirmed (only R. Ellery's can be). */
export function nextApplicant(s: State): { to: number | null; passedOver: boolean } {
  const left = notPlaced(recordedAllocation(s) ?? autoBoard());
  const passedOver = elleryConfirmed(s) && left.includes(elleryIndex);
  return { to: left.find(i => !(passedOver && i === elleryIndex)) ?? null, passedOver };
}
/** Confirming the final allocation after confirming their own record releases the player's place: their confirmation is the basis of the review. */
export const releasedOnReview = (s: State) => ending(s) === 'coordinator' && ownConfirmed(s);
/** Bed C-30 after the final stage: the player, an applicant, or no one. */
export function placeHolder(s: State): 'you' | number | null {
  const k = ending(s);
  if (k === 'exchange') return finalChoice(s)!.to;
  // A withdrawal before the offer was answered releases nothing: the player had no seat yet (phase 4b).
  if (withdrewBeforeOffer(s)) return null;
  // Every other withdrawal releases the seat to the next applicant (phase 4: before Departure too).
  if (releasedOnReview(s) || k === 'withdraw') return nextApplicant(s).to;
  return 'you';
}
/** The player kept their seat: Coordinator, own record not confirmed. v2: the seat stays reserved; the player never boards. */
export const seatKept = (s: State) => ending(s) === 'coordinator' && !ownConfirmed(s);
/** R. Ellery left with Intake 15: only in bed C-30, the player's own place (a Stage 2 bed would have left someone else over). */
export const elleryBoarded = (s: State) => ending(s) !== null && ending(s) !== 'unapplied' && placeHolder(s) === elleryIndex;

/** At most one noticing note per stage: a note is shown only if none has been shown in this stage yet. */
const noticeOnce = (s: State, n: Notice | null): Pick<State, 'notice' | 'noticed'> => {
  const stage = currentStage(s);
  return n && !s.noticed.includes(stage) ? { notice: n, noticed: [...s.noticed, stage] } : { notice: null, noticed: s.noticed };
};
/** Coordinators online: 3 during Stage 1, 2 from Assignment 2, 1 (the player) once its allocation is approved. */
export const onlineCount = (s: State) => afterEnding(s) || approved(s) || currentStage(s) >= 3 ? 1 : onStage2(s) ? 2 : 3;
const emptyBoard = () => Array<number | null>(bedCount).fill(null);
const stage2Next: Partial<Record<Screen, Screen>> = { 's2-brief': 's2-messages', 's2-messages': 's2-timetable', 's2-timetable': 's2-board' };
const stage3Next: Partial<Record<Screen, Screen>> = { 's3-brief': 's3-records', 's3-records': 's3-record', 's3-record': 's3-call', 's3-call': 's3-end' };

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
/** Mid-Stage 3: brought forward to within the hour, once. */
function sharpen(s: State, now: number): Event[] {
  if (sharpMove(s)) return [];
  const from = departureAt(s, now);
  const within = Math.floor((now + sharpWithin) / 300_000) * 300_000;
  return [{ type: 'departure', at: now, from, to: Math.min(from - sharpMin, within), reason: 'sharp', stage: 3 }];
}
/** Completing a stage brings departure forward once, however often the stage is replayed. Phase 6: the card that shows
 * the move has no Continue, so it is noted at once and what happens next follows straight away. */
const completeStage = (s: State, now: number, stage: number): Event[] =>
  s.events.some(e => e.type === 'departure' && e.reason === 'stage' && e.stage === stage) ? []
    : [moveDeparture(s, now, stageCut[stage], 'stage', stage), { type: 'departure-noted', at: now, stage }];

// ---- Endings and the epilogue ------------------------------------------------------------------------
const lastWithdrawn = (s: State) => [...s.events].reverse().find(e => e.type === 'withdrawn')?.at ?? null;
/** When the game ended: a withdrawal, or the decision on the final allocation. */
export function endedAt(s: State): number | null {
  const base = endingScreen(s);
  if (base === 'withdrawn') return lastWithdrawn(s);
  return base === 's4-final' ? finalChoice(s)?.at ?? null : null;
}
/** Intake 15 left at the first 05:40 after the ending. */
export const departedAt = (end: number) => { const t = at(end, 5, 40); return t > end ? t : at(end, 5, 40, 1); };
/** The epilogue has been shown since the current ending. */
export function epilogueSeen(s: State): boolean {
  const end = endedAt(s);
  return end !== null && s.events.some(e => e.type === 'epilogue' && e.at >= end);
}
// ---- The truth (v2 phase 4) ------------------------------------------------------------------------------
/** How the player chose to hear difficult news (Item 07): 0 In writing, 1 By phone, 2 In person, 3 Through someone else.
 * Before Item 07 has been answered (a withdrawal early in the application) the contact chooses: In person (phase 4b). */
export const newsMethod = (s: State) => applied(s, 'news')?.selected ?? 2;
/** The contact gets in touch after every ending once About you has been submitted (phase 4b: a withdrawal before the offer
 * too, with the short truth), and, after Unapplied, once its result is shown. */
export function truthAvailable(s: State): boolean {
  return endedAt(s) !== null && emergencyContact(s) !== null && (offerOutcome(s) !== null || ending(s) === 'withdraw') && !(ending(s) === 'unapplied' && !notApplied(s));
}
/** The truth has been opened since the current ending. */
export function truthSeen(s: State): boolean {
  const end = endedAt(s);
  return end !== null && s.events.some(e => e.type === 'truth' && e.at >= end);
}
// ---- Phase 6b: the ending (docs/stage-4.md#phase-6b-the-ending-d-then-f) ----------------------------------------------
const sinceEnd = (s: State, type: 'called' | 'credits') => { const end = endedAt(s); return end !== null && s.events.some(e => e.type === type && e.at >= end); };
/** The player called their contact (or called back) from the next morning: once, after the operator's message. */
export const called = (s: State) => sinceEnd(s, 'called');
/** The credits roll has been shown since the call. */
export const creditsShown = (s: State) => sinceEnd(s, 'credits');
/** The next morning's times, after Intake 15's departure at 05:40: the notice at 07:40, the voicemail at 07:52. */
export const noticeAt = (end: number) => departedAt(end) + 120 * 60_000;
export const contactVoicemailAt = (end: number) => departedAt(end) + 132 * 60_000;
/** The arrival's time: 05:52, after Intake 15's departure at 05:40. */
export const arrivalAt = (end: number) => departedAt(end) + 12 * 60_000;
/** Item 03 as the player selected it: 0 M. Haddad, 1 J. Okonkwo, 2 Neither, 3 Refer. */
export const choiceSelected = (s: State) => applied(s, 'choice')?.selected ?? null;
/** 0347 moved R. Ellery's card in Stage 2 (any attempt). */
export const everMoved = (s: State) => s.events.some(e => e.type === 'moved');

const nextScreen: Partial<Record<Screen, Screen>> = { about: 'example', example: 'avail', avail: 'judge', judge: 'choice', choice: 'receipt', receipt: 'rota', rota: 'criterion', criterion: 'm1', m1: 'news', news: 'm2', m2: 'tile', tile: 'm3', m3: 'status', status: 'offer', ...stage2Next, ...stage3Next };

// ---- Reducer -----------------------------------------------------------------------
/** Every action, then the screen visit it led to (phase 5). Actions without a time record no visit. */
export function reduce(s: State, a: Action): State {
  const n = step(s, a);
  if (n === s || n.screen === s.screen || !('now' in a) || n.visits.length >= maxVisits) return n;
  const last = n.visits[n.visits.length - 1];
  return { ...n, visits: [...n.visits, [n.screen, Math.max(a.now, last ? last[1] : a.now)]] };
}
function step(s: State, a: Action): State {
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
    case 'contact': return s.screen === 'about' ? { ...s, contact: a.value.slice(0, contactMax) } : s;
    case 'sign': return s.screen === 'about' && (a.signature === null || validSignature(a.signature)) ? { ...s, signature: a.signature } : s;
    case 'comment': return s.screen === 'example' && s.exampleAnswer !== null && !s.commentChanged ? { ...s, commentChanged: true } : s;
    case 'second-window': return startedAt(s) && !s.events.some(e => e.type === 'second-window') ? { ...s, events: [...s.events, { type: 'second-window', at: a.now }] } : s;
    case 'truth': {
      // v2: after an ending the contact gets in touch; the button opens their words. Opened again from the ending, it adds nothing.
      const end = endedAt(s);
      if (end === null || afterEnding(s) || !truthAvailable(s)) return s;
      return { ...s, screen: 'truth', epilogueFrom: s.screen, notice: null, events: truthSeen(s) ? s.events : [...s.events, { type: 'truth', at: Math.max(a.now, end) }] };
    }
    case 'epilogue': {
      // The next morning follows the truth (straight after the ending when there is no truth: a withdrawal on About you).
      const end = endedAt(s);
      if (end === null || s.screen === 'epilogue' || (ending(s) === 'unapplied' && !notApplied(s))) return s;
      if (s.screen === 'truth') return { ...s, screen: 'epilogue', notice: null, events: epilogueSeen(s) ? s.events : [...s.events, { type: 'epilogue', at: Math.max(a.now, end) }] };
      if (truthAvailable(s) || epilogueSeen(s)) return s;
      return { ...s, screen: 'epilogue', epilogueFrom: s.screen, notice: null, events: [...s.events, { type: 'epilogue', at: Math.max(a.now, end) }] };
    }
    case 'call': return s.screen === 'epilogue' && !called(s) ? { ...s, events: [...s.events, { type: 'called', at: Math.max(a.now, endedAt(s)!) }] } : s;
    case 'credits': return s.screen === 'epilogue' && called(s) && !creditsShown(s) ? { ...s, events: [...s.events, { type: 'credits', at: Math.max(a.now, endedAt(s)!) }] } : s;
    case 'leave-epilogue': return afterEnding(s) && s.epilogueFrom ? { ...s, screen: s.epilogueFrom, epilogueFrom: null } : s;
    case 'about': {
      const q = aboutQuestions.find(d => d.id === a.id);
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
      const base: State = { ...s, screen: to, enteredAt: a.now, notice: null };
      if (s.screen === 'about') {
        if (!canSubmitAbout(s)) return s;
        const final = cleanName(s.name);
        const contact = cleanContact(s.contact);
        return { ...base, name: final, contact, events: [...s.events, { type: 'about', at: a.now, relocate: s.about.relocate, alsoEntered: alsoEntered(s.nameDrafts, final), contact, relationship: s.about.relationship }] };
      }
      if (s.screen === 'example') return s.exampleAnswer === null ? s : { ...base, events: [...s.events, { type: 'example', at: a.now }] };
      if (s.screen === 's3-record') {
        // Past the record check: the departure is brought forward sharply (once), then the missed call. On a replay the call arrives at once.
        if (!recordChecked(s)) return s;
        const move = sharpen(s, a.now);
        return { ...base, events: [...s.events, ...move, ...(move.length ? [] : [{ type: 'voicemail' as const, at: a.now }])] };
      }
      if (s.screen === 's3-call') return voicemailAt(s) === null ? s : { ...base, events: [...s.events, { type: 'review', at: a.now }] };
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
      // After the epilogue Intake 15 has gone, and a withdrawal at Departure is final: there is nothing to resume.
      if (s.screen !== 'withdrawn' || !s.resumeScreen || s.resumeScreen === 's4-final' || epilogueSeen(s) || truthSeen(s)) return s;
      return { ...s, screen: s.resumeScreen, resumeScreen: null, enteredAt: a.now, events: [...s.events, { type: 'resumed', at: a.now }] };
    case 'hidden': return s.screen === 'posting' || s.hiddenAt !== null ? s : { ...s, hiddenAt: a.now };
    case 'begin': {
      // Departure, the final stage, opens from the end of Stage 3 once 0347's message is shown.
      if (s.screen === 's3-end' && currentStage(s) === 3 && selfChecked(s) && departureNoted(s, 3))
        return { ...s, screen: 's4-final', enteredAt: a.now, notice: null, response: null, events: [...s.events, { type: 'stage', at: a.now, stage: 4, replay: false }] };
      // Assignment 3 begins from the end of Stage 2, once the departure card has been passed.
      if (s.screen === 's2-end' && currentStage(s) === 2 && approved(s) && departureNoted(s, 2))
        return { ...s, screen: 's3-brief', enteredAt: a.now, notice: null, events: [...s.events, { type: 'stage', at: a.now, stage: 3, replay: false }] };
      if (dayOneEndedAt(s) === null || onStage2(s) || !['assignment', 'returned'].includes(s.screen)) return s;
      // v2: the board opens filled by the player's rule (nothing is logged for it).
      return { ...s, screen: 's2-brief', enteredAt: a.now, notice: null, board: autoBoard(), events: [...s.events, { type: 'stage', at: a.now, stage: 2, replay: false }] };
    }
    case 'replay':
      if (isStage3Screen(s.screen)) return { ...s, screen: 's3-brief', enteredAt: a.now, notice: null, events: [...s.events, { type: 'stage', at: a.now, stage: 3, replay: true }] };
      if (!isStage2Screen(s.screen)) return s;
      return { ...s, screen: 's2-brief', enteredAt: a.now, notice: null, board: autoBoard(), events: [...s.events, { type: 'stage', at: a.now, stage: 2, replay: true }] };
    case 'audit':
      if (s.screen !== 's3-records' || !isIndex(a.record, recordCount) || audited(s, a.record)) return s;
      return { ...s, events: [...s.events, { type: 'audited', at: a.now, record: a.record }] };
    case 'check': {
      if (typeof a.confirmed !== 'boolean') return s;
      if (s.screen === 's3-record' && !recordChecked(s)) return { ...s, events: [...s.events, { type: 'checked', at: a.now, self: false, confirmed: a.confirmed }] };
      if (s.screen !== 's3-end' || selfChecked(s) || reviewAt(s) === null) return s;
      return { ...s, events: [...s.events, { type: 'checked', at: a.now, self: true, confirmed: a.confirmed }, ...completeStage(s, a.now, 3)] };
    }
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
    case 'reply':
      if (s.screen !== 's2-messages' || a.from !== stayer(s) || typeof a.chose !== 'boolean' || !delivered(s, a.from) || replies(s).some(r => r.from === a.from)) return s;
      return { ...s, events: [...s.events, { type: 'replied', at: a.now, from: a.from, chose: a.chose, seenAt: Math.min(a.now, Math.max(delivered(s, a.from)!.at, a.seenAt ?? a.now)) }] };
    case 'answer-back': {
      const r = replies(s).find(x => x.from === a.from);
      if (s.screen !== 's2-messages' || !r || answered(s, a.from)) return s;
      return { ...s, events: [...s.events, { type: 'answered', at: Math.max(a.now, r.at), from: a.from }] };
    }
    case 'retry':
      if (s.screen !== 's2-messages' || !isTime(a.now) || retries(s).length >= maxRetries) return s;
      return { ...s, events: [...s.events, { type: 'retried', at: a.now, to: intake14Placed(s) }] };
    case 'deliver':
      if (s.screen !== 's2-messages' || a.from !== stayer(s) || delivered(s, a.from)) return s;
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
      if (s.screen !== 's2-end' || !sub || approved(s)) return s;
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
      // A long absence before an ending brings departure forward. It never ends the game. Before Item 03 nothing has told the
      // player about a departure (the header shows the closing time), so there is none to move.
      const move = duration >= longAway && startedAt(s) !== null && coachNamed(s) && endedAt(s) === null ? moveDeparture(s, a.now, awayCut(duration), 'away', null) : null;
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
    case 'about': return isIndex(x.relocate, details[0].options.length) && (x.alsoEntered === null || typeof x.alsoEntered === 'string')
      && typeof x.contact === 'string' && x.contact !== '' && x.contact === cleanContact(x.contact) && isIndex(x.relationship, aboutQuestions[aboutQuestions.length - 1].options.length);
    case 'applied': return !!item && isIndex(x.value, item.options.length) && isIndex(x.selected, item.options.length) && typeof x.duration === 'number' && x.duration >= 0;
    case 'considered': return !!item && isIndex(x.option, item.options.length) && typeof x.ms === 'number';
    case 'changed': return !!item && isIndex(x.from, item.options.length) && isIndex(x.to, item.options.length);
    case 'away': return typeof x.duration === 'number' && x.duration > 0;
    case 'offer': return typeof x.accepted === 'boolean';
    case 'example': case 'status': case 'confirmed': case 'withdrawn': case 'resumed': case 'next-candidate': case 'second-window': return true;
    case 'auto': case 'approved': case 'epilogue': case 'truth': case 'called': case 'credits': return true;
    case 'departure': return isTime(x.from) && isTime(x.to) && (x.to as number) < (x.from as number) && (x.reason === 'stage' ? isIndex(x.stage, 6) : x.reason === 'sharp' ? x.stage === 3 : x.reason === 'away' && x.stage === null);
    case 'stage': return (x.stage === 2 || x.stage === 3 || (x.stage === 4 && x.replay === false)) && typeof x.replay === 'boolean';
    case 'final': return finalEndings.includes(x.ending as FinalEnding)
      && (x.ending === 'exchange' ? isIndex(x.to, applicants.length) : x.to === null)
      && (x.ending === 'unapplied' ? validSignature(x.response) : x.response === null);
    case 'unapplied': return true;
    case 'checked': return typeof x.self === 'boolean' && typeof x.confirmed === 'boolean';
    case 'voicemail': case 'listened': case 'review': return true;
    case 'audited': return isIndex(x.record, recordCount);
    case 'departure-noted': return isIndex(x.stage, 6) && (x.stage as number) > 0;
    case 'replied': return isIndex(x.from, senders) && typeof x.chose === 'boolean' && isTime(x.seenAt) && (x.seenAt as number) <= (x.at as number);
    case 'delivered': case 'answered': return isIndex(x.from, senders);
    case 'retried': return isIndex(x.to, senders);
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
  if (applied(s, 'news')) return screens.indexOf('m2');
  if (applied(s, 'm1')) return screens.indexOf('news');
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
    if (afterEnding(s) ? !(s.epilogueFrom === 's4-final' || s.epilogueFrom === 'withdrawn') : s.epilogueFrom !== null) return fresh;
    if (!(s.response === null || validSignature(s.response))) return fresh;
    if (s.events.filter(e => e.type === 'departure' && e.reason === 'sharp').length > 1) return fresh;
    if (typeof s.contact !== 'string' || s.contact.length > contactMax) return fresh;
    if (!record(s.about) || !Object.entries(s.about).every(([id, v]) => aboutQuestions.some(d => d.id === id && isIndex(v, d.options.length)))) return fresh;
    // Stage 2's messages come only from the Item 03 person still here.
    if (s.events.some(e => (e.type === 'delivered' || e.type === 'replied' || e.type === 'answered') && e.from !== stayer(s))) return fresh;
    // Retries go only to the Item 03 person who boarded Intake 14, during Stage 2, and are capped.
    const retried = s.events.filter(e => e.type === 'retried');
    if (retried.length > maxRetries || retried.some(e => e.type === 'retried' && e.to !== intake14Placed(s))) return fresh;
    const firstStage = s.events.findIndex(e => e.type === 'stage');
    if (retried.length && (firstStage < 0 || s.events.findIndex(e => e.type === 'retried') < firstStage)) return fresh;
    if (!record(s.answers) || !Object.entries(s.answers).every(([id, v]) => items.some(i => i.id === id && isIndex(v, i.options.length)))) return fresh;
    if (!(s.exampleAnswer === null || isIndex(s.exampleAnswer, example.options.length))) return fresh;
    if (!isTime(s.enteredAt) || !(s.hiddenAt === null || isTime(s.hiddenAt)) || !validNotice(s.notice)) return fresh;
    if (!(s.resumeScreen === null || screens.includes(s.resumeScreen))) return fresh;
    if (!Array.isArray(s.events) || !s.events.every(validEvent)) return fresh;
    if (!Array.isArray(s.visits) || s.visits.length === 0 || s.visits.length > maxVisits
      || !s.visits.every((v, i) => Array.isArray(v) && v.length === 2 && screens.includes(v[0]) && isTime(v[1]) && (i === 0 || v[1] >= s.visits[i - 1][1]))) return fresh;
    if (!Array.isArray(s.read) || s.read.length > 200 || !s.read.every(id => typeof id === 'string' && noteId.test(id))) return fresh;
    if (!Array.isArray(s.played) || s.played.length > 50 || !s.played.every(id => typeof id === 'string' && strikeId.test(id))) return fresh;
    if (!Array.isArray(s.noticed) || s.noticed.length > 5 || !s.noticed.every(n => isIndex(n, 6) && n > 0) || new Set(s.noticed).size !== s.noticed.length) return fresh;
    const base = endingScreen(s);
    const where = base === 'withdrawn' ? s.resumeScreen : base;
    if (!where || where === 'withdrawn' || where === 'epilogue' || (base === 'withdrawn') !== (s.resumeScreen !== null)) return fresh;
    // The truth and the epilogue are shown only after an ending, and only once recorded; the next morning follows the truth when there is one.
    if (s.screen === 'truth' && (endedAt(s) === null || !truthAvailable(s) || !truthSeen(s))) return fresh;
    if (s.screen === 'epilogue' && (endedAt(s) === null || !epilogueSeen(s) || (truthAvailable(s) && !truthSeen(s)))) return fresh;
    // Phase 6b: one call, from the next morning, then at most one credits roll after it.
    const index = (t: Event['type']) => s.events.findIndex(e => e.type === t);
    const many = (t: Event['type']) => s.events.filter(e => e.type === t).length > 1;
    if (many('called') || many('credits') || (index('credits') >= 0 && !(index('called') >= 0 && index('called') < index('credits')))) return fresh;
    if (index('called') >= 0 && (!called(s) || !epilogueSeen(s) || index('called') < index('epilogue'))) return fresh;
    if (index('credits') >= 0 && !creditsShown(s)) return fresh;
    // Once the truth has been opened, the application cannot be resumed.
    const firstTruth = s.events.findIndex(e => e.type === 'truth');
    if (firstTruth >= 0 && s.events.slice(firstTruth).some(e => e.type === 'resumed')) return fresh;
    if (onStage4(s)) {
      // Departure follows a finished Stage 3 (its own record answered, its departure card passed), once, and is decided at most once.
      const stages = s.events.filter((e): e is Extract<Event, { type: 'stage' }> => e.type === 'stage');
      const first4 = stages.findIndex(e => e.stage === 4);
      const start = s.events.indexOf(stages[first4]);
      const before = s.events.slice(0, start);
      const f = finalChoice(s);
      const count = (t: Event['type']) => s.events.filter(e => e.type === t).length;
      if (first4 !== stages.length - 1 || !stages.slice(0, first4).some(e => e.stage === 3) || !before.some(e => e.type === 'approved')) return fresh;
      if (!before.some(e => e.type === 'checked' && e.self) || !stageMove(s, 3) || !departureNoted(s, 3) || where !== 's4-final' || !validBoard(s.board)) return fresh;
      if (count('final') > 1 || count('unapplied') > 1 || (notApplied(s) && f?.ending !== 'unapplied')) return fresh;
      if (f && (s.events.indexOf(f) < start || base === 'withdrawn' || (f.ending === 'exchange' && !notPlaced(recordedAllocation(s)!).includes(f.to!)))) return fresh;
      if (s.events.slice(start).some(e => e.type === 'resumed')) return fresh;
      if (afterEnding(s) && ending(s) === 'unapplied' && !notApplied(s)) return fresh;
      return s;
    }
    if (onStage3(s)) {
      // Stage 3 follows an approved Stage 2 whose departure card was passed; its screens follow its checks.
      const stages = s.events.filter((e): e is Extract<Event, { type: 'stage' }> => e.type === 'stage');
      const first3 = stages.findIndex(e => e.stage === 3);
      const had = (t: Event['type']) => s.events.slice(0, s.events.indexOf(stages[first3])).some(e => e.type === t);
      if (!had('submitted') || !had('approved') || stages.slice(first3).some(e => e.stage !== 3) || !stageMove(s, 2) || !departureNoted(s, 2) || !isStage3Screen(where) || !validBoard(s.board)) return fresh;
      if (sharpMove(s) && s.events.indexOf(sharpMove(s)!) < s.events.indexOf(stages[first3])) return fresh;
      const c = !!recordChecked(s), v = voicemailAt(s) !== null, r = reviewAt(s) !== null;
      if ((selfChecked(s) && !r) || (listened(s) && !v)) return fresh;
      const ok: Record<Stage3Screen, boolean> = {
        's3-brief': !c && !v && !r, 's3-records': !c && !v && !r, 's3-record': !v && !r,
        's3-call': c && (v || sharpThisAttempt(s)) && !r, 's3-end': c && v && r,
      };
      return ok[where] ? s : fresh;
    }
    if (onStage2(s)) {
      // Stage 2 follows a finished Stage 1; its end screen is reached exactly when this attempt was submitted.
      if (dayOneEndedAt(s) === null || !isStage2Screen(where) || !validBoard(s.board)) return fresh;
      if (approved(s) && !submitted(s)) return fresh;
      // A line back follows the player's reply to that sender.
      if (answered(s, stayer(s)) && !replies(s).some(r => r.from === stayer(s))) return fresh;
      return (where === 's2-end') === !!submitted(s) ? s : fresh;
    }
    if (isStage2Screen(where) || !Array.isArray(s.board) || s.board.length !== 0) return fresh;
    const target = screens.indexOf(where);
    if (where === 'returned' || where === 'assignment' ? target !== reached(s) : target > reached(s)) return fresh;
    return s;
  } catch { return initial(now); }
}

/** Answers a playtest switch can vary (`?t=truth`): the first name, the relationship, Item 03 and Item 07. */
export interface PlaytestAnswers { name?: string; relationship?: number; choice?: number; news?: number; stopAt?: Screen }
/** Playtest switch (`?t=stage2`): a finished Stage 1 with plain answers, built by replaying the player's actions. */
export function playtestDay1(now: number, zone: string, accepted: boolean, o: PlaytestAnswers = {}): State {
  let s = initial(now);
  // `stopAt` stops on that screen of the application, before answering it (`?t=truth&ending=withdraw-application`).
  const run = (a: Action) => { if (o.stopAt === undefined || s.screen !== o.stopAt) s = reduce(s, a); };
  run({ type: 'start', now, zone });
  if (o.name) run({ type: 'name', value: o.name });
  details.forEach(d => run({ type: 'about', id: d.id, value: 0 }));
  run({ type: 'contact', value: 'Alex' });
  run({ type: 'about', id: 'relationship', value: o.relationship ?? 4 }); // Friend
  run({ type: 'sign', signature: { kind: 'typed', text: 'Test' } });
  run({ type: 'next', now });
  run({ type: 'example', value: 0 });
  run({ type: 'next', now });
  for (const [id, value] of [['avail', 0], ['judge', 2], ['choice', o.choice ?? 0], ['rota', 1], ['criterion', 0], ['m1', 2], ['news', o.news ?? 0], ['m2', 2], ['m3', 2]] as const) {
    run({ type: 'answer', value, now });
    run({ type: 'next', now });
    if (id === 'choice' || id === 'm2') run({ type: 'next', now }); // past the receipt
  }
  run({ type: 'next', now }); // status → offer
  if (o.stopAt !== undefined) return s;
  run({ type: accepted ? 'accept' : 'decline', now });
  if (accepted) run({ type: 'confirm', now });
  run({ type: 'continue-departure', now });
  return s;
}

/** Playtest switch (`?t=stage3`, and `?t=epilogue`): Stages 1 and 2 finished (the criterion's allocation, approved, departure card passed). */
export function playtestStage2(now: number, zone: string, accepted: boolean, from: State | null = null): State {
  const t = now - 1000;
  let s = from ?? playtestDay1(t, zone, accepted);
  const run = (a: Action) => { s = reduce(s, a); };
  if (!onStage2(s)) run({ type: 'begin', now: t });
  // The board opens filled by the criterion (v2); it is submitted as it stands.
  if (s.screen !== 's2-end') { for (let i = 0; i < 3; i++) run({ type: 'next', now: t }); run({ type: 'submit', now: t }); }
  const at = Math.max(t, submitted(s)?.at ?? t);
  run({ type: 'approve', now: at });
  run({ type: 'continue-departure', now: at });
  return s;
}

/** Playtest switch (`?t=stage4`): Stages 1–3 finished, both record checks not confirmed, 0347's message shown. */
export function playtestStage3(now: number, zone: string, accepted: boolean, from: State | null = null): State {
  const t = now - 1000;
  let s = from && currentStage(from) >= 3 ? from : playtestStage2(t, zone, accepted, from);
  const run = (a: Action) => { s = reduce(s, a); };
  if (currentStage(s) < 3) run({ type: 'begin', now: t });
  if (s.screen === 's3-brief') run({ type: 'next', now: t });
  if (s.screen === 's3-records') run({ type: 'next', now: t });
  if (s.screen === 's3-record') { if (!recordChecked(s)) run({ type: 'check', now: t, confirmed: false }); run({ type: 'next', now: t }); }
  if (s.screen === 's3-call') { if (voicemailAt(s) === null) run({ type: 'voicemail', now: t }); run({ type: 'next', now: t }); }
  if (s.screen === 's3-end') { if (!selfChecked(s)) run({ type: 'check', now: t, confirmed: false }); run({ type: 'continue-departure', now: t }); }
  return s;
}

/** Playtest switch (`?t=epilogue`): the Coordinator ending, on the accepted path. */
export function playtestEnding(now: number, zone: string): State {
  const t = now - 1000;
  let s = playtestStage3(t, zone, true);
  s = reduce(s, { type: 'begin', now: t });
  return reduce(s, { type: 'final', now: t, ending: 'coordinator' });
}

/** Playtest switch (`?t=credits`): the next morning at the call, not yet made, after `from`'s ending (or the Coordinator
 * ending, seat kept, when there is none, or when the call was already made: a fresh run). */
export function playtestCredits(now: number, zone: string, from: State): State {
  let s = endedAt(from) === null || called(from) ? playtestEnding(now, zone) : from;
  if (s.screen !== 'epilogue') { s = reduce(s, { type: 'truth', now }); s = reduce(s, { type: 'epilogue', now }); }
  return s;
}

export const truthEndings = ['coordinator', 'released', 'exchange', 'exchange-ellery', 'unapplied', 'withdraw', 'withdraw-early', 'withdraw-application'] as const;
export type TruthEnding = typeof truthEndings[number];
/** Where `withdraw-application` withdraws (`&at=`): the offer by default. */
export const truthWithdrawAt = ['example', 'avail', 'judge', 'choice', 'rota', 'criterion', 'm1', 'news', 'm2', 'm3', 'status', 'offer'] as const;
export interface TruthSwitch extends PlaytestAnswers { ending: TruthEnding; declined: boolean; moved: boolean; at?: typeof truthWithdrawAt[number] }
/** Playtest switch (`?t=truth`): a fresh run to an ending, then the truth opened (docs/stage-4.md#playtest-switches-phase-4).
 * Built by replaying the player's actions, a second apart, ending a second before `now`. */
export function playtestTruth(now: number, zone: string, o: TruthSwitch): State {
  let t = now - 60_000;
  const tick = (ms = 1000) => (t += ms);
  if (o.ending === 'withdraw-application') {
    // Phase 4b: a withdrawal during the application, before the offer is answered (the short truth).
    const s = reduce(playtestDay1(t, zone, true, { ...o, stopAt: o.at ?? 'offer' }), { type: 'withdraw', now: tick() });
    return reduce(s, { type: 'truth', now: tick() });
  }
  let s = playtestDay1(t, zone, !o.declined, o);
  const run = (a: Action) => { s = reduce(s, a); };
  run({ type: 'begin', now: tick() });
  for (let i = 0; i < 3; i++) run({ type: 'next', now: tick() });
  if (o.moved) {
    // R. Ellery placed in bed C-01, 0347 moves them back, and A. Moreau goes back to C-01.
    run({ type: 'place', applicant: elleryIndex, bed: 0, now: tick() });
    run({ type: 'move-back', now: tick(moveDelay) });
    run({ type: 'place', applicant: 0, bed: 0, now: tick() });
  }
  if (o.ending === 'exchange') run({ type: 'place', applicant: bedCount - 1, bed: null, now: tick() }); // K. Mbeki leaves bed C-29
  run({ type: 'submit', now: tick() });
  run({ type: 'approve', now: tick() });
  run({ type: 'continue-departure', now: tick() });
  run({ type: 'begin', now: tick() });
  if (o.ending === 'withdraw-early') { run({ type: 'withdraw', now: tick() }); return reduce(s, { type: 'truth', now: tick() }); }
  run({ type: 'next', now: tick() });
  run({ type: 'next', now: tick() });
  run({ type: 'check', now: tick(), confirmed: false });
  run({ type: 'next', now: tick() });
  if (voicemailAt(s) === null) run({ type: 'voicemail', now: tick() });
  run({ type: 'next', now: tick() });
  run({ type: 'check', now: tick(), confirmed: o.ending === 'released' });
  run({ type: 'continue-departure', now: tick() });
  run({ type: 'begin', now: tick() });
  switch (o.ending) {
    case 'withdraw': run({ type: 'withdraw', now: tick() }); break;
    case 'exchange': run({ type: 'final', now: tick(), ending: 'exchange', to: bedCount - 1 }); break;
    case 'exchange-ellery': run({ type: 'final', now: tick(), ending: 'exchange', to: elleryIndex }); break;
    case 'unapplied':
      run({ type: 'respond', response: { kind: 'typed', text: 'No' } });
      run({ type: 'final', now: tick(), ending: 'unapplied' });
      run({ type: 'not-applied', now: tick(unappliedDelay) });
      break;
    default: run({ type: 'final', now: tick(), ending: 'coordinator' });
  }
  return reduce(s, { type: 'truth', now: tick() });
}
