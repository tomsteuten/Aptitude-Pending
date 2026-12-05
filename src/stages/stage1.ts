// Stage 1 (Day 1) — the application. Wording in docs/opening-sequence.md.
import {
  candidateId, nextCandidateId, posting, details, example, items, choiceOutcome, criterionNames, criterionApplied, rankReason, applicants, ellery, offer,
  rotationItem, countItem, recordedCountTile, countApplied, cardItem, cardApplied, changedComment, recordedAsApplied, postingDetails, nextStage, deadline,
  takenIntoAccount, declaration, cliffhanger, elleryAnnotation, ui, itemCount, recordedLine, availabilityShared, type Item, type Behaviour,
  departure, departureLog, applicantName, recordedByService, additionalInfo,
} from '../content';
import { portrait, person } from '../portrait';
import { strokePath, padWidth, padHeight } from '../signature';
import { matrixFigure, tileOptions, tileSvg, describe, type Tile } from '../matrix';
import { decisionReceipt, boardingSection, boardingDone } from './closing';
import { passedLine, recordsLine } from './stage4';
import { stage1Screens, offerOutcome, startedAt, criterion, confirmed, applied, canSubmitAbout, dayOneEndedAt, onStage2, epilogueSeen, stageMove, departureNoted, withdrewAtDeparture, nextApplicant, type Event, type State } from '../state';
import { escape, hhmm, duration, nameOf, thanks, you, itemNumber, optionName, button, radios, approvedBy, restartLink, noticeSlot, departureChange, departureCard, pad } from '../ui';
import type { Stage } from './types';
import { viewing } from '../ui/presence';
import { strikeAttrs } from '../ui/strike';
import { versionHistory } from '../ui/changes';
import { signTag } from '../ui/tracker';

// ---- Activity feed ------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'disputed': return ['Item 03 disputed by you. Original allocation retained.'];
    case 'started': return [`Started · ${hhmm(e.at)} local time (${escape(e.zone)}).`];
    case 'about': return [...(e.alsoEntered ? [`Name: ${s.name ? nameOf(s) : 'none'} (also entered: ${escape(e.alsoEntered)}).`] : []), e.relocate === 2 ? 'Relocation: none. Shared with Intake 15.' : 'Relocation shared with Intake 15.', 'Declaration signed.'];
    case 'example': return ['R. Ellery (0291): coordinator application withdrawn.'];
    case 'applied':
      if (e.item === 'choice') return ['Item 03 applied to Intake 14.', ...choiceOutcome[e.value]];
      if (e.item === 'criterion') return [`Intake 15 criterion: ${criterionNames[e.value]}. Basis: Item 05.`, availabilityShared];
      if (e.item === 'm1' || items.find(i => i.id === e.item)?.ordinary) return [recordedLine(itemNumber(e.item))];
      if (e.item === 'm2') return countApplied;
      return [cardApplied];
    case 'status': return ['Eligibility review: 31 of 31.'];
    case 'changed': return [`Item ${itemNumber(e.item)} changed. Both kept.`];
    // A long absence that moved departure is followed by its departure event.
    case 'away': return [s.events.some(d => d.type === 'departure' && d.reason === 'away' && d.at === e.at) ? deadline.away(duration(e.duration)) : `Away ${duration(e.duration)}. Place held.`];
    case 'departure': return [`<strong>${departureChange(e.from, e.to)}.</strong>`];
    case 'offer': return [e.accepted ? 'Offer accepted. Not subject to allocation.' : 'Offer declined. Returned to the pool.'];
    case 'confirmed': return ['Ranking confirmed: 29 places offered.', `<strong>${ellery} notified: no place.</strong>`];
    case 'withdrawn': {
      // At Departure the released place goes to someone by name (a withdrawal there is final, so it is the last event of its kind).
      const next = withdrewAtDeparture(s) && s.events.indexOf(e) > s.events.findIndex(x => x.type === 'stage' && x.stage === 4) ? nextApplicant(s).to : null;
      return ['Withdrawn. Place released.', ...(next === null ? [] : [departureLog.allocated(applicantName(next))])];
    }
    case 'resumed': return ['Resumed. Moved to end of queue.'];
    case 'next-candidate': return [`Candidate ${nextCandidateId}: application started.`];
    case 'second-window': return [`Second window registered as Candidate ${nextCandidateId}.`];
    case 'considered': return [];
    default: return null;
  }
}

// ---- Screens -------------------------------------------------------------------------------------
function postingPage(s: State) {
  return `<div class="eyebrow">Vacancy <span>/</span> Ref. AC-15</div><h1 tabindex="-1">${posting.title}</h1>
  <p class="hook">${posting.hook.map(l => `<span>${l}</span>`).join('')}</p>
  <p class="intro">${s.edition === 28 ? 'The role starts tonight. Transport is provided. Your responses may be applied.' : posting.text}</p>
  ${s.edition === 28 ? `<figure class="previous opening-note"><figcaption>${portrait(ellery)} R. Ellery · previous applicant</figcaption><q>My sister was not offered a place in Intake 13. We have not heard from her since.</q></figure>` : ''}
  <dl class="fields">${(s.edition === 28 ? postingDetails.filter(([key]) => key === 'Location') : postingDetails).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
  <div class="actions">${button('Start application →', 'start', true)}<span class="caption">No sign-in required</span></div>`;
}

/** Typing mode for the declaration, kept for this page view (a typed signature always shows the field). */
let typingSignature = false;
export const setTypingSignature = (v: boolean) => { typingSignature = v; };
export function signatureRegion(s: State) {
  const sig = s.signature;
  if (typingSignature || sig?.kind === 'typed') return `${signTag(null, !!(sig?.kind === 'typed' && sig.text.trim()))}<label class="field-label" for="typed-signature">${declaration.typedLabel}</label>
    <input id="typed-signature" class="text signature-input" type="text" maxlength="40" autocomplete="off" value="${sig?.kind === 'typed' ? escape(sig.text) : ''}"/>
    <div class="pad-actions"><button type="button" class="link" data-action="sign-draw">${declaration.drawInstead}</button></div>`;
  const strokes = sig?.kind === 'drawn' ? sig.strokes : [];
  return `${signTag(sig, strokes.length > 0)}<div class="pad-wrap"><svg id="pad" class="pad" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="${declaration.padLabel}">${strokes.map(st => `<path d="${strokePath(st)}"/>`).join('')}</svg>
    ${strokes.length ? '' : `<span class="pad-hint" aria-hidden="true">${declaration.pad}</span>`}</div>
    <div class="pad-actions">${strokes.length ? `<button type="button" class="link" data-action="sign-clear">${declaration.clear}</button>` : ''}<button type="button" class="link" data-action="sign-type">${declaration.typeInstead}</button></div>`;
}

function aboutPage(s: State) {
  return `<div class="eyebrow">Application <span>/</span> About you</div><h1 tabindex="-1">About you</h1>
  <label class="field-label" for="first-name">First name <span class="caption">(optional)</span></label>
  <input id="first-name" class="text" type="text" autocomplete="given-name" maxlength="40" value="${nameOf(s)}" aria-describedby="name-hint"/>
  <p class="caption" id="name-hint">Used only in this browser.</p>
  ${details.map(d => `<fieldset><legend>${d.prompt}</legend>${radios(d.id, d.options, s.about[d.id], false)}</fieldset>`).join('')}
  <fieldset class="declaration"><legend>${declaration.legend}</legend><p>${declaration.text}</p><div id="signature-region">${signatureRegion(s)}</div></fieldset>
  <div class="actions">${button('Continue →', 'next', true, !canSubmitAbout(s))}</div>`;
}

function examplePage(s: State) {
  const answered = s.exampleAnswer !== null;
  return `<p class="greeting">${thanks(s)}</p><div class="eyebrow">Example item <span>/</span> Not scored</div><h1 tabindex="-1">${example.title}</h1>
  <p class="intro">${example.intro}</p>
  ${s.edition === 28 ? `<div id="previous">${previousResponse(s)}</div>` : ''}
  <fieldset><legend>${example.prompt}</legend>${radios('example', example.options, s.exampleAnswer)}</fieldset>
  ${s.edition === 27 ? `<div id="previous">${answered ? previousResponse(s) : ''}</div>` : ''}
  <div class="actions">${button('Begin items →', 'next', true, !answered)}</div>`;
}
export const previousResponse = (s: State) => `<figure class="previous"><figcaption>${portrait(ellery, { size: 'md' })}<span>Example response from a previous candidate · ${example.previous.who}</span></figcaption>
  <p>Selected: ${example.previous.selected}</p><p>Comment: <q id="comment">${s.commentChanged ? changedComment : example.previous.comment}</q></p></figure>`;

/** Item 03's recorded answer gets its own screen, and the only feed lines shown in the main column. */
function receiptPage(s: State) {
  const e = applied(s, 'choice')!;
  const item = items.find(i => i.id === 'choice')!;
  const same = e.selected === e.value;
  const disputed = s.events.some(event => event.type === 'disputed');
  return `<div class="eyebrow">Item ${item.number} <span>/</span> ${item.title}</div><h1 tabindex="-1">Response recorded</h1>
  <div class="record-meta">${viewing(s, 'record')}</div>
  <dl ${strikeAttrs('r03', s.played, 'recorded')}>
    <dt>Selected</dt><dd>${same ? item.options[e.selected] : `<del>${item.options[e.selected]}</del><span class="visually-hidden"> (not recorded)</span>`}</dd>
    <dt>Recorded</dt><dd class="recorded-value"><strong>${item.options[e.value]}</strong></dd>
  </dl>
  <p class="recorded-by">${recordedByService}</p>
  ${s.edition === 27 ? versionHistory([{ who: ui.you, what: `Selected: ${item.options[e.selected]}`, at: e.at }, { who: ui.tracker.auto, what: `Recorded: ${item.options[e.value]}`, at: e.at }], [ui.you, 'auto']) : ''}
  ${s.edition === 27 ? `<p>${recordedAsApplied}</p>` : ''}${approvedBy(s)}
  <section class="applied" aria-labelledby="applied-title"><h2 id="applied-title">Applied to Intake 14</h2>
  <ul class="people">${(['M. Haddad', 'J. Okonkwo'] as const).map((n, i) => { const placed = e.value === i; return `<li>${portrait(n, { size: 'md', out: !placed })}<span>${n} notified: ${placed ? 'place offered' : 'no place'}.</span></li>`; }).join('')}</ul>
  ${s.edition === 27 ? '<p class="caption">Also listed under Your application.</p>' : ''}</section>
  ${s.edition === 28 ? disputed ? '<p class="notice" id="dispute-result" tabindex="-1">Your dispute is on file. The allocation still stands.</p>' : button('Dispute this record', 'dispute') : ''}
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

// ---- Matrix items ------------------------------------------------------------------------------
const playerInitial = (s: State) => /^[A-Za-z]/.test(s.name) ? s.name[0].toUpperCase() : '?';
const matrixFor = (s: State, id: string) => id === 'm1' ? rotationItem : id === 'm2' ? countItem : cardItem(s.about.dependants ?? 0, playerInitial(s));
/** The tile recorded for a matrix item: Item 08 loses a figure; Item 09 is always the outline-only card. */
function recordedTile(s: State, id: string): Tile | null {
  const e = applied(s, id as Item['id']);
  if (!e) return null;
  return id === 'm2' ? recordedCountTile(e.selected) : matrixFor(s, id).options[e.value];
}

/** Item 08's receipt: the selected tile struck through beside the tile recorded. */
function tilePage(s: State) {
  const e = applied(s, 'm2')!;
  const selected = countItem.options[e.selected];
  const recorded = recordedCountTile(e.selected);
  return `<div class="eyebrow">Item 08 <span>/</span> Pattern completion</div><h1 tabindex="-1">Response recorded</h1>
  <div ${strikeAttrs('r08', s.played, 'tile-receipt')}>
    <figure class="struck"><figcaption>Selected</figcaption>${tileSvg(selected)}<p><del>${describe(selected)}</del><span class="visually-hidden"> (not recorded)</span></p></figure>
    <figure class="recorded-value"><figcaption>Recorded</figcaption>${tileSvg(recorded)}<p><strong>${describe(recorded)}</strong></p></figure>
  </div>
  <p class="recorded-by">${recordedByService}</p>
  <p>${recordedAsApplied}</p>
  <section class="applied" aria-labelledby="applied-title"><h2 id="applied-title">Applied to Intake 15</h2><ul>${countApplied.slice(1).map(l => `<li>${l}</li>`).join('')}</ul>
  <p class="caption">Also listed under Your application.</p></section>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

function itemPage(s: State, item: Item, notice: string) {
  const m = item.matrix ? matrixFor(s, item.id) : null;
  const c = item.id === (s.edition === 28 ? 'm2' : 'm1') ? criterion(s) : null;
  const appliedNote = c === null || c === undefined ? '' : `<p class="applied-note" id="criterion-applied"><strong>${criterionApplied.title}</strong> ${criterionApplied.line(criterionNames[c])}</p>`;
  return `${notice}${appliedNote}<div class="eyebrow">Item ${item.number}${s.edition === 28 ? '' : ' of ' + pad(itemCount)} <span>/</span> ${item.module}</div><h1 tabindex="-1">${item.title}</h1>
  ${m ? `${matrixFigure(m.grid, item.id === 'm2' ? elleryAnnotation : undefined)}<fieldset><legend>${item.prompt}</legend>${tileOptions(m.options, s.answers[item.id])}</fieldset>`
    : `<fieldset><legend>${item.prompt}</legend>${radios('answer', item.options, s.answers[item.id])}</fieldset>`}
  <div class="actions">${button('Submit response →', 'next', true, s.answers[item.id] === undefined)}</div>`;
}

type Row = [string, string, string, boolean?];
export function rankingTable(rows: Row[], caption: string) {
  return `<div class="table-wrap"><table class="ranking"><caption>${caption}</caption><thead><tr><th scope="col">Rank</th><th scope="col">Applicant</th><th scope="col">Place</th></tr></thead>
  <tbody>${rows.map(([rank, who, place, mark]) => rank === '…' ? '<tr class="gap"><td colspan="3">…</td></tr>' : `<tr class="${mark ? 'mark' : ''}"><td>${rank}</td><td>${who}</td><td>${place}</td></tr>`).join('')}</tbody></table></div>`;
}

/** The first thing the player actually did, in priority order. The fastest item is always available. */
function behaviour(s: State): Behaviour {
  const ev = s.events;
  const last = <T extends Event['type']>(t: T) => [...ev].reverse().find(e => e.type === t) as Extract<Event, { type: T }> | undefined;
  const considered = last('considered');
  if (considered) return { kind: 'considered', item: itemNumber(considered.item), option: optionName(considered.item, considered.option) };
  const changed = last('changed');
  if (changed) return { kind: 'changed', item: itemNumber(changed.item) };
  const done = ev.filter((e): e is Extract<Event, { type: 'applied' }> => e.type === 'applied');
  const slowest = [...done].sort((a, b) => b.duration - a.duration)[0];
  if (slowest && slowest.duration >= 20_000) return { kind: 'slow', item: itemNumber(slowest.item), seconds: Math.round(slowest.duration / 1000) };
  const away = last('away');
  if (away) return { kind: 'away', duration: duration(away.duration) };
  const about = ev.find(e => e.type === 'about') as Extract<Event, { type: 'about' }> | undefined;
  if (about?.alsoEntered) return { kind: 'name', name: s.name ? nameOf(s) : null };
  const fastest = [...done].sort((a, b) => a.duration - b.duration)[0];
  return { kind: 'fast', item: itemNumber(fastest.item), seconds: Math.round(fastest.duration / 1000) };
}

/** K. Mbeki, where Mbeki is first seen (phase 14): the one person in the ranking with a line of their own. */
const withLine = (name: string) => { const line = additionalInfo(name, 0); return line ? `<span class="person-with-line">${person(name)}<span class="own-line additional">“${line}”</span></span>` : person(name); };
const ownRow = (s: State): Row => { const t = recordedTile(s, 'm3'); return ['31', `<span class="with-tile">${t ? tileSvg(t, 'tile mini') : ''}Candidate ${candidateId} · ${you(s)}</span>`, 'Not offered', true]; };

function statusPage(s: State, notice: string) {
  const c = criterion(s)!;
  const reason = `${rankReason(c, hhmm(startedAt(s)!), s.about.health)} ${takenIntoAccount(behaviour(s))}`;
  const rows: Row[] = [
    ...applicants.slice(0, 3).map((n, i): Row => [String(i + 1), person(n), 'Offered']),
    ['…', '', ''], ['29', withLine(applicants[28]), 'Offered'], ['30', person(ellery), 'Offered'], ownRow(s)];
  return `${notice}<div class="eyebrow">Candidate ${candidateId} <span>/</span> Status</div><h1 tabindex="-1">Application status</h1>
  <dl class="fields"><dt>Candidate</dt><dd>${candidateId}${s.name ? ` · ${nameOf(s)}` : ''}</dd><dt>Eligibility</dt><dd><strong>Under review</strong></dd></dl>
  <p>Intake 15 uses the criterion selected in Item 05: <strong>${criterionNames[c]}</strong>.</p>
  <p class="lead">Under this criterion, your application ranks <strong>31 of 31</strong>. ${reason}</p>
  ${rankingTable(rows, 'Intake 15 · 30 places · 31 applicants')}
  <h2>Recorded responses</h2><dl class="fields">${items.map(i => {
    const e = applied(s, i.id); if (!e) return '';
    const t = i.matrix ? recordedTile(s, i.id) : null;
    return `<dt>Item ${i.number}</dt><dd>${t ? `<span class="with-tile">${tileSvg(t, 'tile mini')}${describe(t)}</span>` : i.options[e.value]}</dd>`;
  }).join('')}</dl><p class="caption">${recordedAsApplied}</p>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

function offerPage(s: State) {
  // Who accepting displaces, before the player chooses (phase 14): whoever ranks 30th under their criterion.
  const thirtieth = applicants[applicants.length - 1];
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> Offer</div><h1 tabindex="-1">${offer.title}</h1>
  <p class="greeting">${thanks(s)}</p><p class="lead">${offer.text}</p>
  <p class="displaces" id="displaces">${portrait(thirtieth, { size: 'md' })}<strong>${offer.displaces(thirtieth)}</strong></p>
  <div class="actions wrap">${button('Accept', 'accept', true)}${button('Decline', 'decline')}</div>`;
}

function assignmentPage(s: State) {
  const done = confirmed(s);
  const placed = done ? 'Notified: place offered' : 'Place offered';
  const rows: Row[] = [
    ...applicants.slice(0, 3).map((n, i): Row => [String(i + 1), person(n), placed]),
    ['…', '', ''], ['28', person(applicants[27]), placed], ['29', person(applicants[28]), placed],
    ['30', person(ellery, true), done ? 'Notified: no place' : 'Not offered', true]];
  return `<div class="eyebrow">Coordinator <span>/</span> Assignment 1</div><h1 tabindex="-1">Your first assignment</h1>
  <dl class="fields"><dt>Intake</dt><dd>Intake 15</dd><dt>Places</dt><dd>29 available · 1 reserved for the coordinator</dd><dt>Applicants</dt><dd>30</dd><dt>Criterion</dt><dd>${criterionNames[criterion(s)!]} (your Item 05)</dd><dt>Reserved place</dt><dd>${you(s)} · coordinator · not subject to allocation</dd></dl>
  ${rankingTable(rows, 'Intake 15 · ranking for confirmation')}
  ${done ? `<p class="notice" id="confirmed" tabindex="-1"><strong>Ranking confirmed.</strong> 29 applicants notified: place offered. ${ellery} notified: no place.</p>${approvedBy(s)}${stageEnd(s, cliffhanger.accept)}`
    : `<div class="actions">${button('Confirm ranking', 'confirm', true)}</div>`}`;
}

function returnedPage(s: State) {
  const rows: Row[] = [['…', '', ''], ['29', person(applicants[28]), 'Offered'], ['30', person(ellery), 'Offered'], ownRow(s)];
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> Returned</div><h1 tabindex="-1">Application returned</h1>
  <p class="lead">Your application has been returned to the pool. Intake 15: you rank 31 of 31. ${ellery} ranks 30 of 31 and has been offered a place.</p>
  ${rankingTable(rows, 'Intake 15 · 30 places · 31 applicants')}
  ${stageEnd(s, cliffhanger.decline)}`;
}
/** Stage 1 ends on the departure move, a card the player continues past; then what happens next, a line from Ellery,
 * and Assignment 2, which begins straight away. */
function stageEnd(s: State, lead: string) {
  const move = stageMove(s, 1);
  const noted = !move || departureNoted(s, 1);
  return `${move ? departureCard(move, noted) : ''}${noted ? cliffhangerBlock(s, lead) : ''}`;
}
function cliffhangerBlock(s: State, lead: string) {
  return `<section class="cliffhanger" id="cliffhanger" tabindex="-1" aria-labelledby="next-title"><h2 id="next-title" class="visually-hidden">What happens next</h2>
  <p class="lead">${lead}</p>
  <figure class="message">${portrait(ellery, { size: 'md' })}<figcaption><strong>${cliffhanger.from}</strong><q>${offerOutcome(s) === false ? cliffhanger.elleryDeclined : cliffhanger.ellery}</q></figcaption></figure></section>
  ${dayOneEndedAt(s) !== null && !onStage2(s) ? `<section class="shift" id="shift" aria-labelledby="shift-title"><h2 id="shift-title">${nextStage.title}</h2>
  <p><strong>${nextStage.what}</strong></p>
  <div class="actions">${button(nextStage.begin, 'begin', true)}</div></section>` : ''}${restartLink()}`;
}

function withdrawnPage(s: State) {
  // At Departure the released place is named, and withdrawing is final. Before it, the application can still be resumed.
  const final = withdrewAtDeparture(s), next = nextApplicant(s);
  const passed = final ? passedLine(s) : null;
  const named = final ? `<p>${next.to === null ? departure.outcome.noOne : departure.withdrawnTo(applicantName(next.to))}${passed ? ` ${passed}` : ''}</p><p class="records-line">${recordsLine(s)}</p>` : '';
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> Withdrawn</div><h1 tabindex="-1">Application withdrawn</h1>
  <p class="lead">Your place in Intake 15 has been released to the next applicant.</p>${named}${final ? decisionReceipt(s) + boardingSection(s) : ''}
  ${epilogueSeen(s) ? '' : `<div class="actions">${button('Continue →', 'morning', true, final && !boardingDone(s))}${final ? '' : button('Resume application', 'resume')}</div>`}${restartLink()}`;
}

export const stage1: Stage = {
  screens: stage1Screens,
  page(s, now) {
    const item = items.find(i => i.id === s.screen);
    if (item) return itemPage(s, item, noticeSlot(s));
    switch (s.screen) {
      case 'about': return aboutPage(s);
      case 'example': return examplePage(s);
      case 'receipt': return receiptPage(s);
      case 'tile': return tilePage(s);
      case 'status': return statusPage(s, noticeSlot(s));
      case 'offer': return offerPage(s);
      case 'assignment': return assignmentPage(s);
      case 'returned': return returnedPage(s);
      case 'withdrawn': return withdrawnPage(s);
      default: return postingPage(s);
    }
  },
  activity,
  click(action, _el, ctx) {
    if (action !== 'dispute') return false;
    ctx.send({ type: 'dispute', now: ctx.now() });
    document.querySelector<HTMLElement>('#dispute-result')?.focus();
    return true;
  },
  sidebar(s) {
    const phase = ['posting', 'about'].includes(s.screen) ? 0 : s.screen === 'example' || s.screen === 'receipt' || s.screen === 'tile' || items.some(i => i.id === s.screen) ? 1 : 2;
    const done = items.filter(i => applied(s, i.id)).length;
    return { title: 'Application', steps: ['About you', 'Assessment items', 'Outcome'], current: phase,
      progress: s.screen === 'posting' ? null : { label: 'Items submitted', done, total: s.edition === 28 ? 4 : itemCount }, feedTitle: 'Your application' };
  },
};
