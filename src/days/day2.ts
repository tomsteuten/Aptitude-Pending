// Day 2 — Orientation: messages, the transport timetable and the allocation board. Wording in docs/day-2.md.
import {
  applicants, ellery, elleryIndex, criterionNames, bedCount, bedName, briefing, locations, messages, messagePage, timetable, board as boardText,
  dependantsListed, additionalInfo, submittedPage, day2Log, coordinatorLog, recordedAsApplied, candidateId,
} from '../content';
import { portrait } from '../portrait';
import {
  day2Screens, criterion, offerOutcome, dayOneEndedAt, dayStartedAt, readMessages, intake14Placed, submitted, approved, approvalDelay,
  type Event, type State,
} from '../state';
import { button, greeting, photo, shortDate, hhmm, localDay, approvedBy, restartLink, noticeSlot, you, plural } from '../ui';
import type { Context, Day } from './types';

const criterionName = (s: State) => criterionNames[criterion(s) ?? 0];
const accepted = (s: State) => offerOutcome(s) === true;
const eyebrow = (part: string) => `<div class="eyebrow">Assignment 2 <span>/</span> ${part}</div>`;
/** 05:40 local time on the day `days` after `ms`. */
const at0540 = (ms: number, days = 0) => { const d = new Date(localDay(ms, days)); d.setHours(5, 40, 0, 0); return d.getTime(); };
/** The first Day 2 start fixes the dates; a replay does not move them. */
const firstStart = (s: State) => s.events.find(e => e.type === 'day')?.at ?? Date.now();
export const departure = (s: State) => at0540(firstStart(s), 2);

// ---- Activity feed ---------------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'early-shift': return [day2Log.early];
    case 'day': return [e.replay ? day2Log.restarted : day2Log.started];
    case 'read': return [day2Log.replied(messages(intake14Placed(s))[e.message].from)];
    case 'viewed': return [day2Log.viewed];
    case 'auto': return [day2Log.auto(criterionName(s))];
    case 'submitted': return [day2Log.submitted];
    case 'approved': return [day2Log.approved];
    default: return null;
  }
}

// ---- 1. Briefing ---------------------------------------------------------------------------------------
function briefPage(s: State, now: number) {
  const ok = accepted(s);
  return `${noticeSlot(s)}${eyebrow('Briefing')}<h1 tabindex="-1">${briefing.title}</h1>
  <p class="greeting">${greeting(s, dayStartedAt(s) ?? now)}</p>
  <p class="lead">${ok ? briefing.accepted : briefing.declined}</p>
  <dl class="fields"><dt>Places</dt><dd>${briefing.places(ok)}</dd><dt>Beds to allocate</dt><dd>${bedCount}</dd><dt>Applicants</dt><dd>${applicants.length}</dd><dt>Criterion</dt><dd>${criterionName(s)} (your Item 02)</dd></dl>
  ${photo(locations.hall)}
  <h2>Today</h2><ol class="today">${briefing.today.map(t => `<li>${t}</li>`).join('')}</ol>
  <div class="actions">${button('Begin →', 'next', true)}</div>`;
}

// ---- 2. Messages -------------------------------------------------------------------------------------
const replyLine = (at: number) => `<p class="reply"><span class="reply-label">${messagePage.replyLabel} · ${hhmm(at)}:</span> “${messagePage.reply}”</p>`;
const readAt = (s: State, i: number) => (s.events.slice(s.events.map(e => e.type).lastIndexOf('day')).find(e => e.type === 'read' && e.message === i))?.at ?? null;
function messagesPage(s: State) {
  const read = readMessages(s);
  return `${noticeSlot(s)}${eyebrow('Messages')}<h1 tabindex="-1">${messagePage.title}</h1>
  <p class="intro">${messagePage.intro}</p>
  <div class="inbox">${messages(intake14Placed(s)).map((m, i) => `<details class="mail" data-message="${i}">
    <summary>${portrait(m.from, { size: 'md' })}<span class="mail-from"><strong>${m.from}</strong><span class="caption">Intake 15 applicant</span></span><span class="tag" ${read.includes(i) ? '' : 'hidden'}>Replied</span></summary>
    <div class="mail-body"><p>${m.text}</p><div class="reply-slot">${read.includes(i) ? replyLine(readAt(s, i)!) : ''}</div></div></details>`).join('')}</div>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}
/** Opening a message sends the reply on the player's behalf. */
function onToggle(e: Event_, ctx: Context) {
  const d = e.target as HTMLDetailsElement;
  if (!d.matches?.('details.mail') || !d.open || ctx.state().screen !== 'd2-messages') return;
  const i = Number(d.dataset.message);
  if (readMessages(ctx.state()).includes(i)) return;
  ctx.send({ type: 'read', now: ctx.now(), message: i }, false);
  const at = readAt(ctx.state(), i);
  if (at === null) return;
  d.querySelector('.reply-slot')!.innerHTML = replyLine(at);
  d.querySelector<HTMLElement>('.tag')!.hidden = false;
}
type Event_ = globalThis.Event;

// ---- 3. Timetable ------------------------------------------------------------------------------------
function timetablePage(s: State) {
  const start = firstStart(s);
  const today = at0540(start);
  const intake14 = start >= today ? `Today, 05:40` : `${shortDate(at0540(start, -1))}, 05:40`;
  const intake13 = `${shortDate(at0540(dayOneEndedAt(s) ?? start, -7))}, 05:40`;
  const rows: [string, string, string, string, string, string][] = [
    ['13', timetable.assembly, intake13, '30', 'Departed', timetable.fragment],
    ['14', timetable.assembly, intake14, '30', 'Departed · 29 boarded', ''],
    ['15', timetable.assembly, `<strong>${shortDate(departure(s))}, 05:40</strong>`, '30', 'Boarding list pending allocation', ''],
    ['16', timetable.tbc, timetable.tbc, '30', 'Applications open', ''],
  ];
  return `${noticeSlot(s)}${eyebrow('Timetable')}<h1 tabindex="-1">${timetable.title}</h1>
  <p class="lead">${timetable.intro}</p>
  ${photo(locations.coach)}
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
  return `<div class="record-head"><span class="person">${portrait(who)}<strong>${who}${selected === elleryIndex ? ' · Candidate 0291' : ''}</strong></span>
    <span class="record-actions">${button(boardText.toBeds, 'to-beds')}<button type="button" class="link" data-action="deselect">${boardText.deselect}</button></span></div>
    <dl class="fields record-fields"><dt>Rank under your criterion</dt><dd>${selected + 1} of ${applicants.length}</dd>
    <dt>Dependants listed</dt><dd>${dependantsListed[selected]}</dd>
    <dt>Additional information</dt><dd class="additional">${info ?? '—'}</dd></dl>`;
}

function boardRegion(s: State) {
  const onBoard = new Set(s.board);
  const pool = applicants.map((_, i) => i).filter(i => !onBoard.has(i));
  const placed = intake14Placed(s);
  const card = (i: number) => `<li><button type="button" class="card" data-action="card" data-card="${i}" draggable="true" aria-pressed="${selected === i}">${portrait(applicants[i])}<span class="card-text"><span class="card-name">${applicants[i]}</span>${additionalInfo(applicants[i], placed) ? `<span class="tag">${boardText.note}</span>` : ''}</span></button></li>`;
  const bed = (occ: number | null, b: number) => `<li><button type="button" class="bed${occ === null ? ' empty' : ''}" data-action="bed" data-bed="${b}" ${occ === null ? '' : `draggable="true" data-card="${occ}"`}>
    <span class="bed-no">${bedName(b)}</span>${occ === null ? `<span class="bed-empty">${boardText.empty}</span>` : `<span class="bed-who">${portrait(applicants[occ])}<span>${applicants[occ]}</span></span>`}</button></li>`;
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
  ${photo(locations.corridor)}
  <p class="intro">${boardText.intro}</p>
  <div class="actions wrap board-tools">${button(boardText.auto(criterionName(s)), 'auto')}${button(boardText.clear, 'clear-board')}</div>
  <div id="board-region">${boardRegion(s)}</div>
  <div class="actions">${button(boardText.submit, 'submit', true)}</div><p class="caption">${boardText.submitNote}</p>`;
}

function refreshBoard(ctx: Context, focus?: string) {
  const r = document.querySelector('#board-region');
  if (r) r.innerHTML = boardRegion(ctx.state());
  const p = document.querySelector('#progress');
  if (p) p.innerHTML = progressHtml(ctx.state());
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

function place(ctx: Context, applicant: number, bed: number | null) {
  const before = ctx.state().board;
  const displaced = bed === null ? null : before[bed];
  ctx.send({ type: 'place', applicant, bed }, false);
  selected = null;
  const who = applicants[applicant];
  ctx.announce(bed === null ? `${who} returned to Unallocated.`
    : `${who} placed in ${bedName(bed)}.${displaced !== null && displaced !== applicant ? ` ${applicants[displaced]} returned to Unallocated.` : ''}`);
}

function select(ctx: Context, i: number) {
  selected = i;
  ctx.send({ type: 'view', now: ctx.now(), applicant: i }, false);
}

// ---- 5. Submitted ------------------------------------------------------------------------------------
function result(s: State) {
  const ok = accepted(s);
  return `<section class="applied" aria-labelledby="applied-title"><h2 id="applied-title">Applied to Intake 15</h2>
  <ul class="people"><li>${submittedPage.allocated(criterionName(s))}</li><li>${portrait(ellery, { size: 'md', out: true })}<span>${submittedPage.left}</span></li></ul></section>
  <p>${recordedAsApplied}</p>${approvedBy(s)}
  <section class="cliffhanger" aria-labelledby="next-title"><h2 id="next-title" class="visually-hidden">What happens next</h2>
  <p class="lead">${ok ? submittedPage.accepted : submittedPage.declined} ${submittedPage.departs(shortDate(departure(s)))}</p>
  <p class="caption">${submittedPage.next}</p></section>
  <p class="restart"><button type="button" class="link" data-action="replay">${submittedPage.replay}</button></p>${restartLink()}`;
}
const approvalText = (s: State) => approved(s) ? `<strong>${submittedPage.approved}</strong>` : submittedPage.pending;
function endPage(s: State) {
  const sub = submitted(s)!;
  return `${eyebrow('Submitted')}<h1 tabindex="-1">${submittedPage.title}</h1>
  <dl class="fields"><dt>Intake</dt><dd>15</dd><dt>Submitted</dt><dd>${hhmm(sub.at)} · Coordinator ${candidateId}</dd><dt>Approval</dt><dd id="approval">${approvalText(s)}</dd></dl>
  <div id="result">${approved(s) ? result(s) : ''}</div>`;
}

/** The approval nobody gave is recorded a few seconds after submission, even across a reload. */
let approvalTimer = 0;
function watchApproval(ctx: Context) {
  clearTimeout(approvalTimer);
  const s = ctx.state(), sub = submitted(s);
  if (s.screen !== 'd2-end' || !sub || approved(s)) return;
  approvalTimer = window.setTimeout(() => {
    ctx.send({ type: 'approve', now: ctx.now() }, false);
    const now = ctx.state();
    if (!approved(now)) return;
    document.querySelector('#approval')!.innerHTML = approvalText(now);
    document.querySelector('#result')!.innerHTML = result(now);
  }, Math.max(0, sub.at + approvalDelay - ctx.now()));
}

// ---- Day -----------------------------------------------------------------------------------------------
const progressHtml = (s: State) => {
  const done = s.screen === 'd2-end' ? bedCount : placedCount(s);
  return `<span>Beds allocated</span><strong>${done} / ${bedCount}</strong><progress max="${bedCount}" value="${done}" aria-label="Beds allocated"></progress>`;
};

export const day2: Day = {
  screens: day2Screens,
  page(s, now) {
    if (s.screen !== 'd2-board') selected = null;
    switch (s.screen) {
      case 'd2-messages': return messagesPage(s);
      case 'd2-timetable': return timetablePage(s);
      case 'd2-board': return boardPage(s);
      case 'd2-end': return endPage(s);
      default: return briefPage(s, now);
    }
  },
  activity,
  sidebar(s) {
    const current = Math.min(3, day2Screens.indexOf(s.screen as typeof day2Screens[number]));
    return { title: 'Assignment 2', steps: ['Briefing', 'Messages', 'Timetable', 'Allocation'], current: Math.max(0, current),
      progress: s.screen === 'd2-board' || s.screen === 'd2-end' ? { label: 'Beds allocated', done: s.screen === 'd2-end' ? bedCount : placedCount(s), total: bedCount } : null,
      feedTitle: coordinatorLog };
  },
  click(action, el, ctx) {
    const s = ctx.state();
    switch (action) {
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
        else if (occ !== null) { ctx.send({ type: 'place', applicant: occ, bed: null }, false); select(ctx, occ); ctx.announce(`${applicants[occ]} picked up from ${bedName(b)}. Choose a bed.`); }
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
      case 'auto': selected = null; ctx.send({ type: 'auto', now: ctx.now() }, false); ctx.announce(`${plural(bedCount, 'bed')} allocated by criterion. ${ellery} is unallocated.`); refreshBoard(ctx, '[data-action="auto"]'); return true;
      case 'clear-board': selected = null; ctx.send({ type: 'clear-board', now: ctx.now() }, false); ctx.announce('Board cleared.'); refreshBoard(ctx, '[data-action="clear-board"]'); return true;
      case 'submit': selected = null; ctx.send({ type: 'submit', now: ctx.now() }); scrollTo(0, 0); return true;
      case 'replay': ctx.send({ type: 'replay', now: ctx.now() }); scrollTo(0, 0); return true;
      default: return false;
    }
  },
  afterRender(ctx) { watchApproval(ctx); },
};

/** Listeners that live for the page: message toggles and drag-and-drop on the board. */
export function bindDay2(app: HTMLElement, ctx: Context) {
  app.addEventListener('toggle', e => onToggle(e, ctx), true);
  const target = (t: EventTarget | null) => (t as HTMLElement | null)?.closest?.<HTMLElement>('[data-bed], [data-drop="pool"]') ?? null;
  const clearOver = () => app.querySelectorAll('.over').forEach(x => x.classList.remove('over'));
  app.addEventListener('dragstart', e => {
    const el = (e.target as HTMLElement).closest?.<HTMLElement>('[data-card]');
    if (!el || ctx.state().screen !== 'd2-board' || !e.dataTransfer) return;
    e.dataTransfer.setData('text/plain', el.dataset.card!);
    e.dataTransfer.effectAllowed = 'move';
  });
  app.addEventListener('dragover', e => {
    const t = target(e.target);
    if (!t || ctx.state().screen !== 'd2-board') return;
    e.preventDefault();
    if (!t.classList.contains('over')) { clearOver(); t.classList.add('over'); }
  });
  app.addEventListener('dragend', clearOver);
  app.addEventListener('drop', e => {
    const t = target(e.target);
    clearOver();
    if (!t || ctx.state().screen !== 'd2-board') return;
    e.preventDefault();
    const raw = e.dataTransfer?.getData('text/plain') ?? '';
    const i = Number(raw);
    if (raw === '' || !Number.isInteger(i)) return;
    place(ctx, i, t.dataset.bed !== undefined ? Number(t.dataset.bed) : null);
    refreshBoard(ctx);
  });
}

