// The next morning, straight after an ending: what happened overnight, and Ellery's line. Wording in docs/stage-4.md#the-next-morning.
import { candidateId, ellery, epilogue as text, coordinatorLog, applicants, elleryIndex } from '../content';
import { portrait } from '../portrait';
import {
  epilogueScreens, endedAt, departedAt, boardedCount, elleryBed, ending, onStage4, placeHolder, playerBoarded, elleryBoarded, elleryConfirmed,
  latestReplies, corrected, finalChoice, nextApplicant, type Event, type State,
} from '../state';
import { button, shortDate, hhmm, approvedBy } from '../ui';
import { closingPhase, farewellLines } from '../state';
import { farewellPage, finalPosting, watchClosing, closingSidebar } from './closing';
import type { Stage } from './types';

/** Ellery's line: the first that fits (docs/stage-4.md). Ellery takes a place only if it cost no one else theirs. */
export function ellerysLine(s: State): string {
  const k = ending(s), t = text.ellery, confirmed = elleryConfirmed(s);
  if (k === 'withdraw' && !onStage4(s)) return t.withdrawn;
  if (k === 'unapplied') return confirmed ? t.unappliedConfirmed : t.unapplied;
  const holder = placeHolder(s);
  if (holder === elleryIndex) return k === 'exchange' ? (confirmed ? t.givenConfirmed : t.given) : t.released;
  if (elleryBoarded(s)) return confirmed
    ? "I got on. They kept the record you signed. My neighbour has the bees."
    : "I got on. I thought they'd take my name off again. My neighbour has the bees.";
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
  if (e.type === 'morning-reveal') return intake16Shown(s) ? [text.approvedLog] : [];
  if (e.type !== 'closing' || e.phase !== 'morning') return null;
  const [departed, next] = ending(s) === 'unapplied' ? text.logNotDeparted : text.log(boardedCount(s), hhmm(endedAt(s) ?? e.at));
  return [`<strong>${departed}</strong>`, next];
}

export function okonkwoNote(s: State): string | null {
  const reply = latestReplies(s).find(r=>r.from===1);
  return reply ? `You told me “${reply.chose ? 'I chose you.' : "I didn't choose you."}” I've kept that.` : null;
}
function page(s: State, now: number) {
  if (closingPhase(s) === 'chat') return farewellPage(s);
  if (closingPhase(s) === 'posting') return finalPosting(s);
  const end = endedAt(s) ?? now;
  const departed = ending(s) === 'unapplied' ? text.notDeparted
    : `${text.departed(shortDate(end), boardedCount(s), hhmm(end))}${playerBoarded(s) ? ` ${text.aboard}` : ''}`;
  const revealed = s.events.some(e => e.type === 'morning-reveal');
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> ${text.eyebrow}</div><h1 tabindex="-1">${text.title}</h1>
  <p class="lead">${departed}</p><p>${text.next}</p>${okonkwoNote(s) ? `<figure class="message"><figcaption><strong>Message from J. Okonkwo</strong><q>${okonkwoNote(s)}</q></figcaption></figure>` : ''}
  ${revealed && intake16Shown(s) ? `<div class="intake16" id="intake16"><p class="intake16-line">${text.approved}</p>${approvedBy(s)}</div>` : ''}
  <div class="actions">${button('Continue →', 'closing-next', true)}</div>`;
}

export const epilogueStage: Stage = {
  screens: epilogueScreens,
  page,
  activity,
  sidebar: closingSidebar,
  afterRender: watchClosing,
};
