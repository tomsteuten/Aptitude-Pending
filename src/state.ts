import { items } from './content';
export const storageKey = 'aptitude-pending:v1';
export const screens = ['intro','practice','staffing','dispatch','capacity','review','challenge','compare','complete'] as const;
export type Screen = typeof screens[number];
export interface State { version: 1; screen: Screen; answers: Record<string, number>; visited: string[]; evidence: string[]; practiceChecked: boolean; unlocked: boolean; comparisonSource: string; comparisonFinding: string; resolved: boolean; outcome: 'accepted' | 'reviewed' | null }
export const initial = (): State => ({ version: 1, screen: 'intro', answers: {}, visited: [], evidence: [], practiceChecked: false, unlocked: false, comparisonSource: 'staffing', comparisonFinding: '', resolved: false, outcome: null });
export type Action = { type: 'navigate'; screen: Screen } | { type: 'answer'; id: string; value: number } | { type: 'practice' } | { type: 'evidence'; ids: string[] } | { type: 'challenge' } | { type: 'source'; value: string } | { type: 'finding'; value: string } | { type: 'compare' } | { type: 'accept' } | { type: 'finish' };
export const allAnswered = (s: State) => items.slice(1).every(i => s.answers[i.id] !== undefined);
export const supported = (s: State) => s.evidence.length === 2 && s.evidence.includes('morning') && s.evidence.includes('evening');
export const comparisonSupported = (s: State) => s.comparisonSource === 'dispatch' && s.comparisonFinding === 'contradicts';
export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'navigate': {
      if (['review','challenge','compare'].includes(a.screen) && !allAnswered(s)) return s;
      if (a.screen === 'compare' && !s.unlocked) return s;
      if (a.screen === 'complete') return s;
      return { ...s, screen: a.screen, visited: [...new Set([...s.visited, a.screen])] };
    }
    case 'answer': return { ...s, answers: { ...s.answers, [a.id]: a.value }, practiceChecked: a.id === 'practice' ? false : s.practiceChecked };
    case 'practice': return { ...s, practiceChecked: true };
    case 'evidence': return { ...s, evidence: a.ids };
    case 'challenge': return supported(s) && allAnswered(s) ? { ...s, unlocked: true, screen: 'compare' } : s;
    case 'source': return { ...s, comparisonSource: a.value, comparisonFinding: '' };
    case 'finding': return { ...s, comparisonFinding: a.value };
    case 'compare': return s.unlocked && comparisonSupported(s) ? { ...s, resolved: true } : s;
    case 'accept': return allAnswered(s) ? { ...s, screen: 'complete', outcome: 'accepted' } : s;
    case 'finish': return s.resolved ? { ...s, screen: 'complete', outcome: 'reviewed' } : s;
  }
}
export function restore(raw: string | null): State {
  if (!raw) return initial();
  try {
    const s = JSON.parse(raw) as State;
    if (s.version !== 1 || !screens.includes(s.screen) || !s.answers || typeof s.answers !== 'object' || Array.isArray(s.answers)) return initial();
    if (!Object.entries(s.answers).every(([id, v]) => items.some(i => i.id === id && Number.isInteger(v) && v >= 0 && v < i.options.length))) return initial();
    if (!Array.isArray(s.visited) || !s.visited.every(v => typeof v === 'string' && screens.includes(v as Screen)) || !Array.isArray(s.evidence) || !s.evidence.every(v => ['morning','evening','machines'].includes(v))) return initial();
    if (!['practiceChecked','unlocked','resolved'].every(k => typeof s[k as keyof State] === 'boolean') || !['staffing','dispatch','capacity'].includes(s.comparisonSource) || !['','supports','contradicts','unrelated'].includes(s.comparisonFinding) || ![null,'accepted','reviewed'].includes(s.outcome)) return initial();
    if ((s.unlocked || ['review','challenge','compare','complete'].includes(s.screen)) && !allAnswered(s)) return initial();
    if ((s.screen === 'compare' || s.resolved) && !s.unlocked) return initial();
    if (s.screen === 'complete' && (!s.outcome || (s.outcome === 'reviewed' && !s.resolved))) return initial();
    return s;
  } catch { return initial(); }
}
