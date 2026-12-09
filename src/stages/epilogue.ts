// The next morning, after the truth: what happened overnight, the Item 03 person still here, and Ellery's line.
// Wording in docs/stage-4.md#the-next-morning and #the-next-morning-v2.
import { candidateId, ellery, epilogue as text, coordinatorLog, applicants, elleryIndex, senderNames, share } from '../content';
import { runSummary } from '../summary';
import { portrait } from '../portrait';
import {
  epilogueScreens, endedAt, departedAt, boardedCount, elleryBed, ending, placeHolder, seatKept, elleryBoarded, elleryConfirmed,
  finalChoice, nextApplicant, choiceSelected, stayer, withdrewBeforeOffer, type Event, type State,
} from '../state';
import { button, shortDate, restartLink, escape } from '../ui';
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
  <div class="actions">${button(text.leave, 'leave-epilogue', true)}</div>${shareBox(s, now)}${restartLink()}`;
}

// ---- Phase 5: Send this to Tom (docs/stage-4.md#phase-5-send-this-to-tom) --------------------------------------------
/** The version and commit the summary names. */
const build = `${__VERSION__} · ${__BUILD__}`;
const summary = (s: State, now: number) => runSummary(s, now, build);
const shareBox = (s: State, now: number) => `<section class="share" id="share" aria-labelledby="share-title">
  <h2 id="share-title">${share.title}</h2><p>${share.intro}</p>
  <div class="actions">${button(share.button, 'share')}</div>
  <p id="share-status" class="share-status" role="status" aria-live="polite"></p>
  <details id="share-preview"><summary>${share.preview}</summary><pre id="share-text" tabindex="0">${escape(summary(s, now))}</pre></details></section>`;

/** Opens the share sheet where there is one, otherwise copies. Nothing is sent unless the player sends it. */
async function sendSummary(s: State, now: number) {
  const text = summary(s, now);
  const pre = document.querySelector<HTMLElement>('#share-text'), status = document.querySelector<HTMLElement>('#share-status');
  if (pre) pre.textContent = text;
  const say = (line: string) => { if (status) status.textContent = line; };
  const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void>; canShare?: (d: ShareData) => boolean };
  const data = { title: share.sheetTitle, text };
  if (typeof nav.share === 'function' && (typeof nav.canShare !== 'function' || nav.canShare(data))) {
    try { await nav.share(data); say(share.shared); return; }
    catch (e) { if ((e as Error)?.name === 'AbortError') { say(share.cancelled); return; } }
  }
  try { await navigator.clipboard.writeText(text); say(share.copied); }
  catch {
    say(share.failed);
    const details = document.querySelector<HTMLDetailsElement>('#share-preview');
    if (details) details.open = true;
    if (pre) { const range = document.createRange(); range.selectNodeContents(pre); const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(range); pre.focus(); }
  }
}

export const epilogueStage: Stage = {
  screens: epilogueScreens,
  page,
  activity,
  click: (action, _el, ctx) => { if (action !== 'share') return false; void sendSummary(ctx.state(), ctx.now()); return true; },
  sidebar: () => ({ title: 'Candidate ' + candidateId, steps: [], current: -1, progress: null, feedTitle: coordinatorLog }),
};
