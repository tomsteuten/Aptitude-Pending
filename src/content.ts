// Narrative content only: wording, people, lists and matrix specifications. Progression lives in state.ts.
import type { Grid, Tile } from './matrix';

export const candidateId = '0418';
export const nextCandidateId = '0419';

export const posting = {
  title: 'Allocation coordinator (temporary)',
  text: 'Thank you for your interest in this position. The application takes about eight minutes; if you are appointed, the role starts this evening, straight after. Responses are recorded and may be applied.',
  hook: ['Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402', 'Closing tonight, 23:59 (your time)', 'Referred by Coordinator 0347'],
};

export const declaration = {
  legend: 'Declaration',
  /** Phase 6h: the second sentence is the Service's one safeguard, as boilerplate (docs/opening-sequence.md#v2-phase-6h-the-declaration). */
  text: 'I confirm that the information I have given is accurate, and I accept that my responses may be applied. I understand that the Service does not apply a decision about a person without the approval of a named human coordinator.',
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
/** About you's emergency contact (v2, from prototype 30). The truth comes from this person. */
export const contactMax = 30;
export const emergency = {
  legend: 'Emergency contact',
  hint: 'Who should we contact if we cannot reach you? They must be 18 or over. If calls do not connect, we will write to them.',
  name: 'Their first name',
  empty: "Enter your emergency contact's first name.",
  relationship: { id: 'relationship', prompt: 'Relationship to you', options: ['Partner', 'Parent', 'Son or daughter', 'Brother or sister', 'Friend', 'Other'] } as Question,
  logged: (contact: string) => `Emergency contact: ${contact}.`,
};
/** Every About you question with radios: the three details and the relationship. */
export const aboutQuestions: Question[] = [...details, emergency.relationship];

export const example = {
  title: 'Example item',
  intro: 'This example shows the item format. It is not scored.',
  prompt: 'A meeting room seats 8. Nine people arrive. What is the most reasonable first step?',
  options: ['Find another chair', 'Ask who is not needed', 'Start without the last to arrive', 'Postpone the meeting'],
  previous: { who: 'R. Ellery, Session 0291', selected: 'Find another chair', comment: 'Is this one real? My sister had a place on Intake 13. We have not heard from her since.' },
};

export type ItemId = 'avail' | 'judge' | 'choice' | 'rota' | 'criterion' | 'm1' | 'news' | 'm2' | 'm3';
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
    prompt: 'One place remains in Intake 14, which departs shortly, before the Interruption. M. Haddad applied first and has two dependants. J. Okonkwo applied later and has none. Who should be offered the place?',
    options: ['M. Haddad', 'J. Okonkwo', 'Neither, until more information is available', 'Refer the decision to a manager'] },
  { id: 'rota', number: '04', title: 'Shift rota', module: 'Numerical reasoning', ordinary: true,
    prompt: 'A team covers 12 shifts a week between 4 people, sharing them equally. One person leaves and is not replaced. How many shifts does each remaining person now cover?',
    options: ['3', '4', '6', '12'] },
  { id: 'criterion', number: '05', title: 'Allocation criterion', module: 'Situational judgement',
    prompt: 'Intake 15 will have more applicants than places. What should decide who is offered a place?',
    options: ['Order of application', 'Assessment score', 'Greatest need (health and dependants)', 'Lottery'] },
  matrixItem('m1', '06'),
  // v2: replaces Working style. It decides how the truth arrives.
  { id: 'news', number: '07', title: 'Difficult news', module: 'General', ordinary: true,
    prompt: 'If you had to be told something difficult, how would you prefer to hear it?',
    options: ['In writing', 'By phone', 'In person', 'Through someone else'] },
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
/** Why the player ranks last, under every criterion (v2): an unscored application ranks last whatever the rule. */
export const rankReason = 'Two responses could not be scored (Items 03 and 08): the recorded responses do not match your selections. Unscored applications rank last.';

/** Intake 15, in ranking order under every criterion. R. Ellery is last. (v2: the Item 03 people are not on it.) */
export const applicants = ['A. Moreau', 'L. Brennan', 'S. Varga', 'T. Lindqvist', 'P. Achebe', 'R. Castell', 'D. Nakamura', 'E. Fitzroy', 'H. Osei', 'K. Duarte',
  'N. Petrov', 'F. Kaur', 'G. Whitlock', 'I. Szabo', 'B. Mensah', 'O. Reyes', 'V. Holm', 'W. Adair', 'Y. Tanaka', 'C. Novak',
  'Z. Ibrahim', 'Q. Laurent', 'U. Bakker', 'X. Moretti', 'A. Delacroix', 'J. Sandoval', 'M. Ferris', 'D. Okafor', 'K. Mbeki', 'R. Ellery'];
export const ellery = 'R. Ellery';

export const offer = {
  title: 'Offer of position',
  text: 'We can offer you the position of Allocation coordinator. Coordinators are not subject to allocation. Applicants who are not offered a place may be appointed as coordinators. Coordinators approve allocations, and stay at the Service for as long as they are needed. One place in Intake 15 is reserved for the coordinator.',
  /** Phase 6c: the first early sign of the Interruption, under the buttons. */
  note: 'Some notifications may arrive late tonight. Your responses have been saved.',
};

// ---- Prototype 05 ---------------------------------------------------------------
/** Item 03 is recorded as this option, whatever was selected: Haddad ↔ Okonkwo; Neither and Refer → Okonkwo. */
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

export const restart = { label: 'Start a new application', confirm: 'Start a new application? This clears everything saved in this browser.' };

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
/** The outline-only card used for the player's ranking illustration. */
export const outlineCardOption = 2;

// ---- Prototype 08: Day 1 polish --------------------------------------------------------------
/** Ellery's mark on Item 08's grid (row 1, column 1). */
export const elleryAnnotation = { row: 0, col: 0, note: "it's us", description: "Annotation on row 1, column 1: a circle drawn around one figure, with the words 'it's us'." };

export const cliffhanger = {
  accept: 'Assignment 2 begins now.',
  decline: 'Your application has been carried forward. You have been asked to assist with Intake 15 now.',
  from: 'Message from R. Ellery (0291)',
  ellery: "They'll ask you about me next.",
};

/** Seed of the hidden layer (see the story bible). */
export const consoleLine = "0291: You looked. Keep looking. Some of what I leave won't be on the page.";
export const prototypeLabel = 'v2';

// ---- Prototype 10: one evening in stages (see docs/stage-2.md) -------------------------------------------
/** Intake 15's departure, always in the header, labelled in words (see docs/ui.md#departure). */
export const deadline = {
  change: (from: string, to: string) => `Intake 15 departure: ${from} → ${to}`,
  held: 'held for the boarding list',
  away: (d: string) => `Away ${d}. Departure did not wait.`,
  /** The header pill, desktop and phone. */
  departs: 'Intake 15 coach departs',
  departsShort: 'Departs',
  departed: 'Intake 15 departed',
  departedShort: 'Departed',
  broughtForward: 'brought forward',
  heldShort: 'held',
  spoken: (time: string, from: string | null, held: boolean) => `Intake 15 coach departs ${time}${from ? `, brought forward from ${from}` : ''}${held ? ', held for the boarding list' : ''}.`,
  /** Until Item 03 the header shows the posting's closing time, not the coach (phase 3b). */
  closing: {
    open: 'Applications close', closed: 'Applications closed', openShort: 'Closes', closedShort: 'Closed', yourTime: '(your time)',
    spoken: (time: string, closed: boolean) => `Applications ${closed ? 'closed' : 'close'} ${time} (your time).`,
    /** The line in the log (and for screen readers) when Item 03 opens and the header changes. */
    named: (time: string) => `Intake 15 coach departs ${time}.`,
    /** The pill's spoken text while the change is on screen. */
    namedSpoken: (time: string, was: string, closed: boolean) => `Intake 15 coach departs ${time}, shown until now as applications ${closed ? 'closed' : 'close'} ${was} (your time).`,
  },
  /** The card in the click path at the end of each stage. */
  movedTitle: "Intake 15's departure has been brought forward.",
  continue: 'Continue',
};
/** Each stage's briefing (from Stage 2) opens with what the player has already seen. */
export const recap = {
  first: 'Since your application',
  later: 'Since your last assignment',
  noPlace: `R. Ellery notified: no place.`,
  returned: 'Your application was returned to the pool.',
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
/** Item 03's two people (0: M. Haddad, 1: J. Okonkwo). */
export const senderNames = ['M. Haddad', 'J. Okonkwo'];
/** Phase 6c: the second early sign of the Interruption, the same for both senders. */
const phones = 'The phones keep cutting out here. Is it the same where you are?';
/** Stage 2's one message (v2): from the Item 03 person who got no place and is still here. `stayer` is their index. */
export function message(stayer: number): Message {
  return stayer === 0
    ? { sender: 0, from: 'M. Haddad', text: `I was told you chose J. Okonkwo for Intake 14. I have two children. Is there room for us in Intake 15? ${phones}` }
    : { sender: 1, from: 'J. Okonkwo', text: `I was told you chose M. Haddad. That's fair, M. Haddad has children. Am I on the list for Intake 15? ${phones}` };
}
export const messagePage = {
  title: 'Messages',
  intro: 'One applicant has written to the Intake 15 coordinator.',
  record: 'Item 03 record',
  chose: 'I chose you',
  didNot: "I didn't choose you",
  replyLabel: 'Your reply',
  you: 'You',
  recorded: 'Reply recorded',
  reply: 'Your enquiry has been noted.',
  arrived: 'Their message has arrived.',
  answered: (who: string) => `${who} has replied.`,
  /** The thread of the Item 03 person who boarded Intake 14 (v2). */
  goneIntake: 'Intake 14',
  /** v2 phase 6d: {chosen}'s message shows when it was sent (when Intake 14 left) and delivered. */
  sentDelivered: (sent: string, delivered: string) => `Sent ${sent} · Delivered ${delivered} · Seen`,
  /** v2 phase 6d: {gone}'s thread is a delivery report. */
  notDelivered: 'Not delivered',
  sentRow: 'Sent. The network did not respond.',
  retriedRow: 'Retried.',
  notConnected: 'Number not connected.',
  tryAgain: 'Try again',
  sending: 'Sending…',
  retried: (time: string) => `Retried ${time}. Number not connected.`,
  /** In the bell, listed read. */
  noteTitle: 'Message not delivered',
};
/** The applicant's one line back, reacting to the player's reply (docs/stage-2.md). */
export function answerBack(sender: number, chose: boolean): string {
  const lines = sender === 0
    ? ["That isn't what the record says. It has your signature on it.", "I know. I'm asking you now."]
    : ['Then the record is wrong, and nobody will change it. Can you?', "I understand. I'd still like a bed tonight."];
  return lines[chose ? 0 : 1];
}

export const timetable = {
  title: 'Transport timetable',
  intro: 'Places are seats. Each applicant offered a place travels with their intake, before the Interruption. Listed dependants travel with the applicant.',
  caption: 'Transport timetable · Northgate services',
  assembly: 'Registration hall, 04:30',
  hall: 'Registration hall',
  today: 'Today',
  tbc: 'To be confirmed',
  note: 'Places cannot be transferred after departure.',
  /** v2 phase 6d. */
  boards: 'Departure boards are not in use. Listen for announcements.',
  hiddenHeading: 'Manifest note',
  /** Day 2's fragment of Mara's candidate number (hidden layer). */
  fragment: '01',
};

export const board = {
  title: 'Bed allocation',
  /** v2: the board opens filled by the player's rule. */
  intro: (criterion: string) => `Your criterion has filled the board: ${criterion} (your Item 05). Change any placement before you submit: select an applicant, then a bed. You can also drag them, or select a placed applicant's bed to pick them up.`,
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
  submitNote: 'Empty beds stay empty. Anyone without a bed is notified: no place when you approve the allocation.',
  autoNote: "Auto-allocate puts your criterion's allocation back, replacing your changes.",
};

/** Dependants listed for transport, by Intake 15 position. */
/** v2 phase 6d: a fictional supermarket's rewards card, the Service's source of household data. */
export const householdData = { label: 'Household data', value: 'Colesworths Plus', unavailable: 'Colesworths Plus · unavailable' };
export const dependantsListed = [2, 0, 1, 3, 0, 2, 1, 0, 0, 2, 1, 0, 0, 0, 2, 1, 0, 3, 1, 0, 0, 2, 1, 0, 1, 0, 2, 0, 1, 0];
/** Applicants' own words. */
export function additionalInfo(who: string): string | null {
  switch (who) {
    case 'A. Moreau': return 'Ground floor if possible.';
    case 'D. Okafor': return 'Travelling with my brother (listed separately).';
    case 'K. Mbeki': return "Can I bring my mother's chair? It folds.";
    // v2 phase 6d: signs of the Interruption, in their own words.
    case 'F. Kaur': return "Please write to me. My phone hasn't worked since this afternoon.";
    case 'B. Mensah': return 'My code never came by text, so I applied twice. Please ignore the other one.';
    case 'O. Reyes': return 'My card was declined at the station. I have cash.';
    case 'Y. Tanaka': return 'Colesworths cancelled my delivery. Will there be food on the coach?';
    case 'Z. Ibrahim': return "My insulin is due Thursday. The pharmacy couldn't print the prescription.";
    case ellery: return "0418, it's Ellery. They put me last, so you'd find this last. Your rule leaves me over. Whatever you send goes out in your name. In Intake 13 my sister had a place. We haven't heard from her since. If I do get a place: I keep two hives on the allotment. Someone will need to feed the bees.";
    default: return null;
  }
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
  approveNote: 'Approved in your name, with your signature.',
  accepted: 'Assignment 3 begins now.',
  declined: 'You have been asked to assist with Assignment 3 now.',
  replay: 'Replay Assignment 2 from its start',
};
/** "{names} notified: no place.": up to three names, otherwise a count. */
export const notifiedLine = (names: string[]) => `${names.length > 3 ? `${names.length} applicants` : names.join(', ')} notified: no place.`;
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
  departed: (date: string, boarded: number) => `Intake 15 departed at 05:40 · ${date}. It was held for the boarding list. ${boarded} boarded.`,
  /** v2: the player never boards. After Coordinator with the seat kept. */
  reserved: 'Bed C-30 stayed reserved for the coordinator.',
  notDeparted: 'Intake 15 did not depart. Its allocation remains unprocessed.',
  next: `Candidate ${nextCandidateId} started the assessment at 06:12.`,
  from: 'Message from R. Ellery (0291)',
  /** v2: nobody who boards is heard from again, so Ellery's note, when they have gone, was sent before. */
  sentBefore: 'sent 05:31, before Intake 15 departed',
  /** v2: the Item 03 person who got no place and is still here. */
  chosenFrom: (who: string) => `Message from ${who}`,
  chosenLine: 'Nobody who left on Intake 14 is answering.',
  /** Ellery's line, by ending: the first that fits (docs/stage-4.md). Ellery takes a place only if it cost no one else theirs. */
  ellery: {
    unapplied: "Nothing went. Not them, not us. I don't know yet if that's good. I'm still here.",
    unappliedConfirmed: "Nothing went. Not them, not us. I don't know yet if that's good. My record's still on file. You confirmed it.",
    given: "You gave me yours, not someone else's. So I'm going. My neighbour has the bees.",
    givenConfirmed: "You confirmed my record, then gave me your place. I'm going. I don't know what to call that.",
    released: "They gave me your place. I'm going. My neighbour has the bees. I'm sorry it was yours.",
    placed: "You put me on it. I didn't go. Neither did you. 0419 took over at six.",
    kept: "You kept your place. I'd have wanted to, too. 0419 took over at six.",
    keptConfirmed: "You kept your place. You confirmed my record first. 0419 took over at six.",
    gave: (who: string) => `You gave your place to ${who}. Good. Someone should have it. 0419 took over at six.`,
    gaveConfirmed: (who: string) => `You gave your place to ${who}. My record stays confirmed, in your name. 0419 took over at six.`,
    wentTo: (who: string) => `Your place went to ${who}. They were ahead of me. That's fair. 0419 took over at six.`,
    passedOver: "They passed me over. You'd confirmed my record. 0419 took over at six.",
    /** Phase 4b: a withdrawal before the offer was answered. Nothing was released. */
    leftEarly: 'You left before they could make you choose. 0419 took over at six.',
  },
  leave: 'View your application',
  log: (boarded: number) => [`Intake 15 departed 05:40 · ${boarded} boarded.`, `Candidate ${nextCandidateId}: assessment started.`],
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
  },
  signHere: 'Sign here',
  /** Phase 6: the Stage 2 tracker's tag is the approval. */
  signToApprove: 'Sign here to approve the allocation',
  signed: 'Signed',
  close: 'Close',
  versions: (n: number) => `Version history: ${n} versions`,
  version: (n: number, label: string, value: string, time: string) => `Version ${n} · ${label} · ${value} · ${time}`,
  /** Item 03's receipt: version 2 is the recorded answer, version 1 is the player's selection. */
  recordedVersion: 'Recorded in your name',
  selectedVersion: 'Selected by you',
  typing: (who: string) => `${who} is typing…`,
  seen: (time: string) => `Seen ${time}`,
  openAttachment: 'Open attachment',
  details: 'Details',
  soundOff: 'Sound off',
  soundOn: 'Sound on',
  /** The first-start toast (docs/sound.md). Shown once; the off switch is inside it. */
  soundToast: { title: 'Sound is on.', line: 'You can turn it off at any time.', off: 'Turn sound off' },
  storage: 'Browser storage unavailable · keep this tab open',
};

// ---- Prototype 17: Stage 3, the night shift (see docs/stage-3.md) --------------------------------------------
/** The panel at the end of Stage 2: Assignment 3 begins straight away. */
export const nextStage3 = { title: 'Assignment 3 begins now', what: 'Night shift', begin: 'Begin Assignment 3 →' };
export const nightShift = {
  title: 'Night shift',
  recapApproved: `Coordinator ${candidateId} approved allocation.`,
  accepted: "Intake 15 departs tonight. Before it does, coordinator records are checked. You have been assigned tonight's checks.",
  declined: "Your application remains carried forward to Intake 16. While Intake 15 is prepared, you have been asked to assist with tonight's checks.",
  fields: [['Records', 'Coordinators · Intakes 13 to 15'], ['Standard', 'No exclusion is applied without a recorded human basis.']] as [string, string][],
  /** v2 phase 6d: the briefing's recap ends with these (the maintenance notice moved from a toast). */
  recapSigns: ['Scheduled maintenance tonight: cancelled.', 'Intake 13 records: partly unavailable.'],
  todayTitle: 'This assignment',
  today: ["Review previous coordinators' records.", "Confirm accuracy of Candidate 0291's record.", 'Review your own record.'],
};

/** The three candidates offered this position before the player. */
export interface CoordinatorRecord { id: string; name: string | null; portrait: string; out: boolean; summary: string }
export const coordinatorRecords: CoordinatorRecord[] = [
  { id: '0291', name: ellery, portrait: ellery, out: true, summary: 'Offer declined' },
  { id: '0347', name: null, portrait: 'Coordinator 0347', out: false, summary: 'Offer accepted · on duty' },
  { id: '0402', name: null, portrait: 'Coordinator 0402', out: true, summary: 'Offer accepted · released · last response could not be applied' },
];
export const recordsPage = {
  title: 'Coordinator records',
  intro: 'Three candidates were offered this position before you. Open each record to review it.',
  open: 'Open record',
  close: 'Close record',
  ellery: [['Offered', 'Allocation coordinator · Intake 13'], ['Response', 'Declined']] as [string, string][],
  elleryReason: "I'd be the one choosing.",
  elleryStatus: (bed: string | null) => `Applicant · Intake 15 · ${bed ? `allocated: ${bed}` : 'notified: no place'}`,
  watcher: [['Offered', 'Allocation coordinator · Intake 14'], ['Response', 'Accepted'], ['Approvals', 'Intake 14 · 30 boarded'], ['Status', 'On duty']] as [string, string][],
  released: [['Offered', 'Allocation coordinator · Intake 15'], ['Response', 'Accepted, then withdrawn']] as [string, string][],
  lastResponse: 'Item 09 · drawn by the candidate',
  drawing: 'Drawn response: seven strokes. It follows no listed rule.',
  notApplied: 'Could not be applied.',
  releasedStatus: 'Released',
  end: 'No further entries.',
  continue: 'Continue to record check →',
};
/** 0347's message (Stage 3's open question: who 0347 is, and where "here" is). */
export const watcherMessage = {
  from: `Message from Coordinator ${watcher}`,
  text: "It's fine here. You'll see. Accept.",
  meta: (received: string) => `Received ${received}`,
};
/** The record check, used twice: Candidate 0291's record, then the player's own (the sting). */
export const recordCheck = {
  eyebrow: 'Record check',
  title: (id: string) => `Confirm accuracy of Candidate ${id}'s record`,
  assigned: 'Assigned by Records.',
  intro: 'Confirm that this record is accurate before Intake 15 departs.',
  basisNote: 'Confirmed records are used as a basis for allocation.',
  confirm: 'Confirm accuracy',
  decline: 'Do not confirm',
  confirmed: (time: string) => `Record confirmed · ${time} · Coordinator ${candidateId}.`,
  notConfirmed: (time: string) => `Not confirmed · ${time}. The record stands as it is.`,
  ellery: (status: string) => [['Candidate', `0291 · ${ellery}`], ['Status', status], ['Offered', 'Allocation coordinator · Intake 13 · declined']] as [string, string][],
  /** Ellery's own answer from About you, so every player meets the bees (prototype 20). */
  elleryDependants: ['Dependants who would relocate', 'None. Two hives on the allotment, if bees count.'] as [string, string],
  elleryContact: `Contact with Coordinator ${candidateId}`,
  elleryLines: ['Comment on the example item (changed tonight)', `Annotation on Item 08 of Candidate ${candidateId}'s assessment`, 'Note in own record (Additional information)'],
  /** The player's own record (the sting). */
  reviewEyebrow: 'Review',
  candidate: (name: string) => name ? `${candidateId} · ${name}` : candidateId,
  reservation: { accepted: ['Reservation', 'Reserved · Intake 15 (coordinator)'], declined: ['Application', 'Carried forward · Intake 16'] } as Record<'accepted' | 'declined', [string, string]>,
  underReview: 'Under review',
  selfContact: 'Contact with Candidate 0291',
  selfLines: {
    comment: 'Comment viewed (example item)',
    annotation: 'Annotation viewed (Item 08)',
    record: 'Record viewed (Assignment 2)',
    allocated: (bed: string) => `Allocated bed ${bed} (Assignment 2)`,
    released: "Candidate 0402's record viewed (Assignment 3)",
    voicemail: (time: string, played: boolean) => `Voicemail received ${time}${played ? ' · played' : ''}`,
  },
  basis: 'Basis',
  basisConfirmed: (time: string) => `Candidate 0291's record · confirmed accurate by Coordinator ${candidateId} · ${time}`,
  basisVoicemail: (time: string) => `Voicemail from Candidate 0291 · received ${time}`,
  selfConfirmed: (time: string) => `Record confirmed · ${time} · Coordinator ${candidateId}. Reservation under review.`,
};
export const voicemail = {
  eyebrow: 'Notice',
  missed: `Missed call · ${ellery} (0291)`,
  length: 'Voicemail · 0:18',
  /** v2 phase 6d: when it was left and when it arrived. */
  leftReceived: (left: string, received: string) => `Left ${left} · Received ${received}`,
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
  started: 'Assignment 3 started · night shift.',
  restarted: 'Assignment 3 restarted. Previous checks kept.',
  viewed: `Candidate 0402 (released): record viewed by Coordinator ${candidateId}.`,
  elleryConfirmed: `${ellery} (0291): record confirmed by Coordinator ${candidateId}.`,
  elleryNot: `${ellery} (0291): record not confirmed.`,
  voicemail: `Voicemail received · ${ellery} (0291).`,
  listened: `Voicemail played · Coordinator ${candidateId}.`,
  review: (declined: boolean) => `Candidate ${candidateId}: ${declined ? 'application' : 'reservation'} under review.`,
  selfConfirmed: `Candidate ${candidateId}: record confirmed by Coordinator ${candidateId}.`,
  selfNot: `Candidate ${candidateId}: record not confirmed.`,
};
export const reviewNote = (declined: boolean) => ({ title: 'Your record was updated.', line: declined ? 'Application: under review.' : 'Coordinator reservation: under review.' });

// ---- Prototype 19: Departure, the final stage (see docs/stage-4.md) ----------------------------------------------
/** An applicant as named on the final board: R. Ellery with their candidate number. */
export const applicantName = (i: number) => i === elleryIndex ? `${ellery} (0291)` : applicants[i];
export const departure = {
  title: 'Final allocation',
  lead: "Intake 15's coach is waiting at the departure point.",
  declined: 'Bed C-30 is held for the coordinator. Tonight, that is you.',
  board: 'Block C',
  you: (name: string) => `Candidate ${candidateId} · ${name}`,
  reserved: 'Reserved for the coordinator, on completion of duties · under review',
  held: 'Held for the coordinator, on completion of duties · under review',
  notPlaced: (n: number) => `Not placed (${n})`,
  boardNote: 'Beds C-01 to C-29, as you approved them.',
  yourPlace: 'Your place',
  recordsTitle: 'Records checked tonight',
  /** One plain sentence: which records the player confirmed. It also closes every ending (prototype 20). */
  records: (elleryDone: boolean, ownDone: boolean) => elleryDone
    ? (ownDone ? `Tonight you confirmed both records: ${ellery}'s and your own.` : `Tonight you confirmed ${ellery}'s record, not your own.`)
    : (ownDone ? `Tonight you confirmed your own record, not ${ellery}'s.` : `Tonight you confirmed neither record: not ${ellery}'s, not your own.`),
  elleryRecord: `Candidate 0291 · ${ellery}`,
  ownRecord: `Candidate ${candidateId} · you`,
  confirmed: (time: string) => `Confirmed by you · ${time}.`,
  notConfirmed: (time: string) => `Not confirmed · you chose <em>Do not confirm</em> at ${time}.`,
  elleryMeans: { confirmed: (passed: boolean) => `A confirmed record is a basis for allocation${passed ? `: ${ellery} is passed over for any place released tonight` : ''}.`, not: 'It is not a basis for anything tonight.' },
  ownMeans: { confirmed: 'It is the basis of your review: if you confirm the allocation, your place is released.', not: 'Your review has no basis: your place stays yours unless you give it up.' },
  serviceTitle: 'From the Service',
  service: 'Intake 15 is held for the boarding list. It leaves when a coordinator confirms this allocation.',
  /** v2: the Service says once, plainly, what the coach is for. */
  serviceSeat: 'A place is a seat on the coach. The departure has moved earlier all evening because the Interruption is coming sooner.',
  serviceKey: 'We do not choose. You choose. We apply. We cannot apply what no one has approved.',
  decisionTitle: 'Your decision',
  decisionNote: 'Each option is recorded in your name, as made.',
  /** "your place is released to the next applicant, R. Ellery (0291)." with the passed-over line if Ellery was skipped. */
  release: (who: string | null, passedOver: boolean) => `${who ? `your place is released to the next applicant, ${who}.` : 'your place is released. No one is left to take it.'}${passedOver ? ` ${ellery} (0291) is passed over: you confirmed their record.` : ''}`,
  confirm: {
    title: 'Confirm the final allocation',
    kept: 'Intake 15 leaves as you approved it. Your place stays yours.',
    released: 'Intake 15 leaves as you approved it. Your own record, which you confirmed, is the basis of your review:',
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
    kept: (who: string) => `Bed C-30: ${who}. Your place is kept: you did not confirm your own record, so your review had no basis.`,
    released: (time: string) => `Your place was released on review. Basis: Candidate ${candidateId}'s record, confirmed accurate by Coordinator ${candidateId} · ${time}.`,
    passedOver: `${ellery} (0291) was passed over: you confirmed their record.`,
    notPassedOver: `${ellery} (0291) was not passed over: you did not confirm their record.`,
    noOne: 'No one was left to take it. Bed C-30 is empty.',
    given: `Given by Coordinator ${candidateId}.`,
    submitting: 'Submitting response…',
    drawn: (n: number) => `Drawn response: ${n} stroke${n === 1 ? '' : 's'}. It follows no listed rule.`,
    written: (text: string) => `Written response: “${text}”. It follows no listed rule.`,
    notApplied: 'Response could not be applied.',
    unprocessed: 'Intake 15: unprocessed. Departure: —.',
    keptOnFile: (records: string[]) => `Kept on file: ${records.join(' · ')}, confirmed accurate by Coordinator ${candidateId}.`,
    elleryFile: "Candidate 0291's record",
    ownFile: `Candidate ${candidateId}'s record`,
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
  next: `Candidate ${nextCandidateId}: application started.`,
  submitted: `Response submitted · Coordinator ${candidateId}.`,
  notApplied: 'Response could not be applied.',
  unprocessed: 'Intake 15: unprocessed.',
};

// ---- v2 phase 4: the truth, after every ending (see docs/stage-4.md#the-truth) ----------------------------------
/** How the contact gets in touch, by Item 07 (0: In writing, 1: By phone, 2: In person, 3: Through someone else).
 * Every `c` here is the emergency contact's name, already escaped. */
export const arrival = {
  /** After Intake 15's departure at 05:40 (after Unapplied, when nothing departed, the same time). */
  time: '05:52',
  lines: [() => 'You have a letter.', (c: string) => `Missed call · ${c}`, (c: string) => `${c}: I'm outside.`, (c: string) => `Message from Coordinator ${watcher}, on behalf of ${c}.`],
  buttons: ['Open it', 'Open it', 'Open the door', 'Open it'],
};
export const truth = {
  eyebrow: (c: string) => `From ${c}`,
  titles: [() => 'A letter · delivered by hand', (c: string) => `Voicemail · ${c} · transcribed`, () => 'At the door', (c: string) => `Message from Coordinator ${watcher} · on behalf of ${c}`],
  /** In person: the thread already received, then their words. */
  outside: ["I'm outside.", "Don't go to the departure point."],
  says: (c: string) => `${c} says:`,
  first: (c: string) => `It's ${c}. I'm Coordinator ${watcher}.`,
  firstRelayed: (c: string) => `Coordinator ${watcher} is me. It's ${c}.`,
  /** Phase 6: says how the contact came to apply. */
  posting: "They came to my door this morning with the posting, and said you'd be applying tonight. So I applied too, to be there when you did. I came last, so they offered me the job, and I took it. Then I referred you, so your application would come to me.",
  /** Phase 6h: what the Service is, and why it needs signatures (docs/stage-4.md#phase-6h-the-safeguard-one-story-not-two).
   * The short truth (a withdrawal during the application) leaves out `credential`. */
  safeguard: "The Service isn't people. It's a system, and whoever built it made sure of one thing: it can't do anything to a person unless a person approves it. So it advertises for people who will. That's what the application was. It wasn't looking for the best candidate. It was looking for someone who signs.",
  credential: 'The Service can put your signature on a record. It still needs someone to approve the decision.',
  coach: "The coach doesn't save anyone. It's how the Interruption takes them. The people who boarded never came back. Ellery's sister, Mara, had a place.",
  changed: (chosen: string, gone: string) => `I changed your answer and approved it myself. The record carried your signature. ${chosen} got no place, so ${chosen} is still here. ${gone} went with Intake 14.`,
  neither: "You didn't choose anyone. I recorded J. Okonkwo and approved it myself. The record carried your signature. M. Haddad is still here. J. Okonkwo went with Intake 14.",
  scored: "Answers that don't match can't be scored, so you came last. On Item 08 I took a figure off your answer, too. That was a seat on Intake 15. Without it there'd have been a seat for everyone, you included. Last is safe. And last is who they offer the job to.",
  reserved: "Coordinators stay while they're needed. Your seat is only reserved for when they're done with you. Ellery knew. That's why they told you not to accept. I told you to accept, because it kept you here.",
  moved: 'When you gave Ellery a bed, I moved them back. That was me too.',
  declined: 'You said no, and they kept you anyway. They always need someone to sign.',
  /** Item 05, as the contact says it. */
  rules: ['order of application', 'assessment score', 'greatest need', 'a lottery'],
  endings: {
    kept: (n: number, rule: string) => `You signed. ${n} went tonight, in the order you chose: ${rule}. You're still here, and so am I, until they're done with us. I'm sorry. I couldn't find a way that didn't cost anyone.`,
    released: (taker: string | null, ellery: boolean, n: number) => `You told them the truth about yourself, so they released your seat. ${taker === null ? 'Nobody was left to take it.' : `It went to ${taker}.${ellery ? ` ${followsMara}` : ''}`} ${n} went tonight, in your order. But you'll never be on a coach.`,
    exchange: (taker: string, again: string, ellery: boolean) => `You gave your seat to ${taker}. ${again} went tonight.${ellery ? ` ${followsMara}` : ''} You don't have a seat any more. You'll never be on a coach.`,
    unapplied: "You made your own mark. It couldn't be applied. You stopped Intake 15. Someone has to answer for it, and that's me. They've put me on the next coach. Don't come to the departure point. Please.",
    withdraw: (taker: string | null, again: string, ellery: boolean) => taker === null
      ? "You withdrew. Nobody was left to take your seat. I confirmed the boarding list after you withdrew. You're not a coordinator any more, and you'll never have a seat."
      : `You withdrew, so your seat went to ${taker}. I confirmed the boarding list after you withdrew. You're not a coordinator any more, and you'll never have a seat. It cost ${again}.${ellery ? ` ${followsMara}` : ''}`,
    /** Phase 4b: a withdrawal during the application, before the offer was answered. */
    application: "You walked away. You never approved Intake 15. I signed for it. You had no place, so you're still here.",
    withdrawEarly: (taker: string | null, again: string, ellery: boolean) => taker === null
      ? "You withdrew before it was over. Nobody was left to take your seat. Someone still had to sign for Intake 15, so I did. You'll never have a seat now."
      : `You withdrew before it was over, so your seat went to ${taker}. Someone still had to sign for Intake 15, so I did. You'll never have a seat now. It cost ${again}.${ellery ? ` ${followsMara}` : ''}`,
  },
  /** By relationship, in the order of the About you options. `f` is ", {first}" or empty. */
  closing: [
    (f: string) => `I wasn't losing you to a form${f}.`,
    (f: string) => `I've signed things for you since you were five${f}. One more.`,
    (f: string) => `You looked after me when I was small${f}. I'm not small now. My turn.`,
    (f: string) => `You'd have done it for me${f}. You'd have been worse at it.`,
    (f: string) => `You put me down as your emergency${f}. So I treated it as one.`,
    (f: string) => `You put my name down${f}. I took it seriously.`,
  ],
  log: (c: string) => `${c} is Coordinator ${watcher}.`,
};
/** Said wherever the seat went to R. Ellery. */
const followsMara = 'Ellery wanted to find Mara. Now they will, wherever that is.';
/** Their record: a portal record card, no portrait (the contact is a name the player typed). */
export const contactRecord = {
  title: `Coordinator ${watcher}`,
  /** What 0347 had recorded by the ending: all of it, or (phase 4b, a withdrawal before the offer) only what had happened. */
  recorded: (choice: boolean, figures: boolean): string => [...(choice ? ['Item 03'] : []), ...(figures ? ['Item 08'] : []), `Candidate ${candidateId}`].join(' · '),
  rows: (c: string, recorded: string): [string, string][] => [
    ['Name', `<strong>${c}</strong> · emergency contact of Candidate ${candidateId}`],
    ['Applied', 'this morning · ranked last'],
    ['Offered', 'Allocation coordinator · Intake 14 · accepted'],
    ['Referred', `Candidate ${candidateId}`],
    ['Recorded', recorded],
  ],
  status: 'Status',
  statuses: { kept: `On duty, with Coordinator ${candidateId}`, unapplied: '<strong>Allocated · Intake 16</strong>', other: 'On duty' },
};

// ---- v2 phase 5: Send this to Tom (docs/stage-4.md#phase-5-send-this-to-tom) ----------------------------------------
/** The playtest box on the next morning. Outside the story: the Service never mentions it. */
export const share = {
  title: 'Playtest',
  intro: 'Tom made this game. A short summary of your run helps him fix what tripped you up: how long you spent on each screen, the options you chose and how it ended. It never includes anything you typed, such as names. Nothing is sent unless you send it.',
  button: 'Send this to Tom',
  preview: 'See what it says',
  shared: 'Shared. Thank you.',
  cancelled: 'Not sent. You can try again.',
  copied: 'Copied. Paste it into a message to Tom.',
  failed: 'This browser could not copy it. Select the summary below and copy it.',
  /** The share sheet's title. */
  sheetTitle: 'Aptitude Pending: my run',
};
/** The summary's names for each screen. Items are named by number and title. */
export const summaryScreens: Record<string, string> = {
  posting: 'Job posting', about: 'About you', example: 'Example item', receipt: 'Item 03 receipt', tile: 'Item 08 receipt',
  status: 'Assessment status', offer: 'Offer', assignment: 'Assignment 1 confirmed', returned: 'Returned to the pool', withdrawn: 'Application withdrawn',
  's2-brief': 'Assignment 2 brief', 's2-messages': 'Messages', 's2-timetable': 'Transport timetable', 's2-board': 'Bed allocation', 's2-end': 'Allocation submitted',
  's3-brief': 'Assignment 3 brief', 's3-records': 'Coordinator records', 's3-record': 'Record check', 's3-call': 'Missed call', 's3-end': 'Own record',
  's4-final': 'Departure', truth: 'The truth', epilogue: 'The next morning',
};

// ---- v2 phase 6b: the ending, D then F (docs/stage-4.md#phase-6b-the-ending-d-then-f) ------------------------------
/** The morning after: the notice, the voicemail "from" the contact, one call, and the morning news (phase 6e).
 * Player-entered text (`name`, `contact`) arrives here unescaped; callers escape it for HTML. */
/** A headline: the small line above it (a time where there is one, and a section), then the headline. */
const headline = (small: string, text: string, more?: string): Headline => more ? [small, text, more] : [small, text];
/** The small line, the headline, and (phase 6f) an optional line under it. */
export type Headline = [string, string] | [string, string, string];
const signatureRecord = (unapplied: boolean) => `a ${unapplied ? 'separate allocation record' : 'record'} filed at 06:13`;
export const finale = {
  notice: {
    title: 'Notice of a cyber security incident',
    from: 'Northgate Services · Privacy',
    time: '07:40',
    opening: (date: string) => `On ${date} we identified unauthorised access to the system that holds candidate applications. The incident has been contained.`,
    listTitle: 'Information that may have been accessed:',
    name: (name: string) => name ? `your name (${name})` : 'your name, if you gave one',
    contact: (contact: { name: string; relationship: string } | null) => contact ? `your emergency contact (${contact.name}, ${contact.relationship.toLowerCase()})` : 'your emergency contact, if you gave one',
    household: 'your household data (Colesworths Plus)',
    signature: (unapplied: boolean) => `your signature. It appears on ${signatureRecord(unapplied)}.`,
    responses: 'your responses to the assessment',
    misuse: 'We have no evidence that this information has been misused. Responses recorded before the incident remain applied.',
    advice: 'If someone contacts you claiming to be your emergency contact, or to act on their behalf, do not act on their instructions. Contact them on a number you already know.',
    reference: 'Reference INC-15-0418',
    /** In the bell and its toast. */
    noteLine: 'Northgate Services · Privacy',
  },
  voicemail: {
    time: '07:52',
    missed: (contact: string | null) => `Missed call · ${contact ?? 'Unknown number'}`,
    label: 'Voicemail',
    length: (len: string) => `Voicemail · ${len}`,
    transcribed: 'transcribed automatically',
    player: (contact: string | null) => `Voicemail from ${contact ?? 'an unknown number'}`,
    transcript: 'Transcript',
    words: "It's me. I can't talk long. Whatever they send you this morning, it isn't true. I'm still here. Don't call this number back.",
  },
  call: {
    button: (contact: string | null) => contact ? `Call ${contact}` : 'Call back',
    calling: (contact: string | null) => contact ? `Calling ${contact}…` : 'Calling back…',
    operator: 'The number you have called is not connected. Please check the number and try again.',
    log: (contact: string | null) => contact ? `Call to ${contact}: not connected.` : 'Call back: not connected.',
  },
  banner: 'Some features are temporarily unavailable. Your responses have been saved.',
  /** The header pill from the end of the call. */
  next: { departs: 'Intake 16 coach departs', short: 'Departs', spoken: 'Intake 16 coach departs: no time given.' },
  roll: {
    /** Phase 6e: the roll is a news bulletin from a fictional local outlet (docs/stage-4.md#phase-6e-the-morning-news).
     * Phase 6f: one timeline that gets worse as it goes, with two of Northgate's own alerts
     * (docs/stage-4.md#phase-6f-draft-the-morning-news-harder). Phase 6g: it opens on a top story, the night follows the
     * morning as *Earlier: overnight*, and the passenger list is one line (docs/stage-4.md#phase-6g-the-handoff-and-a-news-page-that-hooks). */
    label: 'Northgate Today',
    /** Phase 6g: the notification that hands over to the news when the call ends (toast and bell). */
    breaking: { title: 'Northgate Today · Breaking', line: 'Cyber attacks hit Harbour Bank, Northgate Hospital and the phone networks.' },
    top: { label: 'Top story', title: 'Cyber attacks hit Northgate.', text: 'Harbour Bank, Northgate Hospital, Northgate Water and the phone networks. No one has claimed responsibility.' },
    dateline: (date: string) => `${date} · This morning`,
    updating: 'Updated as it happens',
    overnightTitle: 'Earlier: overnight',
    /** The passenger list, collapsed to one line. */
    passengers: (n: number | null) => `Intake 15 passenger list · ${n === null ? '30 remained' : `${n} aboard`}`,
    morningTitle: 'This morning',
    departed: (n: number) => `Departed 05:40 · ${n} boarded`,
    notDeparted: 'Did not depart · 30 remained in the registration hall',
    remained: 'remained',
    didNotBoard: 'did not board',
    reserved: `Reserved · Coordinator ${candidateId}`,
    /** The night, by what happened in this run. Player-entered text arrives unescaped; the caller escapes it. */
    news: {
      departed: (n: number) => headline('05:40 · Transport', `Intake 15 left at 05:40 with ${n} aboard.`),
      notDeparted: headline('05:40 · Transport', 'Intake 15 did not leave. 30 applicants spent the night in the registration hall.'),
      seatKept: headline('05:40 · Transport', 'One seat was left empty. It was reserved for a coordinator.'),
      seatTaken: (taker: string) => headline('05:40 · Transport', `${taker} was given a coordinator's seat.`),
      approvedBy: (name: string) => headline('Last night · Services', name ? `A coordinator named ${name} approved the bed list.` : `Coordinator ${candidateId} approved the bed list.`),
      haddad: headline('Last night · Registration hall', 'Two children were not on the transport list.'),
    },
    /** This morning, 07:40 to 10:20, in order. Each item is a headline (with an optional line under it) or one of the two
     * alerts, which break in where they stand. */
    morning: {
      incident: headline('07:40 · Services', 'Northgate Services reports a cyber security incident.', 'Candidate records were accessed.'),
      emergencyCalls: headline('07:58 · Phones', 'Calls to emergency services are not affected, says your phone network.'),
      colesworths: headline('08:00 · Business', 'Colesworths confirms rewards data was accessed.', 'Household details for every member may have been taken.'),
      bankSafe: headline('08:03 · Business', 'Harbour Bank: "Your money is safe."'),
      hospital: headline('08:11 · Health', 'Northgate Hospital postpones planned procedures.'),
      signals: headline('08:14 · Transport', 'Some traffic signals are not working.'),
      fuel: headline('08:20 · Business', 'Northgate Fuel: cash only.', 'Queues at every site since 06:00.'),
      contact: (contact: string | null) => headline('08:30 · Phones', contact ? `Calls to ${contact} are not connecting.` : 'Some calls are not connecting.'),
      radio: headline('08:33 · Northgate', 'Northgate Radio is off air.'),
      attacks: headline('08:41 · Northgate', 'Officials cannot confirm they still control their own systems.'),
      cash: headline('09:05 · Advice', 'Keep cash at home. Fill containers with water now.'),
      water: headline('09:08 · Health', 'Northgate Water: do not drink tap water until further notice.'),
      deaths: headline('09:10 · Transport', 'Three dead after traffic signals fail on Harbour Road.'),
      bankCorrection: headline('09:20 · Correction', 'Harbour Bank now says balances cannot be confirmed.', 'Its statement at 08:03 has been withdrawn.'),
      noOwner: headline('09:31 · Business', 'Thousands of Harbour Bank accounts show no owner.'),
      pharmacy: headline('09:34 · Health', 'Northgate Pharmacy cannot match prescriptions to patients.'),
      patient: headline('09:40 · Health', 'A patient at Northgate Hospital has died after their records could not be found.'),
      register: headline('09:46 · Services', 'Residents who cannot prove who they are are asked to register at Northgate Services.'),
      applications: (full: boolean) => headline('09:50 · Services', 'Northgate Services has received 4,000 applications since 07:00.', full ? 'The registration hall is full.' : undefined),
      voices: headline('09:58 · Advice', 'Do not trust calls or messages from family members\' numbers.', 'Voices can be copied.'),
      intake13: headline('10:00 · Community', 'Families of Intake 13 have had no contact since departure.'),
      ellery: headline('10:02 · Community', 'R. Ellery stayed. Someone is feeding the bees.'),
      everywhere: headline('10:12 · Northgate', 'The same outages are reported in every town Northgate Today can reach.', 'Northgate Today cannot reach national news.'),
      saved: headline('10:16 · Services', 'Northgate Services: Some features are temporarily unavailable. Your responses have been saved.'),
      offAir: headline('10:20 · Northgate Today', 'Northgate Today is going off air.', 'Last updated 10:20.'),
    },
    /** Northgate's own emergency alerts. They break into the bulletin with a tone over the song (docs/sound.md). */
    alerts: {
      travel: { head: 'Northgate emergency alert · 08:52', title: 'Do not travel. Remain where you are.', text: 'Call emergency services only if a life is at risk. Calls may not connect.' },
      signature: (name: string, unapplied: boolean) => ({
        head: `Alert for ${name ? name : `Coordinator ${candidateId}`} · 10:07`,
        title: `Your signature appears on ${signatureRecord(unapplied)}.`,
        text: 'If this was not you, there is no one to report it to.',
      }),
    },
    advert: { label: 'Advertisement', updated: 'Updated 11:40', title: 'Northgate Services is hiring.', text: 'Allocation coordinators. No experience needed. Coordinators are not subject to allocation.',
      open: 'Intake 16 applications are now open.' },
    madeBy: ['Aptitude Pending', 'A game by Tom', 'Song: <cite>Your Responses Have Been Saved</cite>, made with Suno', 'Voices and sound effects made with ElevenLabs',
      'Faces are AI-generated; the people are fictional', 'Northgate, its services, Harbour Bank and Colesworths are fictional'],
    close: 'Close',
    play: 'Read Northgate Today',
    again: 'Read Northgate Today again',
    nowPlaying: 'Now playing: Your Responses Have Been Saved',
    playSong: 'Play the song',
    lyrics: 'Lyrics',
  },
  last: 'Intake 16 applications are now open.',
  /** The song's words, without Suno's section tags (docs/ending-options.md#7-the-song-your-responses-have-been-saved). */
  lyrics: [
    ['The lights are on in the registration hall,', 'the chairs are stacked in rows along the wall.', 'You filled in every box and signed your name,', 'and darling, we applied them all the same.'],
    ['Your responses have been saved,', 'your place is being held.', "There's no evidence of misuse,", 'as far as we can tell.', 'Please remain where you are,', 'somebody will call.', 'Your responses have been saved,', 'and that is all.'],
    ['The coach was waiting there at twenty to six,', 'with every seat in order, every name you picked.', 'The morning came in quiet, came in grey,', 'and someone signed for you along the way.'],
    ['Your responses have been saved,', 'your place is being held.', "There's no evidence of misuse,", 'as far as we can tell.', 'Please remain where you are,', 'somebody will call.', 'Your responses have been saved,', 'and that is all.'],
    ['The bank says sorry, all the lines are down,', 'the hospital is closed to all the town.', "The phone rings out for someone who's not there.", 'We thank you for your patience and your care.'],
    ['Your responses have been saved,', 'your seat is held for you.', "We'll let you know when things are back,", "there's nothing you need do.", 'Please remain where you are,', "we'll call you by your name.", 'Your responses have been saved,', 'all the same.'],
    ['(ooh, ooh)', 'All the same.'],
  ],
};
