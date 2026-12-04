// The next morning, straight after an ending: what happened overnight, and Ellery's line. Wording in docs/stage-4.md#the-next-morning.
import { candidateId, ellery, epilogue as text, coordinatorLog, applicants, elleryIndex } from '../content';
import { portrait } from '../portrait';
import {
  epilogueScreens, endedAt, departedAt, boardedCount, elleryBed, ending, onStage4, placeHolder, playerBoarded, elleryBoarded, elleryConfirmed,
  corrected, finalChoice, nextApplicant, type Event, type State,
} from '../state';
import { button, shortDate, restartLink, approvedBy } from '../ui';
import type { Stage } from './types';

/** Ellery's line: the first that fits (docs/stage-4.md). Ellery takes a place only if it cost no one else theirs. */
export function ellerysLine(s: State): string {
  const k = ending(s), t = text.ellery, confirmed = elleryConfirmed(s);
  if (k === 'withdraw' && !onStage4(s)) return t.withdrawn;
  if (k === 'unapplied') return confirmed ? t.unappliedConfirmed : t.unapplied;
  const holder = placeHolder(s);
  if (holder === elleryIndex) return k === 'exchange' ? (confirmed ? t.givenConfirmed : t.given) : t.released;
  if (elleryBed(s) !== null) return playerBoarded(s) ? t.placedYouWent : t.placed;
  if (k === 'coordinator' && !corrected(s)) return confirmed ? t.keptConfirmed : t.kept;
  if (k === 'exchange') return (confirmed ? t.gaveConfirmed : t.gave)(applicants[finalChoice(s)!.to!]);
  // The place was released to someone ranked ahead of Ellery, or Ellery was passed over.
  const next = nextApplicant(s);
  return next.passedOver || holder === null || holder === 'you' ? t.passedOver : t.wentTo(applicants[holder]);
}

/** The 06:31 line (phase 14): after every ending except Unapplied, once a signature is on file. */
export const intake16Shown = (s: State) => ending(s) !== 'unapplied' && s.signature !== null;
function activity(e: Event, s: State): string[] | null {
  if (e.type !== 'epilogue') return null;
  const [departed, next] = ending(s) === 'unapplied' ? text.logNotDeparted : text.log(boardedCount(s));
  return [`<strong>${departed}</strong>`, next, ...(intake16Shown(s) ? [text.approvedLog] : [])];
}

function page(s: State, now: number) {
  const end = endedAt(s) ?? now;
  const departed = ending(s) === 'unapplied' ? text.notDeparted
    : `${text.departed(shortDate(departedAt(end)), boardedCount(s))}${playerBoarded(s) ? ` ${text.aboard}` : ''}`;
  // Outlined means out: Ellery's portrait is solid only if they left on Intake 15, or if nothing went.
  const out = !(elleryBoarded(s) || ending(s) === 'unapplied');
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> ${text.eyebrow}</div><h1 tabindex="-1">${text.title}</h1>
  <p class="lead">${departed}</p>
  <p>${text.next}</p>
  <figure class="message">${portrait(ellery, { size: 'md', out })}<figcaption><strong>${text.from}</strong><q>${ellerysLine(s)}</q></figcaption></figure>
  ${intake16Shown(s) ? `<div class="intake16" id="intake16"><p class="intake16-line">${text.approved}</p>${approvedBy(s)}</div>` : ''}
  <div class="actions">${button(text.leave, 'leave-epilogue', true)}</div>${restartLink()}`;
}

export const epilogueStage: Stage = {
  screens: epilogueScreens,
  page,
  activity,
  sidebar: () => ({ title: 'Candidate ' + candidateId, steps: [], current: -1, progress: null, feedTitle: coordinatorLog }),
};
