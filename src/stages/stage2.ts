// Stage 2 — Orientation: messages, the transport timetable, the allocation board and its sting. Wording in docs/stage-2.md.
import {
  applicants, ellery, elleryIndex, criterionNames, bedCount, bedName, briefing, locations, message, messagePage, senderNames, timetable, board as boardText,
  dependantsListed, additionalInfo, householdData, submittedPage, stage2Log, coordinatorLog, recordedAsApplied, candidateId, items, ui, recap, nextStage3,
  answerBack, notifiedLine,
} from '../content';
import { portrait } from '../portrait';
import { signatureSvg } from '../signature';
import {
  stage2Screens, criterion, offerOutcome, dayOneEndedAt, stageStartedAt, replies, intake14Placed, stayer, submitted, approved, notPlaced,
  applied, departureAt, delivered, retries, answered, moved, moveDueAt, departureAtStageStart, stageMove, departureNoted, intake14DepartedAt, currentStage, type Event, type State,
} from '../state';
import { button, greeting, attachment, shortDate, hhmm, localDay, restartLink, noticeSlot, you, plural, departureCard, clock } from '../ui';
import { viewing, animateMove } from '../ui/presence';
import { tracker } from '../ui/tracker';
import { tracked, updated } from '../ui/changes';
import { strikeAttrs } from '../ui/strike';
import { portrait as face } from '../portrait';
import type { Context, Stage } from './types';

const criterionName = (s: State) => criterionNames[criterion(s) ?? 0];
const accepted = (s: State) => offerOutcome(s) === true;
const eyebrow = (part: string) => `<div class="eyebrow">Assignment 2 <span>/</span> ${part}</div>`;
/** 05:40 local time on the day `days` after `ms`. */
const at0540 = (ms: number, days = 0) => { const d = new Date(localDay(ms, days)); d.setHours(5, 40, 0, 0); return d.getTime(); };

// ---- Activity feed ---------------------------------------------------------------------------------
/** Who the submission an approval approved left without a bed, by name: the latest submission before that approval
 * (so the log line stays the same in Stage 3 and after a reload). */
function leftOverNames(s: State, approval: Event) {
  const i = s.events.indexOf(approval);
  const sub = s.events.slice(0, i < 0 ? s.events.length : i).reverse().find((e): e is Extract<Event, { type: 'submitted' }> => e.type === 'submitted');
  return notPlaced(sub?.beds ?? []).map(n => applicants[n]);
}
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'stage': return e.stage === 2 ? [e.replay ? stage2Log.restarted : stage2Log.started] : null;
    case 'replied': return [stage2Log.replied(senderNames[e.from])];
    case 'viewed': return [stage2Log.viewed];
    case 'auto': case 'submitted': case 'answered': case 'retried': return [];
    case 'approved': return [`<strong>${stage2Log.approved}</strong>`, `<strong>${notifiedLine(leftOverNames(s, e))}</strong>`];
    case 'moved': return [`<strong>${ui.movedLog}</strong>`];
    case 'delivered': case 'placed': return [];
    default: return null;
  }
}

// ---- 1. Briefing ---------------------------------------------------------------------------------------
function briefPage(s: State, now: number) {
  const ok = accepted(s);
  return `${noticeSlot(s)}${eyebrow('Briefing')}<h1 tabindex="-1">${briefing.title}</h1>
  <section class="recap" aria-labelledby="recap-title"><h2 id="recap-title">${recap.first}</h2>
  <ul><li>${ok ? recap.noPlace : recap.returned}</li><li>${recap.departure(clock(departureAtStageStart(s, now), now))}</li></ul></section>
  <p class="greeting">${greeting(s, stageStartedAt(s) ?? now)}</p>
  <p class="lead">${ok ? briefing.accepted : briefing.declined}</p>
  <dl class="fields"><dt>Places</dt><dd>${briefing.places(ok)}</dd><dt>Beds to allocate</dt><dd>${bedCount}</dd><dt>Applicants</dt><dd>${applicants.length}</dd><dt>Criterion</dt><dd>${criterionName(s)} (your Item 05)</dd></dl>
  ${attachment('hall')}
  <h2>${briefing.todayTitle}</h2><ol class="today">${briefing.today.map(t => `<li>${t}</li>`).join('')}</ol>
  <div class="actions">${button('Begin →', 'next', true)}</div>`;
}

// ---- 2. Messages: each quotes the Item 03 record; the player's reply is noted ---------------------------------
const choiceItem = items.find(i => i.id === 'choice')!;
/** The Item 03 record, quoted: what the player selected struck through, then what was recorded fades in. */
function quotedRecord(s: State, sender: number) {
  const e = applied(s, 'choice');
  if (!e) return '';
  return `<blockquote class="quoted-record"><span class="quoted-label">${messagePage.record}</span>
  <span ${strikeAttrs(`quote-${sender}`, s.played)}><span class="quoted-line">Selected: <del>${choiceItem.options[e.selected]}</del><span class="visually-hidden"> (not recorded)</span></span>
  <span class="quoted-line"><ins class="recorded-value">Recorded: <strong>${choiceItem.options[e.value]}</strong></ins></span></span>${s.signature ? signatureSvg(s.signature, 'signature small') : ''}</blockquote>`;
}
function replySlot(s: State, sender: number) {
  const r = replies(s).find(x => x.from === sender);
  if (!r) return `<div class="actions wrap reply-actions">${button(messagePage.chose, 'reply', false, false, `data-sender="${sender}" data-chose="1"`)}${button(messagePage.didNot, 'reply', false, false, `data-sender="${sender}" data-chose="0"`)}</div>`;
  return `<p class="reply mine"><span class="reply-label">${messagePage.you}:</span> “${r.chose ? messagePage.chose : messagePage.didNot}.”</p>
  <p class="receipt">${ui.seen(hhmm(r.seenAt))}</p>
  <p class="reply" id="noted-${sender}" tabindex="-1"><span class="reply-label">${messagePage.recorded} · ${hhmm(r.at)}:</span> “${messagePage.reply}”</p>
  ${backLine(s, sender)}`;
}
/** The applicant's line back, or "{name} is typing…" until it arrives. */
function backLine(s: State, sender: number) {
  const r = replies(s).find(x => x.from === sender)!, back = answered(s, sender), who = senderNames[sender];
  return back ? `<p class="reply back" id="back-${sender}" tabindex="-1"><span class="reply-label">${who} · ${hhmm(back.at)}:</span> <q>“${answerBack(sender, r.chose)}”</q></p>`
    : `<p class="typing-line" id="typing-back-${sender}"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>${ui.typing(who)}</p>`;
}
/** Swap the typing line for the line back, leaving focus where it is. */
const showBack = (s: State, sender: number) => { const el = document.querySelector(`#typing-back-${sender}`); if (el) el.outerHTML = backLine(s, sender); };
/** Senders who have a reply from the player and are still typing their line back. */
const answering = (s: State) => replies(s).filter(r => !answered(s, r.from)).map(r => r.from);
/** Who writes (v2: only the Item 03 person still here). */
const order = (s: State) => [message(stayer(s))];
/** The next sender still to write, who is typing; null once they have written. */
const typingSender = (s: State) => order(s).find(m => !delivered(s, m.sender))?.sender ?? null;
/** A delivery report row: "{HH:MM} · {what happened}". */
const reportRow = (at: number, text: string) => `<li><time datetime="${new Date(at).toISOString()}">${hhmm(at)}</time> · ${text}</li>`;
const retriedRow = (at: number) => reportRow(at, `${messagePage.retriedRow} <strong>${messagePage.notConnected}</strong>`);
/** The Item 03 person who boarded Intake 14: their copy of the record was never delivered (v2 phase 6d: a delivery report).
 * Sent when Item 03 was applied; retried, and not connected, at the minute Intake 14 departed; then every Try again. Nothing types or logs. */
function goneThread(s: State) {
  const gone = intake14Placed(s), who = senderNames[gone];
  const sent = applied(s, 'choice')?.at ?? stageStartedAt(s) ?? Date.now();
  return `<article class="mail gone" aria-labelledby="mail-${gone}"><div class="mail-head">${portrait(who, { size: 'md' })}<span class="mail-from"><strong id="mail-${gone}">${who}</strong><span class="caption">${messagePage.goneIntake}</span></span></div>
    <div class="mail-body">${quotedRecord(s, gone)}<section class="delivery-report" aria-labelledby="report-title"><h2 class="report-title" id="report-title">${messagePage.notDelivered}</h2>
    <ol class="report-rows" id="report-rows">${reportRow(sent, messagePage.sentRow)}${retriedRow(intake14DepartedAt(s, sent))}${retries(s).map(e => retriedRow(e.at)).join('')}</ol>
    <div class="actions">${button(messagePage.tryAgain, 'retry', false, false, 'id="retry"')}</div></section></div></article>`;
}
function mailSlot(s: State, sender: number) {
  const m = order(s).find(x => x.sender === sender)!;
  const d = delivered(s, sender);
  const head = `<div class="mail-head">${portrait(m.from, { size: 'md' })}<span class="mail-from"><strong id="mail-${m.sender}">${m.from}</strong><span class="caption">${ui.notes.applicant}</span></span></div>`;
  if (!d) return typingSender(s) === sender ? `<article class="mail typing" aria-labelledby="mail-${m.sender}">${head}<p class="typing-line"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>${ui.typing(m.from)}</p></article>` : '';
  return `<article class="mail" aria-labelledby="mail-${m.sender}">${head}
    <div class="mail-body"><p class="said">${m.text}</p>${quotedRecord(s, m.sender)}<p class="receipt">${messagePage.sentDelivered(hhmm(intake14DepartedAt(s, d.at)), hhmm(d.at))}</p><div class="reply-slot" id="reply-${m.sender}">${replySlot(s, m.sender)}</div></div></article>`;
}
function messagesPage(s: State) {
  return `${noticeSlot(s)}${eyebrow('Messages')}<h1 tabindex="-1">${messagePage.title}</h1>
  <p class="intro">${messagePage.intro}</p>
  <div class="inbox" aria-live="polite">${order(s).map(m => `<div class="mail-slot" id="slot-${m.sender}">${mailSlot(s, m.sender)}</div>`).join('')}
  <div class="mail-slot">${goneThread(s)}</div></div>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}
/** Typing first: 1.6 s for the message, and 1.2 s for a line back. People type; the Service never does. */
const typingMs = [1600], answerMs = 1200;
let chatTimer = 0, answerTimer = 0;
/** Redraw each conversation that does not hold focus. */
function redrawInbox(s: State) {
  order(s).forEach(m => { const slot = document.querySelector(`#slot-${m.sender}`); if (slot && !slot.contains(document.activeElement)) slot.innerHTML = mailSlot(s, m.sender); });
}
function watchChat(ctx: Context) {
  clearTimeout(chatTimer);
  const s = ctx.state();
  const next = typingSender(s);
  if (s.screen !== 's2-messages' || next === null) return;
  const i = order(s).findIndex(m => m.sender === next);
  chatTimer = window.setTimeout(() => {
    ctx.send({ type: 'deliver', now: ctx.now(), from: next }, false);
    const now = ctx.state();
    if (now.screen !== 's2-messages') return;
    redrawInbox(now);
    ctx.strikes(document.querySelector('.inbox') ?? undefined);
    watchChat(ctx);
  }, typingMs[i] ?? typingMs[0]);
}
/** A line back arrives 1.2 s after the player's reply (at once after a reload that missed it). */
function watchAnswers(ctx: Context) {
  clearTimeout(answerTimer);
  const s = ctx.state();
  const from = answering(s)[0];
  if (s.screen !== 's2-messages' || from === undefined) return;
  const r = replies(s).find(x => x.from === from)!;
  answerTimer = window.setTimeout(() => {
    ctx.send({ type: 'answer-back', now: ctx.now(), from }, false);
    const now = ctx.state();
    if (now.screen !== 's2-messages') return;
    showBack(now, from);
    ctx.announce(messagePage.answered(senderNames[from]));
    watchAnswers(ctx);
  }, Math.max(0, r.at + answerMs - ctx.now()));
}
/** When the player first pointed at or focused a reply button, by sender: the applicant saw the reply from then. */
const replyStarted = new Map<number, number>();

/** Try again: how long it shows Sending… before the new row. */
export const retryMs = 2000;
let sending = false, retryTimer = 0;
/** Briefly outline the beds that "Choose a bed" points at, so the press is visible when they are already in view. */
let beckonTimer = 0;
function beckon(selector: string) {
  clearTimeout(beckonTimer);
  document.querySelectorAll('.bed.beckon').forEach(x => x.classList.remove('beckon'));
  document.querySelectorAll(selector).forEach(x => x.classList.add('beckon'));
  beckonTimer = window.setTimeout(() => document.querySelectorAll('.bed.beckon').forEach(x => x.classList.remove('beckon')), 1600);
}

// ---- 3. Timetable ------------------------------------------------------------------------------------
function timetablePage(s: State, now: number) {
  const start = stageStartedAt(s) ?? now;
  const day = (ms: number) => new Date(ms).toDateString() === new Date(now).toDateString() ? `${timetable.today}, ${hhmm(ms)}` : `${shortDate(ms)}, ${hhmm(ms)}`;
  const intake13 = `${shortDate(at0540(dayOneEndedAt(s) ?? start, -7))}, 05:40`;
  const rows: [string, string, string, string, string, string][] = [
    ['13', timetable.assembly, intake13, '30', 'Departed', timetable.fragment],
    ['14', timetable.hall, day(intake14DepartedAt(s, now)), '30', 'Departed · 30 boarded', ''],
    ['15', timetable.hall, `<strong>${day(departureAt(s, now))}</strong>`, '30', 'Boarding list pending allocation', ''],
    ['16', timetable.tbc, timetable.tbc, '30', 'Applications open', ''],
  ];
  return `${noticeSlot(s)}${eyebrow('Timetable')}<h1 tabindex="-1">${timetable.title}</h1>
  <p class="lead">${timetable.intro}</p>
  ${attachment('coach')}
  <div class="table-wrap"><table class="timetable"><caption>${timetable.caption}</caption>
  <thead><tr><th scope="col">Intake</th><th scope="col">Assembly</th><th scope="col">Departure</th><th scope="col">Seats</th><th scope="col">Status</th><th scope="col" class="manifest" hidden>${timetable.hiddenHeading}</th></tr></thead>
  <tbody>${rows.map(([n, a, d, seats, status, ref]) => `<tr class="${n === '15' ? 'mark' : ''}"><th scope="row">Intake ${n}</th><td>${a}</td><td>${d}</td><td>${seats}</td><td>${status}</td><td class="manifest" hidden>${ref}</td></tr>`).join('')}</tbody></table></div>
  <p class="caption">${timetable.note}</p>
  <p class="caption">${timetable.boards}</p>
  <div class="actions">${button('Continue to allocation →', 'next', true)}</div>`;
}

// ---- 4. The allocation board ----------------------------------------------------------------------------
/** The applicant picked up for placing (this page view only). */
let selected: number | null = null;
const placedCount = (s: State) => s.board.filter(x => x !== null).length;

/** The selected applicant's record: a tray pinned to the bottom of the screen, so the beds stay in view. */
function record(s: State) {
  if (selected === null) return `<p class="caption">${boardText.noRecord}</p>`;
  const who = applicants[selected];
  const info = additionalInfo(who);
  return `${selected === elleryIndex ? `<div class="record-meta">${viewing(s, 'record')}</div>` : ''}<div class="record-head"><span class="person">${portrait(who)}<strong>${who}${selected === elleryIndex ? ' · Candidate 0291' : ''}</strong></span>
    <span class="record-actions">${button(boardText.toBeds, 'to-beds')}<button type="button" class="link" data-action="deselect">${boardText.deselect}</button></span></div>
    <dl class="fields record-fields"><dt>Rank under your criterion</dt><dd>${selected + 1} of ${applicants.length}</dd>
    <dt>Dependants listed</dt><dd>${dependantsListed[selected]}</dd>
    <dt>${householdData.label}</dt><dd>${householdData.value}</dd>
    <dt>Additional information</dt><dd class="additional">${info ?? '—'}</dd></dl>`;
}

function boardRegion(s: State, now = Date.now()) {
  const onBoard = new Set(s.board);
  const pool = applicants.map((_, i) => i).filter(i => !onBoard.has(i));
  const move = moved(s);
  // After 0347's move: the bed shows the change, and Ellery's card says who moved it.
  const movedCard = (i: number) => move && i === elleryIndex ? `<span class="moved-by">${ui.movedBy}</span>` : '';
  const card = (i: number) => `<li><button type="button" class="card${move && i === elleryIndex && now - move.at < 3000 ? ' fresh' : ''}" data-action="card" data-card="${i}" draggable="true" aria-pressed="${selected === i}">${portrait(applicants[i])}<span class="card-text"><span class="card-name">${applicants[i]}</span>${additionalInfo(applicants[i]) ? `<span class="tag">${boardText.note}</span>` : ''}${movedCard(i)}</span></button></li>`;
  const empty = (b: number) => move && move.bed === b
    ? `${tracked(ellery, boardText.empty, move.at, now)}${updated(move.at, now)}` : `<span class="bed-empty">${boardText.empty}</span>`;
  const bed = (occ: number | null, b: number) => `<li><button type="button" class="bed${occ === null ? ' empty' : ''}" data-action="bed" data-bed="${b}" ${occ === null ? '' : `draggable="true" data-card="${occ}"`}>
    <span class="bed-no">${bedName(b)}</span>${occ === null ? empty(b) : `<span class="bed-who">${portrait(applicants[occ])}<span>${applicants[occ]}</span></span>`}</button></li>`;
  return `<div class="board${selected === null ? '' : ' selecting'}">
  <section class="pool" data-drop="pool" aria-labelledby="pool-title"><h2 id="pool-title">${boardText.pool} (${pool.length})</h2>
    ${pool.length ? `<ul class="cards">${pool.map(card).join('')}</ul>` : '<p class="caption">Everyone has a bed.</p>'}</section>
  <section class="beds" id="beds" aria-labelledby="beds-title"><h2 id="beds-title">${boardText.beds}</h2>
    <ol class="bed-grid">${s.board.map(bed).join('')}
    <li><div class="bed reserved"><span class="bed-no">${bedName(bedCount)}</span><span class="bed-empty">${accepted(s) ? boardText.reserved(you(s)) : boardText.held}</span></div></li></ol></section>
  <section class="record${selected === null ? '' : ' active'}" aria-labelledby="record-title"><h2 id="record-title">Record</h2>${record(s)}</section></div>`;
}

function boardPage(s: State) {
  return `${noticeSlot(s)}${eyebrow('Allocation')}<h1 tabindex="-1">${boardText.title}</h1>
  ${attachment('corridor')}
  <p class="intro">${boardText.intro(criterionName(s))}</p>
  <div class="board-meta" id="board-meta">${boardViewing(s)}</div>
  <div class="actions wrap board-tools">${button(boardText.auto(criterionName(s)), 'auto', false, false, 'aria-describedby="auto-note"')}${button(boardText.clear, 'clear-board')}<span class="caption" id="auto-note">${boardText.autoNote}</span></div>
  <div id="board-region">${boardRegion(s)}</div>
  <div class="actions">${button(boardText.submit, 'submit', true)}</div><p class="caption">${boardText.submitNote}</p>`;
}

/** 0347 views the board only from the moment R. Ellery is put in a bed until the move. */
const boardViewing = (s: State) => s.board.includes(elleryIndex) && !moved(s) ? viewing(s, 'board') : '';
function refreshBoard(ctx: Context, focus?: string) {
  const s = ctx.state();
  const r = document.querySelector('#board-region');
  if (r) r.innerHTML = boardRegion(s);
  const p = document.querySelector('#progress');
  if (p) p.innerHTML = progressHtml(s);
  const m = document.querySelector('#board-meta');
  if (m) m.innerHTML = boardViewing(s);
  const row = document.querySelector('#status-progress');
  if (row) row.textContent = `${placedCount(s)} / ${bedCount}`;
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

function place(ctx: Context, applicant: number, bed: number | null) {
  const before = ctx.state().board;
  const displaced = bed === null ? null : before[bed];
  ctx.send({ type: 'place', applicant, bed, now: ctx.now() }, false);
  selected = null;
  watchMove(ctx);
  const who = applicants[applicant];
  ctx.announce(bed === null ? `${who} returned to Unallocated.`
    : `${who} placed in ${bedName(bed)}.${displaced !== null && displaced !== applicant ? ` ${applicants[displaced]} returned to Unallocated.` : ''}`);
}

/** Coordinator 0347 moves R. Ellery back to Unallocated 4 s after the player places them, once per attempt, even across a reload. */
let moveTimer = 0;
function watchMove(ctx: Context) {
  clearTimeout(moveTimer);
  const due = moveDueAt(ctx.state());
  if (due === null) return;
  moveTimer = window.setTimeout(() => {
    const from = document.querySelector(`[data-bed="${ctx.state().board.indexOf(elleryIndex)}"]`)?.getBoundingClientRect() ?? null;
    if (selected === elleryIndex) selected = null;
    ctx.send({ type: 'move-back', now: ctx.now() }, false);
    if (!moved(ctx.state())) return;
    refreshBoard(ctx);
    animateMove(from, document.querySelector<HTMLElement>(`.pool [data-card="${elleryIndex}"]`), () => undefined);
  }, Math.max(0, due - ctx.now()));
}

function select(ctx: Context, i: number) {
  selected = i;
  ctx.send({ type: 'view', now: ctx.now(), applicant: i }, false);
}

// ---- 5. Submitted: the allocation exactly as the player left it, for them to approve (the sting) ----------------------
function recordedTable(beds: (number | null)[]) {
  const row = (x: number | null, b: number) => `<tr><th scope="row">${bedName(b)}</th><td>${x === null ? `<span class="muted">${boardText.empty}</span>` : applicants[x]}</td></tr>`;
  return `<div class="table-wrap"><table class="allocated-beds"><caption>${submittedPage.caption}</caption>
  <thead><tr><th scope="col">Bed</th><th scope="col">${submittedPage.recorded}</th></tr></thead>
  <tbody>${beds.map(row).join('')}</tbody></table></div>`;
}
/** Everyone without a bed, by face. Approving outlines them: outlined means out. */
function notPlacedList(s: State) {
  const left = notPlaced(submitted(s)!.beds), ok = stageEventsApproved(s);
  return `<section class="not-placed" aria-labelledby="not-placed-title"><h2 id="not-placed-title">${submittedPage.notPlaced(left.length)}</h2>
  <ul class="people">${left.map(i => `<li class="person-row">${face(applicants[i], { size: 'md', out: !!ok })}<span><strong>${applicants[i]}</strong>${ok ? `<span class="caption">${submittedPage.notified(hhmm(ok.at))}</span>` : ''}</span></li>`).join('')}</ul>
  ${ok ? '' : `<p class="caption">${submittedPage.approvingNote}</p>`}</section>`;
}
const stageEventsApproved = (s: State) => approved(s) ? [...s.events].reverse().find(e => e.type === 'approved') : undefined;
function afterApproval(s: State) {
  const ok = stageEventsApproved(s)!;
  const move = stageMove(s, 2);
  const noted = !move || departureNoted(s, 2);
  return `<p class="notice" id="approved-notice" tabindex="-1"><strong>${submittedPage.approved(hhmm(ok.at))}</strong></p>
  ${move ? departureCard(move.from, move.to, noted) : ''}${noted ? `<section class="cliffhanger" id="cliffhanger" tabindex="-1" aria-labelledby="next-title"><h2 id="next-title" class="visually-hidden">What happens next</h2>
  <p class="lead">${accepted(s) ? submittedPage.accepted : submittedPage.declined}</p>
</section>
  ${currentStage(s) === 2 ? `<section class="shift" id="shift" aria-labelledby="shift-title"><h2 id="shift-title">${nextStage3.title}</h2>
  <p><strong>${nextStage3.what}</strong></p>
  <div class="actions">${button(nextStage3.begin, 'begin', true)}</div></section>` : ''}` : ''}`;
}
/** The links at the foot of the page once the approval has been passed: replay, and a new application. They stay below the bed table. */
function afterLinks(s: State) {
  const move = stageMove(s, 2);
  return !move || departureNoted(s, 2) ? `<p class="restart"><button type="button" class="link" data-action="replay">${submittedPage.replay}</button></p>${restartLink()}` : '';
}
function endPage(s: State) {
  const sub = submitted(s)!, ok = stageEventsApproved(s);
  return `${eyebrow('Submitted')}<h1 tabindex="-1">${submittedPage.title}</h1>
  <dl class="fields"><dt>Intake</dt><dd>15</dd><dt>Submitted</dt><dd>${hhmm(sub.at)} · Coordinator ${candidateId}</dd><dt>Approval</dt><dd id="approval">${ok ? `<strong>${submittedPage.approved(hhmm(ok.at))}</strong>` : submittedPage.awaiting}</dd></dl>
  ${tracker(sub.at, !!ok, submittedPage.reviewer(you(s)), s.signature, 'approve')}
  <p class="lead"><strong>${submittedPage.recordedAs}</strong></p>
  ${notPlacedList(s)}
  <p class="caption">${recordedAsApplied}</p>
  ${ok ? afterApproval(s) : `<div class="actions">${button(submittedPage.approve, 'approve', true, false, 'aria-describedby="approve-note"')}</div><p class="caption" id="approve-note">${submittedPage.approveNote}</p>`}
  ${recordedTable(sub.beds)}
  ${ok ? afterLinks(s) : ''}`;
}

// ---- Stage -----------------------------------------------------------------------------------------------
const submittedCount = (s: State) => submitted(s)?.beds.filter(x => x !== null).length ?? 0;
const progressHtml = (s: State) => {
  const done = s.screen === 's2-end' ? submittedCount(s) : placedCount(s);
  return `<span>Beds allocated</span><strong>${done} / ${bedCount}</strong><progress max="${bedCount}" value="${done}" aria-label="Beds allocated"></progress>`;
};

export const stage2: Stage = {
  screens: stage2Screens,
  page(s, now) {
    if (s.screen !== 's2-board') selected = null;
    clearTimeout(retryTimer); sending = false;
    switch (s.screen) {
      case 's2-messages': return messagesPage(s);
      case 's2-timetable': return timetablePage(s, now);
      case 's2-board': return boardPage(s);
      case 's2-end': return endPage(s);
      default: return briefPage(s, now);
    }
  },
  activity,
  sidebar(s) {
    const current = Math.min(3, stage2Screens.indexOf(s.screen as typeof stage2Screens[number]));
    return { title: 'Assignment 2', steps: ['Briefing', 'Messages', 'Timetable', 'Allocation'], current: Math.max(0, current),
      progress: s.screen === 's2-board' || s.screen === 's2-end' ? { label: 'Beds allocated', done: s.screen === 's2-end' ? submittedCount(s) : placedCount(s), total: bedCount } : null,
      feedTitle: coordinatorLog };
  },
  click(action, el, ctx) {
    const s = ctx.state();
    switch (action) {
      case 'next': {
        // Nobody skips the messages: Continue while someone is typing delivers what they were typing; the next press continues.
        if (s.screen !== 's2-messages') return false;
        if (typingSender(s) !== null) {
          clearTimeout(chatTimer);
          for (const m of order(s)) if (!delivered(ctx.state(), m.sender)) ctx.send({ type: 'deliver', now: ctx.now(), from: m.sender }, false);
          const now = ctx.state();
          order(now).forEach(m => { const slot = document.querySelector(`#slot-${m.sender}`); if (slot) slot.innerHTML = mailSlot(now, m.sender); });
          ctx.strikes(document.querySelector('.inbox') ?? undefined);
          const first = document.querySelector<HTMLElement>('.inbox .mail');
          first?.setAttribute('tabindex', '-1'); first?.focus();
          ctx.announce(messagePage.arrived);
          return true;
        }
        const pending = answering(s);
        if (!pending.length) return false;
        clearTimeout(answerTimer);
        for (const from of pending) {
          ctx.send({ type: 'answer-back', now: ctx.now(), from }, false);
          showBack(ctx.state(), from);
        }
        document.querySelector<HTMLElement>(`#back-${pending[0]}`)?.focus();
        ctx.announce(pending.map(f => messagePage.answered(senderNames[f])).join(' '));
        return true;
      }
      case 'card': {
        const i = Number(el.dataset.card);
        if (selected === i) { selected = null; ctx.announce('Selection cleared.'); }
        else { select(ctx, i); ctx.announce(`${applicants[i]} selected. Choose a bed.`); }
        refreshBoard(ctx, `.pool [data-card="${i}"]`);
        return true;
      }
      case 'bed': {
        const b = Number(el.dataset.bed), occ = s.board[b];
        if (selected !== null) { place(ctx, selected, b); }
        else if (occ !== null) { ctx.send({ type: 'place', applicant: occ, bed: null, now: ctx.now() }, false); watchMove(ctx); select(ctx, occ); ctx.announce(`${applicants[occ]} picked up from ${bedName(b)}. Choose a bed.`); }
        else ctx.announce('Select an applicant first.');
        refreshBoard(ctx, `[data-bed="${b}"]`);
        return true;
      }
      case 'to-beds': {
        const empty = s.board.indexOf(null);
        const target = document.querySelector<HTMLElement>(`[data-bed="${empty < 0 ? 0 : empty}"]`);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: 'center' });
        beckon(empty < 0 ? '.bed[data-bed]' : '.bed.empty[data-bed]');
        return true;
      }
      case 'retry': {
        // Sending… for about two seconds, then one more row. Focus stays on the button; the new row is announced.
        if (sending) return true;
        const b = el as HTMLButtonElement;
        sending = true; b.textContent = messagePage.sending; b.setAttribute('aria-disabled', 'true');
        clearTimeout(retryTimer);
        retryTimer = window.setTimeout(() => {
          sending = false;
          const before = retries(ctx.state()).length, at = ctx.now();
          ctx.send({ type: 'retry', now: at }, false);
          const now = ctx.state();
          if (now.screen !== 's2-messages') return;
          if (retries(now).length > before) document.querySelector('#report-rows')?.insertAdjacentHTML('beforeend', retriedRow(at));
          const btn = document.querySelector<HTMLButtonElement>('#retry');
          if (btn) { btn.textContent = messagePage.tryAgain; btn.removeAttribute('aria-disabled'); }
          ctx.announce(messagePage.retried(hhmm(at)));
        }, retryMs);
        return true;
      }
      case 'deselect': {
        const was = selected;
        selected = null; ctx.announce('Selection cleared.');
        refreshBoard(ctx, was === null ? undefined : `.pool [data-card="${was}"]`);
        return true;
      }
      case 'reply': {
        const sender = Number(el.dataset.sender);
        ctx.send({ type: 'reply', now: ctx.now(), from: sender, chose: el.dataset.chose === '1', seenAt: replyStarted.get(sender) }, false);
        const slot = document.querySelector(`#reply-${sender}`);
        if (slot) slot.innerHTML = replySlot(ctx.state(), sender);
        document.querySelector<HTMLElement>(`#noted-${sender}`)?.focus();
        watchAnswers(ctx);
        return true;
      }
      case 'approve': {
        ctx.send({ type: 'approve', now: ctx.now() });
        document.querySelector<HTMLElement>('#approved-notice')?.focus();
        return true;
      }
      case 'auto': selected = null; ctx.send({ type: 'auto', now: ctx.now() }, false); ctx.announce(`${plural(bedCount, 'bed')} allocated by criterion. ${ellery} is unallocated.`); refreshBoard(ctx, '[data-action="auto"]'); return true;
      case 'clear-board': selected = null; ctx.send({ type: 'clear-board', now: ctx.now() }, false); ctx.announce('Board cleared.'); refreshBoard(ctx, '[data-action="clear-board"]'); return true;
      case 'submit': selected = null; ctx.send({ type: 'submit', now: ctx.now() }); scrollTo(0, 0); return true;
      case 'replay': ctx.send({ type: 'replay', now: ctx.now() }); scrollTo(0, 0); return true;
      default: return false;
    }
  },
  afterRender(ctx) { watchChat(ctx); watchAnswers(ctx); watchMove(ctx); },
};

/** Listeners that live for the page: drag-and-drop on the board. */
export function bindStage2(app: HTMLElement, ctx: Context) {
  const target = (t: EventTarget | null) => (t as HTMLElement | null)?.closest?.<HTMLElement>('[data-bed], [data-drop="pool"]') ?? null;
  const clearOver = () => app.querySelectorAll('.over').forEach(x => x.classList.remove('over'));
  app.addEventListener('dragstart', e => {
    const el = (e.target as HTMLElement).closest?.<HTMLElement>('[data-card]');
    if (!el || ctx.state().screen !== 's2-board' || !e.dataTransfer) return;
    e.dataTransfer.setData('text/plain', el.dataset.card!);
    e.dataTransfer.effectAllowed = 'move';
  });
  app.addEventListener('dragover', e => {
    const t = target(e.target);
    if (!t || ctx.state().screen !== 's2-board') return;
    e.preventDefault();
    if (!t.classList.contains('over')) { clearOver(); t.classList.add('over'); }
  });
  app.addEventListener('dragend', clearOver);
  // The applicant sees the reply from the moment the player starts on it.
  const started = (e: UIEvent) => { const b = (e.target as HTMLElement).closest?.<HTMLElement>('[data-action="reply"]'); if (b && !replyStarted.has(Number(b.dataset.sender))) replyStarted.set(Number(b.dataset.sender), ctx.now()); };
  app.addEventListener('pointerover', started);
  app.addEventListener('focusin', started);
  app.addEventListener('drop', e => {
    const t = target(e.target);
    clearOver();
    if (!t || ctx.state().screen !== 's2-board') return;
    e.preventDefault();
    const raw = e.dataTransfer?.getData('text/plain') ?? '';
    const i = Number(raw);
    if (raw === '' || !Number.isInteger(i)) return;
    place(ctx, i, t.dataset.bed !== undefined ? Number(t.dataset.bed) : null);
    refreshBoard(ctx);
  });
}

