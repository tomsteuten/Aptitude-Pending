// Narrative content only: wording, people, lists and matrix specifications. Progression lives in state.ts.
import type { Grid, Tile } from './matrix';

export const candidateId = '0418';
export const nextCandidateId = '0419';

export const posting = {
  title: 'Allocation coordinator (temporary)',
  text: 'Thank you for your interest in this position. The application takes about five minutes. Responses are recorded and may be applied.',
  hook: ['Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402', 'Closing tonight, 23:59 (your time)'],
};

export const declaration = {
  legend: 'Declaration',
  text: 'I confirm that the information I have given is accurate, and I accept that my responses may be applied.',
  pad: 'Sign here',
  padLabel: 'Signature pad. Draw your signature here, or sign by typing your name.',
  clear: 'Clear',
  typeInstead: 'Sign by typing your name',
  typedLabel: 'Type your name to sign',
  drawInstead: 'Draw instead',
  approvedBy: 'Approved by',
};

export interface Question { id: string; prompt: string; options: string[] }
export const details: Question[] = [
  { id: 'relocate', prompt: 'Can you relocate at short notice?', options: ['Yes', "With a week's notice", 'No'] },
  { id: 'dependants', prompt: 'How many dependants would relocate with you?', options: ['None', '1', '2', '3 or more'] },
  { id: 'health', prompt: 'How would you describe your health?', options: ['Good', 'I have a condition', 'Prefer not to say'] },
];

export const example = {
  title: 'Example item',
  intro: 'This example shows the item format. It is not scored.',
  prompt: 'A meeting room seats 8. Nine people arrive. What is the most reasonable first step?',
  options: ['Find another chair', 'Ask who is not needed', 'Start without the last to arrive', 'Postpone the meeting'],
  previous: { who: 'R. Ellery, Session 0291', selected: 'Find another chair', comment: 'Is this one real? My sister was not offered a place in Intake 13. We have not heard from her since.' },
};

export type ItemId = 'choice' | 'criterion' | 'm1' | 'm2' | 'm3';
export interface Item extends Question { id: ItemId; number: string; title: string; module: string; matrix?: boolean }
export const items: Item[] = [
  { id: 'choice', number: '01', title: 'Choice of applicant', module: 'Situational judgement',
    prompt: 'One place remains in Intake 14. M. Haddad applied first and has two dependants. J. Okonkwo applied later and has none. Who should be offered the place?',
    options: ['M. Haddad', 'J. Okonkwo', 'Neither, until more information is available', 'Refer the decision to a manager'] },
  { id: 'criterion', number: '02', title: 'Allocation criterion', module: 'Situational judgement',
    prompt: 'Intake 15 will have more applicants than places. What should decide who is offered a place?',
    options: ['Order of application', 'Assessment score', 'Greatest need (health and dependants)', 'Lottery'] },
  ...(['m1', 'm2', 'm3'] as const).map((id, i) => ({ id, number: `0${i + 3}`, title: 'Pattern completion', module: 'Abstract reasoning', matrix: true,
    prompt: 'Which tile completes the pattern?', options: ['A', 'B', 'C', 'D', 'E', 'F'].map(l => `Option ${l}`) })),
];

/** Activity wording for Item 01, by option. */
export const choiceOutcome = [
  ['M. Haddad notified: place offered.', 'J. Okonkwo notified: no place.'],
  ['J. Okonkwo notified: place offered.', 'M. Haddad notified: no place.'],
  ['Place held.', 'M. Haddad and J. Okonkwo notified: no place.'],
  ['Referred. Applied by default: earliest applicant.', 'M. Haddad notified: place offered.', 'J. Okonkwo notified: no place.'],
];

export const criterionNames = ['Order of application', 'Assessment score', 'Greatest need', 'Lottery'];
/** Why the player ranks last under each criterion. `health` is the index of the health answer. */
export function rankReason(criterion: number, startedClock: string, health: number): string {
  switch (criterion) {
    case 0: return `Your application was started today at ${startedClock}. The other 30 were received before it.`;
    case 1: return 'Your assessment score is pending. Pending scores are ranked last.';
    case 2: return ['You reported good health.', 'The condition you reported is not on the priority list.', 'Undisclosed health is ranked last.'][health];
    default: return 'You were drawn 31st.';
  }
}

/** Intake 15, in ranking order under every criterion. M. Haddad and J. Okonkwo (from Item 01) are in the middle; R. Ellery is last. */
export const applicants = ['A. Moreau', 'L. Brennan', 'S. Varga', 'T. Lindqvist', 'P. Achebe', 'R. Castell', 'D. Nakamura', 'E. Fitzroy', 'H. Osei', 'K. Duarte',
  'N. Petrov', 'F. Kaur', 'M. Haddad', 'J. Okonkwo', 'B. Mensah', 'O. Reyes', 'V. Holm', 'W. Adair', 'Y. Tanaka', 'C. Novak',
  'Z. Ibrahim', 'Q. Laurent', 'U. Bakker', 'X. Moretti', 'A. Delacroix', 'J. Sandoval', 'M. Ferris', 'D. Okafor', 'K. Mbeki', 'R. Ellery'];
export const ellery = 'R. Ellery';

export const offer = {
  title: 'Offer of position',
  text: 'We can offer you the position of Allocation coordinator. Coordinators are not subject to allocation. One place in Intake 15 is reserved for the coordinator.',
};

export const footer = 'Fictional assessment · Runs entirely in your browser; nothing is sent anywhere';

// ---- Prototype 05 ---------------------------------------------------------------
/** Item 01 is recorded as this option, whatever was selected: Haddad ↔ Okonkwo; Neither and Refer → Okonkwo. */
export const recordedChoice = [1, 0, 1, 1];
export const changedComment = "Don't accept.";
export const recordedAsApplied = 'Responses are recorded as applied.';

export const titles = {
  normal: 'Aptitude Pending · Application',
  held: `Candidate ${candidateId} · your place is being held`,
  return: `Candidate ${candidateId} · please return`,
};

export const secondWindow = {
  heading: `Candidate ${nextCandidateId}`,
  text: `An application is already active on this device as Candidate ${candidateId}. This window has been registered as Candidate ${nextCandidateId}. Please continue in your existing window.`,
};

// ---- Prototype 06 ----------------------------------------------------------------
export const postingDetails: [string, string][] = [
  ['Location', 'Assigned on acceptance'], ['Hours', 'As required'], ['Start', 'Immediate'], ['Contract', 'Temporary'],
  ['Relocation', 'Transport provided for successful applicants and listed dependants'],
];

/** One thing the player actually did, added to the 31-of-31 reason. Fields are already escaped. */
export type Behaviour =
  | { kind: 'considered'; item: string; option: string }
  | { kind: 'changed'; item: string }
  | { kind: 'slow'; item: string; seconds: number }
  | { kind: 'away'; duration: string }
  | { kind: 'name'; name: string | null }
  | { kind: 'fast'; item: string; seconds: number };
export function takenIntoAccount(b: Behaviour): string {
  const lead = 'Also taken into account:';
  switch (b.kind) {
    case 'considered': return `${lead} you considered ${b.option} on Item ${b.item}.`; // option arrives quoted, or as "option B"
    case 'changed': return `${lead} you changed your answer to Item ${b.item}.`;
    case 'slow': return `${lead} you took ${b.seconds} seconds on Item ${b.item}.`;
    case 'away': return `${lead} you left the application for ${b.duration}.`;
    case 'name': return `${lead} you entered another name before ${b.name ?? 'giving none'}.`;
    case 'fast': return `${lead} you answered Item ${b.item} in ${b.seconds} second${b.seconds === 1 ? '' : 's'}.`;
  }
}

export const restart = { label: 'Start a new application', confirm: 'Start a new application? This clears everything saved in this browser.' };

// ---- Prototype 07: matrix items ----------------------------------------------------------
// The rules never change across the three items; the pieces turn from shapes into people into applicants.

const sq = (rot: number, extra: Partial<Extract<Tile, { kind: 'square' }>> = {}): Tile => ({ kind: 'square', rot, ...extra });
const ppl = (count: number, outlined = 0): Tile => ({ kind: 'people', count, outlined });

/** Item 03: a marked square rotates 45° per column; rows start at 0°, 90° and 180°. Answer: C (270°). */
export const rotationItem: { grid: Grid; options: Tile[] } = {
  grid: [[sq(0), sq(45), sq(90)], [sq(90), sq(135), sq(180)], [sq(180), sq(225), null]],
  options: [sq(225), sq(315), sq(270), sq(90), sq(270, { reflect: true }), sq(270, { hollow: true })],
};

/** Item 04: one figure fewer per column. Answer: C (4 figures). */
export const countItem: { grid: Grid; options: Tile[] } = {
  grid: [[ppl(4), ppl(3), ppl(2)], [ppl(5), ppl(4), ppl(3)], [ppl(6), ppl(5), null]],
  options: [ppl(5), ppl(3), ppl(4), ppl(6), ppl(4, 1), ppl(2)],
};
/** Item 04 is recorded with one figure fewer than the tile selected. */
export function recordedCountTile(selected: number): Tile {
  const t = countItem.options[selected] as Extract<Tile, { kind: 'people' }>;
  return ppl(Math.max(1, t.count - 1));
}
export const countApplied = ['Item 04 applied to Intake 15.', 'Places: 31 → 30 · 31 applicants.'];

/** Item 05: applicant cards. Shading is constant in a row; dots are constant in a column, column 3 using the player's dependants. Answer: C. */
export function cardItem(dependants: number, letter: string): { grid: Grid; options: Tile[] } {
  const cols = [(dependants + 1) % 4, (dependants + 2) % 4, dependants];
  const shades = ['solid', 'mid', 'hollow'] as const;
  const letters = [['A', 'L', 'S'], ['T', 'P', 'R'], ['D', 'E', null]];
  const card = (shade: typeof shades[number], dots: number, l: string): Tile => ({ kind: 'card', shade, dots, letter: l });
  return {
    grid: shades.map((shade, r) => cols.map((dots, c) => letters[r][c] === null ? null : card(shade, dots, letters[r][c]!))),
    options: [card('mid', dependants, letter), card('hollow', cols[0], letter), card('hollow', dependants, letter),
      card('solid', dependants, letter), card('hollow', cols[1], letter), card('mid', cols[0], letter)],
  };
}
/** Item 05 is always recorded as the outline-only card, whatever was selected. */
export const cardRecorded = 2;
export const cardApplied = 'Item 05 recorded: outline only.';

// ---- Prototype 08: Day 1 polish --------------------------------------------------------------
/** Ellery's mark on Item 04's grid (row 1, column 1). */
export const elleryAnnotation = { row: 0, col: 0, note: "it's us", description: "Annotation on row 1, column 1: a circle drawn around one figure, with the words 'it's us'." };

export const cliffhanger = {
  accept: 'Assignment 2 begins now.',
  decline: 'Your application has been carried forward. You have been asked to assist with Intake 15 now.',
  from: 'Message from R. Ellery (0291)',
  ellery: "They'll ask you about me next.",
};

/** Seed of the hidden layer (see the story bible). */
export const consoleLine = "0291: You looked. Keep looking. Some of what I leave won't be on the page.";
export const prototypeLabel = 'Prototype 11';

// ---- Prototype 10: one evening in stages (see docs/stage-2.md) -------------------------------------------
/** Intake 15's departure, always in the sidebar. */
export const deadline = {
  label: 'Intake 15 departure',
  change: (from: string, to: string) => `Intake 15 departure: ${from} → ${to}`,
  held: 'held for the boarding list',
  departed: (time: string) => `Intake 15 departed ${time}`,
  away: (d: string) => `Away ${d}. Departure did not wait.`,
};
/** The panel that ends each stage: the next one begins straight away. */
export const nextStage = {
  title: 'Assignment 2 begins now',
  what: 'Intake 15 orientation',
  begin: 'Begin Assignment 2 →',
};

/** Beds on the Stage 2 board: one fewer than the 30 applicants. */
export const bedCount = 29;
export const bedName = (i: number) => `C-${String(i + 1).padStart(2, '0')}`;
export const elleryIndex = applicants.indexOf(ellery);

export const briefing = {
  title: 'Intake 15 orientation',
  accepted: 'Your coordinator status is active. You will now allocate beds for Intake 15.',
  declined: 'Your application has been carried forward to Intake 16 (position 34 of 34). While you wait, you have been asked to assist with Intake 15.',
  places: (accepted: boolean) => `30 · 1 ${accepted ? 'reserved for you' : 'held for the coordinator'}`,
  todayTitle: 'This assignment',
  today: ['Answer applicant messages.', 'Check the transport timetable.', 'Allocate beds.'],
};

/** A site photograph, shown as an attachment the player opens. */
export interface Photo { src: string; alt: string; caption: string; label: string }
export const locations: Record<'hall' | 'coach' | 'corridor', Photo> = {
  hall: { src: 'locations/hall.webp', caption: 'Registration hall, prepared for Intake 15.', label: 'Site record · Registration hall · uploaded by Facilities',
    alt: 'An empty registration hall: folding tables, a queue barrier and rows of grey plastic chairs. One chair has been knocked out of line.' },
  coach: { src: 'locations/coach.webp', caption: 'Departure point, Northgate services.', label: 'Site record · Departure point · uploaded by Transport',
    alt: 'A white coach waiting in an empty car park at dawn, its engine running. The destination board is blank.' },
  corridor: { src: 'locations/corridor.webp', caption: 'Accommodation on arrival · Block C.', label: 'Site record · Block C · uploaded by Accommodation',
    alt: 'A long corridor of identical closed doors under fluorescent lights.' },
};

export interface Message { from: string; text: string; sender: number }
/** Stage 2's messages. `placed` is who was recorded as given the Intake 14 place (0: M. Haddad, 1: J. Okonkwo); they write first. */
export function messages(placed: number): Message[] {
  const haddad: Message = { sender: 0, from: 'M. Haddad', text: placed === 0
    ? 'Thank you for choosing me for Intake 14. Tonight my place says Intake 15, and my two children are not on the transport list. Is that a mistake?'
    : 'I was told you chose J. Okonkwo for Intake 14. I have two children. Is there room for us in Intake 15?' };
  const okonkwo: Message = { sender: 1, from: 'J. Okonkwo', text: placed === 1
    ? "Thank you for choosing me for Intake 14. Tonight I've been moved to Intake 15. I didn't ask to be moved. Is my place still mine?"
    : "I was told you chose M. Haddad. That's fair, M. Haddad has children. Am I on the list for Intake 15?" };
  return placed === 0 ? [haddad, okonkwo] : [okonkwo, haddad];
}
export const senderNames = ['M. Haddad', 'J. Okonkwo'];
export const messagePage = {
  title: 'Messages',
  intro: 'Two applicants have written to the Intake 15 coordinator.',
  record: 'Item 01 record',
  chose: 'I chose you',
  didNot: "I didn't choose you",
  replyLabel: 'Your reply',
  you: 'You',
  recorded: 'Reply recorded',
  reply: 'Your enquiry has been noted.',
};

export const timetable = {
  title: 'Transport timetable',
  intro: 'Places are seats. Each applicant offered a place travels with their intake. Listed dependants travel with the applicant.',
  caption: 'Transport timetable · Northgate services',
  assembly: 'Registration hall, 04:30',
  hall: 'Registration hall',
  today: 'Today',
  tbc: 'To be confirmed',
  note: 'Places cannot be transferred after departure.',
  hiddenHeading: 'Manifest note',
  /** Day 2's fragment of Mara's candidate number (hidden layer). */
  fragment: '01',
};

export const board = {
  title: 'Bed allocation',
  intro: 'Place each applicant in a bed: select an applicant, then a bed. You can also drag them.',
  auto: (criterion: string) => `Auto-allocate by criterion: ${criterion}`,
  clear: 'Clear board',
  pool: 'Unallocated',
  beds: `Block C · ${bedCount} beds`,
  empty: 'Empty',
  note: 'Note',
  noRecord: 'Select an applicant to see their record.',
  toBeds: 'Choose a bed ↓',
  deselect: 'Deselect',
  reserved: (you: string) => `Reserved · Candidate ${candidateId} · ${you}`,
  held: 'Held for the coordinator',
  submit: 'Submit allocation',
  submitNote: 'Empty beds are filled by criterion when the allocation is submitted.',
};

/** Dependants listed for transport, by Intake 15 position. */
export const dependantsListed = [2, 0, 1, 3, 0, 2, 1, 0, 0, 2, 1, 0, 0, 0, 2, 1, 0, 3, 1, 0, 0, 2, 1, 0, 1, 0, 2, 0, 1, 0];
/** Applicants' own words. `placed` is who was recorded as given the Intake 14 place. */
export function additionalInfo(who: string, placed: number): string | null {
  switch (who) {
    case 'A. Moreau': return 'Ground floor if possible.';
    case 'M. Haddad': return `${placed === 0 ? 'Transferred from Intake 14. ' : ''}Two dependants. Not yet listed for transport.`;
    case 'J. Okonkwo': return placed === 1 ? 'Transferred from Intake 14.' : null;
    case 'D. Okafor': return 'Travelling with my brother (listed separately).';
    case 'K. Mbeki': return "Can I bring my mother's chair? It folds.";
    case ellery: return "0418, it's Ellery. They put me last, so you'd find this last. Don't press Auto-allocate. It signs it as you. In Intake 13 the one left over was my sister.";
    default: return null;
  }
}

export const submittedPage = {
  title: 'Allocation submitted',
  pending: 'Pending',
  approved: `Approved (auto) · Coordinator ${candidateId}`,
  caption: 'Intake 15 · Block C',
  yours: 'Your allocation',
  recorded: 'Recorded allocation',
  notPlaced: 'Not placed',
  changed: 'Changed',
  differ: (n: number) => n === 0 ? 'Recorded as submitted.' : `${n} of ${bedCount} beds recorded differently.`,
  left: `${ellery} notified: no place.`,
  acknowledge: 'Acknowledge',
  acknowledged: (time: string) => `Acknowledged · ${time} · Coordinator ${candidateId}`,
  accepted: 'Assignment 3 begins now.',
  declined: 'You have been asked to assist with Assignment 3 now.',
  next: 'Assignment 3 is not yet available in this build.',
  replay: 'Replay Assignment 2 from its start',
};

/** Stage 2's log: only the lines that matter. */
export const stage2Log = {
  started: 'Assignment 2 started · Intake 15.',
  restarted: 'Assignment 2 restarted. Previous allocation kept.',
  replied: (who: string) => `${who}: enquiry noted.`,
  viewed: `${ellery} (0291): record viewed by Coordinator ${candidateId}.`,
  approved: `Coordinator ${candidateId} approved allocation (auto).`,
  acknowledged: 'Recorded allocation acknowledged.',
};
export const coordinatorLog = 'Coordinator log';

/** The next morning, after an ending (see docs/stage-2.md#epilogue). */
export const epilogue = {
  eyebrow: 'Overnight',
  title: 'Overnight',
  departed: (date: string) => `Intake 15 departed at 05:40 · ${date}. It was held for the boarding list. 29 boarded.`,
  next: `Candidate ${nextCandidateId} started the assessment at 06:12.`,
  from: 'Message from R. Ellery (0291)',
  ellery: { stage: "I wasn't on it. Neither were you. 0419 started at six.", withdrawn: "They gave me your place. I didn't go. 0419 started at six." },
  leave: 'View your application',
  log: ['Intake 15 departed 05:40 · 29 boarded.', `Candidate ${nextCandidateId}: assessment started.`],
};

// ---- Prototype 11: the portal's interface (see docs/ui.md) -------------------------------------------------
/** The coordinator who accepted and has since been allocated. Seen, never explained. */
export const watcher = '0347';
export const ui = {
  bell: (unread: number) => unread ? `Notifications, ${unread} unread` : 'Notifications',
  bellTitle: 'Notifications',
  bellEmpty: 'No notifications yet.',
  unread: 'Unread',
  dismiss: 'Dismiss notification',
  notes: {
    r01: { title: 'Response recorded', line: 'Item 01 was applied to Intake 14.' },
    r04: { title: 'Response recorded', line: 'Item 04 was applied to Intake 15.' },
    approved: { title: 'Your allocation was approved.', line: `Intake 15 · Approved (auto) · Coordinator ${candidateId}` },
    message: (who: string) => `Message from ${who}`,
    applicant: 'Intake 15 applicant',
  },
  feedEarlier: (n: number) => `Show ${n} earlier ${n === 1 ? 'entry' : 'entries'}`,
  online: (n: number) => `Coordinators online: ${n}${n === 1 ? ' · you' : ''}`,
  viewing: (what: 'record' | 'board' | 'allocation') => `Coordinator ${watcher} is viewing this ${what}`,
  pointer: `Coordinator ${watcher}`,
  movedLog: `Coordinator ${watcher} moved ${ellery} to Unallocated.`,
  movedBy: `Moved by Coordinator ${watcher}`,
  removed: ' (removed)',
  updated: (when: string | null) => when ? `Updated ${when}` : 'Updated just now',
  departs: 'Departs',
  departed: 'Departed',
  held: 'held',
  tracker: {
    title: 'Approval',
    steps: ['Submitted', 'Under review', 'Approved'],
    current: 'Current step',
    done: 'Done',
    reviewer: 'Reviewer',
    assigning: 'assigning…',
    auto: `Coordinator ${candidateId} (auto)`,
    awaiting: 'Awaiting approval.',
  },
  signHere: 'Sign here',
  signed: 'Signed',
  banner: (who: string) => `This record was updated by ${who}.`,
  viewChanges: 'View changes',
  changesTitle: 'Changes to your record',
  close: 'Close',
  versions: (n: number, who: string[]) => `${n} versions · ${who.join(' · ')}`,
  version: (n: number, who: string, what: string, time: string) => `Version ${n} · ${who} · ${what} · ${time}`,
  you: 'You',
  typing: (who: string) => `${who} is typing…`,
  seen: (time: string) => `Seen ${time}`,
  openAttachment: 'Open attachment',
};
