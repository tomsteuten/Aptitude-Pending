// Stage 1 — the application. Wording in docs/opening-sequence.md. It reads as an ordinary job application until Item 03.
import { posting, about, example, items, itemText, item3People, assessment, offer, log1, relationships, header, departureLog, startCount } from '../content';
import { stage1Screens, answer, recorded3, loser3, aboutErrors, has, find, itemIndex, type Event, type State } from '../state';
import { escape, hhmm, clock, num, button, radios, signTag, sig, personRow, receipt, viewingChip } from '../ui';
import { strokePath, padWidth, padHeight } from '../signature';
import { portrait } from '../portrait';
import { strikeAttrs } from '../ui/strike';
import { tracked } from '../ui/changes';
import { contact, contactLabel, noPlace, methodShort, nameOf } from './shared';
import type { Stage } from './types';

// ---- Log ------------------------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'started': return [log1.started];
    case 'about': return [`<strong>${log1.declared}</strong>`];
    case 'answered':
      if (e.item !== 2) return [log1.recorded(items[e.item].number)];
      return [`<strong>${log1.item3(nameOf(recorded3(s)!))}</strong>`, `<strong>${log1.noPlace(nameOf(loser3(s)!), methodShort(s))}</strong>`];
    case 'disputed': return [log1.disputed];
    case 'assessed': return [log1.assessed];
    case 'offer': return e.accepted ? [`<strong>${log1.accepted}</strong>`, log1.seat29, log1.seat30(contact(s))] : [`<strong>${log1.declined}</strong>`];
    case 'departure': return [`<strong>${e.from === null ? `${header.departs} ${clock(e.to, e.at)}` : departureLog(clock(e.from, e.at), clock(e.to, e.at))}</strong>`];
    case 'comment': return [];
    default: return null;
  }
}

// ---- Screens ----------------------------------------------------------------------------------------
function postingPage(s: State) {
  const close = clock(s.closing, s.openedAt);
  return `<div class="eyebrow">${posting.eyebrow}</div><h1 tabindex="-1">${posting.title}</h1>
  <p class="hook">${posting.hook(close)}</p>
  <p class="intro">${posting.text}</p>
  <h2>${posting.offerTitle}</h2><ul class="offers">${posting.offers.map(o => `<li>${o}</li>`).join('')}</ul>
  <p class="caption">${posting.footer}</p>
  <div class="actions">${button(posting.start, 'start', true)}</div>
  <p class="caption">${posting.small}</p>`;
}

/** Typing mode for the declaration, kept for this page view (a typed signature always shows the field). */
let typingSignature = false;
export const setTypingSignature = (v: boolean) => { typingSignature = v; };
export function signatureRegion(s: State) {
  const sg = s.signature;
  if (typingSignature || sg?.kind === 'typed') return `${signTag(!!(sg?.kind === 'typed' && sg.text.trim()))}<label class="field-label" for="typed-signature">${about.typedLabel}</label>
    <input id="typed-signature" class="text signature-input" type="text" maxlength="40" autocomplete="off" value="${sg?.kind === 'typed' ? escape(sg.text) : ''}"/>
    <div class="pad-actions"><button type="button" class="link" data-action="sign-draw">${about.drawInstead}</button></div>`;
  const strokes = sg?.kind === 'drawn' ? sg.strokes : [];
  return `${signTag(strokes.length > 0)}<div class="pad-wrap"><svg id="pad" class="pad" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="${about.padLabel}">${strokes.map(st => `<path d="${strokePath(st)}"/>`).join('')}</svg>
    ${strokes.length ? '' : `<span class="pad-hint" aria-hidden="true">${about.signHere}</span>`}</div>
    <div class="pad-actions">${strokes.length ? `<button type="button" class="link" data-action="sign-clear">${about.clear}</button>` : ''}<button type="button" class="link" data-action="sign-type">${about.typeInstead}</button></div>`;
}

/** Errors show once the player has tried to continue. */
let aboutTried = false;
export const tryAbout = () => { aboutTried = true; };
const err = (id: string, text: string) => text ? `<p class="error" id="${id}-error">${text}</p>` : '';
function aboutPage(s: State) {
  const e = aboutTried ? aboutErrors(s) : { name: '', contact: '', rel: '', relocate: '', health: '', declare: '', sign: '' };
  const described = (id: string, text: string, hint = '') => { const ids = [hint, text ? `${id}-error` : ''].filter(Boolean).join(' '); return ids ? `aria-describedby="${ids}"` : ''; };
  return `<div class="eyebrow">${about.eyebrow}</div><h1 tabindex="-1">${about.title}</h1>
  <div class="field${e.name ? ' invalid' : ''}"><label class="field-label" for="first-name">${about.firstName}</label>${err('first-name', e.name)}
  <input id="first-name" class="text" type="text" autocomplete="given-name" maxlength="30" value="${escape(s.name)}" ${described('first-name', e.name)} ${e.name ? 'aria-invalid="true"' : ''}/></div>
  <fieldset class="card contact"><legend>${about.contact}</legend><p class="caption" id="contact-hint">${about.contactHint}</p>
    <div class="field${e.contact ? ' invalid' : ''}"><label class="field-label" for="contact-name">${about.contactName}</label>${err('contact-name', e.contact)}
    <input id="contact-name" class="text" type="text" autocomplete="off" maxlength="30" value="${escape(s.contactName)}" ${described('contact-name', e.contact, 'contact-hint')} ${e.contact ? 'aria-invalid="true"' : ''}/></div>
    <div class="field${e.rel ? ' invalid' : ''}"><label class="field-label" for="rel">${about.relationship}</label>${err('rel', e.rel)}
    <select id="rel" class="text" ${described('rel', e.rel)} ${e.rel ? 'aria-invalid="true"' : ''}><option value="-1">${about.choose}</option>${relationships.map((r, i) => `<option value="${i}" ${s.rel === i ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
  </fieldset>
  ${radios('relocate', about.relocate.prompt, about.relocate.options, s.relocate, { error: e.relocate })}
  ${radios('health', about.health.prompt, about.health.options, s.health, { error: e.health })}
  <fieldset class="declaration${e.declare || e.sign ? ' invalid' : ''}" id="declare-field"><legend>${about.declaration}</legend>${err('declare', e.declare)}
    <label class="option check"><input type="checkbox" id="declare" ${s.declared ? 'checked' : ''}/><span>${about.declare}</span></label>
    ${err('sign', e.sign)}<div id="signature-region">${signatureRegion(s)}</div></fieldset>
  <div class="actions">${button(about.continue, 'about', true)}</div>`;
}

export const previousResponse = (s: State) => {
  const c = find(s, 'comment');
  return `<figure class="previous" id="previous"><figcaption>${portrait('R. Ellery', { size: 'md' })}<span><span class="caption">${example.previousTitle}</span><br><strong>${example.who}</strong> · ${example.selected}</span></figcaption>
  <p class="comment"><q id="comment">${c ? example.changed : example.comment}</q>${c ? ` <span class="edited">${example.edited(hhmm(c.at))}</span>` : ''}</p></figure>`;
};
function examplePage(s: State) {
  return `<div class="eyebrow">${itemText.eyebrow('00').replace('Item 00 of 05', example.title)}</div><h1 tabindex="-1">${example.title}</h1>
  <p class="intro">${example.intro}</p>
  ${radios('example', example.prompt, example.options, s.exampleAnswer)}
  <p class="error" id="example-error" hidden>${itemText.choose}</p>
  ${previousResponse(s)}
  <div class="actions">${button(itemText.continue, 'next', true)}</div>`;
}

function itemPage(s: State, i: number) {
  const item = items[i];
  const a = answer(s, i);
  const head = `<div class="eyebrow">${itemText.eyebrow(item.number)}</div><h1 tabindex="-1">${item.title}</h1>`;
  if (a) return `${head}<p class="prompt">${item.prompt}</p>
    <section class="item-receipt" id="receipt" tabindex="-1" aria-label="Receipt">${receipt([[itemText.selected, item.options[a.value]], [itemText.recorded, item.options[a.value]], [itemText.approvedBy, sig(s.signature)]])}
    <p class="as-applied">${itemText.asApplied}</p></section>
    <div class="actions">${button(i === 4 ? itemText.continue : itemText.next, 'next', true)}</div>`;
  const live = i === 2 ? `<p class="live-tag">${itemText.live}</p>` : '';
  const faces = i === 2 ? `<div class="faces">${item3People.map(p => personRow(p.id, { line: p.line })).join('')}</div>` : '';
  return `${head}${live}${faces}${radios('answer', item.prompt, item.options, -1)}<p class="error" id="answer-error" hidden>${itemText.choose}</p>
  <div class="actions">${button(itemText.submit, 'answer', true)}</div>`;
}

/** Item 03's receipt: the sting. The player's selection struck through beside the person recorded. */
function receiptPage(s: State) {
  const a = answer(s, 2)!;
  const item = items[2];
  const rec = recorded3(s)!, lost = loser3(s)!;
  const selected = item.options[a.value];
  return `<div class="eyebrow">${itemText.eyebrow(item.number)}</div><h1 tabindex="-1">${itemText.receiptTitle}</h1>
  <div class="record-meta">${viewingChip()}</div>
  <div ${strikeAttrs('r3', s.played)}>${receipt([
    [itemText.selected, `<span class="struck"><del aria-hidden="true">${selected}</del><span class="visually-hidden">${itemText.struck(selected)}</span></span>`],
    [itemText.recorded, `<strong class="recorded-value">${nameOf(rec)}</strong>`],
    [itemText.approvedBy, sig(s.signature)],
    [itemText.recordedBy, 'Coordinator 0347'],
    [itemText.applied, hhmm(a.at)],
    [itemText.basis, `recorded · <span class="count">${num(startCount + 1)}</span> on file`],
  ], 'r3')}</div>
  <div class="faces">${personRow(rec, { tag: itemText.placeOffered })}${personRow(lost, { out: true, tag: `${noPlace(s)}.` })}</div>
  <p class="as-applied">${itemText.asApplied}</p>
  ${has(s, 'disputed') ? `<p class="notice" id="dispute-result" tabindex="-1">${itemText.disputed}</p>` : `<div class="actions">${button(itemText.dispute, 'dispute')}</div>`}
  <div class="actions">${button(itemText.next, 'next', true)}</div>`;
}

function assessedPage(s: State) {
  const c = answer(s, 3)!.value;
  const reason = assessment.reasons[c](about.health.options[s.health] ?? about.health.options[2]);
  return `<div class="eyebrow">${assessment.eyebrow}</div><h1 tabindex="-1">${assessment.title}</h1>
  <p>${assessment.ranked(items[3].options[c])}</p>
  <p class="lead"><strong>${assessment.you}</strong> ${reason}</p>
  <p class="highlight" id="ranked-last"><strong>${assessment.last}</strong></p>
  <aside class="service-notice" aria-label="${assessment.noticeTitle}"><strong>${assessment.noticeTitle}:</strong> ${assessment.notice}</aside>
  <div class="actions">${button(assessment.continue, 'next', true)}</div>`;
}

function offerPage(s: State, now: number) {
  const a1 = answer(s, 0)!.value;
  const offerEntered = s.screen === 'offer' && now - s.enteredAt < 3000;
  return `<div class="eyebrow">${assessment.eyebrow}</div><h1 tabindex="-1">${offer.title}</h1>
  <p class="lead">${offer.offered}</p>
  <ul class="terms"><li>${offer.start(items[0].options[a1])}</li><li>${offer.relocation(about.relocate.options[s.relocate] ?? about.relocate.options[0])}</li><li>${offer.seats}</li></ul>
  <section class="card record-card" aria-labelledby="record-title"><h2 id="record-title">${offer.recordTitle}</h2>
    <dl class="receipt"><dt>${tracked(offer.before, offer.after, offerEntered)}</dt><dd>${contactLabel(s)}</dd></dl></section>
  <p>${offer.own}</p>
  <div class="signature-on-file"><span>${offer.signature}</span>${sig(s.signature)}</div>
  ${find(s, 'offer') ? '' : `<div class="actions wrap">${button(offer.accept, 'accept', true)}${button(offer.decline, 'decline')}</div>`}`;
}

export const stage1: Stage = {
  screens: stage1Screens,
  page(s, now) {
    const i = itemIndex(s.screen);
    if (i >= 0) return itemPage(s, i);
    switch (s.screen) {
      case 'about': return aboutPage(s);
      case 'example': return examplePage(s);
      case 'r3': return receiptPage(s);
      case 'assessed': return assessedPage(s);
      case 'offer': return offerPage(s, now);
      default: return postingPage(s);
    }
  },
  activity,
  step(s) {
    const current = s.screen === 'posting' || s.screen === 'about' ? 0 : s.screen === 'assessed' || s.screen === 'offer' ? 2 : 1;
    return { stage: 1, current };
  },
  click(action, _el, ctx) {
    if (action === 'dispute') { ctx.send({ type: 'dispute', now: ctx.now() }, '#dispute-result'); return true; }
    if (action === 'next' && ctx.state().screen === 'example' && ctx.state().exampleAnswer < 0) {
      const e = document.querySelector<HTMLElement>('#example-error'); if (e) e.hidden = false;
      document.querySelector<HTMLInputElement>('input[name="example"]')?.focus();
      return true;
    }
    if (action === 'answer') {
      const v = document.querySelector<HTMLInputElement>('input[name="answer"]:checked');
      if (!v) { const e = document.querySelector<HTMLElement>('#answer-error'); if (e) e.hidden = false; document.querySelector<HTMLInputElement>('input[name="answer"]')?.focus(); return true; }
      ctx.send({ type: 'answer', value: Number(v.value), now: ctx.now() }, '#receipt');
      return true;
    }
    return false;
  },
};

