// The epilogue: the next morning after an ending, what happened overnight. Wording in docs/stage-2.md#epilogue.
import { candidateId, ellery, epilogue as text, coordinatorLog } from '../content';
import { portrait } from '../portrait';
import { epilogueScreens, endedAt, departedAt, boardedCount, elleryBed, type Event, type State } from '../state';
import { button, shortDate } from '../ui';
import type { Stage } from './types';

function activity(e: Event, s: State): string[] | null {
  if (e.type !== 'epilogue') return null;
  const [departed, next] = text.log(boardedCount(s));
  return [`<strong>${departed}</strong>`, next];
}

function page(s: State, now: number) {
  const end = endedAt(s) ?? now;
  const line = s.epilogueFrom === 'withdrawn' ? text.ellery.withdrawn : elleryBed(s) !== null ? text.ellery.placed : text.ellery.stage;
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> ${text.eyebrow}</div><h1 tabindex="-1">${text.title}</h1>
  <p class="lead">${text.departed(shortDate(departedAt(end)), boardedCount(s))}</p>
  <p>${text.next}</p>
  <figure class="message">${portrait(ellery, { size: 'md' })}<figcaption><strong>${text.from}</strong><q>${line}</q></figcaption></figure>
  <div class="actions">${button(text.leave, 'leave-epilogue', true)}</div>`;
}

export const epilogueStage: Stage = {
  screens: epilogueScreens,
  page,
  activity,
  sidebar: () => ({ title: 'Candidate ' + candidateId, steps: [], current: -1, progress: null, feedTitle: coordinatorLog }),
};
