// Narrative content only: player-facing wording and people, taken word for word from the docs
// (opening-sequence.md, stage-2.md, ui.md). No progression logic: that lives in state.ts.
import type { Tile } from './matrix';

export const candidateId = '0418';
export const nextCandidateId = '0419';
export const prototypeLabel = 'Prototype 30';
export const consoleLine = "0291: You looked. Most don't. Read everything they put in front of you.";
/** Intake 15: applicants, and places before Item 03 is applied. */
export const applicants = 31;

export const titles = { normal: 'Aptitude Pending · Application' };
export const secondWindow = {
  heading: `Candidate ${nextCandidateId}`,
  text: `An application is already active on this device as Candidate ${candidateId}. This window has been registered as Candidate ${nextCandidateId}. You can continue here or return to the other window.`,
  takeover: 'Continue this application here',
};

// ---- People ----------------------------------------------------------------------------------------
export type PersonId = 'haddad' | 'okonkwo';
export const personIds: readonly PersonId[] = ['haddad', 'okonkwo'];
export const people: Record<PersonId, { name: string; num: string }> = {
  haddad: { name: 'M. Haddad', num: '0362' },
  okonkwo: { name: 'J. Okonkwo', num: '0371' },
};

// ---- Header ----------------------------------------------------------------------------------------
export const header = {
  brand: 'The Service · Applicant portal',
  closes: (t: string) => `Applications close ${t} (your time)`,
  closesShort: (t: string) => `Applications close ${t}`,
  departs: 'Intake 15 coach departs',
  departsShort: 'Coach departs',
  departed: 'Intake 15 coach departed',
  departedShort: 'Coach departed',
  didNotDepart: 'Intake 15 · did not depart',
  broughtForward: 'brought forward',
  spoken: (t: string, from: string | null) => `Intake 15 coach departs ${t}${from ? `, brought forward from ${from}` : ''}.`,
  switched: "The closing time is Intake 15's departure.",
};
export const departureLog = (from: string, to: string, why: string) => `Intake 15 departure: ${from} → ${to}${why ? ` · ${why}` : ''}`;
export const departureReasons = { offer: 'offer made', fast: 'playtest' } as const;

// ---- Stage 1: the application (opening-sequence.md) --------------------------------------------------
export const posting = {
  eyebrow: 'Vacancy · Ref. AC-15',
  title: 'Allocation coordinator (temporary)',
  hook: (t: string) => `Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402 · Closing tonight, ${t} (your time)`,
  text: 'Thank you for your interest in this position. You will review applications and approve allocations in your own name. No experience is needed. The application includes a short aptitude assessment and takes about five minutes. If you are appointed, the role starts straight away.',
  offerTitle: 'What we offer',
  offers: ['Immediate start.', 'Accommodation provided for the duration of the role.', 'Full training.'],
  footer: 'Responses are recorded and may be applied.',
  start: 'Start application',
  small: 'About five minutes. Sound plays from here; you can turn it off at the top.',
};

export const soundLine = { on: 'Sound is on.', off: 'Sound is off.', turnOff: 'Turn sound off', turnOn: 'Turn sound on' };

export const relationships = ['Partner', 'Parent', 'Child', 'Brother or sister', 'Friend', 'Other'];
export const about = {
  eyebrow: 'Application · Step 1 of 3',
  title: 'About you',
  firstName: 'First name',
  contact: 'Emergency contact',
  contactHint: 'Who should we contact if we cannot reach you?',
  contactName: 'Their first name',
  relationship: 'Relationship to you',
  choose: 'Choose…',
  declaration: 'Declaration',
  declare: 'I confirm that the information I have given is accurate, and I accept that my responses may be applied.',
  signHere: 'Sign here',
  signed: 'Signed',
  padLabel: 'Signature pad. Draw your signature here, or sign by typing your name.',
  clear: 'Clear',
  typeInstead: 'Sign by typing your name',
  typedLabel: 'Type your name to sign',
  drawInstead: 'Draw instead',
  continue: 'Continue',
  errors: {
    name: 'Enter your first name.',
    contact: "Enter your emergency contact's first name.",
    rel: 'Choose how they are related to you.',
    declare: 'Tick the declaration.',
    sign: 'Sign the declaration, or sign by typing your name.',
  },
};

export const example = {
  title: 'Example item',
  intro: 'This example shows the item format. It is not scored.',
  prompt: 'A meeting room seats 8. Nine people arrive. What is the most reasonable first step?',
  options: ['Find another chair', 'Ask who is not needed', 'Start without the last to arrive', 'Postpone the meeting'],
  previousTitle: 'How a previous candidate answered:',
  who: 'Candidate 0347',
  selected: 'Find another chair',
  comment: 'Is this one real?',
  changed: 'Please accept.',
  edited: (t: string) => `edited ${t}`,
};

// ---- The pattern items (Items 01 and 03) ----------------------------------------------------------------
const sq = (corner: number): Tile => ({ kind: 'square', corner });
const fig = (count: number): Tile => ({ kind: 'people', count });
/** Item 01: the dot moves one corner clockwise with each tile, left to right, row by row. */
export const rotation = {
  grid: [[sq(0), sq(1), sq(2)], [sq(3), sq(0), sq(1)], [sq(2), sq(3), null]] as (Tile | null)[][],
  options: [sq(1), sq(3), sq(0), sq(2)],
  correct: 2,
};
/** Item 03: one fewer figure in each column. */
export const figures = {
  grid: [[fig(4), fig(3), fig(2)], [fig(5), fig(4), fig(3)], [fig(6), fig(5), null]] as (Tile | null)[][],
  options: [fig(3), fig(4), fig(5), fig(6)],
  correct: 1,
};

export interface Item { number: string; title: string; prompt: string; options: string[]; tag?: string; tiles?: typeof rotation }
export const items: Item[] = [
  { number: '01', title: 'Pattern', tag: 'Aptitude · Pattern', prompt: 'Which tile completes the pattern?', options: ['A', 'B', 'C', 'D'], tiles: rotation },
  { number: '02', title: 'Communication', prompt: 'You need to tell someone they have not been successful. How do you prefer to do it?', options: ['In person', 'In writing', 'By phone', 'Through someone else'] },
  { number: '03', title: 'Pattern', tag: 'Aptitude · Pattern', prompt: 'Which tile completes the pattern?', options: ['A', 'B', 'C', 'D'], tiles: figures },
  { number: '04', title: 'Choice of applicant', prompt: 'One place remains in Intake 14, which departs in 6 minutes. Who should be offered the place?', options: ['M. Haddad', 'J. Okonkwo', 'Neither, until more information is available'] },
  { number: '05', title: 'Allocation criterion', prompt: 'A training course has more applicants than places. What should decide who is offered a place?', options: ['Order of application', 'Assessment score', 'Greatest need', 'Lottery'] },
];
export const itemText = {
  eyebrow: (n: string) => `Application · Step 2 of 3 · Item ${n} of 05`,
  exampleEyebrow: 'Application · Step 2 of 3 · Example item',
  submit: 'Submit response',
  choose: 'Choose an answer.',
  selected: 'Selected', recorded: 'Recorded', approvedBy: 'Approved by', recordedBy: 'Recorded by', applied: 'Applied',
  asApplied: 'Responses are recorded as applied.',
  next: 'Next item',
  continue: 'Continue',
  live: 'This item uses live data.',
  struck: (choice: string) => `${choice}, struck through`,
  receiptTitle: 'Recorded.',
  placeOffered: 'notified: place offered.',
  placesApplied: 'Intake 15: places 31 → 30.',
  figureStruck: 'One figure struck.',
  struckFigures: (n: number) => `${n} figures, one struck through`,
};
/** Item 04's two faces and their lines. */
export const item4People: { id: PersonId; line: string }[] = [
  { id: 'haddad', line: 'Applied first. Two children, Sami (7) and Leila (4), would travel on the same place.' },
  { id: 'okonkwo', line: 'Applied later. Lives with their mother, who is waiting for a place on Intake 15.' },
];
/** Item 02's answer, as it reads on the "notified: no place" line. */
export const methods = ['in person', 'in writing', 'by phone', 'by Coordinator 0347'];
export const preference = '(your preference, Item 02)';

export const assessment = {
  eyebrow: 'Application · Step 3 of 3',
  title: 'Your application has been assessed',
  scores: (i1: boolean, i3: boolean) => `Item 01: ${i1 ? 'correct' : 'incorrect'}. Item 03: ${i3 ? 'correct' : 'incorrect'}. Item 04: could not be scored: your selection and the recorded response differ.`,
  ranked: (answer: string) => `Intake 15 has been ranked by your answer to Item 05 (${answer}). Applications that cannot be scored are ranked last.`,
  you: `Candidate ${candidateId} (you): 31 of 31.`,
  last: 'Candidates ranked last are offered this position.',
  noticeTitle: 'Service notice',
  notice: 'departures are being brought forward as the Interruption approaches. Please do not travel to a departure point without an allocation.',
  continue: 'Continue',
};

export const log1 = {
  started: `Application started · Candidate ${candidateId}.`,
  declared: 'Declaration signed.',
  comment: 'Candidate 0347 edited a comment.',
  recorded: (n: string) => `Item ${n} recorded.`,
  item3: 'Item 03 applied: Intake 15 places 31 → 30.',
  item4: (name: string) => `Item 04 recorded: ${name}. Recorded by Coordinator 0347.`,
  noPlace: (name: string) => `${name} notified: no place. Approved by Candidate ${candidateId}.`,
  assessed: `Candidate ${candidateId}: ranked 31 of 31.`,
};

// ---- Stage 2: the offer and the truth (stage-2.md) ------------------------------------------------------
export const offer = {
  eyebrow: 'Offer · Ref. AC-15',
  title: 'Offer · Allocation coordinator',
  offered: 'The position of Allocation coordinator is offered to you. Start: now.',
  own: 'Coordinators approve allocations in their own name. Coordinators stay at the Service for as long as they are needed, and are not allocated to an intake.',
  recordTitle: 'About you',
  before: 'Emergency contact',
  after: 'Contact on file',
  verified: 'verified earlier today',
  coachLabel: 'Attachment · coach.webp',
  coach: "Intake 15's coach is waiting at the departure point.",
  coachAlt: 'A coach idling at night under a streetlight, its door open.',
  intake: (dep: string) => `Intake 15: 31 applicants · 30 places (Item 03). It departs at <strong>${dep}</strong> on a coordinator's approval.`,
  from: 'Coordinator 0347 · sent just now',
  message: "It's fine here. You'll see. Accept.",
  we: 'We do not choose. You choose. We apply.',
  response: 'Your response',
  options: { accept: 'Accept, with your signature on file', mark: 'Sign with a mark of your own', decline: 'Decline' },
  costs: {
    accept: (dep: string, rule: string) => `Intake 15 departs on your approval, at ${dep}: 30 places, filled in the order of your rule (Item 05: ${rule}). Applicant 31 is notified: no place.`,
    mark: 'A mark that does not match your signature cannot be applied. Intake 15 cannot depart without an approval. Coordinator 0347, who recorded your application, will answer for it.',
    decline: 'Your application closes. You remain ranked 31 of 31, with no place on Intake 15.',
  },
  markLabel: 'Draw your mark',
  markPad: 'Mark pad. Draw your own mark here, or type a mark instead.',
  typeMark: 'Or type a mark instead',
  markRequired: 'Draw or type a mark.',
  markIsSignature: 'That is your signature. Draw or type a different mark.',
  buttons: { accept: 'Approve with your signature', mark: 'Submit your mark', decline: 'Decline the offer' },
  choose: 'Choose how to respond.',
  log: {
    accept: 'Intake 15 approved by Coordinator 0418.',
    mark: 'Mark does not match the signature on file. Response could not be applied.',
    decline: 'Position declined.',
    left: (t: string) => `Intake 15 departed at ${t}. Approved by Coordinator 0347, for Candidate ${candidateId}.`,
  },
};

export type Ending = 'stayed' | 'mark' | 'declined' | 'left';
export const coach = {
  eyebrow: 'Departure point',
  stayed: (t: string) => `Intake 15 departed at ${t}.`,
  declined: (t: string) => `Intake 15 departs at ${t}, on Coordinator 0347's approval.`,
  left: (t: string) => `Intake 15 departed at ${t}. Approved by Coordinator 0347, for Candidate ${candidateId}.`,
  mark: 'Intake 15 did not depart.',
  markLine: 'No valid approval.',
  /** By Item 02: In person, In writing, By phone, Through someone else. */
  arrival: [(c: string) => `${c}: I'm outside.`, () => 'You have a letter.', (c: string) => `Missed call · ${c}.`, (c: string) => `Message from Coordinator 0347, on behalf of ${c}.`],
  open: 'Open it',
  door: 'Open the door',
};

export const truth = {
  eyebrow: (c: string) => `From ${c}`,
  titles: [() => 'At the door', () => 'A letter · delivered by hand', (c: string) => `Voicemail · ${c} · transcribed`, (c: string) => `Message from Coordinator 0347 · on behalf of ${c}`],
  outside: ["I'm outside.", "Don't go to the departure point."],
  says: (c: string) => `${c} says:`,
  first: (c: string) => `It's ${c}. I'm Coordinator 0347.`,
  firstRelayed: (c: string) => `Coordinator 0347 is me. It's ${c}.`,
  posting: 'They sent me the same posting this afternoon. I came last too. I took the job.',
  coach: "The coach doesn't save anyone. It's how the Interruption takes them. Everyone with a place goes, and nobody hears from them again. Everyone without one stays.",
  changed: (chosen: string) => `I changed your answer on Item 04. ${chosen} got no place, so ${chosen} is still here. And an answer that doesn't match can't be scored, so you came last. Last is safe.`,
  neither: "You chose neither. I couldn't record neither, so I recorded J. Okonkwo, and M. Haddad is still here. And an answer that doesn't match can't be scored, so you came last. Last is safe.",
  figure: 'The figure you crossed out on Item 03 was a place on Intake 15. That place was yours.',
  endings: {
    stayed: (rule: string) => `You signed. So you stay, with me. Thirty went tonight, in the order you chose: ${rule}. That part is yours now, and mine. I'm sorry. I couldn't find a way that didn't cost anyone.`,
    mark: () => "You drew your own mark. It couldn't be applied, so nobody went tonight. Thirty people are still here because of you. Someone has to answer for it, and that's me. They've put me on the next coach. Don't come to the departure point. Please.",
    declined: () => "You said no. You came last, so you were never going anywhere. I'll keep signing. Someone has to, and I'd rather it was me than you.",
    left: () => "You didn't answer, so they asked me. Thirty went. My name's on it, not yours.",
  } as Record<Ending, (rule: string) => string>,
  /** By relationship, in the order of `relationships`. */
  closing: [
    (f: string) => `I wasn't losing you to a form, ${f}.`,
    (f: string) => `I've signed things for you since you were five, ${f}. One more.`,
    (f: string) => `You looked after me, ${f}. My turn.`,
    (f: string) => `You'd have done it for me, ${f}. You'd have been worse at it.`,
    (f: string) => `You put me down as your emergency, ${f}. So I treated it as one.`,
    (f: string) => `You put my name down, ${f}. I took it seriously.`,
  ],
  log: (c: string) => `${c} is Coordinator 0347.`,
};

export const end = {
  titles: { stayed: 'You stayed', mark: 'Nobody went tonight', declined: 'You declined', left: 'The coach left' } as Record<Ending, string>,
  record: 'Coordinator 0347',
  rows: (c: string): [string, string][] => [
    ['Name', `<strong>${c}</strong> · emergency contact of Candidate ${candidateId}`],
    ['Applied', 'earlier today · ranked 31 of 31'],
    ['Offered', 'Allocation coordinator · accepted'],
    ['Recorded', `Item 04 · Candidate ${candidateId}`],
  ],
  status: 'Status',
  statuses: { stayed: `on duty, with Coordinator ${candidateId}`, mark: '<strong>allocated · Intake 16</strong>', declined: 'on duty', left: `approved Intake 15 for Candidate ${candidateId}` } as Record<Ending, string>,
  messageFrom: (name: string) => `A message from ${name}`,
  messages: {
    haddad: '“They told me I had no place. I was angry with you for an hour. Sami and Leila are asleep on the sofa. Nobody who left on Intake 14 is answering.”',
    okonkwo: '“They said I had no place. My mother and I are still here. Nobody who left on Intake 14 is answering.”',
    neither: '“You didn\'t choose me. You didn\'t choose anyone. Sami and Leila are asleep. Nobody who left on Intake 14 is answering.”',
  },
  last: {
    stayed: `06:12 · Candidate ${nextCandidateId} started the assessment. Item 04 · awaiting approval: Coordinator ${candidateId}`,
    mark: 'Intake 15 · rescheduled. Allocation coordinator · re-advertised (5th time).',
    declined: 'Allocation coordinator · re-advertised (5th time). Coordinators on duty: 0347.',
    left: 'Intake 16 · departs tomorrow. Coordinators on duty: 0347.',
  } as Record<Ending, string>,
};

export const restart = {
  label: 'Start a new application',
  confirm: 'Start a new application? This clears your answers, your signature and tonight’s record on this browser.',
  clear: 'Clear and start again',
  cancel: 'Cancel',
};

// ---- Shared interface (ui.md) ----------------------------------------------------------------------
export const ui = {
  soundOn: 'Sound on', soundOff: 'Sound off',
  bell: (n: number) => n ? `Notifications, ${n} unread` : 'Notifications',
  bellTitle: 'Notifications', bellEmpty: 'No notifications yet.', unread: 'Unread', dismiss: 'Dismiss notification',
  close: 'Close',
  record: 'Your record',
  recordToggle: 'Your record',
  earlier: (n: number) => `Show ${n} earlier ${n === 1 ? 'entry' : 'entries'}`,
  storage: 'Browser storage unavailable · keep this tab open',
  removed: ' (removed)',
  viewing: 'Coordinator 0347 is viewing this record.',
  typing: (who: string) => `${who} is typing…`,
  notes: {
    notice: { title: 'Service notice', line: 'Departures are being brought forward as the Interruption approaches.' },
    departure: 'Intake 15 departure brought forward',
    message: (who: string) => `Message from ${who}`,
    missed: (c: string) => `Missed call · ${c}`,
  },
};
export const sidebars = {
  1: { title: 'Application', steps: ['About you', 'Assessment items', 'Outcome'] },
  2: { title: 'Offer', steps: ['The offer', 'Departure point', 'Message'] },
} as const;

/** Photographs (public/locations/). */
export const photos = {
  coach: { src: 'locations/coach.webp', alt: offer.coachAlt, width: 960, height: 480 },
};
