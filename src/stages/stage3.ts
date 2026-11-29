// Stage 3 — The audit: previous coordinators' records, two prediction items, and the matched result (its sting). Wording in docs/stage-3.md.
import {
  audit, recap, coordinatorRecords, recordsPage, predictionPage, predictionRows, leftOverItem, coordinatorItem, auditResult, watcherMessage, stage3Log,
  coordinatorLog, recordedAsApplied, nextStage4,
} from '../content';
import { portrait } from '../portrait';
import { matrixFigure, tileOptions, tileSvg, describe, type Grid, type Tile } from '../matrix';
import {
  stage3Screens, offerOutcome, stageStartedAt, departureAtStageStart, audited, auditedCount, predictions, predictedAt, auditAcknowledged, intake14Placed,
  intake14DepartedAt, watcherSentAt, stageMove, departureNoted, predictionCount, recordCount, releasedRecord, currentStage, type Event, type State,
} from '../state';
import { button, greeting, hhmm, hhmmss, clock, noticeSlot, departureCard, restartLink } from '../ui';
import { signTag } from '../ui/tracker';
import { strikeAttrs } from '../ui/strike';
import type { Context, Stage } from './types';

const accepted = (s: State) => offerOutcome(s) === true;
const eyebrow = (part: string) => `<div class="eyebrow">Assignment 3 <span>/</span> ${part}</div>`;
const fields = (rows: [string, string][]) => `<dl class="fields">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;

// ---- Activity feed ---------------------------------------------------------------------------------
function activity(e: Event): string[] | null {
  switch (e.type) {
    case 'stage': return e.stage === 3 ? [e.replay ? stage3Log.restarted : stage3Log.started] : null;
    // Only 0402's record is logged: it matters later.
    case 'audited': return e.record === releasedRecord ? [`<strong>${stage3Log.viewed}</strong>`] : [];
    case 'predicted': return [stage3Log.predicted(e.item + 1)];
    case 'audit-ack': return [stage3Log.acknowledged];
    default: return null;
  }
}

// ---- 1. Briefing ---------------------------------------------------------------------------------------
function briefPage(s: State, now: number) {
  return `${noticeSlot(s)}${eyebrow('Briefing')}<h1 tabindex="-1">${audit.title}</h1>
  <section class="recap" aria-labelledby="recap-title"><h2 id="recap-title">${recap.later}</h2>
  <ul><li>${audit.recapApproved}</li><li>${recap.departure(clock(departureAtStageStart(s, now), now))}</li></ul></section>
  <p class="greeting">${greeting(s, stageStartedAt(s) ?? now)}</p>
  <p class="lead">${accepted(s) ? audit.accepted : audit.declined}</p>
  ${fields(audit.fields)}
  <h2>${audit.todayTitle}</h2><ol class="today">${audit.today.map(t => `<li>${t}</li>`).join('')}</ol>
  <div class="actions">${button('Begin →', 'next', true)}</div>`;
}

// ---- 2. Coordinator records ------------------------------------------------------------------------------
/** Records open in this page view (they open closed after a reload; what was opened stays recorded). */
const open = new Set<number>();
/** 0402's last response: a tile drawn by hand in grey pencil (red pen is only ever Ellery's). Seven strokes; its text is on the page. */
const drawnTile = `<svg class="tile drawn" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g fill="none" stroke="#6f7470" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M22 30c9-6 20-9 31-6"/><path d="M70 22c4 10 3 22-3 31"/><path d="M30 46c6 4 9 11 7 19"/><path d="M50 40l12 14-14 9"/>
  <path d="M24 78c10-3 21-1 30 4"/><path d="M66 70c6 2 10 7 11 13"/><path d="M78 40c-3 4-4 8-2 12"/></g></svg>`;
function recordBody(s: State, i: number, now: number) {
  if (i === 0) return `${fields(recordsPage.ellery)}<dl class="fields"><dt>Reason given</dt><dd class="additional">“${recordsPage.elleryReason}”</dd><dt>Status</dt><dd>${recordsPage.elleryStatus}</dd></dl>`;
  if (i === 1) return fields([...recordsPage.watcher, ['Status', recordsPage.watcherStatus(clock(intake14DepartedAt(s, now), now))]]);
  return `${fields(recordsPage.released)}<dl class="fields"><dt>Last recorded response</dt><dd>${recordsPage.lastResponse}
    <figure class="drawn-response">${drawnTile}<figcaption>${recordsPage.drawing}</figcaption></figure>
    <span class="tag amber">${recordsPage.notApplied}</span></dd><dt>Status</dt><dd>${recordsPage.releasedStatus}</dd></dl>
  <p class="caption record-end">${recordsPage.end}</p>`;
}
function recordCard(s: State, i: number, now: number) {
  const r = coordinatorRecords[i], isOpen = open.has(i);
  return `<article class="coord${isOpen ? ' open' : ''}" aria-labelledby="rec-${i}-title"><div class="coord-head">${portrait(r.portrait, { size: 'md', out: r.out })}
    <span class="coord-name"><strong id="rec-${i}-title">Candidate ${r.id}${r.name ? ` · ${r.name}` : ''}</strong><span class="caption">${r.summary}</span></span>
    <button type="button" class="secondary" data-action="record" data-record="${i}" aria-expanded="${isOpen}" aria-controls="rec-${i}-body">${isOpen ? recordsPage.close : recordsPage.open}</button></div>
    <div class="coord-body" id="rec-${i}-body" ${isOpen ? '' : 'hidden'}>${isOpen ? recordBody(s, i, now) : ''}</div></article>`;
}
function recordsView(s: State, now: number) {
  return `${noticeSlot(s)}${eyebrow('Records')}<h1 tabindex="-1">${recordsPage.title}</h1>
  <p class="intro">${recordsPage.intro}</p>
  <ul class="coord-records">${coordinatorRecords.map((_, i) => `<li id="rec-${i}">${recordCard(s, i, now)}</li>`).join('')}</ul>
  <div class="actions">${button(recordsPage.continue, 'next', true)}</div>`;
}

// ---- 3. Prediction items ------------------------------------------------------------------------------
const playerInitial = (s: State) => /^[A-Za-z]/.test(s.name) ? s.name[0].toUpperCase() : '?';
/** Who was recorded as left over in Item 03 (whoever was not given the Intake 14 place). */
const leftOver14 = (s: State) => ['M. Haddad', 'J. Okonkwo'][1 - intake14Placed(s)];
function itemSpec(s: State, item: number): { grid: Grid; options: Tile[]; rows: string[] } {
  return item === 0 ? { ...leftOverItem, rows: predictionRows(leftOver14(s), offerOutcome(s) === false) } : coordinatorItem(playerInitial(s));
}
const sealedAt = (s: State) => hhmmss(predictedAt(s) ?? Date.now());
function itemPage(s: State, item: number) {
  const spec = itemSpec(s, item);
  return `${noticeSlot(s)}${eyebrow(predictionPage.eyebrow(item + 1))}<h1 tabindex="-1">${predictionPage.title}</h1>
  <p class="sealed"><span class="seal" aria-hidden="true"></span><span><strong>${predictionPage.sealed(sealedAt(s))}</strong> · ${predictionPage.sealedNote}</span></p>
  <div class="pattern">${matrixFigure(spec.grid)}
  <section class="pattern-rows" aria-labelledby="rows-title"><h2 id="rows-title">${predictionPage.rowsTitle}</h2><ol>${spec.rows.map(r => `<li>${r}</li>`).join('')}</ol></section></div>
  <fieldset><legend>${predictionPage.prompts[item]}</legend>${tileOptions(spec.options, s.draft ?? undefined)}</fieldset>
  <div class="actions">${button('Submit response →', 'predict', true, s.draft === null)}</div>`;
}
const answer = (s: State, item: number) => predictions(s).find(p => p.item === item)!;
const tileOf = (s: State, item: number) => itemSpec(s, item).options[answer(s, item).selected];
function receiptPage(s: State) {
  const e = answer(s, 0), t = tileOf(s, 0);
  return `${noticeSlot(s)}${eyebrow(predictionPage.eyebrow(1))}<h1 tabindex="-1">${predictionPage.receiptTitle}</h1>
  <div ${strikeAttrs(`pred-${e.at}`, s.played, 'tile-receipt predicted')}>
    <figure><figcaption>${predictionPage.yours}</figcaption>${tileSvg(t)}<p>${describe(t)} · ${hhmmss(e.at)}</p></figure>
    <figure class="recorded-value"><figcaption>${predictionPage.prediction(sealedAt(s))}</figcaption>${tileSvg(t)}<p><strong>${describe(t)}</strong></p><span class="tag matched">${predictionPage.matched}</span></figure>
  </div>
  <p><strong>${predictionPage.matched}.</strong> ${predictionPage.note}</p>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

// ---- 4. The audit result (the sting): the player's responses beside the predictions, matched, signed before they answered ----
function resultTable(s: State) {
  const last = answer(s, predictionCount - 1);
  const row = (item: number) => {
    const e = answer(s, item), t = tileOf(s, item);
    return `<tr><th scope="row">${predictionPage.eyebrow(item + 1).replace(' of 2', '')}</th><td><span class="with-tile">${tileSvg(t, 'tile mini')}<span>${describe(t)} · ${hhmmss(e.at)}</span></span></td>
    <td><span class="recorded-value with-tile">${tileSvg(t, 'tile mini')}<span>${describe(t)} <span class="tag matched">${predictionPage.matched}</span></span></span></td></tr>`;
  };
  return `<div class="table-wrap"><table ${strikeAttrs(`audit-${last.at}`, s.played, 'compare predictions')}><caption>${auditResult.caption}</caption>
  <thead><tr><th scope="col">${auditResult.item}</th><th scope="col">${predictionPage.yours}</th><th scope="col">${predictionPage.prediction(sealedAt(s))}</th></tr></thead>
  <tbody>${Array.from({ length: predictionCount }, (_, i) => row(i)).join('')}</tbody></table></div>`;
}
function watcherNote(s: State, now: number) {
  return `<figure class="message">${portrait('Coordinator 0347', { size: 'md' })}<figcaption><strong>${watcherMessage.from}</strong>
  <span class="caption">${watcherMessage.meta(clock(watcherSentAt(s, now), now), clock(intake14DepartedAt(s, now), now))}</span><q>${watcherMessage.text}</q></figcaption></figure>`;
}
function acknowledgement(s: State, now: number) {
  const ack = auditAcknowledged(s);
  if (!ack) return `<div class="actions">${button(auditResult.acknowledge, 'audit-ack', true)}</div>`;
  const move = stageMove(s, 3);
  const noted = !move || departureNoted(s, 3);
  return `<p class="notice" id="acknowledged" tabindex="-1"><strong>${auditResult.acknowledged(hhmm(ack.at))}</strong></p>
  ${move ? departureCard(move.from, move.to, noted) : ''}${noted ? `<section class="cliffhanger" id="cliffhanger" tabindex="-1" aria-labelledby="next-title"><h2 id="next-title" class="visually-hidden">What happens next</h2>
  ${watcherNote(s, now)}</section>
  ${currentStage(s) === 3 ? `<section class="shift" id="shift" aria-labelledby="shift-title"><h2 id="shift-title">${nextStage4.title}</h2>
  <p><strong>${nextStage4.what}</strong></p>
  <div class="actions">${button(nextStage4.begin, 'begin', true)}</div></section>` : ''}
  <p class="restart"><button type="button" class="link" data-action="replay">${auditResult.replay}</button></p>${restartLink()}` : ''}`;
}
function endPage(s: State, now: number) {
  const matched = predictions(s).length;
  return `${eyebrow('Result')}<h1 tabindex="-1">${auditResult.title}</h1>
  ${fields(auditResult.fields(matched))}
  ${resultTable(s)}
  <div class="approved predicted-by"><span class="approved-label">${auditResult.predictedBy}</span><strong>${auditResult.by} · ${sealedAt(s)}</strong>${signTag(s.signature, true)}</div>
  <p class="caption">${recordedAsApplied}</p>
  <div id="acknowledgement">${acknowledgement(s, now)}</div>`;
}

// ---- Stage -----------------------------------------------------------------------------------------------
export const stage3: Stage = {
  screens: stage3Screens,
  page(s, now) {
    if (s.screen !== 's3-records') open.clear();
    switch (s.screen) {
      case 's3-records': return recordsView(s, now);
      case 's3-p1': return itemPage(s, 0);
      case 's3-p1r': return receiptPage(s);
      case 's3-p2': return itemPage(s, 1);
      case 's3-end': return endPage(s, now);
      default: return briefPage(s, now);
    }
  },
  activity,
  sidebar(s) {
    const current = ({ 's3-brief': 0, 's3-records': 1, 's3-p1': 2, 's3-p1r': 2, 's3-p2': 2, 's3-end': 3 } as Record<string, number>)[s.screen] ?? 0;
    const progress = s.screen === 's3-records' ? { label: 'Records reviewed', done: auditedCount(s), total: recordCount }
      : current >= 2 ? { label: 'Predictions', done: predictions(s).length, total: predictionCount } : null;
    return { title: 'Assignment 3', steps: ['Briefing', 'Records', 'Predictions', 'Result'], current, progress, feedTitle: coordinatorLog };
  },
  click(action, el, ctx: Context) {
    switch (action) {
      case 'record': {
        const i = Number(el.dataset.record);
        if (!Number.isInteger(i) || i < 0 || i >= recordCount) return true;
        if (open.has(i)) open.delete(i); else open.add(i);
        if (open.has(i) && !audited(ctx.state(), i)) ctx.send({ type: 'audit', now: ctx.now(), record: i }, false);
        const slot = document.querySelector(`#rec-${i}`);
        if (slot) slot.innerHTML = recordCard(ctx.state(), i, ctx.now());
        const p = document.querySelector('#progress');
        if (p) p.innerHTML = `<span>Records reviewed</span><strong>${auditedCount(ctx.state())} / ${recordCount}</strong><progress max="${recordCount}" value="${auditedCount(ctx.state())}" aria-label="Records reviewed"></progress>`;
        const row = document.querySelector('#status-progress');
        if (row) row.textContent = `${auditedCount(ctx.state())} / ${recordCount}`;
        document.querySelector<HTMLElement>(`[data-record="${i}"]`)?.focus();
        return true;
      }
      case 'predict': ctx.send({ type: 'predict', now: ctx.now() }); scrollTo(0, 0); return true;
      case 'audit-ack': ctx.send({ type: 'audit-ack', now: ctx.now() }); document.querySelector<HTMLElement>('#acknowledged')?.focus(); return true;
      case 'replay': ctx.send({ type: 'replay', now: ctx.now() }); scrollTo(0, 0); return true;
      default: return false;
    }
  },
};
