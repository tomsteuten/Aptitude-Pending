// Stage 2 — Orientation: messages, the transport timetable, the allocation board and its sting. Wording in docs/stage-2.md.
import {
  applicants, ellery, elleryIndex, criterionNames, bedCount, bedName, briefing, locations, messages, messagePage, senderNames, timetable, board as boardText,
  dependantsListed, additionalInfo, submittedPage, stage2Log, coordinatorLog, recordedAsApplied, candidateId, items, ui, watcher, recap, nextStage3,
} from '../content';
import { portrait } from '../portrait';
import { signatureSvg } from '../signature';
import {
  stage2Screens, stageEvents, criterion, offerOutcome, dayOneEndedAt, stageStartedAt, replies, intake14Placed, submitted, approved, acknowledged, approvalDelay,
  autoBoard, applied, departureAt, delivered, moved, moveDueAt, reviewDelay, departureAtStageStart, stageMove, departureNoted, intake14DepartedAt, currentStage, type Event, type State,
} from '../state';
import { button, greeting, attachment, shortDate, hhmm, localDay, approvedBy, restartLink, noticeSlot, you, plural, departureCard, clock } from '../ui';
import { viewing, animateMove } from '../ui/presence';
import { tracker, skeleton } from '../ui/tracker';
import { tracked, updated, versionHistory, banner, type Version } from '../ui/changes';
import { strikeAttrs } from '../ui/strike';
import { openDialog } from '../ui/dialog';
import type { Context, Stage } from './types';

const criterionName = (s: State) => criterionNames[criterion(s) ?? 0];
const accepted = (s: State) => offerOutcome(s) === true;
const eyebrow = (part: string) => `<div class="eyebrow">Assignment 2 <span>/</span> ${part}</div>`;
/** 05:40 local time on the day `days` after `ms`. */
const at0540 = (ms: number, days = 0) => { const d = new Date(localDay(ms, days)); d.setHours(5, 40, 0, 0); return d.getTime(); };

// ---- Activity feed ---------------------------------------------------------------------------------
function activity(e: Event): string[] | null {
  switch (e.type) {
    case 'stage': return e.stage === 2 ? [e.replay ? stage2Log.restarted : stage2Log.started] : null;
    case 'replied': return [stage2Log.replied(senderNames[e.from])];
    case 'viewed': return [stage2Log.viewed];
    case 'auto': case 'submitted': return [];
    case 'approved': return [`<strong>${stage2Log.approved}</strong>`, `<strong>${submittedPage.left}</strong>`];
    case 'acknowledged': return [stage2Log.acknowledged];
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
  <span ${strikeAttrs(`quote-${sender}`, s.played)}>Selected: <del>${choiceItem.options[e.selected]}</del><span class="visually-hidden"> (not recorded)</span> · <ins class="recorded-value">Recorded: <strong>${choiceItem.options[e.value]}</strong></ins></span>${s.signature ? signatureSvg(s.signature, 'signature small') : ''}</blockquote>`;
}
function replySlot(s: State, sender: number) {
  const r = replies(s).find(x => x.from === sender);
  if (!r) return `<div class="actions wrap reply-actions">${button(messagePage.chose, 'reply', false, false, `data-sender="${sender}" data-chose="1"`)}${button(messagePage.didNot, 'reply', false, false, `data-sender="${sender}" data-chose="0"`)}</div>`;
  return `<p class="reply mine"><span class="reply-label">${messagePage.you}:</span> “${r.chose ? messagePage.chose : messagePage.didNot}.”</p>
  <p class="receipt">${ui.seen(hhmm(r.seenAt))}</p>
  <p class="reply" id="noted-${sender}" tabindex="-1"><span class="reply-label">${messagePage.recorded} · ${hhmm(r.at)}:</span> “${messagePage.reply}”</p>`;
}
/** Senders in the order they write (whoever was recorded as placed in Intake 14 first). */
const order = (s: State) => messages(intake14Placed(s));
/** The next sender still to write, who is typing; null when both have written. */
const typingSender = (s: State) => order(s).find(m => !delivered(s, m.sender))?.sender ?? null;
function mailSlot(s: State, sender: number) {
  const m = order(s).find(x => x.sender === sender)!;
  const d = delivered(s, sender);
  const head = `<div class="mail-head">${portrait(m.from, { size: 'md' })}<span class="mail-from"><strong id="mail-${m.sender}">${m.from}</strong><span class="caption">${ui.notes.applicant}</span></span></div>`;
  if (!d) return typingSender(s) === sender ? `<article class="mail typing" aria-labelledby="mail-${m.sender}">${head}<p class="typing-line"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>${ui.typing(m.from)}</p></article>` : '';
  return `<article class="mail" aria-labelledby="mail-${m.sender}">${head}
    <div class="mail-body"><p class="said">${m.text}</p>${quotedRecord(s, m.sender)}<p class="receipt">${ui.seen(hhmm(d.at))}</p><div class="reply-slot" id="reply-${m.sender}">${replySlot(s, m.sender)}</div></div></article>`;
}
function messagesPage(s: State) {
  return `${noticeSlot(s)}${eyebrow('Messages')}<h1 tabindex="-1">${messagePage.title}</h1>
  <p class="intro">${messagePage.intro}</p>
  <div class="inbox" aria-live="polite">${order(s).map(m => `<div class="mail-slot" id="slot-${m.sender}">${mailSlot(s, m.sender)}</div>`).join('')}</div>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}
/** Typing first: 1.6 s for the first sender, 1.2 s for the second. People type; the Service never does. */
const typingMs = [1600, 1200];
let chatTimer = 0;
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
    order(now).forEach(m => { const slot = document.querySelector(`#slot-${m.sender}`); if (slot && !slot.contains(document.activeElement)) slot.innerHTML = mailSlot(now, m.sender); });
    ctx.strikes(document.querySelector('.inbox') ?? undefined);
    watchChat(ctx);
  }, typingMs[i] ?? typingMs[1]);
}
/** When the player first pointed at or focused a reply button, by sender: the applicant saw the reply from then. */
const replyStarted = new Map<number, number>();

// ---- 3. Timetable ------------------------------------------------------------------------------------
function timetablePage(s: State, now: number) {
  const start = stageStartedAt(s) ?? now;
  const day = (ms: number) => new Date(ms).toDateString() === new Date(now).toDateString() ? `${timetable.today}, ${hhmm(ms)}` : `${shortDate(ms)}, ${hhmm(ms)}`;
  const intake13 = `${shortDate(at0540(dayOneEndedAt(s) ?? start, -7))}, 05:40`;
  const rows: [string, string, string, string, string, string][] = [
    ['13', timetable.assembly, intake13, '30', 'Departed', timetable.fragment],
    ['14', timetable.hall, day(intake14DepartedAt(s, now)), '30', 'Departed · 29 boarded', ''],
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
  const info = additionalInfo(who, intake14Placed(s));
  return `${selected === elleryIndex ? `<div class="record-meta">${viewing(s, 'record')}</div>` : ''}<div class="record-head"><span class="person">${portrait(who)}<strong>${who}${selected === elleryIndex ? ' · Candidate 0291' : ''}</strong></span>
    <span class="record-actions">${button(boardText.toBeds, 'to-beds')}<button type="button" class="link" data-action="deselect">${boardText.deselect}</button></span></div>
    <dl class="fields record-fields"><dt>Rank under your criterion</dt><dd>${selected + 1} of ${applicants.length}</dd>
    <dt>Dependants listed</dt><dd>${dependantsListed[selected]}</dd>
    <dt>Additional information</dt><dd class="additional">${info ?? '—'}</dd></dl>`;
}

function boardRegion(s: State, now = Date.now()) {
  const onBoard = new Set(s.board);
  const pool = applicants.map((_, i) => i).filter(i => !onBoard.has(i));
  const placed = intake14Placed(s);
  const move = moved(s);
  // After 0347's move: the bed shows the change, and Ellery's card says who moved it.
  const movedCard = (i: number) => move && i === elleryIndex ? `<span class="moved-by">${ui.movedBy}</span>` : '';
  const card = (i: number) => `<li><button type="button" class="card${move && i === elleryIndex && now - move.at < 3000 ? ' fresh' : ''}" data-action="card" data-card="${i}" draggable="true" aria-pressed="${selected === i}">${portrait(applicants[i])}<span class="card-text"><span class="card-name">${applicants[i]}</span>${additionalInfo(applicants[i], placed) ? `<span class="tag">${boardText.note}</span>` : ''}${movedCard(i)}</span></button></li>`;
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
  <p class="intro">${boardText.intro}</p>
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

// ---- 5. Submitted: the player's allocation beside the recorded one (the sting) -----------------------------
function comparison(s: State) {
  const sub = submitted(s)!;
  const mine = sub.beds, recorded = autoBoard();
  const differ = mine.filter((x, b) => x !== recorded[b]).length;
  const leftOver = applicants.map((_, i) => i).filter(i => !mine.includes(i));
  // Who changed what: the player's own placements that were overruled, apart from beds they left empty.
  const elleryBed = mine.indexOf(elleryIndex);
  const overruled = mine.filter((x, b) => x !== null && x !== elleryIndex && x !== recorded[b]).length;
  const filled = mine.filter(x => x === null).length;
  const row = (b: number) => {
    const empty = mine[b] === null, changed = mine[b] !== recorded[b];
    const yours = empty ? `<span class="muted">${boardText.empty}</span>` : applicants[mine[b]!];
    const tag = empty ? `<span class="tag filled">${submittedPage.filled}</span>` : changed ? `<span class="tag">${submittedPage.changed}</span>` : '';
    return `<tr class="${changed && !empty ? 'differs' : ''}"><th scope="row">${bedName(b)}</th><td>${changed && !empty ? `<del>${yours}</del><span class="visually-hidden"> (not recorded)</span>` : yours}</td>
    <td><span class="recorded-value">${applicants[recorded[b]]}${tag ? ` ${tag}` : ''}</span></td></tr>`;
  };
  return `${differ ? banner(ui.tracker.auto) : ''}<p class="lead" id="differ">${submittedPage.differ(elleryBed < 0 ? null : bedName(elleryBed), overruled, filled)}</p>
  ${versionHistory(versions(s), [ui.you, watcher, 'auto'])}
  <div class="table-wrap"><table ${strikeAttrs(`alloc-${sub.at}`, s.played, 'compare')}><caption>${submittedPage.caption}</caption>
  <thead><tr><th scope="col">Bed</th><th scope="col">${submittedPage.yours}</th><th scope="col">${submittedPage.recorded}</th></tr></thead>
  <tbody>${mine.map((_, b) => row(b)).join('')}
  <tr class="left-over"><th scope="row">${submittedPage.notPlaced}</th><td>${leftOver.length ? leftOver.map(i => applicants[i]).join(', ') : '—'}</td>
  <td><span class="recorded-value person">${portrait(ellery, { out: true })}<span>${ellery}</span></span></td></tr></tbody></table></div>
  <p>${submittedPage.left}</p>
  <p class="caption">${recordedAsApplied}</p>${approvedBy(s)}`;
}
/** The allocation's versions: the player's, 0347's review, and the approval in the player's own number. */
function versions(s: State): Version[] {
  const sub = submitted(s)!;
  const ok = stageEvents(s).find(e => e.type === 'approved')?.at ?? sub.at + approvalDelay;
  return [{ who: ui.you, what: ui.tracker.steps[0], at: sub.at }, { who: `Coordinator ${watcher}`, what: 'Reviewed', at: sub.at + reviewDelay }, { who: ui.tracker.auto, what: ui.tracker.steps[2], at: ok }];
}
/** "View changes": each changed bed, the player's choice struck through beside the recorded one, and the version history. */
function changesView(s: State) {
  const mine = submitted(s)!.beds, recorded = autoBoard();
  const rows = mine.map((x, b) => ({ b, x })).filter(({ x, b }) => x !== recorded[b]);
  return `<p>${ui.banner(ui.tracker.auto)}</p><ul class="change-list">${rows.map(({ x, b }) => `<li><span class="bed-no">${bedName(b)}</span> <del>${x === null ? boardText.empty : applicants[x]}<span class="visually-hidden"> (not recorded)</span></del> → <ins>${applicants[recorded[b]]}</ins></li>`).join('')}</ul>
  ${versionHistory(versions(s), [ui.you, watcher, 'auto']).replace('<details class="versions">', '<details class="versions" open>')}`;
}
function acknowledgement(s: State) {
  const ack = acknowledged(s);
  if (!ack) return `<div class="actions">${button(submittedPage.acknowledge, 'acknowledge', true)}</div>`;
  const move = stageMove(s, 2);
  const noted = !move || departureNoted(s, 2);
  return `<p class="notice" id="acknowledged" tabindex="-1"><strong>${submittedPage.acknowledged(hhmm(ack.at))}</strong></p>
  ${move ? departureCard(move.from, move.to, noted) : ''}${noted ? `<section class="cliffhanger" id="cliffhanger" tabindex="-1" aria-labelledby="next-title"><h2 id="next-title" class="visually-hidden">What happens next</h2>
  <p class="lead">${accepted(s) ? submittedPage.accepted : submittedPage.declined}</p>
</section>
  ${currentStage(s) === 2 ? `<section class="shift" id="shift" aria-labelledby="shift-title"><h2 id="shift-title">${nextStage3.title}</h2>
  <p><strong>${nextStage3.what}</strong></p>
  <div class="actions">${button(nextStage3.begin, 'begin', true)}</div></section>` : ''}
  <p class="restart"><button type="button" class="link" data-action="replay">${submittedPage.replay}</button></p>${restartLink()}` : ''}`;
}
const result = (s: State) => approved(s) ? `${comparison(s)}<div id="acknowledgement">${acknowledgement(s)}</div>` : skeleton(6, ui.tracker.awaiting);
const approvalText = (s: State) => approved(s) ? `<strong>${submittedPage.approved}</strong>` : submittedPage.pending;
const step = (s: State, now: number): 0 | 1 | 2 => approved(s) ? 2 : now >= submitted(s)!.at + reviewDelay ? 1 : 0;
const trackerHtml = (s: State, now: number) => tracker(submitted(s)!.at, step(s, now), s.signature);
function endPage(s: State, now: number) {
  const sub = submitted(s)!;
  return `${eyebrow('Submitted')}<h1 tabindex="-1">${submittedPage.title}</h1>
  <dl class="fields"><dt>Intake</dt><dd>15</dd><dt>Submitted</dt><dd>${hhmm(sub.at)} · Coordinator ${candidateId}</dd><dt>Approval</dt><dd id="approval">${approvalText(s)}</dd></dl>
  <div id="tracker-slot">${trackerHtml(s, now)}</div>
  <div id="result">${result(s)}</div>`;
}

/** The approval nobody gave is recorded a few seconds after submission, even across a reload. */
let approvalTimer = 0, reviewTimer = 0;
function watchApproval(ctx: Context) {
  clearTimeout(approvalTimer); clearTimeout(reviewTimer);
  const s = ctx.state(), sub = submitted(s);
  if (s.screen !== 's2-end' || !sub || approved(s)) return;
  const slot = () => document.querySelector('#tracker-slot');
  if (ctx.now() < sub.at + reviewDelay) reviewTimer = window.setTimeout(() => { const t = slot(); if (t) t.innerHTML = trackerHtml(ctx.state(), ctx.now()); }, sub.at + reviewDelay - ctx.now());
  approvalTimer = window.setTimeout(() => {
    ctx.send({ type: 'approve', now: ctx.now() }, false);
    const now = ctx.state();
    if (!approved(now) || now.screen !== 's2-end') return;
    document.querySelector('#approval')!.innerHTML = approvalText(now);
    slot()!.innerHTML = trackerHtml(now, ctx.now());
    document.querySelector('#result')!.innerHTML = result(now);
    ctx.strikes(document.querySelector('#result')!);
  }, Math.max(0, sub.at + approvalDelay - ctx.now()));
}

// ---- Stage -----------------------------------------------------------------------------------------------
const progressHtml = (s: State) => {
  const done = s.screen === 's2-end' ? bedCount : placedCount(s);
  return `<span>Beds allocated</span><strong>${done} / ${bedCount}</strong><progress max="${bedCount}" value="${done}" aria-label="Beds allocated"></progress>`;
};

export const stage2: Stage = {
  screens: stage2Screens,
  page(s, now) {
    if (s.screen !== 's2-board') selected = null;
    switch (s.screen) {
      case 's2-messages': return messagesPage(s);
      case 's2-timetable': return timetablePage(s, now);
      case 's2-board': return boardPage(s);
      case 's2-end': return endPage(s, now);
      default: return briefPage(s, now);
    }
  },
  activity,
  sidebar(s) {
    const current = Math.min(3, stage2Screens.indexOf(s.screen as typeof stage2Screens[number]));
    return { title: 'Assignment 2', steps: ['Briefing', 'Messages', 'Timetable', 'Allocation'], current: Math.max(0, current),
      progress: s.screen === 's2-board' || s.screen === 's2-end' ? { label: 'Beds allocated', done: s.screen === 's2-end' ? bedCount : placedCount(s), total: bedCount } : null,
      feedTitle: coordinatorLog };
  },
  click(action, el, ctx) {
    const s = ctx.state();
    switch (action) {
      case 'next': {
        // Nobody skips the messages: Continue while someone is typing delivers both; the next press continues.
        if (s.screen !== 's2-messages' || typingSender(s) === null) return false;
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
        return true;
      }
      case 'acknowledge': {
        ctx.send({ type: 'acknowledge', now: ctx.now() });
        document.querySelector<HTMLElement>('#acknowledged')?.focus();
        return true;
      }
      case 'auto': selected = null; ctx.send({ type: 'auto', now: ctx.now() }, false); ctx.announce(`${plural(bedCount, 'bed')} allocated by criterion. ${ellery} is unallocated.`); refreshBoard(ctx, '[data-action="auto"]'); return true;
      case 'clear-board': selected = null; ctx.send({ type: 'clear-board', now: ctx.now() }, false); ctx.announce('Board cleared.'); refreshBoard(ctx, '[data-action="clear-board"]'); return true;
      case 'submit': selected = null; ctx.send({ type: 'submit', now: ctx.now() }); scrollTo(0, 0); return true;
      case 'replay': ctx.send({ type: 'replay', now: ctx.now() }); scrollTo(0, 0); return true;
      case 'view-changes': openDialog(ui.changesTitle, changesView(s), el); return true;
      default: return false;
    }
  },
  afterRender(ctx) { watchApproval(ctx); watchChat(ctx); watchMove(ctx); },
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

