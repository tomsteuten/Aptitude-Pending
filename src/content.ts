export interface Item { id: string; module: string; title: string; prompt: string; passage?: string; table?: boolean; options: string[]; correct: number }
export const staffing = [{ shift: 'Morning', count: 18 }, { shift: 'Evening', count: 12 }];
export const sourcePolicy = 'Every equipment request must be approved before dispatch. Requests approved before 12:00 are dispatched that day. Requests approved at or after 12:00 are dispatched on the next working day.';
export const items: Item[] = [
  { id: 'practice', module: 'Practice', title: 'Getting familiar with the format', prompt: 'A team processes 4 applications each hour. At this rate, how many applications will it process in 3 hours?', options: ['7 applications', '12 applications', '16 applications', '24 applications'], correct: 1 },
  { id: 'staffing', module: 'Numerical reasoning', title: 'Staff allocation', table: true, prompt: 'The table lists all staff assigned to the two shifts. Each person works exactly one shift. How many staff are assigned in total?', options: ['24 staff', '30 staff', '34 staff', '36 staff'], correct: 1 },
  { id: 'dispatch', module: 'Verbal reasoning', title: 'Dispatch procedure', passage: sourcePolicy, prompt: 'A request is approved at 12:15 on a working day. According to the procedure, when will it be dispatched?', options: ['That day', 'The next working day', 'Within one hour', 'The procedure does not specify'], correct: 1 },
  { id: 'capacity', module: 'Numerical reasoning', title: 'Processing capacity', passage: 'Three identical machines each process 8 components per hour. They run continuously at the same rate.', prompt: 'How many components do the machines process together in 2 hours?', options: ['16 components', '24 components', '48 components', '64 components'], correct: 2 },
];
export const records = {
  staffing: { id: 'R-01', title: 'Staff allocation', claim: 'The source table lists 34 staff across the morning and evening shifts.' },
  dispatch: { id: 'R-02', title: 'Dispatch procedure', claim: 'Requests approved at 12:15 are dispatched on the same working day.' },
};
export const evidence = [
  { id: 'morning', text: 'Item 01 · Morning shift: 18 staff' },
  { id: 'evening', text: 'Item 01 · Evening shift: 12 staff' },
  { id: 'machines', text: 'Item 03 · Three machines process 8 components each per hour' },
];
export const comparisonSources = [
  { id: 'staffing', label: 'Item 01 · Staff allocation' },
  { id: 'dispatch', label: 'Item 02 · Dispatch procedure' },
  { id: 'capacity', label: 'Item 03 · Processing capacity' },
];
