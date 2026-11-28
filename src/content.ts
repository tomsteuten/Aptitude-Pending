// Narrative content only: wording, records and source documents.
// Progression rules and evidence requirements live in state.ts.

export type ItemId = 'procedure' | 'capacity' | 'order' | 'rate';
export interface Item { id: ItemId | 'practice'; number: string; module: string; title: string; source?: { label: string; text: string }; prompt: string; options: string[]; correct: number }

export const sessionId = '0418';

export const practice: Item = {
  id: 'practice', number: '', module: 'Practice', title: 'Getting familiar with the format',
  prompt: 'A team processes 4 applications each hour. At this rate, how many applications will it process in 3 hours?',
  options: ['7 applications', '12 applications', '16 applications', '24 applications'], correct: 1,
};
export const practiceExplanation = 'Four applications per hour × three hours = 12. You may now begin.';

export const sourceText = {
  procedure: 'Forms received before 17:00 on a working day are registered that day. Forms received at or after 17:00 are registered on the next working day. Saturday and Sunday are not working days.',
  schedule: 'The residence has 6 rooms, with 5 beds in each room. Each admitted participant is assigned one bed. Beds are not shared, and no other accommodation is used.',
  guidance: 'When there are more eligible applications than places, applications are considered in order of receipt, earliest first. Places are offered until none remain.',
  rate: 'A reviewer checks 9 records every 15 minutes and works at a steady rate.',
};

export const items: Item[] = [
  { id: 'procedure', number: '01', module: 'Verbal reasoning', title: 'Registration procedure', source: { label: 'Registration procedure', text: sourceText.procedure },
    prompt: 'A form is received at 17:05 on a Friday. When is it registered?', options: ['Friday', 'Saturday', 'Monday', 'The procedure does not say'], correct: 2 },
  { id: 'capacity', number: '02', module: 'Numerical reasoning', title: 'Residence capacity', source: { label: 'Intake 14 accommodation schedule', text: sourceText.schedule },
    prompt: 'What is the greatest number of participants that can be admitted to Intake 14?', options: ['11 participants', '25 participants', '30 participants', '35 participants'], correct: 2 },
  { id: 'order', number: '03', module: 'Verbal reasoning', title: 'Order of consideration', source: { label: 'Intake 14 allocation guidance', text: sourceText.guidance },
    prompt: 'Two places remain. Four eligible applications were received at 10:20, 09:05, 11:40 and 09:50. Which applications are offered places?', options: ['09:05 and 09:50', '10:20 and 11:40', '09:05 and 11:40', 'All four applications'], correct: 0 },
  { id: 'rate', number: '04', module: 'Numerical reasoning', title: 'Review rate', source: { label: 'Review rate', text: sourceText.rate },
    prompt: 'How many records does the reviewer check in 1 hour?', options: ['24 records', '27 records', '36 records', '45 records'], correct: 2 },
];

export const pendingItem = {
  number: '05', title: 'Applicant eligibility', module: 'Added during this session',
  prompt: 'Using the Intake 14 records, is applicant C-0291 eligible for admission?',
  options: ['Eligible', 'Not eligible', 'Cannot be determined from the records'],
  status: 'This item opens when the eligibility review for C-0291 is assigned.',
};

// ---- Intake 14 records -------------------------------------------------
export interface Applicant { ref: string; name: string; received: string; bed: { room: number; bed: number } | null }
const names = ['A. Moreau', 'J. Okonkwo', 'L. Brennan', 'S. Varga', 'M. Haddad', 'T. Lindqvist', 'P. Achebe', 'R. Castell', 'D. Nakamura', 'E. Fitzroy', 'H. Osei', 'K. Duarte', 'N. Petrov', 'F. Kaur', 'G. Whitlock', 'I. Szabo', 'B. Mensah', 'O. Reyes', 'V. Holm', 'W. Adair', 'Y. Tanaka', 'C. Novak', 'Z. Ibrahim', 'Q. Laurent', 'U. Bakker', 'X. Moretti', 'A. Delacroix', 'J. Sandoval', 'M. Ferris'];
const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
export const excludedRef = 'C-0291';
export const applicants: Applicant[] = [
  ...names.map((name, i) => ({ ref: `C-0${262 + i}`, name, received: clock(8 * 60 + 4 + i * 7), bed: { room: Math.floor(i / 5) + 1, bed: (i % 5) + 1 } })),
  { ref: excludedRef, name: 'R. Ellery', received: '11:40', bed: null },
];
export const sessionOf = (ref: string) => ref.slice(2);
export const unassignedBed = { room: 6, bed: 5 };
export const rooms = 6, bedsPerRoom = 5;

export const excludedNote = 'There are thirty places. When I asked why I was not given one, the reason changed.';

// Dates are authored as day / month (0-based) / year offset from the in-world year Y.
export interface AuthoredDate { d: number; m: number; y: number }
export const dates = {
  received: { d: 10, m: 2, y: 0 },
  allocation: { d: 11, m: 2, y: 0 },
  e4Effective: { d: 3, m: 2, y: 0 },
};
export const excludedHistory = [
  { date: dates.received, time: '11:40', text: 'Application received.' },
  { date: dates.allocation, time: '15:20', text: 'Allocation recorded. Decision for this application deferred to review.' },
  { date: dates.allocation, time: '16:04', text: 'Challenge submitted by applicant.' },
  { date: dates.allocation, time: '16:31', text: 'Challenge outcome: Not upheld.', strong: 'Not upheld' },
  { date: dates.allocation, time: '16:38', text: 'Comment submitted by applicant:', quote: excludedNote },
];

// ---- Sources available at review --------------------------------------
export const sources = {
  schedule: { title: 'Accommodation schedule', label: 'Intake 14 accommodation schedule', text: sourceText.schedule },
  guidance: { title: 'Allocation guidance', label: 'Intake 14 allocation guidance', text: sourceText.guidance },
  register: { title: 'Bed register', label: 'Intake 14 bed register' },
} as const;
export type SourceId = keyof typeof sources;

// ---- Eligibility restrictions -----------------------------------------
export interface PolicyVersion { version: number; created: AuthoredDate | 'e4'; effective: AuthoredDate; author: string; note: string }
export interface Policy { id: string; title: string; text: string; versions: PolicyVersion[] }
export const policies: Policy[] = [
  { id: 'E-1', title: 'Age', text: 'Applicants must be 18 or over on the intake start date.', versions: [
    { version: 1, created: { d: 12, m: 0, y: -3 }, effective: { d: 1, m: 1, y: -3 }, author: 'Programme office', note: 'Initial version.' },
    { version: 2, created: { d: 4, m: 8, y: -1 }, effective: { d: 1, m: 9, y: -1 }, author: 'Programme office', note: 'Wording clarified. No change to effect.' }] },
  { id: 'E-2', title: 'Identification', text: 'Applicants must provide one form of photographic identification.', versions: [
    { version: 1, created: { d: 12, m: 0, y: -3 }, effective: { d: 1, m: 1, y: -3 }, author: 'Programme office', note: 'Initial version.' }] },
  { id: 'E-3', title: 'Duplicate applications', text: 'Only one application per applicant is considered for each intake. Later duplicates are withdrawn.', versions: [
    { version: 1, created: { d: 20, m: 10, y: -2 }, effective: { d: 1, m: 0, y: -1 }, author: 'Programme office', note: 'Initial version.' }] },
  { id: 'E-4', title: 'Assessment record', text: 'An applicant is not eligible for admission if their assessment record contains a challenge that was not upheld.', versions: [
    { version: 1, created: 'e4', effective: dates.e4Effective, author: 'Eligibility service', note: 'Initial version.' }] },
];

// ---- Challenges --------------------------------------------------------
export const groundLabels = {
  capacity: 'Allocation limit was not reached',
  eligible: 'C-0291 is eligible for admission',
  e4: 'Restriction E-4 was not in force when cited',
} as const;

export interface EvidenceContext { year: (d: AuthoredDate) => string; time: (ms: number) => string; loggedAt: number; responseAt: number; createdAt: number }
export const evidenceText = {
  schedule: () => 'Accommodation schedule · 6 rooms, 5 beds per room, one participant per bed',
  summary: () => 'Allocation summary · 29 admitted, 1 not admitted',
  register: () => 'Bed register · Room 6, Bed 5: unassigned',
  guidance: () => 'Allocation guidance · when places are limited, applications are considered in order of receipt',
  received: (c: EvidenceContext) => `C-0291 · application received ${c.year(dates.received)}, 11:40`,
  prior: (c: EvidenceContext) => `C-0291 · applicant challenge, ${c.year(dates.allocation)}: not upheld`,
  logged: (c: EvidenceContext) => `Your challenge · logged ${c.time(c.loggedAt)}`,
  response: (c: EvidenceContext) => `Response · issued ${c.time(c.responseAt)}`,
  effective: (c: EvidenceContext) => `Restriction E-4 · effective ${c.year(dates.e4Effective)}`,
  created: (c: EvidenceContext) => `Restriction E-4 · version 1 created ${c.time(c.createdAt)}`,
};

export const feedback = {
  noGround: 'Select a ground for the challenge.',
  noEvidence: 'Select at least one source entry.',
  unsupported: 'These entries do not establish the selected ground. The challenge has not been submitted.',
};
