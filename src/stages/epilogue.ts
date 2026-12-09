// The next morning, after the truth: what happened overnight, the Item 03 person still here, and Ellery's line.
// Wording in docs/stage-4.md#the-next-morning and #the-next-morning-v2.
import { candidateId, ellery, epilogue as text, coordinatorLog, applicants, elleryIndex, senderNames } from '../content';
import { portrait } from '../portrait';
import {
  epilogueScreens, endedAt, departedAt, boardedCount, elleryBed, ending, placeHolder, seatKept, elleryBoarded, elleryConfirmed,
  finalChoice, nextApplicant, choiceSelected, stayer, withdrewBeforeOffer, type Event, type State,
} from '../state';
import { button, shortDate, restartLink } from '../ui';
import type { Stage } from './types';

/** Ellery's line: the first that fits (docs/stage-4.md). Ellery takes a place only if it cost no one else theirs.
 * v2: a withdrawal once the offer is answered releases the seat, so it follows the release rows too; before the offer
 * nothing was released (phase 4b). */
export function ellerysLine(s: State): string {
  const k = ending(s), t = text.ellery, confirmed = elleryConfirmed(s);
  if (withdrewBeforeOffer(s)) return t.leftEarly;
  if (k === 'unapplied') return confirmed ? t.unappliedConfirmed : t.unapplied;
  const holder = placeHolder(s);
  if (holder === elleryIndex) return k === 'exchange' ? (confirmed ? t.givenConfirmed : t.given) : t.released;
  if (elleryBed(s) !== null) return t.placed;
  if (seatKept(s)) return confirmed ? t.keptConfirmed : t.kept;
  if (k === 'exchange') return (confirmed ? t.gaveConfirmed : t.gave)(applicants[finalChoice(s)!.to!]);
  // The place was released to someone ranked ahead of Ellery, or Ellery was passed over.
  const next = nextApplicant(s);
  return next.passedOver || holder === null || holder === 'you' ? t.passedOver : t.wentTo(applicants[holder]);
}
/** The Item 03 person who got no place and is still here, once Item 03 was answered. */
export const chosenName = (s: State) => choiceSelected(s) === null ? null : senderNames[stayer(s)];

function activity(e: Event, s: State): string[] | null {
  if (e.type !== 'epilogue') return null;
  const [departed, next] = ending(s) === 'unapplied' ? text.logNotDeparted : text.log(boardedCount(s));
  return [`<strong>${departed}</strong>`, next];
}

function page(s: State, now: number) {
  const end = endedAt(s) ?? now;
  const departed = ending(s) === 'unapplied' ? text.notDeparted
    : `${text.departed(shortDate(departedAt(end)), boardedCount(s))}${seatKept(s) ? ` ${text.reserved}` : ''}`;
  // Outlined means out: Ellery's portrait is solid only if they left on Intake 15, or if nothing went.
  const gone = elleryBoarded(s), out = !(gone || ending(s) === 'unapplied');
  const chosen = chosenName(s);
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> ${text.eyebrow}</div><h1 tabindex="-1">${text.title}</h1>
  <p class="lead">${departed}</p>
  <p>${text.next}</p>
  ${chosen ? `<figure class="message" id="chosen-message">${portrait(chosen, { size: 'md', out: true })}<figcaption><strong>${text.chosenFrom(chosen)}</strong><q>${text.chosenLine}</q></figcaption></figure>` : ''}
  <figure class="message" id="ellery-message">${portrait(ellery, { size: 'md', out })}<figcaption><strong>${text.from}</strong>${gone ? `<span class="caption">${text.sentBefore}</span>` : ''}<q>${ellerysLine(s)}</q></figcaption></figure>
  <div class="actions">${button(text.leave, 'leave-epilogue', true)}</div>${restartLink()}`;
}

export const epilogueStage: Stage = {
  screens: epilogueScreens,
  page,
  activity,
  sidebar: () => ({ title: 'Candidate ' + candidateId, steps: [], current: -1, progress: null, feedTitle: coordinatorLog }),
};
