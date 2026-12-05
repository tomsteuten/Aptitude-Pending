// Stage 2 — Orientation: messages, the transport timetable, the allocation board and its sting. Wording in docs/stage-2.md.
import {
  applicants, ellery, elleryIndex, criterionNames, bedCount, bedName, briefing, locations, messages, messagePage, senderNames, timetable, board as boardText,
  dependantsListed, additionalInfo, submittedPage, stage2Log, coordinatorLog, recordedAsApplied, candidateId, items, ui, recap, nextStage3,
  peopleText, answerBack, notifiedLine, initialledLine, shiftName, ownLine, dependantsNote,
} from '../content';
import { proposal, updateProposal } from './proposal';
import { portrait } from '../portrait';
import { signatureSvg, strokePath, padWidth, padHeight, maxInitials, type Signature } from '../signature';
import {
  stage2Screens, criterion, offerOutcome, dayOneEndedAt, stageStartedAt, replies, intake14Placed, submitted, approved, notPlaced,
  applied, departureAt, delivered, answered, moved, moveDueAt, departureAtStageStart, stageMove, departureNoted, intake14DepartedAt, currentStage, initialled, allInitialled,
  followed, mbekiMessage, mbekiIndex, autoBoard, type Event, type State,
} from '../state';
import { button, greeting, attachment, shortDate, hhmm, localDay, restartLink, noticeSlot, you, plural, departureCard, clock, escape } from '../ui';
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
/** Who the latest submission leaves without a bed, by name. */
/** Who an approval left over: the allocation submitted just before it, so the log line never changes later (prototype 21). */
function leftOverAt(s: State, approval: Event) {
  const before = s.events.slice(0, s.events.indexOf(approval));
  const sub = [...before].reverse().find((e): e is Extract<Event, { type: 'submitted' }> => e.type === 'submitted');
  return notPlaced(sub?.beds ?? []).map(i => applicants[i]);
}
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'stage': return e.stage === 2 ? [e.replay ? stage2Log.restarted : stage2Log.started] : null;
    case 'replied': return [stage2Log.replied(senderNames[e.from])];
    case 'viewed': return [stage2Log.viewed];
    case 'auto': case 'submitted': case 'answered': return [];
    case 'approved': { const left = leftOverAt(s, e); return [`<strong>${stage2Log.approved}</strong>`, initialledLine(left), `<strong>${notifiedLine(left)}</strong>`]; }
    case 'initialled': return [];
    case 'moved': return [`<strong>${ui.movedLog}</strong>`];
    case 'delivered': case 'placed': return [];
    default: return null;
  }
}

// ---- 1. Briefing ---------------------------------------------------------------------------------------
function briefPage(s: State, now: number) {
  const ok = accepted(s);
  if (s.edition === 28) return `${eyebrow('Briefing')}<h1 tabindex="-1">${briefing.title}</h1><p class="lead">${ok ? recap.noPlace : briefing.declined}</p>
    <p>Two applicants have written to you about the record you signed. Their beds are on your list.</p><div class="actions">${button('Read messages →', 'next', true)}</div>`;
  return `${noticeSlot(s)}${eyebrow('Briefing')}<h1 tabindex="-1">${briefing.title}</h1>
  <section class="recap" aria-labelledby="recap-title"><h2 id="recap-title">${recap.first}</h2>
  <ul><li>${ok ? recap.noPlace : recap.offeredPlace}</li><li>${recap.departure(clock(departureAtStageStart(s, now), now))}</li></ul></section>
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
  <p class="reply" id="noted-${sender}" tabindex="-1"><span class="reply-label">${messagePage.recorded} · ${hhmm(r.at)}:</span> “${messagePage.reply}”</p>
  ${backLine(s, sender)}`;
}
/** The applicant's line back, or "{name} is typing…" until it arrives. */
function backLine(s: State, sender: number) {
  const r = replies(s).find(x => x.from === sender)!, back = answered(s, sender), who = senderNames[sender];
  return back ? `<p class="reply back" id="back-${sender}" tabindex="-1"><span class="reply-label">${who} · ${hhmm(back.at)}:</span> <q>“${answerBack(sender, intake14Placed(s) === sender, r.chose)}”</q></p>`
    : `<p class="typing-line${!r.chose && Date.now()-r.at >= 1000 && Date.now()-r.at < 2000 ? ' hesitating' : ''}" id="typing-back-${sender}"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="typing-label">${ui.typing(who)}</span></p>`;
}
/** Swap the typing line for the line back, leaving focus where it is. */
const showBack = (s: State, sender: number) => { const el = document.querySelector(`#typing-back-${sender}`); if (el) el.outerHTML = backLine(s, sender); };
/** Senders who have a reply from the player and are still typing their line back. */
const answering = (s: State) => replies(s).filter(r => !answered(s, r.from)).map(r => r.from);
/** Senders in the order they write (whoever was recorded as placed in Intake 14 first). */
const order = (s: State) => messages(intake14Placed(s));
/** The next sender still to write, who is typing; null when both have written. */
const typingSender = (s: State) => order(s).find(m => !delivered(s, m.sender))?.sender ?? null;
function mailSlot(s: State, sender: number) {
  const m = order(s).find(x => x.sender === sender)!;
  const d = delivered(s, sender);
  const back = answered(s,sender);
  const head = `<div class="mail-head">${portrait(m.from, { size: 'md' })}<span class="mail-from"><strong id="mail-${m.sender}">${m.from}</strong><span class="caption">${ui.notes.applicant}</span><span class="caption sender-presence" id="presence-${sender}">${back ? `Last seen ${hhmm(back.at)}` : 'Online'}</span></span></div>`;
  if (!d) return typingSender(s) === sender ? `<article class="mail typing" aria-labelledby="mail-${m.sender}">${head}<p class="typing-line"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>${ui.typing(m.from)}</p></article>` : '';
  return `<article class="mail" aria-labelledby="mail-${m.sender}">${head}
    <div class="mail-body"><p class="said">${messageText(s,sender,m.text)}</p>${sender === 0 && s.events.some(e => e.type === 'disputed') ? '<p class="said">I saw your dispute on the record. Does that change whether my children can come?</p>' : ''}${sender === 0 ? `<p class="voice-transcript">${peopleText.haddadVoice}</p>` : ''}<div class="followup-slot" id="followup-${sender}">${followupSlot(s,sender)}</div>${quotedRecord(s, m.sender)}<p class="receipt">${ui.seen(hhmm(d.at))}</p><div class="reply-slot" id="reply-${m.sender}">${replySlot(s, m.sender)}</div></div></article>`;
}
function messagesPage(s: State) {
  return `${noticeSlot(s)}${eyebrow('Messages')}<h1 tabindex="-1">${messagePage.title}</h1>
  <p class="intro">${messagePage.intro}</p>
  <div class="inbox" aria-live="polite">${order(s).map(m => `<div class="mail-slot" id="slot-${m.sender}">${mailSlot(s, m.sender)}</div>`).join('')}</div>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}
/** Typing first: 1.6 s for the first sender, 1.2 s for the second, and 1.2 s for a line back. People type; the Service never does. */
const typingMs = [1600, 1200], answerMs = 1200;
let hesitationTimer = 0;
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
  }, typingMs[i] ?? typingMs[1]);
}
/** A line back arrives 1.2 s after the player's reply (at once after a reload that missed it). */
function watchAnswers(ctx: Context) {
  clearTimeout(answerTimer); clearTimeout(hesitationTimer);
  const s=ctx.state(); if(s.screen!=='s2-messages') return;
  const pending=replies(s).filter(r=>!answered(s,r.from)); if(!pending.length) return;
  const now=ctx.now();
  const boundaries=pending.flatMap(r=>[...(r.chose ? [] : [r.at+1000,r.at+2000]),r.at+(r.chose?answerMs:3200)]).filter(at=>at>now);
  const deliver=()=>{
    for(const r of pending) {
      if(ctx.state().screen!=='s2-messages') return;
      if(ctx.now() >= r.at+(r.chose?answerMs:3200)) {
        ctx.send({type:'answer-back',from:r.from,now:ctx.now()},false);
        const presence=document.querySelector(`#presence-${r.from}`); if(presence) presence.textContent=`Last seen ${hhmm(ctx.now())}`;
        ctx.announce(messagePage.answered(senderNames[r.from]));
      }
      showBack(ctx.state(),r.from);
    }
    watchAnswers(ctx);
  };
  answerTimer=window.setTimeout(deliver,boundaries.length?Math.max(1,Math.min(...boundaries)-now):0);
}
/** Message variants are derived from saved arrival timestamps and Item 03, never the current clock. */
function messageText(s: State, sender: number, text: string) {
  const d = delivered(s,sender)!;
  const first = order(s)[0].sender === sender;
  const seconds = Math.round((applied(s,'choice')?.duration ?? 10000)/1000);
  return [first ? peopleText.clock(d.at) : '', text, first ? '' : peopleText.second[sender], sender !== intake14Placed(s) ? peopleText.duration(seconds) : ''].filter(Boolean).join(' ');
}
function followupSlot(s: State, sender: number) {
  const f = followed(s,sender);
  if(f) return `<p class="reply followup"><span class="reply-label">${senderNames[sender]} · ${hhmm(f.at)}</span><q>${peopleText.follow[sender]}</q></p>`;
  return s.messageWait[sender] >= 39000 && !replies(s).some(r=>r.from===sender) ? `<p class="typing-line chat-typing">${ui.typing(senderNames[sender])}</p>` : '';
}
let silenceTimer=0, mbekiTimer=0;
/** Visible unanswered time is checkpointed each second; time away never counts. */
export function watchPeople(ctx: Context) {
  clearTimeout(silenceTimer); clearTimeout(mbekiTimer);
  if(ctx.state().screen==='s2-messages' && document.visibilityState==='visible') {
    let last=ctx.now();
    const tick=() => {
      if(ctx.state().screen!=='s2-messages'||document.visibilityState!=='visible') return;
      if([0,1].every(from=>delivered(ctx.state(),from) && (followed(ctx.state(),from) || replies(ctx.state()).some(r=>r.from===from)))) return;
      const now=ctx.now(); ctx.send({type:'message-wait',ms:Math.min(1000,Math.max(1,now-last)),now},false); last=now;
      for(const from of [0,1]) {
        if(ctx.state().messageWait[from]>=40000) ctx.send({type:'followup',from,now},false);
        const slot=document.querySelector(`#followup-${from}`); const html=followupSlot(ctx.state(),from); if(slot && slot.innerHTML!==html) slot.innerHTML=html;
      }
      silenceTimer=window.setTimeout(tick,1000);
    };
    silenceTimer=window.setTimeout(tick,1000);
  }
  const s=ctx.state(), approval=[...s.events].reverse().find(e=>e.type==='approved');
  if(approval && !mbekiMessage(s)) {
    const arrive=()=>{ctx.send({type:'mbeki',now:ctx.now()},false); document.querySelectorAll('[data-mbeki]').forEach(el=>el.innerHTML=mbekiLine(ctx.state()));};
    if(s.screen==='s4-final') arrive();
    else if(s.screen==='s2-end') mbekiTimer=window.setTimeout(arrive,Math.max(0,approval.at+60000-ctx.now()));
  }
}
export const mbekiLine = (s: State) => { const e=mbekiMessage(s); return e ? `<span class="own-line additional">Message from K. Mbeki · ${hhmm(e.at)}: “${peopleText.chair}”</span>` : ''; };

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
  <p class="caption message-presence">${senderNames.map(who=>`${who} · Last seen ${hhmm([...s.events].reverse().find(e=>e.type==='messages-left')?.at ?? s.enteredAt)}`).join(' · ')}</p>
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
/** On a phone, the record shrinks to a one-line bar while the player chooses a bed (prototype 22). Desktop ignores it. */
let placing = false;
/** Whether the selected applicant was picked from Unallocated (a new placement) or up from a bed (a move), and which bed. */
let pickedFromBed = false;
let pickedBed: number | null = null;
/** People sent back to Unallocated by a placement on their bed, with the bed (phase 14): their card says so. This page view only. */
const returnedFrom = new Map<number, string>();
/** Auto-allocate is asking before it replaces the player's placements (phase 14). */
let autoAsking = false;
/** Beds whose occupant the player chose differently from the criterion: what Auto-allocate would replace. */
const handPlaced = (s: State) => { const auto = autoBoard(); return s.board.filter((x, b) => x !== null && x !== auto[b]).length; };

/** Focus an element and bring it into view (prototype 23, Muse playtest): within its own column on a desktop, then the page,
 * only if needed, between the sticky header and the record tray. */
function reveal(el: HTMLElement | null) {
  if (!el) return;
  el.focus({ preventScroll: true });
  const col = el.closest<HTMLElement>('.pool, .beds');
  if (col && col.scrollHeight > col.clientHeight + 1 && getComputedStyle(col).overflowY !== 'visible') {
    const c = col.getBoundingClientRect(), r = el.getBoundingClientRect();
    const head = col.querySelector('h2')?.getBoundingClientRect().height ?? 0;
    if (r.top < c.top + head || r.bottom > c.bottom) col.scrollTop += r.top - c.top - head - (col.clientHeight - head - r.height) / 2;
  }
  const top = (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0) + 8;
  const tray = document.querySelector<HTMLElement>('.record.active');
  const bottom = (tray ? Math.min(innerHeight, tray.getBoundingClientRect().top) : innerHeight) - 8;
  const r = el.getBoundingClientRect();
  if (r.top < top || r.bottom > bottom) scrollBy(0, r.top - top - Math.max(0, (bottom - top - r.height) / 2));
}
/** The first empty bed (or the first bed when none is empty). */
const firstEmptyBed = (s: State) => document.querySelector<HTMLElement>(`[data-bed="${Math.max(0, s.board.indexOf(null))}"]`);
/** The next unplaced card after `after` in ranking order, or the first; null when everyone has a bed. */
function nextCard(after: number) {
  const cards = [...document.querySelectorAll<HTMLElement>('.pool [data-card]')];
  return cards.find(c => Number(c.dataset.card) > after) ?? cards[0] ?? null;
}
const placedCount = (s: State) => s.board.filter(x => x !== null).length;

/** The selected applicant's record: a tray pinned to the bottom of the screen, so the beds stay in view.
 * On a phone it shows in full to be read, then, while placing, a one-line bar (prototype 22). */
function record(s: State) {
  if (selected === null) return `<p class="caption">${boardText.noRecord}</p>`;
  const who = applicants[selected];
  const info = additionalInfo(who, intake14Placed(s));
  return `<p class="record-bar"><span class="record-bar-who">${boardText.placing(who)}</span> <span aria-hidden="true">·</span> <button type="button" class="link" data-action="show-record">${boardText.showRecord}</button> <span aria-hidden="true">·</span> <button type="button" class="link" data-action="deselect">${boardText.deselect}</button></p>
  <div class="record-full">${selected === elleryIndex ? `<div class="record-meta">${viewing(s, 'record')}</div>` : ''}<div class="record-head"><span class="person">${portrait(who)}<strong>${who}${selected === elleryIndex ? ' · Candidate 0291' : ''}</strong></span>
    <span class="record-actions">${button(boardText.toBeds, 'to-beds')}<button type="button" class="link" data-action="deselect">${boardText.deselect}</button></span></div>
    <dl class="fields record-fields"><dt>Rank under your criterion</dt><dd>${selected + 1} of ${applicants.length}</dd>
    <dt>Dependants listed</dt><dd>${dependantsNote(who, dependantsListed[selected])}</dd>
    <dt>Additional information</dt><dd class="additional">${info ?? '—'}</dd></dl></div>`;
}

function boardRegion(s: State, now = Date.now()) {
  const onBoard = new Set(s.board);
  const pool = applicants.map((_, i) => i).filter(i => !onBoard.has(i));
  const placed = intake14Placed(s);
  const move = moved(s);
  // After 0347's move: the bed shows the change, and Ellery's card says who moved it.
  const movedCard = (i: number) => move && i === elleryIndex ? `<span class="moved-by">${ui.movedBy}</span>`
    : returnedFrom.has(i) ? `<span class="moved-by returned">${boardText.returnedFrom(returnedFrom.get(i)!)}</span>` : '';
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
    <li><button type="button" class="bed reserved" data-action="c30" aria-describedby="c30-note"><span class="bed-no">${bedName(bedCount)}</span><span class="bed-empty">${accepted(s) ? boardText.reserved(you(s)) : boardText.held}</span></button></li></ol>
    <p class="caption c30-note" id="c30-note" hidden></p></section>
  <section class="record${selected === null ? '' : ' active'}${selected !== null && placing ? ' placing' : ''}" aria-labelledby="record-title"><h2 id="record-title">Record</h2>${record(s)}</section></div>`;
}

function boardPage(s: State) {
  if (s.edition === 28) return `${eyebrow('Allocation')}<h1 tabindex="-1">Review the proposed allocation</h1>
    <p>Northgate · 30 applicants · 29 beds. C-30 is ${accepted(s) ? 'reserved for you' : 'held for the coordinator'}.</p>
    <p class="caption">Requested rule: ${criterionName(s)}. The Service supplied its list in filing order.${criterion(s) === 2 ? ' Haddad has two children. Neither appears in the dependants column.' : ''}</p>
    <section id="proposal" aria-label="Review an allocation">${proposal(s)}</section>
    <div id="board-meta">${boardViewing(s)}</div>
    <div class="actions">${button('Submit allocation', 'submit', true, moveDueAt(s) !== null, 'id="proposal-submit"')}</div>
    <details class="manual-board"><summary>Open the full board and place applicants manually</summary>
    <p>${boardText.intro}</p><div id="board-tools" class="actions wrap">${boardTools(s)}</div><div id="board-region">${boardRegion(s)}</div></details>
    <details><summary>Transport and accommodation</summary><p>Assembly: Northgate registration hall. Destination: withheld from applicants.</p>${attachment('coach')}${attachment('corridor')}</details>`;
  return `${noticeSlot(s)}${eyebrow('Allocation')}<h1 tabindex="-1">${boardText.title}</h1>
  ${attachment('corridor')}
  <p class="intro">${boardText.intro}</p>
  <div class="board-meta" id="board-meta">${boardViewing(s)}</div>
  <div class="actions wrap board-tools" id="board-tools">${boardTools(s)}</div>
  <div id="board-region">${boardRegion(s)}</div>
  <div class="actions">${button(boardText.submit, 'submit', true)}</div><p class="caption">${boardText.submitNote}</p>`;
}

/** The tools row; while Auto-allocate is asking, its question in the row's place, like Start a new application. */
function boardTools(s: State) {
  if (autoAsking) return `<span class="auto-confirm" role="group" aria-labelledby="auto-question"><span class="auto-question" id="auto-question" tabindex="-1">${boardText.autoConfirm(handPlaced(s))}</span>
    <span class="actions wrap">${button(boardText.replaceThem, 'auto-replace', true)}${button(boardText.cancel, 'auto-cancel')}</span></span>`;
  return `${button(s.edition === 28 ? 'Restore Service proposal' : boardText.auto(criterionName(s)), 'auto', false, false, 'aria-describedby="auto-note"')}${button(boardText.clear, 'clear-board')}<span class="caption" id="auto-note">${boardText.autoNote}</span>`;
}
function setTools(s: State, focus: string) {
  const t = document.querySelector('#board-tools'); if (t) t.innerHTML = boardTools(s);
  document.querySelector<HTMLElement>(focus)?.focus();
}
function autoAllocate(ctx: Context) {
  selected = null; returnedFrom.clear();
  ctx.send({ type: 'auto', now: ctx.now() }, false);
  ctx.announce(`${plural(bedCount, 'bed')} allocated by criterion. ${ellery} is unallocated.`);
  refreshBoard(ctx, '[data-action="auto"]');
}
/** Esc closes Auto-allocate's question, with focus back on the button. */
export function closeAutoQuestion(s: State) {
  if (!autoAsking) return false;
  autoAsking = false; setTools(s, '[data-action="auto"]');
  return true;
}
/** 0347 views the board only from the moment R. Ellery is put in a bed until the move. */
const boardViewing = (s: State) => s.board.includes(elleryIndex) && !moved(s) ? viewing(s, 'board') : '';
function refreshBoard(ctx: Context, focus?: string) {
  const s = ctx.state();
  const r = document.querySelector('#board-region');
  // Keep each column's own scroll, and keep focus where it was unless told otherwise (0347's move redraws the board).
  const scrolls = ['.pool', '.beds'].map(sel => document.querySelector(sel)?.scrollTop ?? 0);
  const was = document.activeElement as HTMLElement | null;
  const keep = !focus && r?.contains(was) ? was?.dataset.bed !== undefined ? `[data-bed="${was.dataset.bed}"]` : was?.dataset.card !== undefined ? `.pool [data-card="${was.dataset.card}"]` : null : null;
  if (r) r.innerHTML = boardRegion(s);
  if (s.edition === 28) {
    updateProposal(s, focus === '#review-result' || focus === '#review-person' ? focus.slice(1) : undefined);
    const submit = document.querySelector<HTMLButtonElement>('#proposal-submit');
    if (submit) submit.disabled = moveDueAt(s) !== null;
  }
  ['.pool', '.beds'].forEach((sel, i) => { const el = document.querySelector(sel); if (el) el.scrollTop = scrolls[i]; });
  if (keep) document.querySelector<HTMLElement>(keep)?.focus({ preventScroll: true });
  const p = document.querySelector('#progress');
  if (p) p.innerHTML = progressHtml(s);
  const m = document.querySelector('#board-meta');
  if (m) m.innerHTML = boardViewing(s);
  const row = document.querySelector('#status-progress');
  if (row) row.textContent = `${placedCount(s)} / ${bedCount}`;
  if (focus && !focus.startsWith('#review-')) document.querySelector<HTMLElement>(focus)?.focus();
}

function place(ctx: Context, applicant: number, bed: number | null, from: number | null = null) {
  const before = ctx.state().board;
  const displaced = bed === null ? null : before[bed];
  ctx.send({ type: 'place', applicant, bed, now: ctx.now() }, false);
  selected = null;
  returnedFrom.delete(applicant);
  const who = applicants[applicant];
  // A person moved from a bed onto an occupied bed swaps with its occupant (phase 14); from Unallocated, the occupant goes back, and their card says so.
  if (displaced !== null && displaced !== applicant && from !== null) {
    ctx.send({ type: 'place', applicant: displaced, bed: from, now: ctx.now() }, false);
    ctx.announce(`${who} placed in ${bedName(bed!)}. ${applicants[displaced]} moved to ${bedName(from)}.`);
  } else {
    if (displaced !== null && displaced !== applicant) returnedFrom.set(displaced, bedName(bed!));
    ctx.announce(bed === null ? `${who} returned to Unallocated.`
      : `${who} placed in ${bedName(bed)}.${displaced !== null && displaced !== applicant ? ` ${applicants[displaced]} returned to Unallocated.` : ''}`);
  }
  watchMove(ctx);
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

function select(ctx: Context, i: number, toPlace = false, fromBed: number | null = null) {
  selected = i;
  placing = toPlace;
  pickedFromBed = fromBed !== null;
  pickedBed = fromBed;
  ctx.send({ type: 'view', now: ctx.now(), applicant: i }, false);
}

// ---- 5. Submitted: the allocation exactly as the player left it, for them to approve (the sting) ----------------------
function recordedTable(beds: (number | null)[]) {
  const row = (x: number | null, b: number) => `<tr><th scope="row">${bedName(b)}</th><td>${x === null ? `<span class="muted">${boardText.empty}</span>` : applicants[x]}</td></tr>`;
  return `<div class="table-wrap"><table class="allocated-beds"><caption>${submittedPage.caption}</caption>
  <thead><tr><th scope="col">Bed</th><th scope="col">${submittedPage.recorded}</th></tr></thead>
  <tbody>${beds.map(row).join('')}</tbody></table></div>`;
}
// ---- Initials beside each face (prototype 23): drawn or typed the first time, then a click ------------------------------
const ini = submittedPage.initial;
/** The row whose pad is open (this page view only). */
let padFor: number | null = null;
let typingInitials = false;
/** The player's initials as shown beside a face: an image labelled "Your initials", or the typed letters in the signature's typed style. */
export function initialsMark(sig: Signature | null) {
  if (!sig) return '';
  return signatureSvg(sig, 'signature small initials', sig.kind === 'typed' ? `${ini.image}: ${escape(sig.text)}` : ini.image);
}
/** "Initial here" (a native button), or "Initialled" with the initials and the time. */
function initialTag(s: State, i: number, at: number | undefined) {
  if (at !== undefined) return `<span class="sign-tag filled initial-tag"><span class="sign-tag-label">${ini.done}</span>${initialsMark(s.initials)}<span class="initial-time">${hhmm(at)}</span></span>`;
  const open = padFor === i && s.initials === null;
  return `<button type="button" class="sign-tag initial-here" data-action="initial" data-applicant="${i}" aria-label="${ini.name(applicants[i])}"${s.initials === null ? ` aria-expanded="${open}"${open ? ' aria-controls="initials-region"' : ''}` : ''}><span class="sign-tag-label">${ini.tag}</span></button>`;
}
/** The pad under a row: draw (or type) the initials once, then adopt them. */
export function initialsPad(s: State) {
  const d = s.initialsDraft;
  const body = typingInitials || d?.kind === 'typed'
    ? `<label class="field-label" for="typed-initials">${ini.typedLabel}</label>
    <input id="typed-initials" class="text initials-input" type="text" maxlength="${maxInitials}" autocomplete="off" value="${d?.kind === 'typed' ? escape(d.text) : ''}"/>
    <div class="pad-actions"><button type="button" class="link" data-action="initials-draw">${ini.drawInstead}</button></div>`
    : `<div class="pad-wrap initials-wrap"><svg id="initials-pad" class="pad" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="${ini.padLabel}">${(d?.kind === 'drawn' ? d.strokes : []).map(st => `<path d="${strokePath(st)}"/>`).join('')}</svg>
    ${d?.kind === 'drawn' ? '' : `<span class="pad-hint" aria-hidden="true">${ini.pad}</span>`}</div>
    <div class="pad-actions">${d?.kind === 'drawn' ? `<button type="button" class="link" data-action="initials-clear">${ini.clear}</button>` : ''}<button type="button" class="link" data-action="initials-type">${ini.typeInstead}</button></div>`;
  return `${body}<div class="actions">${button(ini.adopt, 'initials-adopt', true, !d, 'id="initials-adopt"')}</div>`;
}
/** Everyone without a bed, by face, each with their initials. Approving outlines them: outlined means out. */
/** The face just initialled (this page view): its outline fades in over the photo, about a second (phase 14). */
let turning: number | null = null;
/** Initialling outlines the face at once (phase 14): the player's own hand does the outlining. */
function faceOf(i: number, out: boolean) {
  if (!out || turning !== i) return face(applicants[i], { size: 'md', out });
  return `<span class="turning">${face(applicants[i], { size: 'md' })}${face(applicants[i], { size: 'md', out: true })}</span>`;
}
function notPlacedList(s: State) {
  const left = notPlaced(submitted(s)!.beds), ok = stageEventsApproved(s), done = initialled(s);
  const line = (i: number) => { const l = ownLine(applicants[i], intake14Placed(s)); return l ? `<span class="own-line additional">${l}</span>` : ''; };
  const row = (i: number) => `<li class="person-row initial-row"><span class="person-main">${faceOf(i, !!ok || done.has(i))}<span class="person-name"><strong>${applicants[i]}</strong>${line(i)}${i === mbekiIndex ? `<span data-mbeki>${mbekiLine(s)}</span>` : ''}${ok ? `<span class="caption">${submittedPage.notified(hhmm(ok.at))}</span>` : ''}</span>
    ${initialTag(s, i, done.get(i))}</span>${padFor === i && s.initials === null && !done.has(i) ? `<div class="initials-region" id="initials-region">${initialsPad(s)}</div>` : ''}</li>`;
  return `<section class="not-placed" id="not-placed" aria-labelledby="not-placed-title"><h2 id="not-placed-title">${submittedPage.notPlaced(left.length)}</h2>
  <ul class="people">${left.map(row).join('')}</ul>
  ${ok ? '' : `<p class="caption">${submittedPage.approvingNote}</p>`}</section>`;
}
/** Approve allocation waits until everyone not placed is initialled. */
function approveActions(s: State) {
  const all = allInitialled(s);
  return `<div class="actions wrap">${button(submittedPage.approve, 'approve', true, !all, `aria-describedby="${all ? '' : 'initials-note '}approve-note"`)}<button type="button" class="link" data-action="unsubmit">${submittedPage.back}</button></div>
  ${all ? '' : `<p class="caption" id="initials-note">${ini.note}</p>`}<p class="caption" id="approve-note">${submittedPage.approveNote}</p>`;
}
/** Redraw the Not placed list and the approval controls in place. */
function refreshInitials(s: State, focus?: string) {
  const list = document.querySelector('#not-placed'); if (list) list.outerHTML = notPlacedList(s);
  const acts = document.querySelector('#approve-actions'); if (acts) acts.innerHTML = approveActions(s);
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}
/** After a stroke on the initials pad (main.ts draws it), or any change to the draft. */
export function refreshInitialsPad(s: State, focus?: string) {
  const r = document.querySelector('#initials-region'); if (r) r.innerHTML = initialsPad(s);
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}
/** Initial beside a face; then focus the next Initial here, or Approve allocation once everyone is initialled. */
function initial(ctx: Context, i: number) {
  ctx.send({ type: 'initial', now: ctx.now(), applicant: i }, false);
  if (!initialled(ctx.state()).has(i)) return;
  padFor = null; typingInitials = false; turning = i;
  refreshInitials(ctx.state());
  turning = null;
  ctx.announce(ini.announce(applicants[i]));
  const next = document.querySelector<HTMLElement>('[data-action="initial"]');
  (next ?? document.querySelector<HTMLElement>('[data-action="approve"]'))?.focus();
}
const stageEventsApproved = (s: State) => approved(s) ? [...s.events].reverse().find(e => e.type === 'approved') : undefined;
function afterApproval(s: State) {
  const ok = stageEventsApproved(s)!;
  const move = stageMove(s, 2);
  const noted = !move || departureNoted(s, 2);
  return `<p class="notice" id="approved-notice" tabindex="-1"><strong>${submittedPage.approved(hhmm(ok.at))}</strong></p>
  ${move ? departureCard(move, noted) : ''}${noted ? `<section class="cliffhanger" id="cliffhanger" tabindex="-1" aria-labelledby="next-title"><h2 id="next-title" class="visually-hidden">What happens next</h2>
  <p class="lead">${accepted(s) ? submittedPage.accepted : submittedPage.declined}</p>
</section>
  ${currentStage(s) === 2 ? `<section class="shift" id="shift" aria-labelledby="shift-title"><h2 id="shift-title">${nextStage3.title}</h2>
  <p><strong>${shiftName(Date.now())}</strong></p>
  <div class="actions">${button(nextStage3.begin, 'begin', true)}</div></section>` : ''}
  <p class="restart"><button type="button" class="link" data-action="replay">${submittedPage.replay}</button></p>${restartLink()}` : ''}`;
}
function endPage(s: State) {
  const sub = submitted(s)!, ok = stageEventsApproved(s);
  return `${eyebrow('Submitted')}<h1 tabindex="-1">${submittedPage.title}</h1>
  <dl class="fields"><dt>Intake</dt><dd>15</dd><dt>Submitted</dt><dd>${hhmm(sub.at)} · Coordinator ${candidateId}</dd><dt>Approval</dt><dd id="approval">${ok ? `<strong>${submittedPage.approved(hhmm(ok.at))}</strong>` : submittedPage.awaiting}</dd></dl>
  ${tracker(sub.at, !!ok, submittedPage.reviewer(you(s)), s.signature)}
  <p class="lead"><strong>${submittedPage.recordedAs}</strong></p>
  ${s.edition === 28 ? `<details><summary>View all ${sub.beds.filter(b => b !== null).length} placements</summary>${recordedTable(sub.beds)}</details>` : recordedTable(sub.beds)}
  ${notPlacedList(s)}
  <p class="caption">${recordedAsApplied}</p>
  ${ok ? afterApproval(s) : `<div id="approve-actions">${approveActions(s)}</div>`}`;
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
    if (s.screen !== 's2-board') { selected = null; returnedFrom.clear(); autoAsking = false; }
    if (s.screen !== 's2-end') { padFor = null; typingInitials = false; }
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
    const steps = s.edition === 28 ? ['Briefing', 'Messages', 'Allocation'] : ['Briefing', 'Messages', 'Timetable', 'Allocation'];
    const current = s.screen === 's2-brief' ? 0 : s.screen === 's2-messages' ? 1 : s.screen === 's2-timetable' ? 2 : steps.length - 1;
    return { title: 'Assignment 2', steps, current,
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
      case 'review-exchange': {
        const bed = Number(el.dataset.bedIndex), incoming = Number(el.dataset.incoming);
        const outgoing = el.dataset.outgoing === '' ? null : Number(el.dataset.outgoing);
        ctx.send({ type: 'exchange', bed, incoming, outgoing, now: ctx.now() }, false);
        refreshBoard(ctx, '#review-result'); watchMove(ctx);
        return true;
      }
      case 'undo-exchange':
        ctx.send({ type: 'undo-exchange', now: ctx.now() }, false);
        refreshBoard(ctx, '#review-person'); watchMove(ctx);
        return true;
      case 'card': {
        // Picking a card goes straight to the first empty bed (prototype 23, Muse playtest); on a phone the record becomes its one-line bar.
        const i = Number(el.dataset.card);
        if (selected === i) { selected = null; ctx.announce('Selection cleared.'); refreshBoard(ctx, `.pool [data-card="${i}"]`); return true; }
        select(ctx, i, true);
        ctx.announce(`${applicants[i]} selected. Choose a bed.`);
        refreshBoard(ctx);
        reveal(firstEmptyBed(ctx.state()));
        return true;
      }
      // Bed C-30 is never allocated from the board: it says why, and any selected card stays selected (prototype 21).
      case 'c30': {
        const note = document.querySelector<HTMLElement>('#c30-note');
        const text = boardText.c30(accepted(s));
        if (note) { note.textContent = text; note.hidden = false; }
        ctx.announce(text);
        return true;
      }
      case 'bed': {
        const b = Number(el.dataset.bed), occ = s.board[b];
        if (selected !== null) {
          // A new placement brings the next unplaced card back, with focus: Enter, Enter, Enter places everyone. A move stays on the bed.
          const who = selected, fresh = !pickedFromBed;
          place(ctx, who, b, pickedFromBed && pickedBed !== b ? pickedBed : null);
          refreshBoard(ctx, `[data-bed="${b}"]`);
          if (fresh) { const next = nextCard(who); if (next) reveal(next); }
          return true;
        }
        if (occ !== null) { ctx.send({ type: 'place', applicant: occ, bed: null, now: ctx.now() }, false); returnedFrom.delete(occ); watchMove(ctx); select(ctx, occ, true, b); ctx.announce(`${applicants[occ]} picked up from ${bedName(b)}. Choose a bed.`); }
        else ctx.announce('Select an applicant first.');
        refreshBoard(ctx, `[data-bed="${b}"]`);
        return true;
      }
      case 'to-beds': {
        // On a phone the record becomes a one-line bar, so the beds are in view.
        placing = true;
        document.querySelector('.record.active')?.classList.add('placing');
        reveal(firstEmptyBed(s));
        return true;
      }
      case 'show-record': {
        placing = false;
        refreshBoard(ctx, '.record [data-action="to-beds"]');
        return true;
      }
      case 'initial': {
        const i = Number(el.dataset.applicant);
        if (!Number.isInteger(i)) return true;
        if (s.initials || s.edition === 28) { initial(ctx, i); return true; }
        // The first time: a pad under that row. Focus goes to Type instead, the keyboard's way to initial.
        padFor = padFor === i ? null : i;
        refreshInitials(s, padFor === null ? `[data-applicant="${i}"]` : '#initials-region [data-action="initials-type"], #typed-initials');
        return true;
      }
      case 'initials-adopt': if (padFor !== null && s.initialsDraft) initial(ctx, padFor); return true;
      case 'initials-clear': ctx.send({ type: 'initials-draft', initials: null }, false); refreshInitialsPad(ctx.state(), '[data-action="initials-type"]'); return true;
      case 'initials-type': typingInitials = true; ctx.send({ type: 'initials-draft', initials: null }, false); refreshInitialsPad(ctx.state(), '#typed-initials'); return true;
      case 'initials-draw': typingInitials = false; ctx.send({ type: 'initials-draft', initials: null }, false); refreshInitialsPad(ctx.state(), '[data-action="initials-type"]'); return true;
      case 'unsubmit': selected = null; placing = false; ctx.send({ type: 'unsubmit', now: ctx.now() }); scrollTo(0, 0); return true;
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
      case 'auto': {
        // Placements made by hand are not replaced without asking (phase 14).
        if (handPlaced(s) > 0) { autoAsking = true; setTools(s, '#auto-question'); return true; }
        autoAllocate(ctx); return true;
      }
      case 'auto-replace': autoAsking = false; setTools(s, '[data-action="auto"]'); autoAllocate(ctx); return true;
      case 'auto-cancel': closeAutoQuestion(s); return true;
      case 'clear-board': selected = null; returnedFrom.clear(); ctx.send({ type: 'clear-board', now: ctx.now() }, false); ctx.announce('Board cleared.'); refreshBoard(ctx, '[data-action="clear-board"]'); return true;
      case 'submit': selected = null; ctx.send({ type: 'submit', now: ctx.now() }); scrollTo(0, 0); return true;
      case 'replay': ctx.send({ type: 'replay', now: ctx.now() }); scrollTo(0, 0); return true;
      default: return false;
    }
  },
  afterRender(ctx) { watchChat(ctx); watchAnswers(ctx); watchMove(ctx); },
};

/** Listeners that live for the page: drag-and-drop on the board. */
export function bindStage2(app: HTMLElement, ctx: Context) {
  app.addEventListener('change', event => {
    const id = (event.target as HTMLElement).id;
    if (id === 'review-person' || id === 'review-bed') updateProposal(ctx.state(), id);
  });
  document.addEventListener('visibilitychange', () => watchPeople(ctx));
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
  // Typed initials: kept as typed, up to 4 characters.
  app.addEventListener('input', e => {
    const el = e.target as HTMLInputElement;
    if (el.id !== 'typed-initials' || ctx.state().screen !== 's2-end') return;
    const text = el.value.slice(0, maxInitials);
    ctx.send({ type: 'initials-draft', initials: text.trim() ? { kind: 'typed', text } : null }, false);
    const b = document.querySelector<HTMLButtonElement>('#initials-adopt'); if (b) b.disabled = !ctx.state().initialsDraft;
  });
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
    // Dragged from a bed onto an occupied bed: a swap, as with a click (phase 14).
    const fromBed = ctx.state().board.indexOf(i), to = t.dataset.bed !== undefined ? Number(t.dataset.bed) : null;
    place(ctx, i, to, fromBed >= 0 && to !== null && to !== fromBed ? fromBed : null);
    refreshBoard(ctx);
  });
}

