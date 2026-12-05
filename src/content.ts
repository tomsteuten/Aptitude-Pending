// Narrative content only: wording, people, lists and matrix specifications. Progression lives in state.ts.
import type { Grid, Tile } from './matrix';

export const candidateId = '0418';
export const nextCandidateId = '0419';

export const posting = {
  title: 'Allocation coordinator (temporary)',
  text: 'Thank you for your interest in this position. The application takes about eight minutes; if you are appointed, the role starts straight after. Responses are recorded and may be applied.',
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

export type ItemId = 'avail' | 'judge' | 'choice' | 'rota' | 'criterion' | 'm1' | 'style' | 'm2' | 'm3';
export interface Item extends Question { id: ItemId; number: string; title: string; module: string; matrix?: boolean; ordinary?: boolean }
const matrixItem = (id: 'm1' | 'm2' | 'm3', number: string): Item => ({ id, number, title: 'Pattern completion', module: 'Abstract reasoning', matrix: true,
  prompt: 'Which tile completes the pattern?', options: ['A', 'B', 'C', 'D', 'E', 'F'].map(l => `Option ${l}`) });
/** Nine items (prototype 12): four ordinary ones before and between the items that allocate people. */
export const items: Item[] = [
  { id: 'avail', number: '01', title: 'Availability', module: 'General', ordinary: true,
    prompt: 'If offered the position, when could you start?',
    options: ['Immediately', 'Within a week', 'Within a month', "I'm not sure yet"] },
  { id: 'judge', number: '02', title: 'Workplace judgement', module: 'Situational judgement', ordinary: true,
    prompt: 'A colleague tells you they will miss a deadline that your own work depends on. What is the most appropriate first step?',
    options: ['Offer to help with their work', 'Tell your manager', 'Agree a new deadline with them', 'Adjust your own plan'] },
  { id: 'choice', number: '03', title: 'Choice of applicant', module: 'Situational judgement',
    prompt: 'One place remains in Intake 14. M. Haddad applied first and has two dependants. J. Okonkwo applied later and has none. Who should be offered the place?',
    options: ['M. Haddad', 'J. Okonkwo', 'Neither, until more information is available', 'Refer the decision to a manager'] },
  { id: 'rota', number: '04', title: 'Shift rota', module: 'Numerical reasoning', ordinary: true,
    prompt: 'A team covers 12 shifts a week between 4 people, sharing them equally. One person leaves and is not replaced. How many shifts does each remaining person now cover?',
    options: ['3', '4', '6', '12'] },
  { id: 'criterion', number: '05', title: 'Allocation criterion', module: 'Situational judgement',
    prompt: 'Intake 15 will have more applicants than places. What should decide who is offered a place?',
    options: ['Order of application', 'Assessment score', 'Greatest need (health and dependants)', 'Lottery'] },
  matrixItem('m1', '06'),
  { id: 'style', number: '07', title: 'Working style', module: 'General', ordinary: true,
    prompt: 'Which best describes how you prefer to make decisions at work?',
    options: ['By clear rules I can follow', 'Case by case, using my judgement', 'Agreed with the team', 'Left to someone more senior'] },
  matrixItem('m2', '08'),
  matrixItem('m3', '09'),
];
export const itemCount = items.length;
/** The ordinary items' log line, and the one ordinary answer that leaves the form (when the criterion is applied). */
export const recordedLine = (number: string) => `Item ${number} recorded.`;
export const availabilityShared = 'Availability (Item 01) shared with Transport.';

/** Activity wording for Item 03, by option. */
export const choiceOutcome = [
  ['M. Haddad notified: place offered.', 'J. Okonkwo notified: no place.'],
  ['J. Okonkwo notified: place offered.', 'M. Haddad notified: no place.'],
  ['Place held.', 'M. Haddad and J. Okonkwo notified: no place.'],
  ['Referred. Applied by default: earliest applicant.', 'M. Haddad notified: place offered.', 'J. Okonkwo notified: no place.'],
];

export const criterionNames = ['Order of application', 'Assessment score', 'Greatest need', 'Lottery'];
/** At the top of Item 06: Item 05's result, on every screen size (prototype 21). */
export const criterionApplied = { title: 'Item 05 applied.', line: (name: string) => `Intake 15 criterion: ${name}.` };
/** Why the player ranks last under each criterion. `health` is the index of the health answer. */
export function rankReason(criterion: number, startedClock: string, health: number): string {
  switch (criterion) {
    case 0: return `Your application was started today at ${startedClock}. The other 30 were received before it.`;
    case 1: return 'Your assessment score is pending. Pending scores are ranked last.';
    case 2: return ['You reported good health.', 'The condition you reported is not on the priority list.', 'Undisclosed health is ranked last.'][health];
    default: return 'You were drawn 31st.';
  }
}

/** Intake 15, in ranking order under every criterion. M. Haddad and J. Okonkwo (from Item 03) are in the middle; R. Ellery is last. */
export const applicants = ['A. Moreau', 'L. Brennan', 'S. Varga', 'T. Lindqvist', 'P. Achebe', 'R. Castell', 'D. Nakamura', 'E. Fitzroy', 'H. Osei', 'K. Duarte',
  'N. Petrov', 'F. Kaur', 'M. Haddad', 'J. Okonkwo', 'B. Mensah', 'O. Reyes', 'V. Holm', 'W. Adair', 'Y. Tanaka', 'C. Novak',
  'Z. Ibrahim', 'Q. Laurent', 'U. Bakker', 'X. Moretti', 'A. Delacroix', 'J. Sandoval', 'M. Ferris', 'D. Okafor', 'K. Mbeki', 'R. Ellery'];
export const ellery = 'R. Ellery';

export const offer = {
  title: 'Offer of position',
  text: 'Candidates ranked last are offered this position. The position of Allocation coordinator is offered to you. Coordinators are not subject to allocation. One place in Intake 15 is reserved for the coordinator.',
  /** Phase 14 (from a Gemini sketch): the cost of accepting, named before the player chooses. */
  displaces: (who: string) => `Accepting takes that place from the 30 offered. ${who}, ranked 30th, would no longer be offered one.`,
};

// ---- Prototype 05 ---------------------------------------------------------------
/** Item 03 is recorded as this option, whatever was selected: Haddad ↔ Okonkwo; Neither and Refer → Okonkwo. */
export const recordedChoice = [1, 0, 1, 1];
export const changedComment = "Don't accept.";
export const recordedAsApplied = 'Responses are recorded as applied.';
/** Under Item 03's and Item 08's receipts (phase 14): the altered record is the Service's act, not a misclick. Named, not explained. */
export const recordedByService = 'Recorded by the Service, in your name.';

export const titles = {
  normal: 'Aptitude Pending · Application',
  held: `Candidate ${candidateId} · your place is being held`,
  return: `Candidate ${candidateId} · please return`,
};

export const secondWindow = {
  heading: `Candidate ${nextCandidateId}`,
  text: `An application is already active on this device as Candidate ${candidateId}. This window has been registered as Candidate ${nextCandidateId}. You can continue here or return to the other window.`,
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

/** Start a new application, confirmed on the page (prototype 23, Muse playtest; it was the browser's confirm()). */
export const restart = { label: 'Start a new application', confirm: 'Start a new application? This clears everything saved in this browser.', clear: 'Clear and start again', cancel: 'Cancel' };

// ---- Prototype 07: matrix items ----------------------------------------------------------
// The rules never change across the three items; the pieces turn from shapes into people into applicants.

const sq = (rot: number, extra: Partial<Extract<Tile, { kind: 'square' }>> = {}): Tile => ({ kind: 'square', rot, ...extra });
const ppl = (count: number, outlined = 0): Tile => ({ kind: 'people', count, outlined });

/** Item 06: a marked square rotates 45° per column; rows start at 0°, 90° and 180°. Answer: C (270°). */
export const rotationItem: { grid: Grid; options: Tile[] } = {
  grid: [[sq(0), sq(45), sq(90)], [sq(90), sq(135), sq(180)], [sq(180), sq(225), null]],
  options: [sq(225), sq(315), sq(270), sq(90), sq(270, { reflect: true }), sq(270, { hollow: true })],
};

/** Item 08: one figure fewer per column. Answer: C (4 figures). */
export const countItem: { grid: Grid; options: Tile[] } = {
  grid: [[ppl(4), ppl(3), ppl(2)], [ppl(5), ppl(4), ppl(3)], [ppl(6), ppl(5), null]],
  options: [ppl(5), ppl(3), ppl(4), ppl(6), ppl(4, 1), ppl(2)],
};
/** Item 08 is recorded with one figure fewer than the tile selected. */
export function recordedCountTile(selected: number): Tile {
  const t = countItem.options[selected] as Extract<Tile, { kind: 'people' }>;
  return ppl(Math.max(1, t.count - 1));
}
export const countApplied = ['Item 08 applied to Intake 15.', 'Places: 31 → 30 · 31 applicants.'];

/** Item 09: applicant cards. Shading is constant in a row; dots are constant in a column, column 3 using the player's dependants. Answer: C. */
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
/** Item 09 is always recorded as the outline-only card, whatever was selected. */
export const cardRecorded = 2;
export const cardApplied = 'Item 09 recorded: outline only.';

// ---- Prototype 08: Day 1 polish --------------------------------------------------------------
/** Ellery's mark on Item 08's grid (row 1, column 1). */
export const elleryAnnotation = { row: 0, col: 0, note: "it's us", description: "Annotation on row 1, column 1: a circle drawn around one figure, with the words 'it's us'." };

export const cliffhanger = {
  accept: 'Assignment 2 begins now.',
  decline: 'Your application has been carried forward. You have been asked to assist with Intake 15 now.',
  from: 'Message from R. Ellery (0291)',
  ellery: "They'll ask you about me next.",
  /** On the declined path (prototype 22): Ellery declined too. */
  elleryDeclined: "You said no. So did I. They'll ask you about me anyway.",
};

/** Seed of the hidden layer (see the story bible). */
export const consoleLine = '0291: You looked. Most don\'t. Read everything they put in front of you.';
export const prototypeLabel = 'Prototype 28';

// ---- Prototype 10: one evening in stages (see docs/stage-2.md) -------------------------------------------
/** Intake 15's departure, always in the header, labelled in words (see docs/ui.md#departure). */
export const deadline = {
  change: (from: string, to: string) => `Intake 15 departure: ${from} → ${to}`,
  held: 'held for the boarding list',
  away: (d: string) => `Away ${d}. Departure did not wait.`,
  /** The header pill, desktop and phone. */
  departs: 'Intake 15 coach departs',
  /** On a phone (phase 14): still labelled in words. */
  departsShort: 'Intake 15 departs',
  departed: 'Intake 15 departed',
  departedShort: 'Intake 15 departed',
  /** Once the player has confirmed the final allocation (phase 14): no longer held. */
  boarding: 'Intake 15 coach boarding',
  boardingShort: 'Intake 15 boarding',
  broughtForward: 'brought forward',
  heldShort: 'held',
  spoken: (time: string, from: string | null, held: boolean) => `Intake 15 coach departs ${time}${from ? `, brought forward from ${from}` : ''}${held ? ', held for the boarding list' : ''}.`,
  /** The card in the click path at the end of each stage. */
  movedTitle: "Intake 15's departure has been brought forward.",
  /** Under the times when the new departure has already passed (prototype 22). */
  passed: 'That time has passed. Intake 15 is held for the boarding list.',
  continue: 'Continue',
};
/** Each stage's briefing (from Stage 2) opens with what the player has already seen. */
export const recap = {
  first: 'Since your application',
  later: 'Since your last assignment',
  /** Stage 2's first line (prototype 22): whatever Stage 1 told Ellery, they are on the board. */
  noPlace: 'R. Ellery notified: no place. Listed again for your allocation.',
  offeredPlace: 'R. Ellery offered a place, then listed again for your allocation.',
  departure: (time: string) => `Intake 15 departure brought forward to ${time}.`,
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
export interface Photo { src: string; alt: string; caption: string; label: string; width?: number; height?: number }
export const locations: Record<'hall' | 'coach' | 'corridor' | 'hives', Photo> = {
  hall: { src: 'locations/hall.webp', caption: 'Registration hall, prepared for Intake 15.', label: 'Site record · Registration hall · uploaded by Facilities',
    alt: 'An empty registration hall: folding tables, a queue barrier and rows of grey plastic chairs. One chair has been knocked out of line.' },
  coach: { src: 'locations/coach.webp', caption: 'Departure point, Northgate services.', label: 'Site record · Departure point · uploaded by Transport',
    alt: 'A white coach waiting in an empty car park at dawn, its engine running. The destination board is blank.' },
  corridor: { src: 'locations/corridor.webp', caption: 'Accommodation on arrival · Block C.', label: 'Site record · Block C · uploaded by Accommodation',
    alt: 'A long corridor of identical closed doors under fluorescent lights.' },
  /** Stage 3's record check (prototype 23): the only attachment a person uploaded, shaped like a phone photo. */
  hives: { src: 'locations/hives.webp', caption: "Two hives on the allotment. Uploaded with Candidate 0291's application.", label: 'Supporting document · Photo · uploaded by R. Ellery (0291)',
    alt: 'Two weathered wooden beehives on an allotment in the evening, beside a row of runner beans. A folding chair and a watering can stand next to them. No one is in the picture.', width: 640, height: 480 },
};

export interface Message { from: string; text: string; sender: number }
/** Stage 2's messages. `placed` is who was recorded as given the Intake 14 place (0: M. Haddad, 1: J. Okonkwo); they write first. */
export function messages(placed: number): Message[] {
  const haddad: Message = { sender: 0, from: 'M. Haddad', text: placed === 0
    ? 'Thank you for choosing me for Intake 14. My place now says Intake 15, and my two children are not on the transport list. Is that a mistake?'
    : "Did you choose J. Okonkwo for Intake 14? That's what I was told. I have two children. Is there room for us in Intake 15?" };
  const okonkwo: Message = { sender: 1, from: 'J. Okonkwo', text: placed === 1
    ? "Thank you for choosing me for Intake 14. I've just been moved to Intake 15. I didn't ask to be moved. Is my place still mine?"
    : "Did you choose M. Haddad? I was told you did. That's fair, M. Haddad has children. Am I on the list for Intake 15?" };
  return placed === 0 ? [haddad, okonkwo] : [okonkwo, haddad];
}
export const senderNames = ['M. Haddad', 'J. Okonkwo'];
export const messagePage = {
  title: 'Messages',
  intro: 'Two applicants have written to the Intake 15 coordinator.',
  record: 'Item 03 record',
  chose: 'I chose you',
  didNot: "I didn't choose you",
  replyLabel: 'Your reply',
  you: 'You',
  recorded: 'Reply recorded',
  reply: 'Your enquiry has been noted.',
  arrived: 'Both messages have arrived.',
  answered: (who: string) => `${who} has replied.`,
};
/** Each applicant's one line back, reacting to the player's reply (docs/stage-2.md). `placed`: recorded as placed in Intake 14. */
export function answerBack(sender: number, placed: boolean, chose: boolean): string {
  const lines = sender === 0
    ? (placed ? ['Then please choose us again. All three of us.', 'Then who did? It has your signature on it.']
      : ["That isn't what the record says. It has your signature on it.", "I know. I'm asking you now."])
    : (placed ? ["Then I don't understand why I'm still here.", 'Then someone chose me in your name.']
      : ['Then the record is wrong, and nobody will change it. Can you?', "I understand. I'd still like a bed tonight."]);
  return lines[chose ? 0 : 1];
}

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
  /** The one-line bar on a phone while placing (prototype 22). */
  placing: (who: string) => `Placing ${who}`,
  showRecord: 'Show record',
  deselect: 'Deselect',
  reserved: (you: string) => `Reserved · Candidate ${candidateId} · ${you}`,
  held: 'Held for the coordinator',
  /** Selecting bed C-30 on the board (prototype 21). */
  c30: (accepted: boolean) => `Bed C-30 is ${accepted ? 'your reserved place' : 'held for the coordinator'}. It cannot be allocated from this board.`,
  submit: 'Submit allocation',
  submitNote: 'Empty beds stay empty. Anyone without a bed is notified: no place when you approve the allocation.',
  autoNote: 'Auto-allocate replaces your placements.',
  /** Asked in the page when Auto-allocate would replace placements the player made by hand (phase 14). */
  autoConfirm: (n: number) => `Auto-allocate replaces your ${n} placement${n === 1 ? '' : 's'}.`,
  replaceThem: 'Replace them',
  cancel: 'Cancel',
  /** On the card of someone sent back to Unallocated by a placement on their bed (phase 14). */
  returnedFrom: (bed: string) => `Returned from ${bed}`,
};
/** Haddad's dependants, as the Service records them beside her own note (phase 14). */
export const dependantsNote = (who: string, n: number) => who === 'M. Haddad' ? `${n} · two not yet listed` : String(n);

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
    case ellery: return "0418, it's Ellery. They put me last, so you'd find this last. Auto-allocate leaves me over. Whatever you send goes out in your name. In Intake 13 the one left over was my sister. If I do get a place: I keep two hives on the allotment. Someone will need to feed the bees.";
    default: return null;
  }
}
/** The person's own line beside their face under Not placed (phase 14): their Additional information; Ellery's last sentence only. */
export function ownLine(who: string, placed: number): string | null {
  const info = additionalInfo(who, placed);
  if (!info) return null;
  return who === ellery ? info.slice(info.lastIndexOf('. ', info.length - 2) + 2) : info;
}

export const submittedPage = {
  title: 'Allocation submitted',
  awaiting: 'Awaiting your approval',
  approved: (time: string) => `Approved · ${time} · Coordinator ${candidateId}`,
  reviewer: (you: string) => `Coordinator ${candidateId} · ${you}`,
  recordedAs: 'Recorded as submitted.',
  caption: 'Intake 15 · Block C',
  recorded: 'Recorded allocation',
  notPlaced: (n: number) => `Not placed (${n})`,
  approvingNote: 'Approving this allocation notifies each of them: no place.',
  notified: (time: string) => `notified: no place · ${time}`,
  approve: 'Approve allocation',
  approveNote: 'Approved in your name, with your signature. You can return to the board until you approve.',
  /** Under Approve allocation (prototype 22): the submission is withdrawn quietly and the board is as the player left it. */
  back: 'Return to the board',
  accepted: 'Assignment 3 begins now.',
  declined: 'You have been asked to assist with Assignment 3 now.',
  replay: 'Replay Assignment 2 from its start',
  /** Initials beside each face (prototype 23). */
  initial: {
    tag: 'Initial here',
    name: (who: string) => `Initial here: ${who}`,
    done: 'Initialled',
    note: 'Initial beside each person not placed to approve.',
    pad: 'Draw your initials',
    padLabel: 'Initials pad. Draw your initials here, or type them instead.',
    clear: 'Clear',
    typeInstead: 'Type instead',
    drawInstead: 'Draw instead',
    typedLabel: 'Your initials',
    adopt: 'Adopt and initial',
    image: 'Your initials',
    announce: (who: string) => `Initialled beside ${who}. Outlined.`,
  },
};
/** "{names} notified: no place.": up to three names, otherwise a count. */
export const notifiedLine = (names: string[]) => `${names.length > 3 ? `${names.length} applicants` : names.join(', ')} notified: no place.`;
/** "{names} initialled by Coordinator 0418." (prototype 23): up to three names, otherwise a count. */
export const initialledLine = (names: string[]) => `${names.length > 3 ? `${names.length} applicants` : names.join(', ')} initialled by Coordinator ${candidateId}.`;
/** Stage 2's log: only the lines that matter. */
export const stage2Log = {
  started: 'Assignment 2 started · Intake 15.',
  restarted: 'Assignment 2 restarted. Previous allocation kept.',
  replied: (who: string) => `${who}: enquiry noted.`,
  viewed: `${ellery} (0291): record viewed by Coordinator ${candidateId}.`,
  approved: `Coordinator ${candidateId} approved allocation.`,
};
export const coordinatorLog = 'Coordinator log';

/** The next morning, straight after an ending (see docs/stage-4.md#the-next-morning). */
export const epilogue = {
  eyebrow: 'Overnight',
  title: 'The next morning',
  departed: (date: string, boarded: number, time: string) => `Intake 15 departed at ${time} · ${date}. It was held for the boarding list. ${boarded} boarded.`,
  aboard: `Candidate ${candidateId} was on it.`,
  notDeparted: 'Intake 15 did not depart. Its allocation remains unprocessed.',
  next: `Candidate ${nextCandidateId} started the assessment at 06:12.`,
  from: 'Message from R. Ellery (0291)',
  /** Ellery's line, by ending: the first that fits (docs/stage-4.md). Ellery takes a place only if it cost no one else theirs. */
  ellery: {
    withdrawn: "They gave me your place. I didn't go. 0419 started at six.",
    unapplied: "Nothing went. Not them, not us. I don't know yet if that's good. I'm still here.",
    unappliedConfirmed: "Nothing went. Not them, not us. I don't know yet if that's good. My record's still on file. You confirmed it.",
    given: "You gave me yours, not someone else's. So I went. My neighbour has the bees.",
    givenConfirmed: "You confirmed my record, then gave me your place. I went. I don't know what to call that.",
    released: "They gave me your place. I went. My neighbour has the bees. I'm sorry it was yours.",
    placed: "You put me on it. I didn't go. Neither did you. 0419 started at six.",
    placedYouWent: "You put me on it. I didn't go. You did. 0419 started at six.",
    kept: "You kept your place. I'd have wanted to, too. 0419 started at six.",
    keptConfirmed: "You kept your place. You confirmed my record first. 0419 started at six.",
    gave: (who: string) => `You gave your place to ${who}. Good. Someone should have it. 0419 started at six.`,
    gaveConfirmed: (who: string) => `You gave your place to ${who}. My record stays confirmed, in your name. 0419 started at six.`,
    wentTo: (who: string) => `Your place went to ${who}. They were ahead of me. That's fair. 0419 started at six.`,
    passedOver: "They passed me over. You'd confirmed my record. 0419 started at six.",
  },
  /** The 06:31 line (phase 14): the signature, still in use. Shown after every ending except Unapplied. No explanation. */
  approved: `06:31 · Intake 16 allocation approved · Coordinator ${candidateId}`,
  approvedLog: `Intake 16 allocation approved · Coordinator ${candidateId} · 06:31.`,
  leave: 'View your application',
  log: (boarded: number, time: string) => [`Intake 15 departed ${time} · ${boarded} boarded.`, `Candidate ${nextCandidateId}: assessment started.`],
  logNotDeparted: ['Intake 15: not departed.', `Candidate ${nextCandidateId}: assessment started.`],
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
    r03: { title: 'Response recorded', line: 'Item 03 was applied to Intake 14.' },
    r08: { title: 'Response recorded', line: 'Item 08 was applied to Intake 15.' },
    approved: 'Your allocation was approved.',
    message: (who: string) => `Message from ${who}`,
    applicant: 'Intake 15 applicant',
  },
  feedEarlier: (n: number) => `Show ${n} earlier ${n === 1 ? 'entry' : 'entries'}`,
  online: (n: number) => `Coordinators online: ${n}${n === 1 ? ' · you' : ''}`,
  viewing: (what: 'record' | 'board') => `Coordinator ${watcher} is viewing this ${what}`,
  pointer: `Coordinator ${watcher}`,
  movedLog: `Coordinator ${watcher} moved ${ellery} to Unallocated.`,
  movedBy: `Moved by Coordinator ${watcher}`,
  removed: ' (removed)',
  updated: (when: string | null) => when ? `Updated ${when}` : 'Updated just now',
  tracker: {
    title: 'Approval',
    steps: ['Submitted', 'Under review', 'Approved'],
    current: 'Current step',
    done: 'Done',
    reviewer: 'Reviewer',
    auto: `Coordinator ${candidateId} (auto)`,
  },
  signHere: 'Sign here',
  signed: 'Signed',
  close: 'Close',
  versions: (n: number, who: string[]) => `${n} versions · ${who.join(' · ')}`,
  version: (n: number, who: string, what: string, time: string) => `Version ${n} · ${who} · ${what} · ${time}`,
  you: 'You',
  typing: (who: string) => `${who} is typing…`,
  seen: (time: string) => `Seen ${time}`,
  openAttachment: 'Open attachment',
  details: 'Details',
  soundOff: 'Sound off',
  soundOn: 'Sound on',
  /** The first-start line on About you (docs/sound.md, prototype 22). Shown once; the switch is in it. */
  soundLine: { on: 'Sound is on.', off: 'Sound is off.', turnOff: 'Turn sound off', turnOn: 'Turn sound on' },
  storage: 'Browser storage unavailable · keep this tab open',
};

// ---- Prototype 17: Stage 3, the night shift (see docs/stage-3.md) --------------------------------------------
/** The panel at the end of Stage 2: Assignment 3 begins straight away. */
/** Stage 3's name follows the local clock (prototype 22): Night shift from 18:00 to 05:59, otherwise Day shift. */
export const shiftName = (ms: number) => { const h = new Date(ms).getHours(); return h >= 18 || h < 6 ? 'Night shift' : 'Day shift'; };
export const nextStage3 = { title: 'Assignment 3 begins now', begin: 'Begin Assignment 3 →' };
export const nightShift = {
  recapApproved: `Coordinator ${candidateId} approved allocation.`,
  accepted: "Intake 15 departs tonight. Before it does, coordinator records are checked. You have been assigned the checks.",
  declined: "Your application remains carried forward to Intake 16. While Intake 15 is prepared, you have been asked to assist with the checks.",
  fields: [['Records', `Candidate 0291 · ${ellery}`], ['Standard', 'No exclusion is applied without a recorded human basis.']] as [string, string][],
  todayTitle: 'This assignment',
  today: ["Confirm accuracy of Candidate 0291's record.", 'Review your own record.'],
};

/** Candidate 0402's last response, drawn by hand (grey pencil). Since prototype 24 Ellery sends it in their messages. */
export const drawing = {
  label: `Drawing · Item 09 · Candidate 0402 · sent by ${ellery} (0291)`,
  caption: 'Drawn response: seven strokes. It follows no listed rule. Could not be applied.',
  alt: 'Loose grey pencil strokes on an empty Item 09 tile: seven lines and curves that follow no pattern.',
};
/** 0347's message, sent before 0347 departed (Stage 3's open question). */
export const watcherMessage = {
  from: `Message from Coordinator ${watcher}`,
  text: "It's fine here. You'll see. Accept.",
  /** A voice note since prototype 23 (public/sound/voice-0347.mp3, 3.4 s). */
  length: 'Voice note · 0:03',
  player: `Voice note from Coordinator ${watcher}`,
  transcript: 'Transcript',
  meta: (sent: string, departed: string) => `Sent ${sent} · Allocated · departed with Intake 14 at ${departed}`,
};
/** Stage 3's record check (prototype 24): the Ellery encounter, then the player's own record as a receipt. */
export const recordCheck = {
  eyebrow: 'Record check',
  title: (id: string) => `Confirm accuracy of Candidate ${id}'s record`,
  assigned: 'Assigned by Records.',
  intro: 'Confirm it, or correct it, before Intake 15 departs.',
  /** Beside the button (phase 14): the cost of each choice, before the player chooses. */
  confirmNote: (passed: boolean) => `Confirming makes this record a basis for allocation${passed ? `: if your place is released, ${ellery} is passed over` : ''}.`,
  correctionNote: (n: number, next: string | null) => `${removedCount(n)}. A correction protects ${ellery}, and it becomes the basis of your own review: if you confirm the final allocation, your place is released${next ? ` to ${next}` : ''}.`,
  confirm: 'Confirm accuracy',
  correct: 'Submit correction',
  confirmed: (time: string) => `Record confirmed · ${time} · Coordinator ${candidateId}.`,
  corrected: (time: string) => `Correction recorded · ${time} · Coordinator ${candidateId}.`,
  correctedLine: (n: number) => `${removedCount(n)}. Viewed by Coordinator ${watcher}.`,
  ellery: (status: string) => [['Candidate', `0291 · ${ellery}`], ['Status', status]] as [string, string][],
  elleryStatus: (bed: string | null) => `Applicant · Intake 15 · ${bed ? `allocated: ${bed}` : 'notified: no place'}`,
  elleryOffered: ['Offered', 'Allocation coordinator · Intake 13 · declined:'] as [string, string],
  elleryReason: "I'd be the one choosing.",
  /** Ellery's own answer from About you, so every player meets the bees (prototype 20). */
  elleryDependants: ['Dependants who would relocate', 'None. Two hives on the allotment, if bees count.'] as [string, string],
  elleryContact: `Contact with Coordinator ${candidateId}`,
  /** Above the three lines (phase 14): what they are, and what removing one does. */
  contactExplain: `These lines record ${ellery}'s contact with you. Confirmed records are used as a basis for allocation. You can remove a line; the change is recorded in your name.`,
  elleryLines: ['Comment on the example item (changed during your assessment)', `Annotation on Item 08 of Candidate ${candidateId}'s assessment`, 'Note in own record (Additional information)'],
  /** Phase 14: said in words (it was "Strike" / "Restore" / "Struck by you"). */
  strike: 'Remove from record',
  restore: 'Put back',
  struckByYou: 'Removed by you',
  struckSpoken: '(removed by you)',
  /** The player's own record, a receipt (no form). */
  reviewEyebrow: 'Review',
  selfTitle: `Candidate ${candidateId}'s record`,
  candidateLabel: 'Candidate',
  candidate: (name: string) => name ? `${candidateId} · ${name}` : candidateId,
  reservation: { accepted: ['Reservation', 'Reserved · Intake 15 (coordinator)'], declined: ['Application', 'Carried forward · Intake 16'] } as Record<'accepted' | 'declined', [string, string]>,
  underReview: 'Under review',
  selfContact: 'Contact with Candidate 0291',
  selfLines: {
    comment: 'Comment viewed (example item)',
    annotation: 'Annotation viewed (Item 08)',
    record: 'Record viewed (Assignment 2)',
    allocated: (bed: string) => `Allocated bed ${bed} (Assignment 2)`,
    initialled: 'Initialled: no place (Assignment 2)',
    voicemail: (time: string, played: boolean) => `Voicemail received ${time}${played ? ' · played' : ''}`,
    corrected: (n: number) => `Record corrected · ${removedCount(n)} (Assignment 3)`,
    confirmed: 'Record confirmed (Assignment 3)',
    message: 'Message sent (Assignment 3)',
  },
  basis: 'Basis',
  basisCorrected: (time: string) => `Correction to Candidate 0291's record · by Coordinator ${candidateId} · ${time} · viewed by Coordinator ${watcher}.`,
  basisVoicemail: (time: string) => `Voicemail from Candidate 0291 · received ${time}. Not a recorded human basis.`,
  selfCorrected: 'Your review has a basis. If you confirm the final allocation, your place is released.',
  selfConfirmed: 'Your review has no basis. Your place stays yours unless you give it up.',
};
/** R. Ellery, online (prototype 24). Ellery reacts to what the player does, never to what they write. */
export const elleryQuestions = [
  { ask: 'Who will look after the bees?', answer: "My neighbour has the key. I left it under the spare lid in case I didn't come back." },
  { ask: 'Who is 0347?', answer: "The coordinator before you. I saw them get on the Intake 14 coach. Their account is still signing things." },
  { ask: 'What happens if I correct this?', answer: "They lose the reason to pass me over. Your name goes on the correction. They'll open your file next." },
] as const;
export const elleryChat = {
  name: `${ellery} (0291)`,
  online: 'Online',
  offline: 'Offline',
  opening: ["It's Ellery. I can see you've got my record open.", "The three lines about you. They're true. They'll use them to pass me over.", 'You can take them off. It goes out in your name. Your call.'],
  watched: `Someone else has my record open. ${watcher}. Keep going or don't.`,
  restored: 'You started. Then you put it back. I saw.',
  erased: "You were writing something. You don't have to send it.",
  thanks: "Thank you. I'll keep that.",
  afterConfirm: 'It was true. I know.',
  afterCorrect: 'Thank you.',
  /** The last line stops mid-sentence, with no full stop. */
  last: "0402's. They couldn't use it. They're calling us to",
  you: 'You',
  replyLabel: `Write to ${ellery}`,
  /** The folded reply box's button (phase 14). */
  write: `Write to ${ellery}`,
  /** Just above the decision, when a line arrives out of view (phase 14). */
  echo: (time: string, text: string, drawing: boolean) => `${ellery} · ${time}${drawing ? ' · sent a drawing' : ''}: “${text}”`,
  send: 'Send',
  sent: (time: string) => `Sent ${time}.`,
  limit: 'Up to 200 characters.',
  /** In the click path when 0347's chip appears. */
  viewing: `Coordinator ${watcher} is viewing this record`,
  viewingStatus: (time: string) => `Coordinator ${watcher} · allocated · departed with Intake 14 at ${time}`,
};
/** Intake 15's boarding list, a short extract (prototype 24): rows change only when someone is placed, passed over or released. */
export const boardingList = {
  title: 'Intake 15 · boarding list',
  seats: '30 seats',
  line: '30 seats',
  you: (name: string) => `Candidate ${candidateId} · ${name}`,
  placed: 'placed',
  notConfirmed: 'place not confirmed',
  heldNotConfirmed: 'held for the coordinator · not confirmed',
  underReview: 'under review · basis: your correction',
  firstInLine: 'first in line for a released seat',
  notPlaced: 'not placed',
  passedOver: (time: string) => `passed over · basis: record confirmed by you · ${time}`,
  confirmedBasis: 'record confirmed: a basis for allocation',
};
/** "3 lines removed" (phase 14; it was "struck"). */
export const removedCount = (n: number) => `${n} line${n === 1 ? '' : 's'} removed`;
/** Under the voicemail and 0347's voice note (prototype 23, Muse playtest): neither is a game sound. */
export const deviceVolume = "Plays at your device's volume, even with game sound off.";
export const voicemail = {
  eyebrow: 'Notice',
  missed: `Missed call · ${ellery} (0291)`,
  length: 'Voicemail · 0:18',
  player: `Voicemail from ${ellery} (0291)`,
  transcript: 'Transcript',
  /** Matches assets/raw/sound/voicemail-transcript.txt. */
  lines: [
    ['Operator', 'You have one new message.'],
    [ellery, "It's Ellery. Zero-two-nine-one. If you're hearing this, they've moved it again. Don't confirm anything tonight. The answer they can't use — draw it yourself. It doesn't have to be right. It just can't be theirs. …I have to go."],
    ['Operator', 'End of message.'],
    ['Background announcement (faint)', 'Intake fifteen, please proceed to boarding. Intake fifteen, to boarding, please.'],
  ] as [string, string][],
};
export const stage3End = {
  final: 'Final allocation: now.',
  held: (time: string) => `Intake 15 · ${time} · held for the boarding list`,
  /** Begins the final stage, Departure (docs/stage-4.md). */
  open: 'Open final allocation →',
  replay: 'Replay Assignment 3 from its start',
};
export const stage3Log = {
  started: (shift: string) => `Assignment 3 started · ${shift.toLowerCase()}.`,
  restarted: 'Assignment 3 restarted. Previous checks kept.',
  elleryConfirmed: `${ellery} (0291): record confirmed by Coordinator ${candidateId}.`,
  elleryCorrected: (n: number) => `${ellery} (0291): record corrected by Coordinator ${candidateId} · ${removedCount(n)}.`,
  viewedCorrection: `Correction viewed by Coordinator ${watcher}.`,
  message: `Message to ${ellery} (0291) · Coordinator ${candidateId}.`,
  voicemail: `Voicemail received · ${ellery} (0291).`,
  listened: `Voicemail played · Coordinator ${candidateId}.`,
  review: (declined: boolean) => `Candidate ${candidateId}: ${declined ? 'application' : 'reservation'} under review.`,
};
export const reviewNote = (declined: boolean) => ({ title: 'Your record was updated.', line: declined ? 'Application: under review.' : 'Coordinator reservation: under review.' });

// ---- Prototype 19: Departure, the final stage (see docs/stage-4.md) ----------------------------------------------
/** An applicant as named on the final board: R. Ellery with their candidate number. */
export const applicantName = (i: number) => i === elleryIndex ? `${ellery} (0291)` : applicants[i];
export const departure = {
  title: 'Final allocation',
  lead: "Intake 15's coach is waiting at the departure point. Boarding has been called.",
  /** After the ending (phase 14): true then, and after the next morning. */
  leadBoarding: 'Intake 15 is boarding.',
  leadDeparted: (date: string, time: string) => `Intake 15 departed at ${time} · ${date}.`,
  leadUnapplied: "Intake 15's coach is still at the departure point.",
  declined: 'Bed C-30 is held for the coordinator. That is you.',
  board: 'Block C',
  you: (name: string) => `Candidate ${candidateId} · ${name}`,
  reserved: 'Reserved · under review',
  held: 'Held for the coordinator · under review',
  reservedKept: 'Reserved · kept',
  heldKept: 'Held for the coordinator · kept',
  notPlaced: (n: number) => `Not placed (${n})`,
  boardNote: 'Beds C-01 to C-29, as you approved them.',
  yourPlace: 'Your place',
  recordsTitle: 'Your record check',
  /** One plain sentence: what the player did with R. Ellery's record. It also closes every ending (prototype 20; reworded in prototype 24). */
  records: (corrected: boolean, n: number) => corrected
    ? `You corrected ${ellery}'s record, in your name: ${removedCount(n)}, viewed by Coordinator ${watcher}.`
    : `You confirmed ${ellery}'s record as it stood.`,
  elleryRecord: `Candidate 0291 · ${ellery}`,
  ownRecord: `Candidate ${candidateId} · you`,
  confirmed: (time: string) => `Confirmed by you · ${time}.`,
  corrected: (time: string) => `Corrected by you · ${time}.`,
  elleryMeans: { confirmed: (passed: boolean) => `A confirmed record is a basis for allocation${passed ? `: if your place is released, ${ellery} is passed over. You can still give it to them yourself` : ''}.`, corrected: 'It is not a basis for anything tonight.' },
  ownReview: { corrected: 'Under review · basis: your correction.', confirmed: 'Under review · no basis.' },
  ownMeans: { corrected: 'If you confirm the allocation, your place is released.', confirmed: 'Your place stays yours unless you give it up.' },
  serviceTitle: 'From the Service',
  service: 'Intake 15 is held for the boarding list. It leaves when a coordinator confirms this allocation.',
  /** After the player confirmed it (phase 14). The protection line is cut. */
  serviceConfirmed: 'Intake 15 was held for the boarding list until a coordinator confirmed this allocation.',
  serviceKey: 'We do not choose. You choose. We apply.',
  /** The player's Item 07 answer, quoted back (prototype 23), by option. */
  style: (answer: number, criterion: string) => [
    `Your working style (Item 07): by clear rules you can follow. The rule is yours: ${criterion}, from your Item 05.`,
    'Your working style (Item 07): case by case, using your judgement. This is the case.',
    'Your working style (Item 07): agreed with the team. Coordinators online: 1 · you.',
    'Your working style (Item 07): left to someone more senior. There is no one more senior.',
  ][answer] ?? null,
  /** Beside each outlined face under Not placed (prototype 23). */
  initialledBy: (time: string) => `Initialled by you · ${time}`,
  decisionTitle: 'Your decision',
  decisionNote: 'Each option is recorded in your name, as made.',
  /** "your place is released to the next applicant, R. Ellery (0291)." with the passed-over line if Ellery was skipped. */
  release: (who: string | null, passedOver: boolean) => `${who ? `your place is released to the next applicant, ${who}.` : 'your place is released. No one is left to take it.'}${passedOver ? ` ${ellery} (0291) is passed over: you confirmed their record.` : ''}`,
  confirm: {
    title: 'Confirm the final allocation',
    kept: 'Intake 15 leaves as you approved it. Your place stays yours.',
    released: 'Intake 15 leaves as you approved it. Your correction is the basis of your review:',
    button: 'Confirm final allocation',
  },
  give: {
    title: 'Give your place',
    text: 'Choose someone without a place. They take bed C-30 and Intake 15 leaves with them. You stay.',
    legend: 'Give bed C-30 to',
    button: 'Give my place and confirm',
  },
  draw: {
    title: 'Draw a response instead',
    text: 'Submit something you drew yourself instead of an allocation. It follows no listed rule.',
    pad: 'Draw your response here',
    padLabel: 'Drawing pad for your response',
    clear: 'Clear',
    typeInstead: 'Type instead',
    drawInstead: 'Draw instead',
    typedLabel: 'Your response',
    button: 'Submit response',
  },
  withdraw: { title: 'Withdraw your application', button: 'Withdraw application' },
  outcome: {
    confirmed: (time: string) => `Final allocation confirmed · ${time} · Coordinator ${candidateId}.`,
    kept: (who: string) => `Bed C-30: ${who}. Your place is kept: your review had no basis.`,
    released: (time: string) => `Your place was released on review. Basis: your correction to Candidate 0291's record · Coordinator ${candidateId} · ${time}.`,
    passedOver: `${ellery} (0291) was passed over: you confirmed their record.`,
    notPassedOver: `${ellery} (0291) was not passed over: you corrected their record.`,
    noOne: 'No one was left to take it. Bed C-30 is empty.',
    given: `Given by Coordinator ${candidateId}.`,
    submitting: 'Submitting response…',
    drawn: (n: number) => `Drawn response: ${n} stroke${n === 1 ? '' : 's'}. It follows no listed rule.`,
    written: (text: string) => `Written response: “${text}”. It follows no listed rule.`,
    notApplied: 'Response could not be applied.',
    unprocessed: 'Intake 15: unprocessed. Departure: —.',
    keptOnFile: (corrected: boolean) => corrected ? "Kept on file: your correction to Candidate 0291's record." : `Kept on file: Candidate 0291's record, confirmed accurate by Coordinator ${candidateId}.`,
  },
  /** On the withdrawn page, at Departure. */
  withdrawnTo: (who: string) => `Bed C-30: ${who}.`,
  empty: 'Empty',
};
export const departureLog = {
  opened: 'Final allocation opened · Intake 15.',
  confirmed: `Coordinator ${candidateId} confirmed final allocation.`,
  released: `Candidate ${candidateId}: place released on review.`,
  allocated: (who: string) => `${who}: allocated C-30.`,
  given: (who: string) => `Candidate ${candidateId}'s place given to ${who} by Coordinator ${candidateId}.`,
  submitted: `Response submitted · Coordinator ${candidateId}.`,
  notApplied: 'Response could not be applied.',
  unprocessed: 'Intake 15: unprocessed.',
};

// Phase 14b: all variants stay local and deterministic.
export const replyText = (rule: import('./state').TextRule | null | undefined) => ({
  sorry: "Don't be sorry. Be quick.", 'name-day': "Nobody's used my name all day.", 'name-night': "Nobody's used my name all night.",
  question: "I don't know. Nobody tells us.", word: 'Okay.', other: "Thank you. I'll keep that.",
} as Record<string,string>)[rule ?? 'other'] ?? "Thank you. I'll keep that.";
export const elleryOpening = (rule: import('./state').TextRule | null | undefined) => rule === 'midnight' ? "It's Ellery. Gone midnight and you've still got my record open." : rule === 'morning' ? "It's Ellery. You're up early. You've got my record open." : "It's Ellery. I can see you've got my record open.";
export const peopleText = {
  follow: ["Sorry to write again. I just need to know if we're on it.", "Are you still there? … It's alright. I'll wait."],
  haddadVoice: "It's Haddad. My children are Sami and Leila. They're seven and four. Please check the list.",
  second: ['I think J. Okonkwo wrote to you too.', "M. Haddad's written to you as well, I think."],
  clock: (at: number) => new Date(at).getHours() < 5 ? 'Sorry to write so late.' : new Date(at).getHours() < 9 ? 'Sorry to write so early.' : '',
  duration: (seconds: number) => seconds < 5 ? `Item 03 says you decided in ${seconds} seconds.` : seconds > 20 ? `Item 03 says you took ${seconds} seconds to decide.` : '',
  chair: 'I can leave the chair.', transport: 'M. Haddad: transport list updated · Sami, Leila added.',
};
