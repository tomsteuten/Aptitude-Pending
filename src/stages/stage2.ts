// Stage 2 — the offer, the response by hand, the coach, the truth and the end. Wording in docs/stage-2.md.
import { offer, coach, truth, end, header, about, itemText, departureLog, departureReasons, people, relationships, type Ending } from '../content';
import {
  stage2Screens, find, departureAt, departedAt, ending, methodIndex, rule, spared, choseNeither, clockLive, isOwnSignature,
  type Event, type State, type Response,
} from '../state';
import { clock, hhmm, button, sig, receipt, attachment, photoView, restartLink } from '../ui';
import { padWidth, padHeight } from '../signature';
import { portrait } from '../portrait';
import { tracked } from '../ui/changes';
import { contact, contactLabel, first, nameOf } from './shared';
import type { Msg, Stage } from './types';

// ---- Log ------------------------------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'offered': return [];
    case 'departure': return [`<strong>${e.from === null ? `${header.departs} ${clock(e.to, e.at)} · ${departureReasons[e.reason]}` : departureLog(clock(e.from, e.at), clock(e.to, e.at), departureReasons[e.reason])}</strong>`];
    case 'response': return [`<strong>${offer.log[e.choice]}</strong>`];
    case 'left': return [`<strong>${offer.log.left(hhmm(e.time))}</strong>`];
    case 'truth': return [`<strong>${truth.log(contact(s))}</strong>`];
    default: return null;
  }
}

// ---- The offer --------------------------------------------------------------------------------------------
const consequence = (s: State, c: Response, now: number) => c === 'accept' ? offer.costs.accept(clock(departureAt(s), now), rule(s)) : offer.costs[c];
function offerPage(s: State, now: number) {
  const dep = clock(departureAt(s), now);
  const fresh = now - s.enteredAt < 3000;
  const live = clockLive(s);
  const option = (c: Response) => `<label class="option response-option${c === 'decline' ? ' danger' : ''}"><input type="radio" name="response" value="${c}"/>
    <span><strong>${offer.options[c]}</strong>${c === 'accept' ? `<span class="option-signature">${sig(s.signature, 'signature small')}</span>` : '<br>'}
    <span class="caption cost-line">${consequence(s, c, now)}</span></span></label>`;
  return `<div class="eyebrow">${offer.eyebrow}</div><h1 tabindex="-1">${offer.title}</h1>
  <p class="lead">${offer.offered}</p>
  <p>${offer.own}</p>
  <section class="card record-card" aria-labelledby="record-title"><h2 id="record-title">${offer.recordTitle}</h2>
    <dl class="receipt"><dt>${tracked(offer.before, offer.after, fresh)}</dt><dd>${contactLabel(s)} · <em>${offer.verified}</em></dd></dl></section>
  ${attachment('coach', offer.coachLabel, offer.coach)}
  <p>${offer.intake(dep)}</p>
  <div class="thread" data-thread="m0347"></div>
  <div data-after="m0347" hidden>
    <p class="we"><strong>${offer.we}</strong></p>
    ${live ? `<section class="card task response" aria-labelledby="response-title"><h2 id="response-title">${offer.response}</h2>
      <fieldset class="field" id="response-field"><legend class="visually-hidden">${offer.response}</legend><div class="options">${(['accept', 'mark', 'decline'] as const).map(option).join('')}</div></fieldset>
      <div class="mark-field" id="mark-field" hidden>
        <p class="field-label" id="mark-label">${offer.markLabel}</p>
        <div class="pad-wrap small"><svg id="mark-pad" class="pad" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="${offer.markPad}"></svg></div>
        <div class="pad-actions"><button type="button" class="link" data-action="mark-clear">${about.clear}</button></div>
        <label class="field-label" for="typed-mark">${offer.typeMark}</label><input id="typed-mark" class="text" type="text" maxlength="12" autocomplete="off"/>
      </div>
      <p class="error" id="response-error" role="alert" hidden></p>
      <div class="actions"><button type="button" id="submit-response" data-action="respond" class="primary">${itemText.submit}</button></div>
    </section>` : ''}
  </div>`;
}

// ---- The coach ----------------------------------------------------------------------------------------------
function coachLine(s: State, k: Ending, now: number) {
  switch (k) {
    case 'stayed': return coach.stayed(hhmm(departedAt(s)!));
    case 'declined': return coach.declined(clock(departureAt(s), now));
    case 'left': return coach.left(hhmm(departedAt(s)!));
    default: return coach.mark;
  }
}
function coachPage(s: State, now: number) {
  const k = ending(s)!;
  const m = methodIndex(s);
  const gone = departedAt(s) !== null && departedAt(s)! <= now;
  return `<div class="eyebrow">${coach.eyebrow}</div><h1 tabindex="-1">${coachLine(s, k, now)}</h1>
  ${k === 'mark' ? `<p>${coach.markLine}</p>` : ''}
  ${photoView('coach', '', `coach${gone ? ' leaving' : ''}`)}
  <p class="arrival notice" id="arrival">${coach.arrival[m](contact(s))}</p>
  <div class="actions">${button(m === 0 ? coach.door : coach.open, 'truth', true)}</div>`;
}

// ---- The truth and the end ----------------------------------------------------------------------------------
export function truthParagraphs(s: State): string[] {
  const k = ending(s)!, c = contact(s);
  const chosen = nameOf(spared(s)!);
  return [
    methodIndex(s) === 3 ? truth.firstRelayed(c) : truth.first(c),
    truth.posting,
    truth.coach,
    choseNeither(s) ? truth.neither : truth.changed(chosen),
    truth.figure,
    truth.endings[k](rule(s)),
    truth.closing[s.rel >= 0 ? s.rel : relationships.length - 1](first(s)),
  ];
}
function frame(s: State) {
  const steps = truthParagraphs(s).map(p => `<p data-step>${p}</p>`).join('');
  switch (methodIndex(s)) {
    case 0: return `<div class="thread at-door" aria-label="Messages">${truth.outside.map(t => `<div class="msg"><span class="from">${contact(s)}</span><p>${t}</p></div>`).join('')}</div>
      <p class="says">${truth.says(contact(s))}</p><div class="speech" data-reveal>${steps}</div>`;
    case 1: return `<div class="letter" data-reveal>${steps}</div>`;
    case 2: return `<section class="card transcript-card" aria-label="Transcript"><div data-reveal>${steps}</div></section>`;
    default: return `<section class="card relayed" aria-label="Message"><div data-reveal>${steps}</div></section>`;
  }
}
function endHtml(s: State) {
  const k = ending(s)!, who = spared(s)!;
  const message = choseNeither(s) ? end.messages.neither : end.messages[who];
  const last = k === 'stayed' ? `<span class="approved-line">${end.last.stayed} <span class="faint">${sig(s.signature, 'signature small')}</span></span>` : end.last[k];
  return `<section class="end" aria-labelledby="end-title"><h2 id="end-title">${end.titles[k]}</h2>
    <section class="card record-card coordinator" aria-labelledby="record-0347"><h3 id="record-0347">${end.record}</h3>
      ${receipt([...end.rows(contact(s)), [end.status, end.statuses[k]]])}</section>
    <section class="card message-card" aria-labelledby="message-title"><div class="person-row">${portrait(people[who].name, { size: 'md' })}<div class="person-text">
      <h3 id="message-title">${end.messageFrom(people[who].name)}</h3><p class="line">${message}</p></div></div></section>
    <p class="last-line">${last}</p>
    ${restartLink()}</section>`;
}
function truthPage(s: State) {
  const m = methodIndex(s), c = contact(s);
  return `<div class="eyebrow">${truth.eyebrow(c)}</div><h1 tabindex="-1">${truth.titles[m](c)}</h1>
  ${frame(s)}
  <div data-after="reveal" hidden>${endHtml(s)}</div>`;
}

export const stage2: Stage = {
  screens: stage2Screens,
  page(s, now) {
    switch (s.screen) {
      case 'coach': return coachPage(s, now);
      case 'truth': return truthPage(s);
      default: return offerPage(s, now);
    }
  },
  threads(s): Record<string, Msg[]> {
    return s.screen === 'offer' ? { m0347: [{ from: offer.from, text: offer.message }] } : {};
  },
  activity,
  step(s) { return { stage: 2, current: stage2Screens.indexOf(s.screen) }; },
  click(action, _el, ctx) {
    const now = ctx.now();
    if (action === 'respond') {
      const error = (text: string, focus: string) => {
        const er = document.querySelector<HTMLElement>('#response-error');
        if (er) { er.textContent = text; er.hidden = false; }
        document.querySelector<HTMLElement>(focus)?.focus();
      };
      const v = document.querySelector<HTMLInputElement>('input[name="response"]:checked')?.value as Response | undefined;
      if (!v) { error(offer.choose, 'input[name="response"]'); return true; }
      if (v === 'mark') {
        const typed = document.querySelector<HTMLInputElement>('#typed-mark')?.value.trim() ?? '';
        const drawn = document.querySelectorAll('#mark-pad path').length > 0;
        if (!drawn && !typed) { error(offer.markRequired, '#typed-mark'); return true; }
        if (!drawn && isOwnSignature(ctx.state(), typed)) { error(offer.markIsSignature, '#typed-mark'); return true; }
      }
      ctx.send({ type: 'respond', choice: v, now });
      return true;
    }
    if (action === 'truth') { ctx.send({ type: 'truth', now }); return true; }
    return false;
  },
};

/** The response's button follows the option chosen. */
export function responseChanged(value: string) {
  const b = document.querySelector<HTMLElement>('#submit-response');
  if (b) { b.textContent = offer.buttons[value as Response] ?? itemText.submit; b.classList.toggle('danger', value === 'decline'); }
  const mark = document.querySelector<HTMLElement>('#mark-field'); if (mark) mark.hidden = value !== 'mark';
  const er = document.querySelector<HTMLElement>('#response-error'); if (er) er.hidden = true;
}
