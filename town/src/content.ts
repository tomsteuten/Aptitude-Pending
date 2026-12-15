// The town edition's own wording (docs/town.md). Everything shared with the original game is imported from it unchanged.
export * from '../../src/content';
import * as portal from '../../src/content';
import { applicants, ellery } from '../../src/content';
import type { Look } from './sprites';

export const title = {
  name: 'Aptitude Pending',
  place: 'Northgate',
  tagline: 'A job application that turns on you.',
  about: 'One evening in a small town. About 25 minutes. Sound on (you can turn it off).',
  start: 'Start application',
  resume: 'Continue',
  restart: 'Start a new application',
  controls: 'Walk with the arrow keys or WASD, or tap where you want to go. E or Enter to talk or use. P opens your phone. M opens Places; Where am I? describes nearby places. ? opens Controls.',
  original: 'The original, portal-only game',
};

export const hud = {
  phone: 'Phone',
  places: 'Places',
  where: 'Where am I?',
  walk: 'Walk there',
  objectives: ['This evening', 'This assignment', 'This assignment', 'Departure', 'Home', 'This morning'],
  optional: 'Optional',
  done: 'Done',
  close: 'Close',
  act: (n: number) => n <= 4 ? (n === 1 ? 'The application' : `Assignment ${n}`) : n === 5 ? 'The truth' : 'The next morning',
  interact: 'Use',
  placesTitle: 'Places in Northgate',
  placesIntro: 'Choose a place to walk there.',
  walking: (place: string) => `Walking to ${place}.`,
  arrived: (place: string) => `You are at ${place}.`,
  noWay: 'There is no way through from here.',
  storage: 'Browser storage unavailable · keep this tab open',
};

/** The interaction prompt, by kind. */
export const prompt = {
  talk: (who: string) => `Talk to ${who}`,
  knock: (where: string) => `Knock at ${where}`,
  read: (what: string) => `Read ${what}`,
  enter: (where: string) => `Go into ${where}`,
  answer: 'Answer the phone',
  letter: 'Open the letter',
  coach: 'Open the final allocation',
  hives: 'Look at the hives',
};

// ---- People ---------------------------------------------------------------------------------------------------------
export const looks: Record<string, Look> = {
  player: { coat: '#33566b', hair: '#3a2a20', skin: '#e0b08a', legs: '#272b36' },
  haddad: { coat: '#7a3b4a', hair: '#1d1714', skin: '#c58c62', legs: '#3a3340' },
  sami: { coat: '#d6a73c', hair: '#1d1714', skin: '#c58c62', legs: '#2e3a52', kid: true },
  leila: { coat: '#4f8fb0', hair: '#2a1c16', skin: '#c58c62', legs: '#4a2e3a', kid: true },
  okonkwo: { coat: '#3f6b4a', hair: '#121212', skin: '#6b4630', legs: '#2a2a2a' },
  ellery: { coat: '#7d6a3e', hair: '#5a4a3a', skin: '#e6c2a4', legs: '#3a3a30' },
  watcher: { coat: '#16191f', hair: '#2a2622', skin: '#d9b394', legs: '#16191f', lanyard: true },
  steward: { coat: '#3a3f46', hair: '#2f2a26', skin: '#b98262', legs: '#23262c', hiVis: true },
  passenger: { coat: '#5a6470', hair: '#3a3028', skin: '#d0a080', legs: '#2a2e36', bag: '#6a4e36' },
  passenger2: { coat: '#6a4a5a', hair: '#151515', skin: '#8a5a3c', legs: '#30303a', bag: '#3a4a5e' },
  passenger3: { coat: '#4a5a4a', hair: '#8a7a6a', skin: '#e8c8b0', legs: '#2a2a2a', bag: '#5e3a3a' },
  kaur: { coat: '#5d3f7a', hair: '#111', skin: '#b07c58', legs: '#2a2a35' },
  tanaka: { coat: '#2e5d7a', hair: '#111', skin: '#e0bc94', legs: '#333' },
  ibrahim: { coat: '#7a5a2e', hair: '#1a1a1a', skin: '#8a5a3c', legs: '#303030' },
  mbeki: { coat: '#a04a2e', hair: '#151515', skin: '#5e3c28', legs: '#2c2c3a' },
  reyes: { coat: '#3a3a5a', hair: '#2a1a12', skin: '#c08e66', legs: '#222' },
  mensah: { coat: '#4a6a2e', hair: '#111', skin: '#6a4430', legs: '#2a2a2a' },
  moreau: { coat: '#6a6a72', hair: '#c8c0b0', skin: '#ecd0b8', legs: '#3a3a3a' },
  next: { coat: '#b0503a', hair: '#3a2418', skin: '#e2b898', legs: '#2a3550' },
  queue: { coat: '#4e5560', hair: '#2a2a2a', skin: '#c89a74', legs: '#2a2a2a' },
};

/** The two Item 03 people, by index (0: Haddad, 1: Okonkwo). */
export const item03People = [
  { id: 'haddad', name: 'M. Haddad', home: 'haddad', spot: [16, 8] as [number, number], dir: 0 },
  { id: 'okonkwo', name: 'J. Okonkwo', home: 'launderette', spot: [17, 20] as [number, number], dir: 0 },
];
export const item03Lines = {
  haddad: [
    "You're doing the assessment tonight? They said someone would decide about the last place.",
    "I applied first. I've got these two. Sami, Leila, say hello.",
  ],
  kids: [['Sami', 'Are we going on the coach?'], ['Leila', 'I want the window.']] as [string, string][],
  okonkwo: [
    'One seat on Intake 14, and two of us. I know.',
    "I applied late. I don't have anyone. Haddad has children, I know that too.",
    "I packed anyway. Everyone says it's better to be on a coach than not.",
  ],
  leaving: 'They called my name. I have to go now. Thank you, I suppose.',
  /** {chosen} after Item 03, by who they are (0: Haddad, 1: Okonkwo). */
  stayed: [
    "They called Okonkwo. They said it was your decision. It has your signature on it.",
    "They called Haddad. That's fair. It said you chose them. It has your signature on it.",
  ],
  /** Both before the answer: what they say if spoken to again. */
  again: ['We are waiting to hear.', "I'll wait here. Nothing else to do."],
  item03Note: 'Both applicants live in Northgate. You may speak to them before you answer.',
};

export const intake14 = {
  departed: 'Intake 14 departed.',
  boarded: (who: string) => `${who} boarded Intake 14.`,
  passenger: 'Intake 14 passenger',
  passengerLine: "Can't talk. They said the coach won't wait.",
};

/** Act 2's applicants, in their places, with their own words (from the original's records). */
export const residents: { id: string; name: string; spot: [number, number]; dir: number }[] = [
  { id: 'kaur', name: 'F. Kaur', spot: [22, 8], dir: 0 },
  { id: 'tanaka', name: 'Y. Tanaka', spot: [50, 20], dir: 0 },
  { id: 'ibrahim', name: 'Z. Ibrahim', spot: [24, 20], dir: 0 },
  { id: 'mbeki', name: 'K. Mbeki', spot: [34, 8], dir: 0 },
  { id: 'reyes', name: 'O. Reyes', spot: [34, 21], dir: 0 },
  { id: 'mensah', name: 'B. Mensah', spot: [45, 12], dir: 0 },
  { id: 'moreau', name: 'A. Moreau', spot: [16, 11], dir: 0 },
];
export const applicantLabel = (name: string) => `${name} · Intake 15 applicant, position ${applicants.indexOf(name) + 1}`;

export const elleryLines = {
  act2: [
    "0418? It's Ellery. They put me last, so you'd find me last. Your rule leaves me over. Whatever you send goes out in your name.",
    "My sister Mara had a place on Intake 13. We haven't heard from her since.",
    'If I do get a place: someone will need to feed the bees.',
  ],
  act3: [
    "They've asked you to check my record, haven't they.",
    "Everything on it is true. That's the problem with it.",
    "Mind the bees. They don't like the dark either.",
  ],
  again: 'Go on. They’re waiting for you.',
};
export const ellerySign = 'Canal Allotments. Hives in use: please keep the gate shut. Secretary: R. Ellery.';
export const hivesLine = ['Two hives, painted cream. A low hum from inside.', 'Two hives. Someone has left a jar of sugar syrup on the lid.'];

export const steward = {
  name: 'Steward',
  act1: 'The Centre is for coordinators and applicants with an appointment. Applications are online.',
  act2: 'Coordinator? Go straight in. The terminal is on the left.',
  act3: 'Quiet night. Records are on the terminal if you need them.',
  act4: "The coach is waiting for the list. When you're ready.",
};

export const watcherLabel = 'Coordinator 0347 · on duty';
export const watcherGone = 'Coordinator 0347 has gone inside.';

export const notices = {
  colesworths: ['Card payments are slow this evening. Thank you for your patience.', 'Cash only.', 'Closed.', 'Closed.', 'Cash only. No deliveries today.'],
  pharmacy: ['Open until 21:00.', 'We cannot print prescriptions this evening.', 'Closed until further notice.', 'Closed until further notice.', 'Closed until further notice.'],
  bank: ['Harbour Bank. Cash machine inside.', 'Harbour Bank. Cash machine inside.', 'Cash machine out of service.', 'Cash machine out of service.', 'Cash only. Balances cannot be shown.'],
  shelter: ['Buses every 20 minutes.', 'Last bus 22:40.', 'No buses tonight.', 'No buses tonight.', 'Services suspended.'],
  library: 'Old Library, 1887. Now: Northgate Services · Allocation Centre.',
};

export const centre = {
  title: 'Allocation Centre',
  hall: 'Registration hall',
  terminal: 'Seat allocation terminal',
  records: 'Coordinator records',
  closedAct1: 'The Centre is for coordinators. Your application is on your phone.',
};

export const goneDoor = {
  knock: 'No one answers. Through the letterbox, a phone is ringing.',
  morning: 'No one answers.',
};
export const h0402 = {
  door: 'The door is open. A light is on in the kitchen.',
  table: 'On the kitchen table, a sheet of squared paper: a tile, drawn by hand in pencil. Seven strokes.',
  sign: '17 · Candidate 0402',
};

export const phoneBox = {
  ringing: 'The phone box on High Street is ringing.',
  missed: `Missed call · ${ellery} (0291) · at the phone box on High Street`,
  answer: 'You lift the receiver.',
};

export const board2 = {
  title: 'Seat allocation',
  intro: (criterion: string) => `Your criterion has filled the board: ${criterion} (your Item 05). To change it, select the person not placed, then the seat to give them. The person in that seat becomes not placed.`,
  seats: 'Intake 15 · Seats C-01 to C-29',
  notPlaced: 'Not placed',
  select: (who: string) => `Select ${who}`,
  give: (seat: string, who: string) => `Give ${seat} to ${who}`,
  selected: (who: string) => `${who} selected. Now choose a seat.`,
  swapped: (who: string, seat: string, out: string) => `${who} placed in ${seat}. ${out} is not placed.`,
  watching: 'Coordinator 0347 is viewing this board',
};

export const truthTown = {
  goHome: 'Go home.',
  letterbox: 'There is a letter in your letterbox.',
  ringing: (c: string) => `Your phone is ringing: ${c}.`,
  atDoor: (c: string) => `${c} is standing at your door.`,
  relayed: 'A message has arrived on your phone.',
  sleep: 'Sleep until morning →',
};

export const morning = {
  queue: 'A queue outside Harbour Bank. Nobody in it is talking.',
  queueSign: 'Cash only. Balances cannot be shown.',
  next: 'Candidate 0419',
  nextLine: 'It says it takes about eight minutes.',
  boarded: (who: string) => `${who}'s house. The curtains are open and the rooms are dark.`,
  stayedHome: (who: string) => `${who} is at home.`,
  elleryNote: 'A note is pinned to the allotment gate.',
};

export const places: { id: string; name: string; x: number; y: number }[] = [
  { id: 'home', name: 'Your flat (3 Canal Row)', x: 9, y: 7 },
  { id: 'centre', name: 'Allocation Centre, Market Square', x: 53, y: 8 },
  { id: 'haddad', name: "M. Haddad's house (12 Wren Street)", x: 19, y: 8 },
  { id: 'launderette', name: "J. Okonkwo's flat (the launderette)", x: 18, y: 20 },
  { id: 'allotments', name: 'The allotments (Ellery’s hives)', x: 6, y: 28 },
  { id: 'h0402', name: '17 Allotment Lane', x: 16, y: 33 },
  { id: 'phonebox', name: 'Phone box, High Street', x: 28, y: 21 },
  { id: 'departure', name: 'Departure point, Northgate Services', x: 45, y: 34 },
  { id: 'colesworths', name: 'Colesworths', x: 48, y: 20 },
  { id: 'pharmacy', name: 'Northgate Pharmacy', x: 23, y: 20 },
  { id: 'bank', name: 'Harbour Bank', x: 45, y: 8 },
];


// Adapt only authored static copy. Never run terminology replacement over player text.
function seats<T>(value: T): T {
  if (typeof value === 'string') return value.replace(/\b[Bb]eds?\b/g, w => ({ bed: 'seat', beds: 'seats', Bed: 'Seat', Beds: 'Seats' }[w]!)) as T;
  if (Array.isArray(value)) return value.map(v => seats(v)) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, seats(v)])) as T;
  return value;
}
export const briefing = seats(portal.briefing);
export const epilogue = seats(portal.epilogue);
export const truth = seats(portal.truth);
export const board = seats(portal.board);
export const departure = {
  ...seats(portal.departure), board: 'Intake 15 · Seat allocation',
  outcome: { ...seats(portal.departure.outcome), kept: (who: string) => portal.departure.outcome.kept(who).replace(/^Bed C-30:/, 'Seat C-30:') },
  withdrawnTo: (who: string) => `Seat C-30: ${who}.`,
};
export const recordCheck = { ...portal.recordCheck, selfLines: { ...portal.recordCheck.selfLines, allocated: (seat: string) => `Allocated seat ${seat} (Assignment 2)` } };
export const answerBack = (sender: number, chose: boolean) => portal.answerBack(sender, chose).replace(/a bed tonight/, 'a seat tonight');
export const finale = { ...portal.finale, roll: { ...portal.finale.roll, news: { ...portal.finale.roll.news,
  approvedBy: (name: string) => { const n = portal.finale.roll.news.approvedBy(name); return n.map((v, i) => i === 1 ? v.replace(/approved the bed list\.$/, 'approved the seat list.') : v) as portal.Headline; },
} } };

export const controls = {
  title: 'Getting around Northgate',
  hint: 'Places can walk you to any destination. Where am I? describes what is nearby.',
  lines: [
    ['Walk', 'Arrow keys or WASD, or tap a clear patch of pavement.'],
    ['Talk or use', 'E or Enter, or tap the highlighted action.'],
    ['Phone', 'P opens your application and assignments.'],
    ['Places', 'M opens a list of destinations. Choose one to walk there.'],
    ['Where am I?', 'Describes your surroundings and what is in reach.'],
    ['Take your time', 'Nothing fails on a timer. Progress saves on this device as you walk.'],
  ],
};
export const residentLines: Record<string, string> = {
  'F. Kaur': "I left the hall light on. So it won't look empty when we go.",
  'Y. Tanaka': 'The shop stopped taking cards. I put everything back except the milk.',
  'Z. Ibrahim': "The pharmacy couldn't print it. They asked me to remember the dose.",
  'K. Mbeki': 'I brought a chair. Nobody said how long the wait would be.',
  'O. Reyes': "The last bus went past with its lights off. I couldn't see anyone inside.",
  'B. Mensah': 'Everyone in the square is waiting for a different phone to ring.',
  'A. Moreau': 'I know all the windows on this street. Usually one of us is still awake.',
};
