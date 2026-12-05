// Stage 4 — Departure: one decisive screen. The final allocation with the player's own card on it (bed C-30), the record
// checks as answered in Stage 3, the Service's one plain line, and four options: Coordinator, Exchange, Unapplied, Withdraw.
// Each ending is shown in place, then Continue opens the next morning. Wording in docs/stage-4.md.
import {
  departure as t, departureLog as log, applicants, applicantName, bedName, bedCount, recordedAsApplied, coordinatorLog, elleryIndex, criterionNames, ownLine,
} from '../content';
import { portrait } from '../portrait';
import { strokePath, padWidth, padHeight, type Signature } from '../signature';
import {
  stage4Screens, offerOutcome, recordedAllocation, notPlaced, finalChoice, notApplied, lastDecision, corrected, nextApplicant, releasedOnReview,
  placeHolder, unappliedDelay, approvedInitials, applied, criterion, mbekiIndex, intake14Placed, endedAt, epilogueSeen, departedAt, type Event, type State,
} from '../state';
import { button, hhmm, escape, you, noticeSlot, restartLink, shortDate } from '../ui';
import { strikeAttrs } from '../ui/strike';
import { setLevel } from '../sound';
import { decisionReceipt, boardingSection, boardingDone } from './closing';
import { initialsMark, mbekiLine }  from './stage2';
import type { Context, Stage } from './types';

const declined = (s: State) => offerOutcome(s) === false;
const final = (s: State) => finalChoice(s);
/** The person bed C-30 went to, as named on the board. */
const holderName = (h: number | null) => h === null ? t.empty : applicantName(h);

// ---- The coach: it rises with the player's steps on this screen, never by a timer (docs/sound.md) ----------------------
const coachBase = 0.05, coachStep = 0.0225, coachSteps = 4;
let steps = 0;
export const coachLevel = () => coachBase + coachStep * Math.min(steps, coachSteps);
function step() { steps += 1; setLevel('coach', coachLevel()); }

// ---- Activity feed ---------------------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'stage': return e.stage === 4 ? [log.opened] : null;
    case 'final': {
      if (e.ending === 'unapplied') return [log.submitted];
      // "Candidate 0419: application started." is logged once, in Stage 1 (phase 14); the next morning closes the cycle.
      if (e.ending === 'exchange') return [`<strong>${log.given(applicantName(e.to!))}</strong>`, `<strong>${log.confirmed}</strong>`];
      const next = nextApplicant(s).to;
      return [`<strong>${log.confirmed}</strong>`, ...(releasedOnReview(s) ? [`<strong>${log.released}</strong>`, ...(next === null ? [] : [log.allocated(applicantName(next))])] : [])];
    }
    case 'unapplied': return [`<strong>${log.notApplied}</strong>`, log.unprocessed];
    default: return null;
  }
}

// ---- Bed C-30, the player's own place, just above the decision; the approved board after it (prototype 20) ------------
function placeCell(s: State) {
  const f = final(s), h = placeHolder(s);
  // Kept after the Coordinator ending: no longer under review (phase 14: true after the ending).
  const kept = f?.ending === 'coordinator' && h === 'you';
  const label = declined(s) ? (kept ? t.heldKept : t.held) : (kept ? t.reservedKept : t.reserved);
  const me = t.you(you(s));
  if (!f || h === 'you') {
    return `<div class="bed reserved mine"><span class="bed-no">${bedName(bedCount)}</span>
      <span class="bed-who">${portrait('Candidate 0418')}<span><strong>${me}</strong><span class="caption">${label}</span></span></span></div>`;
  }
  // Given or released: the player's name struck through, whoever has the place now fades in. Outlined means out.
  return `<div class="bed reserved mine gone"><span class="bed-no">${bedName(bedCount)}</span>
    <span class="bed-who">${portrait('Candidate 0418', { out: true })}<span ${strikeAttrs(`c30-${f.at}`, s.played, 'place-change')}><del>${me}</del><span class="visually-hidden"> (removed)</span>
    <strong class="recorded-value">${h === null ? '' : portrait(applicants[h])}${holderName(h)}</strong></span></span></div>`;
}
const placeSection = (s: State) => `<section class="your-place" aria-labelledby="your-place-title"><h2 id="your-place-title">${t.yourPlace}</h2>
  <div class="c30" id="c30">${placeCell(s)}</div></section>`;
function boardSection(s: State) {
  const beds = recordedAllocation(s) ?? [];
  const cell = (x: number | null, b: number) => `<li><div class="bed${x === null ? ' empty' : ''}"><span class="bed-no">${bedName(b)}</span>${x === null
    ? `<span class="bed-empty">${t.empty}</span>` : `<span class="bed-who">${portrait(applicants[x])}<span>${applicants[x]}</span></span>`}</div></li>`;
  return `<section class="final-board" aria-labelledby="final-board-title"><h2 id="final-board-title">${t.board}</h2>
  <p class="caption">${t.boardNote}</p><ol class="bed-grid">${beds.map(cell).join('')}</ol></section>`;
}
/** Everyone without a bed, by face, outlined. Whoever takes bed C-30 leaves the list. */
function notPlacedSection(s: State) {
  const h = final(s) ? placeHolder(s) : 'you';
  const left = notPlaced(recordedAllocation(s) ?? []).filter(i => i !== h);
  return `<section class="not-placed" aria-labelledby="final-left-title"><h2 id="final-left-title">${t.notPlaced(left.length)}</h2>
  ${left.length ? `<ul class="people">${left.map(i => `<li class="person-row">${portrait(applicants[i], { size: 'md', out: true })}<span class="person-name"><strong>${applicantName(i)}</strong>${lineOf(s, i)}${i === mbekiIndex ? `<span data-mbeki>${mbekiLine(s)}</span>` : ''}${initialledBy(s, i)}</span></li>`).join('')}</ul>` : ''}</section>`;
}
/** The person's own line, in their words, beside their face (phase 14), as on Stage 2's approval. */
function lineOf(s: State, i: number) {
  const line = ownLine(applicants[i], intake14Placed(s));
  return line ? `<span class="own-line additional">${line}</span>` : '';
}
/** The player's initials beside a face they left out in Stage 2 (prototype 23): "Initialled by you · {HH:MM}". */
function initialledBy(s: State, i: number) {
  const at = approvedInitials(s).get(i);
  return at === undefined || !s.initials ? '' : `<span class="initialled-by">${initialsMark(s.initials)}<span class="caption">${t.initialledBy(hhmm(at))}</span></span>`;
}

// ---- Your record check: the Stage 3 encounter's outcome, as last decided (prototype 24) -------------------------------
/** "You confirmed R. Ellery's record as it stood." Also the last line of every ending. */
export const recordsLine = (s: State) => t.records(corrected(s), lastDecision(s)?.lines.length ?? 0);
function recordsSection(s: State) {
  const d = lastDecision(s), at = d ? hhmm(d.at) : '—', fixed = corrected(s);
  // After the decision only the status stays: what each record would mean is no longer true; the outcome says what it did (phase 14).
  const means = (text: string) => final(s) ? '' : ` ${text}`;
  const line = (self: boolean) => self
    ? `<strong>${fixed ? t.ownReview.corrected : t.ownReview.confirmed}</strong>${means(fixed ? t.ownMeans.corrected : t.ownMeans.confirmed)}`
    : fixed ? `<strong>${t.corrected(at)}</strong>${means(t.elleryMeans.corrected)}`
      : `<strong>${t.confirmed(at)}</strong>${means(t.elleryMeans.confirmed(notPlaced(recordedAllocation(s) ?? []).includes(elleryIndex)))}`;
  return `<section class="records-checked" aria-labelledby="records-checked-title"><h2 id="records-checked-title">${t.recordsTitle}</h2>
  <p class="records-line">${recordsLine(s)}</p>
  <dl class="fields"><dt>${t.elleryRecord}</dt><dd id="ellery-check">${line(false)}</dd><dt>${t.ownRecord}</dt><dd id="own-check">${line(true)}</dd></dl></section>`;
}

/** The player's Item 07 answer, quoted back (prototype 23); left out if there is none on record. */
function styleLine(s: State) {
  const a = applied(s, 'style');
  const line = a ? t.style(a.selected, criterionNames[criterion(s) ?? 0]) : null;
  return line ? `<p class="service-style">${line}</p>` : '';
}
/** The allocation has been confirmed in the player's name: Coordinator or Exchange. */
const confirmedFinal = (s: State) => { const f = final(s); return !!f && f.ending !== 'unapplied'; };
const serviceBlock = (s: State) => `<section class="service" aria-labelledby="service-title"><h2 id="service-title">${t.serviceTitle}</h2>
  <p>${confirmedFinal(s) ? t.serviceConfirmed : t.service}</p>${styleLine(s)}<p class="service-key"><strong>${t.serviceKey}</strong></p></section>`;
/** The lead line, true when shown (phase 14): waiting before the decision; boarding, then departed, after a confirmation. */
function lead(s: State) {
  const f = final(s);
  if (!f) return `${t.lead}${declined(s) ? ` ${t.declined}` : ''}`;
  if (f.ending === 'unapplied') return t.leadUnapplied;
  const end = endedAt(s);
  return end !== null ? t.leadDeparted(shortDate(departedAt(end)), hhmm(end)) : t.leadBoarding;
}

// ---- Your decision ---------------------------------------------------------------------------------------------
/** Who the player has chosen to give bed C-30 to (this page view). */
let chosen: number | null = null;
let typingResponse = false;
/** "…your place is released to the next applicant, R. Ellery (0291)." */
const release = (s: State) => { const n = nextApplicant(s); return t.release(n.to === null ? null : applicantName(n.to), n.passedOver); };
const capital = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

export function responseRegion(s: State) {
  const r = s.response;
  if (typingResponse || r?.kind === 'typed') return `<label class="field-label" for="typed-response">${t.draw.typedLabel}</label>
    <input id="typed-response" class="text" type="text" maxlength="40" autocomplete="off" value="${r?.kind === 'typed' ? escape(r.text) : ''}"/>
    <div class="pad-actions"><button type="button" class="link" data-action="response-draw">${t.draw.drawInstead}</button></div>`;
  const strokes = r?.kind === 'drawn' ? r.strokes : [];
  return `<div class="pad-wrap response-pad"><svg id="response-pad" class="pad" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="${t.draw.padLabel}">${strokes.map(st => `<path d="${strokePath(st)}"/>`).join('')}</svg>
    ${strokes.length ? '' : `<span class="pad-hint" aria-hidden="true">${t.draw.pad}</span>`}</div>
    <div class="pad-actions">${strokes.length ? `<button type="button" class="link" data-action="response-clear">${t.draw.clear}</button>` : ''}<button type="button" class="link" data-action="response-type">${t.draw.typeInstead}</button></div>`;
}
function decision(s: State) {
  const left = notPlaced(recordedAllocation(s) ?? []);
  if (chosen !== null && !left.includes(chosen)) chosen = null;
  const choice = (id: string, title: string, body: string) => `<li class="choice" aria-labelledby="${id}"><h3 id="${id}">${title}</h3>${body}</li>`;
  return `<section class="decision" id="decision" aria-labelledby="decision-title"><h2 id="decision-title">${t.decisionTitle}</h2>
  <p class="caption">${t.decisionNote}</p>
  <ol class="choices">
  ${choice('choice-confirm', t.confirm.title, `<p>${corrected(s) ? `${t.confirm.released} ${release(s)}` : t.confirm.kept}</p>
    <div class="actions">${button(t.confirm.button, 'final-confirm', true)}</div>`)}
  ${choice('choice-give', t.give.title, `<p>${t.give.text}</p>
    <fieldset><legend>${t.give.legend}</legend><div class="options">${left.map(i => `<label class="option"><input type="radio" name="give" value="${i}" ${chosen === i ? 'checked' : ''}/>${portrait(applicants[i], { out: true })}<span>${applicantName(i)}</span></label>`).join('')}</div></fieldset>
    <div class="actions">${button(t.give.button, 'final-give', true, chosen === null, 'id="give-button"')}</div>`)}
  ${choice('choice-draw', t.draw.title, `<p>${t.draw.text}</p><div id="response-region">${responseRegion(s)}</div>
    <div class="actions">${button(t.draw.button, 'final-submit', true, !s.response, 'id="submit-response"')}</div>`)}
  ${choice('choice-withdraw', t.withdraw.title, `<p>${capital(release(s))}</p>
    <div class="actions">${button(t.withdraw.button, 'withdraw')}</div>`)}
  </ol></section>`;
}

// ---- The endings, in place ------------------------------------------------------------------------------------------
/** When the player's place is released: whether R. Ellery was passed over (confirmed) or not (refused), if it mattered. */
export function passedLine(s: State): string | null {
  const n = nextApplicant(s);
  if (n.passedOver) return t.outcome.passedOver;
  return n.to === elleryIndex ? t.outcome.notPassedOver : null;
}
const finish = (s: State) => `<p class="caption">${recordedAsApplied}</p><div class="actions">${button('Continue →', 'morning', true, !boardingDone(s))}</div>${restartLink()}`;
/** The player's drawn response, in their own ink, as an image with its text on the page. */
function responseFigure(r: Signature) {
  const art = r.kind === 'drawn'
    ? `<svg class="mine-drawing" viewBox="0 0 ${padWidth} ${padHeight}" aria-hidden="true" focusable="false">${r.strokes.map(st => `<path d="${strokePath(st)}"/>`).join('')}</svg>` : '';
  return `<figure class="drawn-response mine">${art}<figcaption>${r.kind === 'drawn' ? t.outcome.drawn(r.strokes.length) : t.outcome.written(escape(r.text))}</figcaption></figure>`;
}
function unappliedResult(s: State) {
  return `<p class="not-applied" id="not-applied" tabindex="-1"><span class="tag amber">${t.outcome.notApplied}</span></p>
  <p>${t.outcome.unprocessed}</p>${decisionReceipt(s)}${lastDecision(s) ? `<p class="caption">${t.outcome.keptOnFile(corrected(s))}</p>` : ''}<p class="records-line">${recordsLine(s)}</p>${finish(s)}`;
}
function outcome(s: State) {
  const f = final(s)!;
  if (f.ending === 'unapplied') {
    const shown = notApplied(s);
    return `<section class="outcome" id="outcome" tabindex="-1" aria-labelledby="outcome-title"><h2 id="outcome-title">${t.draw.typedLabel}</h2>
    ${responseFigure(f.response!)}
    <div class="submitting${shown ? ' stopped' : ''}" id="submitting"><span class="spinner" aria-hidden="true"></span><span class="submitting-text">${t.outcome.submitting}</span>
      <div class="bar" role="progressbar" aria-label="${t.outcome.submitting}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62"><span></span></div></div>
    <div id="unapplied-result">${shown ? unappliedResult(s) : ''}</div></section>`;
  }
  const h = placeHolder(s), lines: string[] = [];
  if (f.ending === 'exchange') lines.push(`${t.withdrawnTo(holderName(h as number))} ${t.outcome.given}`);
  else if (releasedOnReview(s)) {
    lines.push(t.outcome.released(hhmm(lastDecision(s)!.at)));
    const passed = passedLine(s); if (passed) lines.push(passed);
    lines.push(h === null ? t.outcome.noOne : t.withdrawnTo(holderName(h as number)));
  } else lines.push(t.outcome.kept(t.you(you(s))));
  return `<section class="outcome" id="outcome" tabindex="-1" aria-labelledby="outcome-title"><h2 id="outcome-title" class="visually-hidden">${t.decisionTitle}</h2>
  <p class="notice"><strong>${t.outcome.confirmed(hhmm(f.at))}</strong>${lines.map(l => `<span>${l}</span>`).join(' ')}</p>${decisionReceipt(s)}<p class="records-line">${recordsLine(s)}</p>${finish(s)}</section>`;
}

function page(s: State) {
  if (s.edition === 28 && final(s)) return `<div class="eyebrow">Intake 15 / Departure</div><h1 tabindex="-1">Final allocation</h1>
    ${outcome(s)}${boardingSection(s)}`;
  return `${noticeSlot(s)}<div class="eyebrow">Intake 15 <span>/</span> Departure</div><h1 tabindex="-1">${t.title}</h1>
  <p class="lead">${lead(s)}</p>
  ${final(s) && final(s)?.ending !== 'unapplied' ? boardingSection(s) : ''}${recordsSection(s)}${serviceBlock(s)}${placeSection(s)}
  ${final(s) ? outcome(s) : decision(s)}
  ${!final(s) || final(s)?.ending === 'unapplied' ? boardSection(s) + notPlacedSection(s) : ''}`;
}

// ---- The glitch: the Unapplied submission hangs, then "Response could not be applied." ----------------------------------
let hangTimer = 0;
function watchHang(ctx: Context) {
  clearTimeout(hangTimer);
  const f = final(ctx.state());
  if (ctx.state().screen !== 's4-final' || f?.ending !== 'unapplied' || notApplied(ctx.state())) return;
  hangTimer = window.setTimeout(() => {
    ctx.send({ type: 'not-applied', now: ctx.now() }, false);
    const s = ctx.state();
    if (!notApplied(s)) { watchHang(ctx); return; }
    document.querySelector('#submitting')?.classList.add('stopped');
    const slot = document.querySelector('#unapplied-result');
    if (slot) slot.innerHTML = unappliedResult(s);
    document.querySelector<HTMLElement>('#not-applied')?.focus();
  }, Math.max(0, f.at + unappliedDelay - ctx.now()));
}

/** After a stroke on the response pad (main.ts draws it), or any change to the response. */
export function refreshResponse(s: State, focus?: string) {
  const r = document.querySelector('#response-region'); if (r) r.innerHTML = responseRegion(s);
  const b = document.querySelector<HTMLButtonElement>('#submit-response'); if (b) b.disabled = !s.response;
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}
export const responseStroke = () => step();

export const stage4: Stage = {
  screens: stage4Screens,
  page: s => page(s),
  activity,
  sidebar: () => ({ title: 'Departure', steps: ['Final allocation'], current: 0, progress: null, feedTitle: coordinatorLog }),
  click(action, _el, ctx) {
    const s = ctx.state();
    if (s.screen !== 's4-final') return false;
    const decide = (a: Parameters<Context['send']>[0]) => { ctx.send(a); document.querySelector<HTMLElement>('#outcome')?.focus(); if (s.edition === 27) document.querySelector<HTMLElement>('#departure-boarding')?.scrollIntoView({ block: 'start' }); };
    switch (action) {
      case 'final-confirm': decide({ type: 'final', now: ctx.now(), ending: 'coordinator' }); return true;
      case 'final-give': if (chosen !== null) decide({ type: 'final', now: ctx.now(), ending: 'exchange', to: chosen }); return true;
      case 'final-submit': if (s.response) decide({ type: 'final', now: ctx.now(), ending: 'unapplied' }); return true;
      case 'response-clear': ctx.send({ type: 'respond', response: null }, false); step(); refreshResponse(ctx.state(), '[data-action="response-type"]'); return true;
      case 'response-type': typingResponse = true; ctx.send({ type: 'respond', response: null }, false); refreshResponse(ctx.state(), '#typed-response'); return true;
      case 'response-draw': typingResponse = false; ctx.send({ type: 'respond', response: null }, false); refreshResponse(ctx.state(), '[data-action="response-type"]'); return true;
      default: return false;
    }
  },
  afterRender(ctx) {
    if (ctx.state().screen !== 's4-final') { steps = 0; chosen = null; typingResponse = false; }
    watchHang(ctx);
  },
};

/** Listeners that live for the page: choosing who gets bed C-30, and typing a response. */
export function bindStage4(app: HTMLElement, ctx: Context) {
  app.addEventListener('change', e => {
    const el = e.target as HTMLInputElement;
    if (el.name !== 'give' || ctx.state().screen !== 's4-final' || final(ctx.state())) return;
    chosen = Number(el.value);
    const b = document.querySelector<HTMLButtonElement>('#give-button'); if (b) b.disabled = false;
    step();
  });
  let typed = false;
  app.addEventListener('input', e => {
    const el = e.target as HTMLInputElement;
    if (el.id !== 'typed-response' || ctx.state().screen !== 's4-final') return;
    ctx.send({ type: 'respond', response: el.value.trim() ? { kind: 'typed', text: el.value.slice(0, 40) } : null }, false);
    const b = document.querySelector<HTMLButtonElement>('#submit-response'); if (b) b.disabled = !ctx.state().response;
    if (!typed) { typed = true; step(); }
  });
}
