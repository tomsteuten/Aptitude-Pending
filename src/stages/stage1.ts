// Stage 1 — the application. Wording in docs/opening-sequence.md. It reads as an ordinary job application, with a short
// aptitude test, until Item 03.
import { posting, about, example, items, itemText, item4People, assessment, log1, relationships } from '../content';
import { stage1Screens, answer, recorded4, spared, aboutErrors, find, itemIndex, item1Correct, item3Correct, type Event, type State } from '../state';
import { escape, hhmm, button, radios, signTag, sig, personRow, receipt, viewingChip } from '../ui';
import { strokePath, padWidth, padHeight } from '../signature';
import { matrixFigure, tileOptions, tileSvg, describe, type Tile } from '../matrix';
import { strikeAttrs } from '../ui/strike';
import { method, nameOf } from './shared';
import type { Stage } from './types';

// ---- Log ------------------------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'started': return [log1.started];
    case 'about': return [`<strong>${log1.declared}</strong>`];
    case 'comment': return [log1.comment];
    case 'answered':
      if (e.item === 2) return [`<strong>${log1.item3}</strong>`];
      if (e.item === 3) return [`<strong>${log1.item4(nameOf(recorded4(s)!))}</strong>`, `<strong>${log1.noPlace(nameOf(spared(s)!))}</strong>`];
      return [log1.recorded(items[e.item].number)];
    case 'assessed': return [log1.assessed];
    default: return null;
  }
}

// ---- Screens ----------------------------------------------------------------------------------------
function postingPage(s: State) {
  return `<div class="eyebrow">${posting.eyebrow}</div><h1 tabindex="-1">${posting.title}</h1>
  <p class="hook">${posting.hook(hhmm(s.closing))}</p>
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
export const aboutProblems = (s: State) => aboutErrors(s, about.errors);
const err = (id: string, text: string) => text ? `<p class="error" id="${id}-error">${text}</p>` : '';
function aboutPage(s: State) {
  const e = aboutTried ? aboutProblems(s) : { name: '', contact: '', rel: '', declare: '', sign: '' };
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
  <fieldset class="declaration${e.declare || e.sign ? ' invalid' : ''}" id="declare-field"><legend>${about.declaration}</legend>${err('declare', e.declare)}
    <label class="option check"><input type="checkbox" id="declare" ${s.declared ? 'checked' : ''}/><span>${about.declare}</span></label>
    ${err('sign', e.sign)}<div id="signature-region">${signatureRegion(s)}</div></fieldset>
  <div class="actions">${button(about.continue, 'about', true)}</div>`;
}

/** Candidate 0347 has no face: the same small "47" avatar as the presence chip. */
const avatar47 = '<span class="avatar-47" aria-hidden="true">47</span>';
export const previousResponse = (s: State) => {
  const c = find(s, 'comment');
  return `<figure class="previous" id="previous"><figcaption>${avatar47}<span><span class="caption">${example.previousTitle}</span><br><strong>${example.who}</strong> · ${example.selected}</span></figcaption>
  <p class="comment"><q id="comment">${c ? example.changed : example.comment}</q>${c ? ` <span class="edited">${example.edited(hhmm(c.at))}</span>` : ''}</p></figure>`;
};
function examplePage(s: State) {
  return `<div class="eyebrow">${itemText.exampleEyebrow}</div><h1 tabindex="-1">${example.title}</h1>
  <p class="intro">${example.intro}</p>
  ${radios('example', example.prompt, example.options, s.exampleAnswer)}
  <p class="error" id="example-error" hidden>${itemText.choose}</p>
  ${previousResponse(s)}
  <div class="actions">${button(itemText.continue, 'next', true)}</div>`;
}

const withTile = (t: Tile, cls = 'tile mini') => `<span class="with-tile">${tileSvg(t, cls)}<span>${describe(t)}</span></span>`;

/** The receipt after each item: Selected / Recorded / Approved by. Items 03 and 04 differ (see the doc). */
function itemReceipt(s: State, i: number) {
  const item = items[i], a = answer(s, i)!;
  const tail = `<p class="as-applied">${itemText.asApplied}</p>`;
  if (i === 2) {
    const chosen = item.tiles!.options[a.value] as Tile & { kind: 'people' };
    const struck: Tile = { ...chosen, struck: true };
    return `<div ${strikeAttrs('r3', s.played)}>${receipt([
      [itemText.selected, withTile(chosen, 'tile mini large')],
      [itemText.recorded, `<span class="with-tile recorded-tile">${tileSvg(struck, 'tile mini large')}<span aria-hidden="true">${describe(chosen)}</span><span class="visually-hidden">${itemText.struckFigures(chosen.count)}</span></span>`],
      [itemText.approvedBy, sig(s.signature)],
      [itemText.applied, `<strong>${itemText.placesApplied}</strong>`],
    ], 'r3')}</div>${tail}`;
  }
  if (i === 3) {
    const rec = recorded4(s)!, lost = spared(s)!, selected = item.options[a.value];
    return `<h2 id="receipt-title">${itemText.receiptTitle}</h2>
    <div ${strikeAttrs('r4', s.played)}>${receipt([
      [itemText.selected, `<span class="struck"><del aria-hidden="true">${selected}</del><span class="visually-hidden">${itemText.struck(selected)}</span></span>`],
      [itemText.recorded, `<strong class="recorded-value">${nameOf(rec)}</strong>`],
      [itemText.approvedBy, sig(s.signature)],
      [itemText.recordedBy, 'Coordinator 0347'],
      [itemText.applied, hhmm(a.at)],
    ], 'r4')}</div>
    <div class="record-meta">${viewingChip()}</div>
    <div class="faces">${personRow(rec, { tag: itemText.placeOffered })}${personRow(lost, { out: true, tag: `notified: no place · ${method(s)}.` })}</div>${tail}`;
  }
  const value = item.tiles ? withTile(item.tiles.options[a.value]) : item.options[a.value];
  return `${receipt([[itemText.selected, value], [itemText.recorded, value], [itemText.approvedBy, sig(s.signature)]])}${tail}`;
}

function itemPage(s: State, i: number) {
  const item = items[i];
  const a = answer(s, i);
  const head = `<div class="eyebrow">${itemText.eyebrow(item.number)}</div><h1 tabindex="-1">${item.title}</h1>`;
  const tag = item.tag ? `<p class="item-tag">${item.tag}</p>` : i === 3 ? `<p class="live-tag">${itemText.live}</p>` : '';
  if (a) return `${head}${tag}<p class="prompt">${item.prompt}</p>
    ${item.tiles ? matrixFigure(item.tiles.grid) : ''}
    <section class="item-receipt" id="receipt" tabindex="-1" aria-label="Receipt">${itemReceipt(s, i)}</section>
    <div class="actions">${button(i === 4 ? itemText.continue : itemText.next, 'next', true)}</div>`;
  const faces = i === 3 ? `<div class="faces">${item4People.map(p => personRow(p.id, { line: p.line })).join('')}</div>` : '';
  const choices = item.tiles ? `${matrixFigure(item.tiles.grid)}${tileOptions(item.prompt, item.tiles.options)}` : radios('answer', item.prompt, item.options, -1);
  return `${head}${tag}${faces}${choices}<p class="error" id="answer-error" hidden>${itemText.choose}</p>
  <div class="actions">${button(itemText.submit, 'answer', true)}</div>`;
}

function assessedPage(s: State) {
  const c = answer(s, 4)!.value;
  return `<div class="eyebrow">${assessment.eyebrow}</div><h1 tabindex="-1">${assessment.title}</h1>
  <p>${assessment.scores(item1Correct(s), item3Correct(s))}</p>
  <p>${assessment.ranked(items[4].options[c])}</p>
  <p class="lead"><strong>${assessment.you}</strong></p>
  <p class="highlight" id="ranked-last"><strong>${assessment.last}</strong></p>
  <aside class="service-notice" aria-label="${assessment.noticeTitle}"><strong>${assessment.noticeTitle}:</strong> ${assessment.notice}</aside>
  <div class="actions">${button(assessment.continue, 'next', true)}</div>`;
}

export const stage1: Stage = {
  screens: stage1Screens,
  page(s) {
    const i = itemIndex(s.screen);
    if (i >= 0) return itemPage(s, i);
    switch (s.screen) {
      case 'about': return aboutPage(s);
      case 'example': return examplePage(s);
      case 'assessed': return assessedPage(s);
      default: return postingPage(s);
    }
  },
  activity,
  step(s) {
    const current = s.screen === 'posting' || s.screen === 'about' ? 0 : s.screen === 'assessed' ? 2 : 1;
    return { stage: 1, current };
  },
  click(action, _el, ctx) {
    if (action === 'next' && ctx.state().screen === 'example' && ctx.state().exampleAnswer < 0) {
      const e = document.querySelector<HTMLElement>('#example-error'); if (e) e.hidden = false;
      document.querySelector<HTMLInputElement>('input[name="example"]')?.focus();
      return true;
    }
    if (action === 'answer') {
      const v = document.querySelector<HTMLInputElement>('input[name="answer"]:checked');
      if (!v) { const e = document.querySelector<HTMLElement>('#answer-error'); if (e) e.hidden = false; document.querySelector<HTMLInputElement>('input[name="answer"]')?.focus(); return true; }
      const i = itemIndex(ctx.state().screen);
      ctx.send({ type: 'answer', value: Number(v.value), now: ctx.now() }, '#receipt');
      const s = ctx.state();
      // The strikes are announced as well as drawn.
      if (i === 2) ctx.announce(`${itemText.figureStruck} ${itemText.placesApplied}`);
      if (i === 3) ctx.announce(`${itemText.struck(items[3].options[answer(s, 3)!.value])}. ${log1.item4(nameOf(recorded4(s)!))}`);
      return true;
    }
    return false;
  },
};
