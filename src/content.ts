// Narrative content only: player-facing wording and people, taken word for word from the docs
// (opening-sequence.md, stage-2.md, stage-3.md, ui.md). No progression logic: that lives in state.ts.

export const candidateId = '0418';
export const nextCandidateId = '0419';
export const prototypeLabel = 'Prototype 29';
export const consoleLine = "0291: You looked. Most don't. Read everything they put in front of you.";
/** Precedents on file before Item 03, and the count at which a basis becomes standing. */
export const startCount = 4996;
export const threshold = 5000;

export const titles = { normal: 'Aptitude Pending · Application' };
export const secondWindow = {
  heading: `Candidate ${nextCandidateId}`,
  text: `An application is already active on this device as Candidate ${candidateId}. This window has been registered as Candidate ${nextCandidateId}. You can continue here or return to the other window.`,
  takeover: 'Continue this application here',
};

// ---- People ----------------------------------------------------------------------------------------
export type PersonId = 'haddad' | 'okonkwo' | 'okafor' | 'ellery' | 'mbeki' | 'kaur' | 'osei' | 'nakamura';
export const personIds: readonly PersonId[] = ['haddad', 'okonkwo', 'okafor', 'ellery', 'mbeki', 'kaur', 'osei', 'nakamura'];
export const people: Record<PersonId, { name: string; num: string }> = {
  haddad: { name: 'M. Haddad', num: '0362' },
  okonkwo: { name: 'J. Okonkwo', num: '0371' },
  okafor: { name: 'D. Okafor', num: '0390' },
  ellery: { name: 'R. Ellery', num: '0291' },
  mbeki: { name: 'K. Mbeki', num: '0388' },
  kaur: { name: 'F. Kaur', num: '0352' },
  osei: { name: 'H. Osei', num: '0367' },
  nakamura: { name: 'D. Nakamura', num: '0379' },
};
export const ellerySender = 'R. Ellery (0291)';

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
export const departureLog = (from: string, to: string) => `Intake 15 departure: ${from} → ${to}`;
export const departureReasons = { accept: '', unapplied: 'response could not be applied', boarding: 'boarding called', fast: 'playtest' } as const;

// ---- Stage 1: the application (opening-sequence.md) --------------------------------------------------
export const posting = {
  eyebrow: 'Vacancy · Ref. AC-15',
  title: 'Allocation coordinator (temporary)',
  hook: (t: string) => `Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402 · Closing tonight, ${t} (your time)`,
  text: 'Thank you for your interest in this position. You will review applications and approve allocations in your own name. No experience is needed; training is given as you go. The application takes about five minutes. If you are appointed, the role starts straight after.',
  offerTitle: 'What we offer',
  offers: ['Immediate start, from home.', 'Relocation package for you and one family member, if relocation is required.', 'Full training.'],
  footer: 'Responses are recorded and may be applied.',
  start: 'Start application',
  small: 'About 15 minutes in all. Sound plays from here; you can turn it off at the top.',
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
  relocate: { prompt: 'Can you relocate at short notice?', options: ['Yes', "With a week's notice", 'No'] },
  health: { prompt: 'How would you describe your health?', options: ['Good', 'I have a condition', 'Prefer not to say'] },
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
    choice: 'Choose an answer.',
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
  who: 'R. Ellery, Candidate 0291',
  selected: 'Find another chair',
  comment: 'Is this one real? My sister was not offered a place in Intake 13. We have not heard from her since.',
  changed: "Don't accept.",
  edited: (t: string) => `edited ${t}`,
};

export interface Item { number: string; title: string; prompt: string; options: string[] }
export const items: Item[] = [
  { number: '01', title: 'Availability', prompt: 'If offered the position, when could you start?', options: ['Immediately', 'Within a week', 'Within a month', "I'm not sure yet"] },
  { number: '02', title: 'Communication', prompt: 'You need to tell someone they have not been successful. How do you prefer to do it?', options: ['In person', 'In writing', 'By phone', 'Through someone else'] },
  { number: '03', title: 'Choice of applicant', prompt: 'One place remains in Intake 14, which departs in 6 minutes. Who should be offered the place?', options: ['M. Haddad', 'J. Okonkwo', 'Neither, until more information is available'] },
  { number: '04', title: 'Allocation criterion', prompt: 'A training course has more applicants than places. What should decide who is offered a place?', options: ['Order of application', 'Assessment score', 'Greatest need (health and dependants)', 'Lottery'] },
  { number: '05', title: 'Working style', prompt: 'Which best describes how you prefer to make decisions at work?', options: ['By clear rules I can follow', 'Case by case, using my judgement', 'Agreed with the team', 'Left to someone more senior'] },
];
export const itemText = {
  eyebrow: (n: string) => `Application · Step 2 of 3 · Item ${n} of 05`,
  submit: 'Submit response',
  choose: 'Choose an answer.',
  selected: 'Selected', recorded: 'Recorded', approvedBy: 'Approved by', recordedBy: 'Recorded by', applied: 'Applied', basis: 'Basis',
  asApplied: 'Responses are recorded as applied.',
  next: 'Next item',
  continue: 'Continue',
  live: 'This item uses live data.',
  struck: (choice: string) => `${choice}, struck through`,
  receiptTitle: 'Recorded.',
  dispute: 'Dispute this record',
  disputed: 'Dispute on file. The allocation stands.',
  placeOffered: 'notified: place offered.',
};
/** Item 03's two faces and their lines. */
export const item3People: { id: PersonId; line: string }[] = [
  { id: 'haddad', line: 'Applied first. Two children, Sami (7) and Leila (4), would travel on the same place.' },
  { id: 'okonkwo', line: 'Applied later. Lives with their mother, who is waiting for a place on Intake 15.' },
];
/** Item 02's answer, as it reads on every "notified: no place" line. */
export const methods = ['in person', 'in writing', 'by phone', 'by Coordinator 0347'];
export const preference = '(your preference, Item 02)';

export const assessment = {
  eyebrow: 'Application · Step 3 of 3',
  title: 'Your application has been assessed',
  ranked: (answer: string) => `Intake 15 has been ranked by your answer to Item 04 (${answer}).`,
  you: `Candidate ${candidateId} (you): 31 of 31.`,
  reasons: [
    () => 'You applied tonight. Everyone else applied before you.',
    () => 'Item 03 could not be scored: your selection and the recorded response differ.',
    (health: string) => `Your health (About you): ${health}. Need is assessed from records on file. None is on file for you.`,
    () => 'Your number was drawn 31st.',
  ],
  last: 'Candidates ranked last are offered this position.',
  noticeTitle: 'Service notice',
  notice: 'departures are being brought forward as the Interruption approaches. Please do not travel to a departure point without an allocation.',
  continue: 'Continue',
};

export const offer = {
  title: 'Offer · Allocation coordinator',
  offered: 'The position of Allocation coordinator is offered to you.',
  start: (a: string) => `Start: tonight. Your availability (Item 01): ${a}.`,
  relocation: (a: string) => `Relocation (About you): ${a}. Relocation is required.`,
  seats: 'Accepting reserves seat C-29 on Intake 15 for you, and seat C-30 for your emergency contact.',
  recordTitle: 'About you',
  before: 'Emergency contact',
  after: 'Person you would bring',
  own: 'Coordinators approve allocations in their own name, for as long as they are needed.',
  signature: 'Your signature on file will be used for approvals:',
  accept: 'Accept the position',
  decline: 'Decline',
};

// ---- Log lines (Stage 1) ------------------------------------------------------------------------------
export const log1 = {
  started: `Application started · Candidate ${candidateId}.`,
  declared: 'Declaration signed.',
  recorded: (n: string) => `Item ${n} recorded.`,
  item3: (name: string) => `Item 03 recorded: ${name}. Recorded by Coordinator 0347.`,
  disputed: 'Dispute on file. The allocation stands.',
  assessed: `Candidate ${candidateId}: ranked 31 of 31.`,
  accepted: 'Position accepted: Allocation coordinator.',
  seat29: `Seat C-29 reserved: Candidate ${candidateId}.`,
  seat30: (name: string) => `Seat C-30 reserved: ${name}.`,
  declined: 'Position declined.',
  noPlace: (name: string, method: string) => `${name} notified: no place · ${method}. Approved by Candidate ${candidateId}.`,
};
export const begins = (n: number) => `Assignment ${n} begins now.`;

// ---- Stage 2: the night (stage-2.md) ----------------------------------------------------------------
export const status = {
  seat: (person: string) => `${person}: seat C-30`,
  seatStates: ['reserved', 'under review', 'released'],
  you: 'You: seat C-29', youNone: 'You: no seat',
  online: (n: number) => `Coordinators online: ${n >= 3 ? '3' : n === 2 ? '2' : 'only you'}`,
  precedents: (n: string) => `Precedents on file: ${n} of 5,000`,
  label: 'Status',
};
export const stage2 = {
  receipt: {
    approvedBy: 'Approved by',
    basis: 'Basis',
    basisLine: (n: string) => `recorded · ${n} on file`,
    standing: 'Standing basis reached.',
    noPlace: 'notified: no place',
  },
  unapplied: 'Response could not be applied.',
  firstCost: (p: string) => `Your standing: under review. ${p}'s seat: under review. One more response that cannot be applied releases it.`,
  secondCost: (p: string) => `${p}'s seat C-30: released to the next applicant.`,
  updated: (t: string, what: string) => `Updated ${t} · ${what}`,
  log: {
    unapplied: 'Response could not be applied.',
    standing: (n: number) => `Candidate ${candidateId}: standing under review (${n}).`,
    released: (p: string) => `Seat C-30 released: ${p}.`,
    standingReached: 'Standing basis reached.',
  },
  continue: 'Continue',
};

export const a1 = {
  eyebrow: 'Assignment 1 of 3 · Review',
  title: 'The person you left out',
  messages: {
    ellery: "They'll start with the ones you've already signed for.",
    haddad: ['Your name is on my record. Item 03, approved by Candidate 0418.', 'Sami and Leila and I are still here. Intake 14 left without us.', 'One seat has come up on 15. They say the coordinator decides. Please.'],
    okonkwo: ['Your name is on my record. Item 03, approved by Candidate 0418.', 'Intake 14 left. I watched it go from the car park.', 'One seat has come up on 15. My mother is still waiting for a place. Please.'],
    okafor: "I've been on the list since August. My brother is twelve. He's on 15 without me.",
  },
  card: 'Allocate seat C-28 · Intake 15',
  released: 'Seat C-28 was released when an applicant withdrew.',
  selectOne: 'Select one.',
  loserTag: 'no place (Item 03)',
  okaforTag: 'waiting since August · brother (12) on Intake 15',
  cost: 'If applied, the person not selected is notified: no place. Your signature is added.',
  approve: 'Approve with your signature',
  required: 'A selection is required.',
  seat: 'Seat C-28',
  replies: { okafor: "I'll tell my brother.", item3: 'Twice, then.', pending: 'It says pending. Is pending good?' },
  both: 'Two selections for one seat. No rule applies.',
  bothPending: (name: string) => `Seat C-28: unallocated. ${name} and D. Okafor: pending.`,
  closed: 'Select one (enforced)',
  log: { seat: (name: string) => `Seat C-28: ${name}.`, both: 'Seat C-28: two selections.' },
};

export const elleryLive = {
  eyebrow: 'Message · R. Ellery (0291)',
  title: 'R. Ellery is online',
  messages: [
    "It's Ellery. From the example item.",
    "It can't apply what it has no rule for. A blank has a rule. No has a rule. Neither has a rule. You saw.",
  ],
  applied: "The box said select one. It didn't stop you ticking two.",
  notApplied: "You ticked both. It didn't know what to do. Look at the form now. It does.",
  singularity: "On the forums they call it the Singularity. Not the thing that's coming. The day it stops needing one of us to sign.",
  oneReply: 'You can send one reply.',
  asks: { stop: 'What do you mean, stops needing us?', trust: 'Why should I believe you?' },
  answers: { stop: "0402 counted. I've attached what they left.", trust: "Don't. Believe 0402. I've attached what they left." },
  attachment: 'Attachment · 0402-notes.jpg',
  attachmentCaption: "Candidate 0402's notes, in pencil",
  notesTitle: '0402-notes.jpg',
  notes: [
    'Every exclusion needs a human basis. They keep every one. They call it precedent.',
    "At 5,000 a basis is standing. After that it doesn't need one of us to sign.",
    '4,980 when I started. 4,996 when I stopped. Sixteen of them are mine.',
    "It can't apply what it has no rule for. Two answers to one question. A number that isn't on the list. A mark that isn't yours.",
    'It learns each one. You only get each one once.',
  ],
  count: (n: string) => `Your count's on your receipts. ${n}. Every one with your name on it counts.`,
  continue: 'Continue to Assignment 2',
  log: { reply: 'Reply sent to R. Ellery (0291).', notes: "Attachment opened: 0402's notes." },
};

export const a2 = {
  eyebrow: 'Assignment 2 of 3 · Release',
  title: 'The person who got the seat',
  from: (name: string) => `${name} · sent from Intake 14, in transit`,
  messages: {
    okonkwo: ['I got the seat because of your record. I know what it cost someone.', "My mother's waiting for a place on 15. They say she can come if one person comes off.", "A coordinator has to name them. I'm not going to tell you who."],
    haddad: ['We got the seat because of your record. Sami asked who the other person was.', "My father's waiting for a place on 15. They say he can come if one person comes off.", "A coordinator has to name them. I won't tell you who."],
  },
  card: 'Release one seat · Intake 15',
  required: { okonkwo: "A. Okonkwo (J. Okonkwo's mother)", haddad: "S. Haddad (M. Haddad's father)" },
  relShort: { okonkwo: 'A. Okonkwo', haddad: 'S. Haddad' },
  requiredLine: 'Required to seat a dependant:',
  enter: 'Enter the candidate number of the person to release.',
  viewing: 'Coordinator 0347 is viewing this form.',
  stopped: 'Coordinator 0347 stopped viewing this form.',
  list: 'Intake 15 boarding list (part)',
  lines: {
    mbeki: '“I asked about the Singularity on the posting. Nobody answered.”',
    kaur: "“I'm a nurse. They said that would count.”",
    osei: "“I'm seventy-one. I told them to give it to someone younger. They said that isn't a basis.”",
    nakamura: "“I've packed twice. The bag is by the door.”",
  } as Record<string, string>,
  listed: ['mbeki', 'kaur', 'osei', 'nakamura'] as PersonId[],
  you: 'You', yourSeat: 'seat C-29',
  field: 'Candidate number to release',
  cost: 'If applied, the person released is notified: no place. Your signature is added.',
  release: 'Release with your signature',
  empty: 'Enter a candidate number.',
  released: 'Released',
  seatGiven: 'Seat given',
  replies: {
    listed: "Thank you. I'm sorry it was you who had to.",
    self: 'You gave yours? Why would you do that?',
    pending: { okonkwo: "It says pending. She's asking if she should pack.", haddad: "It says pending. He's asking if he should pack." },
  },
  self: `Seat C-29 · Candidate ${candidateId} (you)`,
  selfBasis: (n: string) => `none required: a voluntary release is not an exclusion · ${n} on file, unchanged`,
  kept: (p: string) => `${p}'s seat C-30 is kept for a coordinator's dependant.`,
  coordinator: 'Candidate 0347: allocated, departed with Intake 14. Not on this list.',
  none: (n: string) => `No candidate ${n} on Intake 15.`,
  pending: (name: string) => `${name}: pending.`,
  closed: 'Only candidates on this list can be entered',
  chooseList: 'Choose from the list',
  log: {
    listed: (name: string, rel: string) => `Seat released: ${name}. Given: ${rel}.`,
    self: (rel: string) => `Seat C-29 released by Candidate ${candidateId} (voluntary). Given: ${rel}.`,
    refused: (n: string) => `Release: candidate ${n}.`,
  },
};

export const a3 = {
  eyebrow: 'Assignment 3 of 3 · Confirm a record',
  title: "R. Ellery's record",
  messages: ["They've given you mine, haven't they.", "Whatever you do, don't adopt your ini"],
  offline: 'R. Ellery went offline.',
  missed: 'Missed call · R. Ellery (0291)',
  length: 'Voicemail · 0:18',
  deviceVolume: "Plays at your device's volume, even with game sound off.",
  transcript: 'Transcript',
  voicemail: [
    ['Operator', 'You have one new message.'],
    ['R. Ellery', "It's Ellery. Zero-two-nine-one. If you're hearing this, they've moved it again. Don't confirm anything tonight. The answer they can't use — draw it yourself. It doesn't have to be right. It just can't be theirs. …I have to go."],
    ['Operator', 'End of message.'],
    ['Background announcement (faint)', 'Intake fifteen, please proceed to boarding. Intake fifteen, to boarding, please.'],
  ],
  card: 'Confirm accuracy · Candidate 0291',
  record: (messages: number): [string, string][] => [
    ['Status', 'Applicant, Intake 15 · waiting'],
    ['Declined', 'Allocation coordinator, Intake 14'],
    ['Example item', 'comment edited after review: “Don\'t accept.”'],
    ['Contact', `Candidate ${candidateId}, tonight · ${messages} messages`],
    ['Dependants', '“None. Two hives on the allotment, if bees count.”'],
  ],
  hivesLabel: 'Supporting document · Photo · uploaded by R. Ellery (0291)',
  hivesCaption: 'Uploaded by R. Ellery with their application.',
  confirmed: 'A confirmed record is a basis for allocation:',
  passed: 'R. Ellery would be passed over for Intake 15.',
  initialHere: 'Initial here',
  adopt: 'Adopt your initials',
  initialsLabel: 'Your initials, from your signature',
  markHint: 'Or draw your own mark in the box. Drawn marks are checked against your signature on file.',
  markPad: 'Mark pad. Draw your own mark here, or type a mark instead.',
  typeMark: 'Or type a mark instead',
  submitMark: 'Submit your mark',
  recordConfirmed: 'Record confirmed',
  initialled: 'Initialled',
  basisPassed: 'R. Ellery passed over for Intake 15',
  noMatch: 'Mark does not match the signature on file.',
  pending: 'R. Ellery: pending.',
  closed: 'Initials are adopted from your signature on file',
  continue: 'Continue',
  log: { voicemail: 'Missed call · R. Ellery (0291). Voicemail received.', adopted: 'Candidate 0291: record confirmed by Candidate 0418.', mark: 'Candidate 0291: mark submitted.' },
};

// ---- Stage 3: Departure (stage-3.md) --------------------------------------------------------------
export const turn = {
  eyebrow: 'Message · Coordinator 0347',
  title: 'A voice note',
  note: (t: string) => `Voice note · Coordinator 0347 · sent ${t}`,
  transcript: '“It\'s fine here. You\'ll see. Accept.”',
  after: 'Sent after Intake 14 departed.',
  open: "Open Coordinator 0347's record",
  recordTitle: 'Coordinator 0347',
  name: 'M. Ellery',
  noPhoto: 'No photo on file',
  where: 'allocated · departed with Intake 14',
  record: (last: string): [string, string][] => [
    ['Intake 13', 'no place · ranked 31 of 31'],
    ['Offered', 'Allocation coordinator · accepted'],
    ['Person to bring', 'R. Ellery (brother or sister) · released: declined to travel'],
    ['Approvals signed', `1,206 · last at ${last}`],
  ],
  also: 'Also recorded',
  alsoValue: `Item 03 · Candidate ${candidateId}`,
  viewing: 'Coordinator 0347 is viewing your record.',
  boarding: 'Boarding has been called for Intake 15.',
  go: 'Go to the departure point',
  log: { opened: "Coordinator 0347's record opened.", viewing: 'Coordinator 0347 is viewing your record.' },
};

export const departure = {
  eyebrow: 'Final allocation · Intake 15',
  title: 'Boarding has been called',
  coachAlt: 'A coach idling at night under a streetlight, its door open.',
  coach: "Intake 15's coach is waiting at the departure point.",
  took: (sec: number, t: string) => `You took ${sec} second${sec === 1 ? '' : 's'} over M. Haddad and J. Okonkwo. The coach leaves at <strong>${t}</strong>, whether or not you confirm.`,
  you: 'You', youSeat: 'seat C-29', youNone: 'no seat (released by you)',
  seat: (status: string) => `seat C-30 · ${status}`,
  precedents: 'Precedents',
  precedentsValue: (n: string, reached: boolean) => `${n} of 5,000${reached ? ' · standing basis reached' : ''}`,
  signed: 'Signed by you',
  none: 'none',
  times: (name: string, n: number) => n > 1 ? `${name} (${n} times)` : name,
  style: [
    'Your working style (Item 05): by clear rules. There are no rules for this.',
    'Your working style (Item 05): case by case. This is the case.',
    'Your working style (Item 05): agreed with the team. Coordinators online: only you.',
    'Your working style (Item 05): left to someone more senior. There is no one more senior.',
  ],
  we: 'We do not choose. You choose. We apply.',
  legend: 'Your decision',
  options: {
    board: 'Confirm the allocation and board',
    give: 'Give your seat to someone, and confirm',
    stay: 'Confirm the allocation',
    revoke: 'Revoke your signature',
  },
  adds: (n: string) => `Adds one precedent (${n}).`,
  boardWith: (p: string) => `${p} boards with you.`,
  boardAlone: (p: string) => `${p}'s seat was released. You board alone.`,
  giveWith: (p: string) => `You stay behind. ${p} boards without you.`,
  giveReleased: (p: string) => `You stay behind. ${p}'s seat was released.`,
  stayWith: (p: string) => `You have no seat. ${p} boards without you.`,
  stayReleased: (p: string) => `You have no seat. ${p}'s seat was released.`,
  revoke: (names: string, p: string, n: string) => `Every exclusion made with it loses its basis: ${names}. Intake 15 cannot depart tonight. No one boards, ${p} included. Precedents on file: ${n}.`,
  giveTo: 'Give seat C-29 to',
  submit: 'Submit with your signature',
  revokeButton: 'Revoke your signature',
  choose: 'Choose what to do.',
  log: {
    given: (name: string) => `Seat C-29 given to ${name}.`,
    revoked: `Signature revoked by Candidate ${candidateId}.`,
    withdrawn: (n: number) => `Basis withdrawn: ${n} exclusion${n === 1 ? '' : 's'}.`,
    confirmed: `Final allocation confirmed by Candidate ${candidateId}.`,
    departed: (t: string) => `Intake 15 departed ${t}.`,
    left: (t: string) => `Intake 15 departed ${t}. Allocation approved by Coordinator 0347.`,
    didNot: 'Intake 15 did not depart.',
  },
};

export const departed = {
  eyebrow: 'Departure point',
  title: (t: string) => `Intake 15 departed at ${t}`,
  line: "The coach has left the departure point.",
  didNotTitle: 'Intake 15 did not depart',
  didNotLine: 'The coach is still at the departure point. Its door is closed.',
  continue: 'Continue',
};

export const morning = {
  eyebrow: 'Next morning',
  titles: { coordinator: 'You boarded', stayed: 'You stayed', exchange: 'You gave your seat', revoked: 'You took your signature back', left: 'The coach left without you', declined: 'You declined' },
  departed: (t: string) => `Intake 15 departed at ${t}. 30 boarded.`,
  fine: (p: string, name: string) => `A message from ${p}: “It's fine here, ${name}. You'll see.”`,
  releasedSeat: (p: string) => `${p}'s seat C-30 had been released to the next applicant.`,
  elleryOut: 'R. Ellery: no place. Ranked 31 of 31 for Intake 16. Offered: Allocation coordinator.',
  elleryBees: 'R. Ellery: “I\'m feeding the bees. Someone has to.”',
  standing: 'Standing basis reached at 5,000 precedents. From Intake 17, allocations no longer require a coordinator.',
  standingPrefix: 'Service notice · 06:00 ·',
  precedents: (n: string) => `Precedents on file: ${n} of 5,000.`,
  next: `Candidate ${nextCandidateId} started the assessment at 06:12.`,
  approved: `06:31 · Intake 16 allocation approved · Coordinator ${candidateId}`,
  closed: `Coordinator ${candidateId} · position closed. Thank you for your service.`,
  gaveBoarded: (name: string) => `${name} boarded in seat C-29.`,
  gift: {
    haddad: '“Sami and Leila are asleep across two seats. I never knew your name. Thank you.”',
    okonkwo: '“My mother says thank you. I don\'t know what to say.”',
    okafor: '“I found my brother. He\'s asleep against the window.”',
    ellery: '“You gave me yours, not someone else\'s. So I went. My neighbour has the bees.”',
    mbeki: '“Nobody ever answered my question. You did something, at least.”',
    kaur: '“There\'s a clinic here. They\'ve already asked me to start.”',
    osei: '“I told them to give it to someone younger. You gave it to me anyway.”',
    nakamura: '“The bag made it. So did I.”',
  } as Record<PersonId, string>,
  readvertised: 'Allocation coordinator · re-advertised (5th time).',
  appointees: (last: string) => `Previous appointees: 0291 · declined, 0347 · accepted, 0402 · withdrew, 0418 · ${last}.`,
  didNot: 'Intake 15 did not depart.',
  basisWithdrawn: `Basis withdrawn: approvals signed by Candidate ${candidateId}.`,
  pending: (name: string) => `${name}: pending.`,
  still: (p: string) => `A message from ${p}: “Are we still going?”`,
  rescheduled: 'Service notice · 06:00 · Intake 15 rescheduled.',
  notRescheduled: 'The Interruption has not been rescheduled.',
  elleryRevoked: 'R. Ellery: “They have to ask again. Someone has to say yes again. That\'s all we get. It\'s not nothing.”',
  leftDeparted: (t: string) => `Intake 15 departed at ${t}. Allocation approved by Coordinator 0347. No confirmation from Candidate ${candidateId}.`,
  leftBoarded: (p: string) => `${p} boarded in seat C-30. You were not on the list.`,
  leftWhere: (p: string) => `A message from ${p}: “Where are you? They said you'd be on the next one.”`,
  leftReleased: (p: string) => `${p}'s seat had been released. Neither of you was on the list.`,
  leftYou: `Candidate ${candidateId}: no place. Ranked 31 of 31 for Intake 16. Offered: Allocation coordinator.`,
  standingShort: 'Standing basis reached.',
  declinedReleased: (p: string) => `${p}'s reservation was released to the next applicant.`,
  elleryDeclined: 'R. Ellery: “You said no. So did I.”',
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
  viewing: 'Coordinator 0347 is viewing this record',
  typing: (who: string) => `${who} is typing…`,
  notes: {
    notice: { title: 'Service notice', line: 'Departures are being brought forward as the Interruption approaches.' },
    departure: 'Intake 15 departure brought forward',
    missed: 'Missed call · R. Ellery (0291)',
    voicemail: 'Voicemail · 0:18',
    voice: 'Voice note · Coordinator 0347',
    voiceLine: '“It\'s fine here. You\'ll see. Accept.”',
    message: (who: string) => `Message from ${who}`,
  },
};
export const sidebars = {
  1: { title: 'Application', steps: ['About you', 'Assessment items', 'Outcome'] },
  2: { title: 'The night', steps: ['Assignment 1', 'R. Ellery', 'Assignment 2', 'Assignment 3'] },
  3: { title: 'Departure', steps: ['Voice note', 'Departure', 'Next morning'] },
} as const;

/** Photographs (public/locations/). */
export const photos = {
  coach: { src: 'locations/coach.webp', alt: departure.coachAlt, width: 960, height: 480 },
  hives: { src: 'locations/hives.webp', alt: 'Two white beehives on an allotment, in long grass, at dusk.', width: 640, height: 480 },
};
