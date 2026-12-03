// Stage 3 — The night shift: previous coordinators' records, the check of Candidate 0291's record, the sharp departure
// move and Ellery's voicemail, the player's own record (its sting), then 0347's message. Wording in docs/stage-3.md.
import {
  nightShift, shiftName, recap, coordinatorRecords, recordsPage, recordCheck, voicemail, watcherMessage, stage3End, stage3Log,
  coordinatorLog, recordedAsApplied, ellery, elleryIndex, candidateId, bedName, deviceVolume,
} from '../content';
import { portrait } from '../portrait';
import {
  stage3Screens, offerOutcome, stageStartedAt, departureAtStageStart, departureAt, audited, auditedCount, intake14DepartedAt, watcherSentAt,
  recordChecked, selfChecked, voicemailAt, listened, reviewAt, sharpThisAttempt, sharpMove, stageMove, departureNoted, elleryViewed, releasedSeen,
  recordCount, releasedRecord, elleryBed, currentStage, approvedInitials, attended, type Event, type State,
} from '../state';
import { button, greeting, hhmm, clock, noticeSlot, departureCard, restartLink, escape, attachment } from '../ui';
import { strikeAttrs } from '../ui/strike';
import { soundUrl } from '../sound';
import type { Context, Stage } from './types';

const declined = (s: State) => offerOutcome(s) === false;
const eyebrow = (part: string) => `<div class="eyebrow">Assignment 3 <span>/</span> ${part}</div>`;
const fields = (rows: [string, string][]) => `<dl class="fields">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
/** Ellery's bed in the approved Stage 2 allocation, by name, or null. */
const ellerysBed = (s: State) => { const b = elleryBed(s); return b === null ? null : bedName(b); };
const list = (lines: string[]) => `<ul class="contact">${lines.map(l => `<li>${l}</li>`).join('')}</ul>`;

// ---- Activity feed ---------------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'stage': return e.stage === 3 ? [e.replay ? stage3Log.restarted : stage3Log.started(shiftName(e.at))] : null;
    // Only 0402's record is logged: it is listed on the player's own record later.
    case 'audited': return e.record === releasedRecord ? [`<strong>${stage3Log.viewed}</strong>`] : [];
    case 'checked':
      if (e.self) return [e.confirmed ? `<strong>${stage3Log.selfConfirmed}</strong>` : stage3Log.selfNot];
      return [e.confirmed ? `<strong>${stage3Log.elleryConfirmed}</strong>` : stage3Log.elleryNot];
    case 'voicemail': return [stage3Log.voicemail];
    case 'listened': return [stage3Log.listened];
    case 'review': return [`<strong>${stage3Log.review(declined(s))}</strong>`];
    default: return null;
  }
}

// ---- 1. Briefing ---------------------------------------------------------------------------------------
function briefPage(s: State, now: number) {
  return `${noticeSlot(s)}${eyebrow('Briefing')}<h1 tabindex="-1">${shiftName(stageStartedAt(s) ?? now)}</h1>
  <section class="recap" aria-labelledby="recap-title"><h2 id="recap-title">${recap.later}</h2>
  <ul><li>${nightShift.recapApproved}</li><li>${recap.departure(clock(departureAtStageStart(s, now), now))}</li></ul></section>
  <p class="greeting">${greeting(s, stageStartedAt(s) ?? now)}</p>
  <p class="lead">${declined(s) ? nightShift.declined : nightShift.accepted}</p>
  ${fields(nightShift.fields)}
  <h2>${nightShift.todayTitle}</h2><ol class="today">${nightShift.today.map(t => `<li>${t}</li>`).join('')}</ol>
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
  if (i === 0) return `${fields(recordsPage.ellery)}<dl class="fields"><dt>Reason given</dt><dd class="additional">“${recordsPage.elleryReason}”</dd><dt>Status</dt><dd>${recordsPage.elleryStatus(ellerysBed(s))}</dd></dl>`;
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

// ---- The record check, twice: Candidate 0291's record, then the player's own ----------------------------------
function checkButtons() {
  return `<p class="caption">${recordCheck.basisNote}</p>
  <div class="actions">${button(recordCheck.confirm, 'check', true, false, 'data-confirmed="true"')}${button(recordCheck.decline, 'check', false, false, 'data-confirmed="false"')}</div>`;
}
const checkOutcome = (e: { at: number; confirmed: boolean }, self: boolean) =>
  `<p class="notice" id="checked" tabindex="-1"><strong>${e.confirmed ? (self ? recordCheck.selfConfirmed : recordCheck.confirmed)(hhmm(e.at)) : recordCheck.notConfirmed(hhmm(e.at))}</strong></p>`;

// ---- 3. Record check: Candidate 0291 --------------------------------------------------------------------
function recordPage(s: State) {
  const done = recordChecked(s);
  return `${noticeSlot(s)}${eyebrow(recordCheck.eyebrow)}<h1 tabindex="-1">${recordCheck.title('0291')}</h1>
  <p class="intro">${recordCheck.assigned} ${recordCheck.intro}</p>
  <article class="coord open check-record" aria-labelledby="check-title"><div class="coord-head">${portrait(ellery, { size: 'md', out: true })}
    <span class="coord-name"><strong id="check-title">Candidate 0291 · ${ellery}</strong></span></div>
    <div class="coord-body">${fields([...recordCheck.ellery(recordsPage.elleryStatus(ellerysBed(s))), [recordCheck.elleryDependants[0], `<span class="additional">“${recordCheck.elleryDependants[1]}”</span>${attachment('hives')}`], [recordCheck.elleryContact, list(recordCheck.elleryLines)]])}</div></article>
  ${done ? `${checkOutcome(done, false)}<div class="actions">${button('Continue →', 'next', true)}</div>` : checkButtons()}`;
}

// ---- 4. The sharp move, then the voicemail ---------------------------------------------------------------------
function callPage(s: State, now: number) {
  const at = voicemailAt(s), move = sharpMove(s);
  const card = sharpThisAttempt(s) && move ? departureCard(move, at !== null).replace('data-action="continue-departure"', 'data-action="voicemail"') : '';
  if (at === null) return `${noticeSlot(s)}${eyebrow(voicemail.eyebrow)}<h1 tabindex="-1" class="visually-hidden">${voicemail.eyebrow}</h1>${card}`;
  return `${noticeSlot(s)}${eyebrow(voicemail.eyebrow)}<h1 tabindex="-1" class="visually-hidden">${voicemail.eyebrow}</h1>${card}
  <section class="call" id="call" tabindex="-1" aria-labelledby="call-title"><div class="call-head">${portrait(ellery, { size: 'md', out: true })}
    <span><strong id="call-title">${voicemail.missed}</strong><span class="caption">${clock(at, now)} · ${voicemail.length}</span></span></div>
    <figure class="voicemail"><figcaption class="visually-hidden">${voicemail.player}</figcaption>
    <audio controls preload="metadata" src="${soundUrl('voicemail-mix')}" aria-label="${voicemail.player}" aria-describedby="voicemail-volume"></audio>
    <p class="caption" id="voicemail-volume">${deviceVolume}</p></figure>
    <section class="transcript" aria-labelledby="transcript-title"><h2 id="transcript-title">${voicemail.transcript}</h2>
    <dl>${voicemail.lines.map(([who, text]) => `<dt>${who}</dt><dd${who === ellery ? ' class="words"' : ''}>${text}</dd>`).join('')}</dl></section></section>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

// ---- 5. The player's own record (the sting), then 0347's message and the final allocation ---------------------
function contactLines(s: State) {
  const l = recordCheck.selfLines, at = voicemailAt(s);
  const bed = ellerysBed(s);
  return [l.comment, l.annotation, ...(elleryViewed(s) ? [l.record] : []), ...(bed ? [l.allocated(bed)] : []), ...(approvedInitials(s).has(elleryIndex) ? [l.initialled] : []), ...(releasedSeen(s) ? [l.released] : []),
    ...(at !== null ? [l.voicemail(hhmm(at), listened(s))] : [])];
}
/** 0347's message: a voice note since prototype 23, never autoplayed, with its transcript always visible. */
function watcherNote(s: State, now: number) {
  return `<figure class="message">${portrait('Coordinator 0347', { size: 'md' })}<figcaption><strong>${watcherMessage.from}</strong>
  <span class="caption message-meta">${watcherMessage.meta(clock(watcherSentAt(s, now), now), clock(intake14DepartedAt(s, now), now))}</span>
  <span class="caption voice-length">${watcherMessage.length}</span>
  <audio class="voice-note" controls preload="metadata" src="${soundUrl('voice-0347')}" aria-label="${watcherMessage.player}" aria-describedby="voice-volume"></audio>
  <span class="caption" id="voice-volume">${deviceVolume}</span>
  <span class="voice-transcript"><strong>${watcherMessage.transcript}</strong> · <q>${watcherMessage.text}</q></span></figcaption></figure>`;
}
function finalBlock(s: State, now: number) {
  const dep = departureAt(s, now);
  return `<section class="cliffhanger" id="cliffhanger" tabindex="-1" aria-labelledby="final-title">${watcherNote(s, now)}
  <div class="final"><h2 id="final-title">${stage3End.final}</h2>${now >= dep ? `<p>${stage3End.held(clock(dep, now))}</p>` : ''}</div></section>
  ${currentStage(s) === 3 ? `<div class="actions">${button(stage3End.open, 'begin', true)}</div>
  <p class="restart"><button type="button" class="link" data-action="replay">${stage3End.replay}</button></p>${restartLink()}` : ''}`;
}
function endPage(s: State, now: number) {
  const review = reviewAt(s)!, done = selfChecked(s), ellerysCheck = recordChecked(s);
  const [label, before] = recordCheck.reservation[declined(s) ? 'declined' : 'accepted'];
  const basis = ellerysCheck?.confirmed ? recordCheck.basisConfirmed(hhmm(ellerysCheck.at)) : recordCheck.basisVoicemail(hhmm(voicemailAt(s) ?? review));
  const move = stageMove(s, 3), noted = !move || departureNoted(s, 3);
  return `${eyebrow(recordCheck.reviewEyebrow)}<h1 tabindex="-1">${recordCheck.title(candidateId)}</h1>
  <p class="intro">${recordCheck.assigned}</p>
  <article class="coord open check-record" aria-labelledby="self-title"><div class="coord-head">${portrait('Candidate 0418', { size: 'md' })}
    <span class="coord-name"><strong id="self-title">Candidate ${recordCheck.candidate(escape(s.name))}</strong></span></div>
    <div class="coord-body"><dl ${strikeAttrs(`res-${review}`, s.played, 'fields reservation')}>
      <dt>${label}</dt><dd><del>${before}</del><span class="visually-hidden"> (removed)</span> <strong class="recorded-value">${recordCheck.underReview}</strong></dd>
      <dt>${recordCheck.selfContact}</dt><dd>${list(contactLines(s))}</dd>
      <dt>${recordCheck.basis}</dt><dd>${basis}</dd></dl></div></article>
  ${done ? `${checkOutcome(done, true)}<p class="caption">${recordedAsApplied}</p>${move ? departureCard(move, noted) : ''}${noted ? finalBlock(s, now) : ''}` : checkButtons()}`;
}

// ---- Stage -----------------------------------------------------------------------------------------------
export const stage3: Stage = {
  screens: stage3Screens,
  page(s, now) {
    if (s.screen !== 's3-records') open.clear();
    switch (s.screen) {
      case 's3-records': return recordsView(s, now);
      case 's3-record': return recordPage(s);
      case 's3-call': return callPage(s, now);
      case 's3-end': return endPage(s, now);
      default: return briefPage(s, now);
    }
  },
  activity,
  sidebar(s) {
    const current = ({ 's3-brief': 0, 's3-records': 1, 's3-record': 2, 's3-call': 2, 's3-end': 3 } as Record<string, number>)[s.screen] ?? 0;
    const progress = s.screen === 's3-records' ? { label: 'Records reviewed', done: auditedCount(s), total: recordCount } : null;
    return { title: 'Assignment 3', steps: ['Briefing', 'Records', 'Record check', 'Review'], current, progress, feedTitle: coordinatorLog };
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
      case 'check': ctx.send({ type: 'check', now: ctx.now(), confirmed: el.dataset.confirmed === 'true' }); document.querySelector<HTMLElement>('#checked')?.focus(); return true;
      case 'voicemail': ctx.send({ type: 'voicemail', now: ctx.now() }); document.querySelector<HTMLElement>('#call')?.focus(); return true;
      case 'continue-departure': ctx.send({ type: 'continue-departure', now: ctx.now() }); document.querySelector<HTMLElement>('#cliffhanger')?.focus(); return true;
      case 'replay': ctx.send({ type: 'replay', now: ctx.now() }); scrollTo(0, 0); return true;
      // Ellery's hives photo: opening it is recorded silently; the dialog opens as for any attachment (main.ts).
      case 'attachment': if (el.dataset.photo === 'hives' && !attended(ctx.state(), 'hives')) ctx.send({ type: 'attend', now: ctx.now(), what: 'hives' }, false); return false;
      default: return false;
    }
  },
  afterRender(ctx) {
    // Pressing Play is recorded once per attempt. The voicemail is the player's own choice: it plays whatever the game-sound setting.
    const audio = document.querySelector<HTMLAudioElement>('.voicemail audio');
    audio?.addEventListener('play', () => { if (!listened(ctx.state())) ctx.send({ type: 'listened', now: ctx.now() }, false); });
    // 0347's voice note: pressing Play is recorded silently (nothing logged).
    document.querySelector<HTMLAudioElement>('audio.voice-note')?.addEventListener('play', () => { if (!attended(ctx.state(), 'voice')) ctx.send({ type: 'attend', now: ctx.now(), what: 'voice' }, false); });
  },
};
