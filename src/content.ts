// Narrative content only: wording, people and lists. Progression lives in state.ts.

export const candidateId = '0418';
export const nextCandidateId = '0419';

export const posting = {
  title: 'Allocation coordinator (temporary)',
  text: 'Thank you for your interest in this position. The application takes about six minutes. Responses are recorded and may be applied.',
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
  previous: { who: 'R. Ellery, Session 0291', selected: 'Find another chair', comment: 'Is this one real?' },
};

export type ItemId = 'choice' | 'criterion' | 'count';
export interface Item extends Question { id: ItemId; number: string; title: string; module: string }
export const items: Item[] = [
  { id: 'choice', number: '01', title: 'Choice of applicant', module: 'Situational judgement',
    prompt: 'One place remains in Intake 14. M. Haddad applied first and has two dependants. J. Okonkwo applied later and has none. Who should be offered the place?',
    options: ['M. Haddad', 'J. Okonkwo', 'Neither, until more information is available', 'Refer the decision to a manager'] },
  { id: 'criterion', number: '02', title: 'Allocation criterion', module: 'Situational judgement',
    prompt: 'Intake 15 will have more applicants than places. What should decide who is offered a place?',
    options: ['Order of application', 'Assessment score', 'Greatest need (health and dependants)', 'Lottery'] },
  { id: 'count', number: '03', title: 'Places', module: 'Numerical reasoning',
    prompt: 'Intake 15 has 30 places and 31 applicants. Each place is offered to one applicant. How many applicants will not be offered a place?',
    options: ['0', '1', '30', '31'] },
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

export const applicants = ['A. Moreau', 'L. Brennan', 'S. Varga', 'T. Lindqvist', 'P. Achebe', 'R. Castell', 'D. Nakamura', 'E. Fitzroy', 'H. Osei', 'K. Duarte',
  'N. Petrov', 'F. Kaur', 'G. Whitlock', 'I. Szabo', 'B. Mensah', 'O. Reyes', 'V. Holm', 'W. Adair', 'Y. Tanaka', 'C. Novak',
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
/** How Item 01's consequences read once the feed has rewritten itself. */
export const rewrittenChoiceOutcome = [
  ['M. Haddad notified: no place.', 'J. Okonkwo notified: no place.'],
  ['J. Okonkwo notified: no place.', 'M. Haddad notified: no place.'],
];
export const changedComment = "Don't accept.";
export const recordedAsApplied = 'Responses are recorded as applied.';
/** The criterion is recorded this long before the player submits it. */
export const earlyRecordMs = 3000;

export const titles = {
  normal: 'Aptitude Pending · Application',
  held: `Candidate ${candidateId} · your place is being held`,
  return: `Candidate ${candidateId} · please return`,
};

export const secondWindow = {
  heading: `Candidate ${nextCandidateId}`,
  text: `An application is already active on this device as Candidate ${candidateId}. This window has been registered as Candidate ${nextCandidateId}. Please continue in your existing window.`,
};

export function revisitText(greeting: string, outcome: 'confirmed' | 'unconfirmed' | 'declined'): string[] {
  switch (outcome) {
    case 'confirmed': return [greeting, 'Intake 15 has closed. 29 applicants were admitted. R. Ellery was not admitted.', 'Your coordinator status is active. Assignment 2 is pending: Intake 16 · 30 places · 34 applicants.'];
    case 'unconfirmed': return [greeting, 'Intake 15 has closed. Your ranking was not confirmed, so it was confirmed by default. R. Ellery was notified: no place.', 'Your coordinator status is active.'];
    default: return [greeting, `Intake 15 has closed. 30 applicants were admitted, including R. Ellery. Candidate ${candidateId} was not.`, 'Your application has been carried forward to Intake 16: position 34 of 34.'];
  }
}
