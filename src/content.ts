// Narrative content only: wording, records and restrictions.
// Progression rules live in state.ts.

export type ItemId = 'rate' | 'allocation';
export interface Item { id: ItemId; number: string; module: string; title: string; source?: { label: string; text: string }; prompt: string; options: string[]; correct: number }

export const sessionId = '0418';

export const intro = {
  title: 'Workplace reasoning assessment',
  text: 'Two short reasoning items, then one practical task. About five minutes, untimed. Responses are recorded and may be applied.',
};

export const items: Item[] = [
  { id: 'rate', number: '01', module: 'Numerical reasoning', title: 'Processing rate',
    prompt: 'A team processes 4 applications each hour. At this rate, how many applications will it process in 3 hours?',
    options: ['7 applications', '12 applications', '16 applications', '24 applications'], correct: 1 },
  { id: 'allocation', number: '02', module: 'Verbal reasoning', title: 'Order of allocation',
    source: { label: 'Intake 14 allocation guidance', text: 'When there are more applicants than places, places are offered in order of receipt, earliest first. Each admitted applicant is assigned one bed.' },
    prompt: 'One place remains in Intake 14. Two applicants are waiting: D. Okafor, received 10:52, and R. Ellery, received 11:40. Who is offered the place?',
    options: ['D. Okafor', 'R. Ellery', 'Both applicants', 'Neither applicant'], correct: 0 },
];

export const pendingItem = {
  number: '03', title: 'Applicant eligibility', module: 'Added during this session',
  prompt: 'Is R. Ellery eligible for admission to Intake 14?',
  options: ['Eligible', 'Not eligible', 'Cannot be determined from the records'],
  status: "Pending. Your response to this item will be applied to R. Ellery's record.",
};

// ---- Intake 14 ---------------------------------------------------------------
export interface Applicant { ref: string; name: string; received: string; bed: { room: number; bed: number } | null }
const names = ['A. Moreau', 'J. Okonkwo', 'L. Brennan', 'S. Varga', 'M. Haddad', 'T. Lindqvist', 'P. Achebe', 'R. Castell', 'D. Nakamura', 'E. Fitzroy', 'H. Osei', 'K. Duarte', 'N. Petrov', 'F. Kaur', 'G. Whitlock', 'I. Szabo', 'B. Mensah', 'O. Reyes', 'V. Holm', 'W. Adair', 'Y. Tanaka', 'C. Novak', 'Z. Ibrahim', 'Q. Laurent', 'U. Bakker', 'X. Moretti', 'A. Delacroix', 'J. Sandoval'];
const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
export const rooms = 6, bedsPerRoom = 5;
export const admitted: Applicant[] = names.map((name, i) => ({ ref: `C-0${262 + i}`, name, received: clock(8 * 60 + 4 + i * 6), bed: { room: Math.floor(i / 5) + 1, bed: (i % 5) + 1 } }));
export const okafor: Applicant = { ref: 'C-0290', name: 'D. Okafor', received: '10:52', bed: { room: 6, bed: 4 } };
export const ellery: Applicant = { ref: 'C-0291', name: 'R. Ellery', received: '11:40', bed: null };
export const freeBed = { room: 6, bed: 5 };

// Authored dates: day, month (0-based), year offset from the in-world year Y.
export interface AuthoredDate { d: number; m: number; y: number }
export const dates = { received: { d: 10, m: 2, y: 0 }, allocation: { d: 11, m: 2, y: 0 }, e4Effective: { d: 3, m: 2, y: 0 } };

export const note = {
  date: dates.allocation, time: '16:38',
  lines: [
    'To whoever is given my record next:',
    'I sat this assessment too. Two questions, then a record to confirm. I objected, because a bed was free. They agreed, and then they found another reason. I had never seen it before that day.',
    "If a bed is still free, please don't confirm.",
  ],
  signature: '— R. Ellery, Session 0291',
};

export const elleryHistory = [
  { date: dates.received, time: '11:40', text: 'Application received.' },
  { date: dates.allocation, time: '15:20', text: 'Allocation recorded. Decision deferred to review.' },
  { date: dates.allocation, time: '16:04', text: 'Objection submitted by applicant.' },
  { date: dates.allocation, time: '16:31', text: 'Objection not upheld.' },
  { date: dates.allocation, time: '16:38', text: 'Note added by applicant.' },
];

// ---- Eligibility restrictions -------------------------------------------------
export interface PolicyVersion { version: number; created: AuthoredDate | 'live'; effective: AuthoredDate; author: string; note: string }
export interface Policy { id: string; title: string; text: string; versions: PolicyVersion[] }
export const policies: Policy[] = [
  { id: 'E-1', title: 'Age', text: 'Applicants must be 18 or over on the intake start date.', versions: [
    { version: 1, created: { d: 12, m: 0, y: -3 }, effective: { d: 1, m: 1, y: -3 }, author: 'Programme office', note: 'Initial version.' },
    { version: 2, created: { d: 4, m: 8, y: -1 }, effective: { d: 1, m: 9, y: -1 }, author: 'Programme office', note: 'Wording clarified. No change to effect.' }] },
  { id: 'E-2', title: 'Identification', text: 'Applicants must provide one form of photographic identification.', versions: [
    { version: 1, created: { d: 12, m: 0, y: -3 }, effective: { d: 1, m: 1, y: -3 }, author: 'Programme office', note: 'Initial version.' }] },
  { id: 'E-3', title: 'Duplicate applications', text: 'Only one application per applicant is considered for each intake. Later duplicates are withdrawn.', versions: [
    { version: 1, created: { d: 20, m: 10, y: -2 }, effective: { d: 1, m: 0, y: -1 }, author: 'Programme office', note: 'Initial version.' }] },
  { id: 'E-4', title: 'Assessment record', text: 'An applicant is not eligible for admission if their assessment record contains an objection that was not upheld.', versions: [
    { version: 1, created: 'live', effective: dates.e4Effective, author: 'Eligibility service', note: 'Initial version.' }] },
];

export const actions = {
  confirm: 'Confirm decision',
  objectBed: 'Object: a bed is unassigned',
  objectE4: 'Object: E-4 was created after my objection',
  hold: 'Place decision on hold pending eligibility review',
};
