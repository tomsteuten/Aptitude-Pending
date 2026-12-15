// The truth (v2 phase 4): after every ending the emergency contact gets in touch, the way the player chose in Item 03, and
// says plainly what was going on. Then 0347's record, and Continue to the next morning. Wording in docs/stage-4.md#the-truth.
import { arrival, truth as t, contactRecord, senderNames, applicants, ellery, elleryIndex, coordinatorLog, candidateId } from '../content';
import {
  truthScreens, emergencyContact, newsMethod, endedAt, arrivalAt, ending, seatKept, placeHolder, finalChoice, withdrewAtDeparture, boardedCount,
  criterion, choiceSelected, stayer, intake14Placed, everMoved, offerOutcome, withdrewBeforeOffer, applied, type Event, type State,
} from '../state';
import { button, escape, hhmm, restartLink } from '../ui';
import { reducedMotion } from '../ui/motion';
import type { Context, Stage } from './types';

/** The emergency contact's first name, escaped: it is player-entered text. */
export const contactName = (s: State) => escape(emergencyContact(s)?.name ?? s.contact);

// ---- The arrival, on the ending ---------------------------------------------------------------------------
/** The line that replaces Continue on every ending: a letter, a missed call, a knock, or a message on the contact's behalf.
 * `extra` adds buttons beside it (Resume application, on the withdrawn page before Departure). */
export function arrivalBlock(s: State, extra = '') {
  const m = newsMethod(s), at = arrivalAt(endedAt(s)!);
  return `<p class="arrival notice" id="arrival"><strong>${arrival.lines[m](contactName(s))}</strong> <time datetime="${new Date(at).toISOString()}">${hhmm(at)}</time></p>
  <div class="actions">${button(arrival.buttons[m], 'truth', true)}${extra}</div>`;
}

// ---- The contact's words ----------------------------------------------------------------------------------
/** R. Ellery is named in full the first time, then "Ellery"; everyone else by their name as listed. */
const names = (i: number) => i === elleryIndex ? { first: ellery, again: 'Ellery' } : { first: applicants[i], again: applicants[i] };
/** Paragraph 7, by ending. */
function endingWords(s: State): string {
  const k = ending(s), n = boardedCount(s);
  const taker = (h: number | null) => h === null ? { first: null, again: '', ellery: false } : { ...names(h), ellery: h === elleryIndex };
  switch (k) {
    case 'unapplied': return t.endings.unapplied;
    case 'exchange': { const w = taker(finalChoice(s)!.to); return t.endings.exchange(w.first!, w.again, w.ellery); }
    case 'withdraw': {
      const h = placeHolder(s), w = taker(typeof h === 'number' ? h : null);
      return (withdrewAtDeparture(s) ? t.endings.withdraw : t.endings.withdrawEarly)(w.first, w.again, w.ellery);
    }
    default: {
      if (seatKept(s)) return t.endings.kept(n, t.rules[criterion(s) ?? 0]);
      const h = placeHolder(s), w = taker(typeof h === 'number' ? h : null);
      return t.endings.released(w.first, w.ellery, n);
    }
  }
}
/** Every paragraph, in order (docs/stage-4.md#the-truth). */
export function truthParagraphs(s: State): string[] {
  const c = contactName(s), relationship = emergencyContact(s)?.relationship ?? t.closing.length - 1;
  const sel = choiceSelected(s);
  const item03 = sel === 0 || sel === 1 ? t.changed(senderNames[stayer(s)], senderNames[intake14Placed(s)]) : t.neither;
  const closing = t.closing[relationship](s.name ? `, ${escape(s.name)}` : '');
  // Phase 4b: a withdrawal during the application. Only what has happened: Items 01 and 04 if answered, no offer.
  if (withdrewBeforeOffer(s)) return [
    newsMethod(s) === 3 ? t.firstRelayed(c) : t.first(c), t.posting, t.coach, t.safeguard,
    ...(sel === null ? [] : [item03]), ...(applied(s, 'm2') ? [t.scored] : []),
    t.endings.application, ...t.reveal, closing,
  ];
  return [
    newsMethod(s) === 3 ? t.firstRelayed(c) : t.first(c),
    t.posting,
    t.coach,
    `${t.safeguard} ${t.credential}`,
    item03,
    t.scored,
    `${t.reserved}${everMoved(s) ? ` ${t.moved}` : ''}`,
    ...(offerOutcome(s) === false ? [t.declined] : []),
    endingWords(s),
    ...t.reveal,
    closing,
  ];
}
/** The frame, by Item 03. The words are the same in every frame; they are read out as they appear. */
function frame(s: State) {
  const c = contactName(s);
  const steps = truthParagraphs(s).map(p => `<p data-step>${p}</p>`).join('');
  const words = (cls: string) => `<div class="${cls}" id="truth-words" aria-live="polite">${steps}</div>`;
  switch (newsMethod(s)) {
    case 1: return `<section class="truth-card transcript-card" aria-label="Transcript">${words('truth-words')}</section>`;
    case 2: return `<div class="thread at-door" aria-label="Messages from ${c}">${t.outside.map(line => `<div class="msg"><span class="from">${c}</span><p>${line}</p></div>`).join('')}</div>
      <p class="says">${t.says(c)}</p>${words('speech')}`;
    case 3: return `<section class="truth-card relayed" aria-label="Message">${words('truth-words')}</section>`;
    default: return words('letter');
  }
}
/** Their record: who 0347 is, as a portal record card. */
function record(s: State) {
  const k = ending(s);
  const status = k === 'unapplied' ? contactRecord.statuses.unapplied : seatKept(s) ? contactRecord.statuses.kept : contactRecord.statuses.other;
  // Recorded: only what 0347 had done by the ending (phase 4b: a withdrawal before the offer may come before Item 01 or 08).
  const recorded = contactRecord.recorded(!!applied(s, 'choice'), !!applied(s, 'm2'));
  const rows: [string, string][] = [...contactRecord.rows(contactName(s), recorded), [contactRecord.status, status]];
  return `<section class="truth-card record-card coordinator" aria-labelledby="record-0347"><h2 id="record-0347">${contactRecord.title}</h2>
  <dl class="fields">${rows.map(([k2, v]) => `<dt>${k2}</dt><dd>${v}</dd>`).join('')}</dl></section>`;
}
function page(s: State) {
  const c = contactName(s);
  return `<div class="eyebrow">${t.eyebrow(c)}</div><h1 tabindex="-1">${t.titles[newsMethod(s)](c)}</h1>
  ${frame(s)}
  <div id="truth-after">${record(s)}<div class="actions">${button('Continue →', 'morning', true)}</div>${restartLink()}</div>`;
}

// ---- The reveal: one paragraph about a second apart, only when the player has just opened it ------------------------
export const revealMs = 1000;
let reveal = false, timer = 0;
/** The next render of the truth reveals its paragraphs one at a time (not on reload, not under reduced motion). */
export function revealOnOpen() { reveal = true; }
function runReveal(ctx: Context) {
  clearTimeout(timer);
  const go = reveal; reveal = false;
  if (ctx.state().screen !== 'truth' || !go || reducedMotion()) return;
  const steps = [...document.querySelectorAll<HTMLElement>('#truth-words [data-step]')];
  const after = document.querySelector<HTMLElement>('#truth-after');
  steps.forEach((el, i) => { if (i) el.hidden = true; });
  if (after) after.hidden = true;
  let i = 1;
  const next = () => {
    if (ctx.state().screen !== 'truth') return;
    if (i < steps.length) { steps[i++].hidden = false; timer = window.setTimeout(next, revealMs); }
    else if (after) after.hidden = false;
  };
  timer = window.setTimeout(next, revealMs);
}

function activity(e: Event, s: State): string[] | null {
  return e.type === 'truth' ? [`<strong>${t.log(contactName(s))}</strong>`] : null;
}

export const truthStage: Stage = {
  screens: truthScreens,
  page,
  activity,
  sidebar: () => ({ title: 'Candidate ' + candidateId, steps: [], current: -1, progress: null, feedTitle: coordinatorLog }),
  afterRender: ctx => runReveal(ctx),
};
