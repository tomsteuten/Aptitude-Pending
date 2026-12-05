// Stage 3 — The night shift: the briefing; the Ellery encounter (R. Ellery online, their record, the boarding list and the
// decision: confirm it as it stands, or strike its contact lines and submit a correction while Coordinator 0347 is seen viewing);
// the sharp departure move and Ellery's voicemail; the player's own record as a receipt; then 0347's message.
// Wording in docs/stage-3.md (prototype 24: the Ellery encounter).
import {
  replyText, elleryOpening, peopleText, nightShift, shiftName, recap, recordCheck, elleryChat, boardingList as bl, drawing, voicemail, watcherMessage, stage3End, stage3Log,
  coordinatorLog, recordedAsApplied, ellery, elleryIndex, bedName, bedCount, applicants, applicantName, deviceVolume, ui,
} from '../content';
import { portrait } from '../portrait';
import { elleryQuestions } from '../content';
import { signatureSvg } from '../signature';
import {
  transportUpdated, stage3Screens, offerOutcome, stageStartedAt, departureAtStageStart, departureAt, intake14DepartedAt, watcherSentAt,
  voicemailAt, listened, reviewAt, sharpThisAttempt, sharpMove, stageMove, departureNoted, elleryViewed, elleryBed, currentStage,
  approvedInitials, attended, recordedAllocation, autoBoard, notPlaced, decision, struckLines, watchedAt, sentReply, saidLinesNow, said,
  typingNow, elleryOffline, watchDue, receiptDone, maxReply, type Event, type Said, type State,
} from '../state';
import { button, greeting, hhmm, clock, noticeSlot, departureCard, restartLink, escape, attachment, you } from '../ui';
import { strikeAttrs } from '../ui/strike';
import { openDialog } from '../ui/dialog';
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
    case 'stage': return e.stage === 3 ? [e.replay ? stage3Log.restarted : stage3Log.started(shiftName(e.at)), ...(!e.replay && transportUpdated({...s,events:s.events.slice(0,s.events.indexOf(e))}) ? [peopleText.transport] : [])] : null;
    // The encounter is recorded as it happens, silently; only the decision and a sent message are logged.
    case 'decided': return e.lines.length ? [`<strong>${stage3Log.elleryCorrected(e.lines.length)}</strong>`, stage3Log.viewedCorrection] : [`<strong>${stage3Log.elleryConfirmed}</strong>`];
    case 'sent': return [stage3Log.message];
    case 'struck': case 'watched': case 'erased': case 'said': case 'receipt': return [];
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

// ---- 2. The Ellery encounter ------------------------------------------------------------------------------
/** 0402's last response: a tile drawn by hand in grey pencil (red pen is only ever Ellery's). Seven strokes; its text is on the page. */
const drawnStrokes = `<g fill="none" stroke="#6f7470" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M22 30c9-6 20-9 31-6"/><path d="M70 22c4 10 3 22-3 31"/><path d="M30 46c6 4 9 11 7 19"/><path d="M50 40l12 14-14 9"/>
  <path d="M24 78c10-3 21-1 30 4"/><path d="M66 70c6 2 10 7 11 13"/><path d="M78 40c-3 4-4 8-2 12"/></g>`;
const drawnTile = (cls: string, label?: string) => `<svg class="tile drawn ${cls}" viewBox="0 0 100 100" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} focusable="false">${drawnStrokes}</svg>`;
/** The drawing as an attachment Ellery sent: the caption is on screen, not only in the alt text. */
const drawingAttachment = () => `<button type="button" class="attachment drawing-attachment" data-action="drawing" aria-haspopup="dialog">${drawnTile('thumb')}
  <span class="attachment-text"><span class="attachment-label">${drawing.label}</span><span class="caption">${drawing.caption}</span></span><span class="attachment-open" aria-hidden="true">${ui.openAttachment.split(' ')[0]}</span></button>`;
const drawingView = () => `<figure class="location drawing-view">${drawnTile('large', drawing.alt)}<figcaption>${drawing.caption}</figcaption></figure>`;

// -- The record: each contact line can be struck, in the player's own ink, then restored --
function contactLine(s: State, i: number) {
  const text = recordCheck.elleryLines[i], struck = struckLines(s).includes(i), done = !!decision(s);
  const control = done ? '' : `<button type="button" class="secondary strike-button" data-action="strike" data-line="${i}" aria-label="${struck ? recordCheck.restore : recordCheck.strike}: ${text}">${struck ? recordCheck.restore : recordCheck.strike}</button>`;
  return `<span class="contact-text${struck ? ' struck-by-you' : ''}"><span class="hand">${text}</span>${struck ? `<span class="visually-hidden"> ${recordCheck.struckSpoken}</span><span class="struck-tag" aria-hidden="true">${recordCheck.struckByYou}</span>` : ''}</span>${control}`;
}
const contactList = (s: State) => `<ul class="contact strikeable">${recordCheck.elleryLines.map((_, i) => `<li id="contact-${i}">${contactLine(s, i)}</li>`).join('')}</ul>`;
/** The three lines Ellery is talking about, directly under the conversation (phase 14), with what removing one means. */
const contactSection = (s: State, now: number) => `<section class="contact-block" id="contact-block" aria-labelledby="contact-title">
  <div class="contact-head"><h2 id="contact-title">${recordCheck.elleryContact}</h2><span id="viewing-slot">${viewingChip(s, now)}</span></div>
  <p class="caption contact-explain">${recordCheck.contactExplain}</p><div id="contact-list">${contactList(s)}</div></section>`;
/** Coordinator 0347's chip, from the player's first strike: the only place it carries 0347's status. */
function viewingChip(s: State, now: number) {
  if (watchedAt(s) === null) return '';
  return `<span class="viewing viewing-record" id="viewing"><span class="avatar" aria-hidden="true">47</span><span class="viewing-text"><span>${elleryChat.viewing}</span>
  <span class="viewing-status">${elleryChat.viewingStatus(clock(intake14DepartedAt(s, now), now))}</span></span></span>`;
}
/** Outlined means out: solid only if the player gave Ellery a bed in Stage 2, and not once they have gone offline. */
const elleryOut = (s: State) => ellerysBed(s) === null || elleryOffline(s);
/** The rest of Ellery's record, compact, last on the screen and always shown, so every player can meet the bees (phase 14). */
function recordArticle(s: State) {
  const offered = `${recordCheck.elleryOffered[1]} <span class="additional">“${recordCheck.elleryReason}”</span>`;
  return `<article class="coord open check-record compact-record" aria-labelledby="check-title"><div class="coord-head">${portrait(ellery, { size: 'md', out: ellerysBed(s) === null })}
    <span class="coord-name"><strong id="check-title">Candidate 0291 · ${ellery}</strong></span></div>
    <div class="coord-body">${fields([[recordCheck.ellery('')[1][0], recordCheck.elleryStatus(ellerysBed(s))], [recordCheck.elleryOffered[0], offered],
      [recordCheck.elleryDependants[0], `<span class="additional">“${recordCheck.elleryDependants[1]}”</span>${attachment('hives')}`]])}</div></article>`;
}

// -- R. Ellery, online: their lines arrive one at a time after "R. Ellery is typing…"; the player can write once --
function saidText(s: State, line: Said): string {
  switch (line) {
    case 'open-0': return elleryOpening(said(s, 'open-0')?.rule);
    case 'open-1': case 'open-2': return elleryChat.opening[Number(line.slice(5))];
    case 'watched': return elleryChat.watched;
    case 'restored': return elleryChat.restored;
    case 'erased': return elleryChat.erased;
    case 'thanks': return (s.edition === 28 ? elleryQuestions.find(q => q.ask === sentReply(s)?.text)?.answer : undefined) ?? replyText(said(s, 'thanks')?.rule);
    case 'after': return decision(s)?.lines.length ? elleryChat.afterCorrect : elleryChat.afterConfirm;
    case 'last': return elleryChat.last;
  }
}
const ellerysItem = (s: State, e: { line: Said; at: number }) => `<li class="said" id="said-${e.line}">${e.line === 'last' ? drawingAttachment() : ''}
  <span class="said-text"><span class="visually-hidden">${ellery}: </span>${saidText(s, e.line)}</span><span class="said-time">${hhmm(e.at)}</span></li>`;
/** The player's message, as typed (escaped), with Seen once Ellery has started on their answer. */
function sentItem(s: State) {
  const m = sentReply(s)!;
  return `<li class="said mine" id="said-sent"><span class="said-text"><span class="visually-hidden">${elleryChat.you}: </span>${escape(m.text)}</span>
  <span class="said-time">${elleryChat.you} · ${hhmm(m.at)}</span><span class="seen" id="sent-seen">${seenText(s)}</span></li>`;
}
/** "Seen {HH:MM}" under the player's message, once Ellery has started on their answer. */
function seenText(s: State) {
  const m = sentReply(s), t = typingNow(s), thanks = said(s, 'thanks');
  const seen = thanks ? thanks.at : t?.line === 'thanks' ? t.from : null;
  return !m || seen === null ? '' : ui.seen(hhmm(Math.max(seen, m.at)));
}
/** The conversation, in the order things happened: Ellery's lines, and the player's message where it was sent. */
function threadItems(s: State): { id: string; html: () => string }[] {
  const lines = saidLinesNow(s), m = sentReply(s);
  const items = lines.map(e => ({ id: `said-${e.line}`, at: e.at, order: 0, html: () => ellerysItem(s, e) }));
  if (m) items.push({ id: 'said-sent', at: m.at, order: 1, html: () => sentItem(s) });
  return items.sort((x, y) => x.at - y.at || x.order - y.order);
}
const typingLine = (s: State) => typingNow(s) ? `<p class="typing-line chat-typing" id="ellery-typing"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>${ui.typing(ellery)}</p>` : '';
const chatHead = (s: State) => `${portrait(ellery, { size: 'md', out: elleryOut(s) })}<span class="chat-name"><strong id="chat-title">${elleryChat.name}</strong>
  <span class="chat-status${elleryOffline(s) ? ' offline' : ''}"><span class="presence-dot" aria-hidden="true"></span>${elleryOffline(s) ? elleryChat.offline : elleryChat.online}</span></span>`;
/** The reply box is folded behind "Write to R. Ellery" (phase 14); a kept draft opens it. This page view only. */
let replyOpen = false;
function replyBox(s: State) {
  const m = sentReply(s);
  if (m) return `<p class="caption reply-sent" id="reply-sent" tabindex="-1">${elleryChat.sent(hhmm(m.at))}</p>`;
  if (decision(s)) return '';
  if (s.edition === 28) return `<fieldset class="question-list"><legend>Ask Ellery</legend>${elleryQuestions.map((q, i) => button(q.ask, 'ask-ellery', false, false, `data-question="${i}"`)).join('')}</fieldset>`;
  if (s.draft) replyOpen = true;
  if (!replyOpen) return `<div class="reply-open">${button(elleryChat.write, 'write-reply', false, false, 'aria-expanded="false" aria-controls="reply-slot" id="write-reply"')}</div>`;
  return `<div class="reply-box" id="reply-box"><label class="field-label" for="reply-text">${elleryChat.replyLabel}</label>
  <textarea id="reply-text" class="text" rows="2" maxlength="${maxReply}" autocomplete="off" aria-describedby="reply-limit">${escape(s.draft)}</textarea>
  <div class="reply-row"><span class="caption" id="reply-limit">${elleryChat.limit}</span>${button(elleryChat.send, 'send-reply', false, !s.draft.trim(), 'id="send-reply"')}</div></div>`;
}
const chatSection = (s: State) => `<section class="chat encounter" aria-labelledby="chat-title"><div class="chat-head" id="chat-head">${chatHead(s)}</div>
  <ol class="thread" id="thread" aria-live="polite">${threadItems(s).map(i => i.html()).join('')}</ol>
  <div id="typing-slot">${typingLine(s)}</div><div id="reply-slot">${replyBox(s)}</div></section>`;

// -- The boarding list: who stands where, and after the decision who moved and why --
type Row = { who: number | 'you'; bed: string | null; before: string; after: string; strike: string | null; out: boolean };
function boardingRows(s: State): Row[] {
  const beds = recordedAllocation(s) ?? autoBoard(), d = decision(s), confirmed = !!d && d.lines.length === 0, at = d ? hhmm(d.at) : '';
  const last = beds[bedCount - 1] !== null && beds[bedCount - 1] !== undefined ? bedCount - 1 : beds.reduce((m: number, x, i) => x === null ? m : i, -1);
  const eb = elleryBed(s), rows: Row[] = [];
  const placed = (b: number): Row => {
    const note = beds[b] === elleryIndex && confirmed ? `${bl.placed} · ${bl.confirmedBasis}` : bl.placed;
    return { who: beds[b]!, bed: bedName(b), before: note, after: note, strike: null, out: false };
  };
  if (eb !== null && eb !== last) rows.push(placed(eb));
  if (last >= 0) rows.push(placed(last));
  const mine = declined(s) ? bl.heldNotConfirmed : bl.notConfirmed;
  const fixed = !!d && d.lines.length > 0;
  rows.push({ who: 'you', bed: bedName(bedCount), before: mine, after: fixed ? bl.underReview : mine, strike: fixed ? `bl-${d!.at}` : null, out: false });
  const left = notPlaced(beds), passed = confirmed && left.includes(elleryIndex), leftAfter = passed ? left.filter(i => i !== elleryIndex) : left;
  for (const i of left) {
    const before = i === left[0] ? bl.firstInLine : bl.notPlaced;
    const after = passed && i === elleryIndex ? bl.passedOver(at) : i === leftAfter[0] ? bl.firstInLine : bl.notPlaced;
    rows.push({ who: i, bed: null, before, after, strike: before === after ? null : `${i === elleryIndex ? 'bl' : 'bn'}-${d!.at}`, out: true });
  }
  return rows;
}
function boardingRow(s: State, r: Row) {
  const name = r.who === 'you' ? bl.you(you(s)) : applicants[r.who];
  const status = r.strike ? `<span ${strikeAttrs(r.strike, s.played, 'row-change')}><del>${r.before}</del><span class="visually-hidden"> (removed)</span> <strong class="recorded-value">${r.after}</strong></span>` : r.after;
  return `<li class="board-row${r.out ? ' out' : ''}${r.who === 'you' ? ' mine' : ''}">${portrait(r.who === 'you' ? 'Candidate 0418' : applicants[r.who], { out: r.out })}
  <span class="board-who"><strong>${name}</strong><span class="caption">${[r.bed, status].filter(Boolean).join(' · ')}</span></span></li>`;
}
function boardingSection(s: State) {
  const rows = boardingRows(s), cut = rows.findIndex(r => r.who === 'you') + 1;
  return `<section class="boarding" id="boarding" aria-labelledby="boarding-title"><h2 id="boarding-title">${bl.title} <span class="caption">· ${bl.seats}</span></h2>
  <ol class="boarding-list">${rows.slice(0, cut).map(r => boardingRow(s, r)).join('')}<li class="seat-line"><span>${bl.line}</span></li>${rows.slice(cut).map(r => boardingRow(s, r)).join('')}</ol></section>`;
}

// -- The decision: one button, whose words follow the record; signed --
/** Just above the button: Ellery's newest line, when it arrived out of view (phase 14). Hidden from screen readers, who hear the thread. */
const echoSlot = '<p class="ellery-echo" id="ellery-echo" aria-hidden="true" hidden></p>';
function decisionBlock(s: State) {
  const d = decision(s);
  if (!d) {
    const n = struckLines(s).length;
    return `<p class="decision-note" id="decision-note">${n ? recordCheck.correctionNote(n, releasedTo(s)) : recordCheck.confirmNote(ellerysBed(s) === null)}</p>
    ${echoSlot}<div class="actions">${button(n ? recordCheck.correct : recordCheck.confirm, 'decide', true, false, 'id="decide"')}</div>`;
  }
  const n = d.lines.length;
  return `<div class="notice decided" id="decided" tabindex="-1"><p><strong>${n ? recordCheck.corrected(hhmm(d.at)) : recordCheck.confirmed(hhmm(d.at))}</strong></p>
  ${n ? `<p>${recordCheck.correctedLine(n)}</p>` : ''}${s.signature ? `<p class="signed"><span class="caption">${ui.signed}</span>${signatureSvg(s.signature, 'signature small')}</p>` : ''}</div>
  ${echoSlot}<div class="actions">${button('Continue →', 'next', true)}</div>`;
}
/** Who a correction would release the player's place to: the highest-ranked person not placed, as at Departure. */
const releasedTo = (s: State) => { const left = notPlaced(recordedAllocation(s) ?? autoBoard()); return left.length ? applicants[left[0]] : null; };
/** Phase 14, on every screen size: Ellery first, then the lines they mean, the cost beside the button, the boarding list, the rest of the record. */
function recordPage(s: State, now: number) {
  return `${noticeSlot(s)}<div class="encounter-top">${eyebrow(recordCheck.eyebrow)}<h1 tabindex="-1">${recordCheck.title('0291')}</h1>
  <p class="intro">${recordCheck.assigned} ${recordCheck.intro}</p></div>
  ${chatSection(s)}${contactSection(s, now)}
  <section class="decision-slot" id="decision-slot" aria-label="${recordCheck.eyebrow}">${decisionBlock(s)}</section>
  ${boardingSection(s)}${recordArticle(s)}`;
}

// -- Updating the encounter in place, so focus stays where the player is --
const set = (sel: string, html: string) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
/** A line of Ellery's that arrives out of view is echoed just above the decision (phase 14). Screen readers hear the thread itself. */
function echo(s: State, el: HTMLElement | null, line: Said | null) {
  const out = document.querySelector<HTMLElement>('#ellery-echo');
  if (!out || !el || !line) return;
  const r = el.getBoundingClientRect(), top = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
  const inView = r.bottom > top && r.top < innerHeight;
  const e = said(s, line);
  out.hidden = inView || !e;
  out.textContent = inView || !e ? '' : elleryChat.echo(hhmm(e.at), saidText(s, line), line === 'last');
}
function refreshThread(s: State) {
  const thread = document.querySelector('#thread');
  if (!thread) return;
  for (const item of threadItems(s)) if (!thread.querySelector(`#${item.id}`)) {
    thread.insertAdjacentHTML('beforeend', item.html());
    if (item.id.startsWith('said-') && item.id !== 'said-sent') echo(s, thread.querySelector<HTMLElement>(`#${item.id}`), item.id.slice(5) as Said);
  }
  set('#sent-seen', seenText(s));
  set('#typing-slot', typingLine(s));
  set('#chat-head', chatHead(s));
}
let typingTimer = 0;
/** Typing first: 1.6 s for the first line and the last, 1.2 s for the rest. People type; the Service never does. */
const typingMs = (line: Said) => line === 'open-0' || line === 'last' ? 1600 : 1200;
function watchEllery(ctx: Context) {
  clearTimeout(typingTimer);
  watchChip(ctx);
  const s = ctx.state(), t = typingNow(s);
  if (!t) return;
  typingTimer = window.setTimeout(() => {
    ctx.send({ type: 'say', now: ctx.now(), line: t.line }, false);
    if (ctx.state().screen !== 's3-record') return;
    refreshThread(ctx.state());
    watchEllery(ctx);
  }, Math.max(0, t.from + typingMs(t.line) - ctx.now()));
}
/** 0347 opens the record once a line is struck and Ellery's opening lines are in. The click path says so. */
function watchChip(ctx: Context) {
  if (!watchDue(ctx.state())) return;
  ctx.send({ type: 'watch', now: ctx.now() }, false);
  set('#viewing-slot', viewingChip(ctx.state(), ctx.now()));
  set('#typing-slot', typingLine(ctx.state()));
  ctx.announce(`${elleryChat.viewing}.`);
}
/** Continue while Ellery is still typing delivers their lines at once. */
function deliverAll(ctx: Context) {
  for (let t = typingNow(ctx.state()); t; t = typingNow(ctx.state())) {
    const before = ctx.state().events.length;
    ctx.send({ type: 'say', now: ctx.now(), line: t.line }, false);
    if (ctx.state().events.length === before) break;
  }
  clearTimeout(typingTimer);
  refreshThread(ctx.state());
}

// ---- 3. The sharp move, then the voicemail ---------------------------------------------------------------------
function callPage(s: State, now: number) {
  const at = voicemailAt(s), move = sharpMove(s);
  const card = s.edition === 27 && sharpThisAttempt(s) && move ? departureCard(move, at !== null).replace('data-action="continue-departure"', 'data-action="voicemail"') : '';
  if (at === null) return `${noticeSlot(s)}${eyebrow(voicemail.eyebrow)}<h1 tabindex="-1" class="visually-hidden">${voicemail.eyebrow}</h1>${card}`;
  return `${noticeSlot(s)}${eyebrow(voicemail.eyebrow)}<h1 tabindex="-1" class="visually-hidden">${voicemail.eyebrow}</h1>${card}
  <section class="call" id="call" tabindex="-1" aria-labelledby="call-title"><div class="call-head">${portrait(ellery, { size: 'md', out: ellerysBed(s) === null })}
    <span><strong id="call-title">${voicemail.missed}</strong><span class="caption">${clock(at, now)} · ${voicemail.length}</span></span></div>
    <figure class="voicemail"><figcaption class="visually-hidden">${voicemail.player}</figcaption>
    <audio controls preload="metadata" src="${soundUrl('voicemail-mix')}" aria-label="${voicemail.player}" aria-describedby="voicemail-volume"></audio>
    <p class="caption" id="voicemail-volume">${deviceVolume}</p></figure>
    <section class="transcript" aria-labelledby="transcript-title"><h2 id="transcript-title">${voicemail.transcript}</h2>
    <dl>${voicemail.lines.map(([who, text]) => `<dt>${who}</dt><dd${who === ellery ? ' class="words"' : ''}>${text}</dd>`).join('')}</dl></section></section>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

// ---- 4. The player's own record (a receipt, no form), then 0347's message and the final allocation ---------------------
function contactLines(s: State) {
  const l = recordCheck.selfLines, at = voicemailAt(s), d = decision(s);
  const bed = ellerysBed(s);
  return [l.comment, l.annotation, ...(elleryViewed(s) ? [l.record] : []), ...(bed ? [l.allocated(bed)] : []), ...(approvedInitials(s).has(elleryIndex) ? [l.initialled] : []),
    ...(at !== null ? [l.voicemail(hhmm(at), listened(s))] : []),
    ...(d ? [d.lines.length ? l.corrected(d.lines.length) : l.confirmed] : []), ...(sentReply(s) ? [l.message] : [])];
}
/** 0347's message: a voice note since prototype 23, never autoplayed, with its transcript always visible. */
function watcherNote(s: State, now: number) {
  return `<figure class="message">${portrait('Coordinator 0347', { size: 'md' })}<figcaption><strong>${watcherMessage.from}</strong>
  <span class="caption message-meta">${watcherMessage.meta(clock(watcherSentAt(s, now), now), clock(intake14DepartedAt(s, now), now))}</span>
  ${s.edition === 28 ? '<span class="caption">Account permissions: may amend allocation records after departure.</span>' : ''}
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
  const review = reviewAt(s)!, d = decision(s), done = receiptDone(s);
  const [label, before] = recordCheck.reservation[declined(s) ? 'declined' : 'accepted'];
  const fixed = !!d && d.lines.length > 0;
  const basis = fixed ? `<strong>${recordCheck.basisCorrected(hhmm(d!.at))}</strong>` : recordCheck.basisVoicemail(hhmm(voicemailAt(s) ?? review));
  const move = stageMove(s, 3), noted = !move || departureNoted(s, 3);
  return `${eyebrow(recordCheck.reviewEyebrow)}<h1 tabindex="-1">${recordCheck.selfTitle}</h1>
  <p class="intro">${recordCheck.assigned}</p>
  <article class="coord open check-record" aria-labelledby="self-title"><div class="coord-head">${portrait('Candidate 0418', { size: 'md' })}
    <span class="coord-name"><strong id="self-title">Candidate ${recordCheck.candidate(escape(s.name))}</strong></span></div>
    <div class="coord-body"><dl ${strikeAttrs(`res-${review}`, s.played, 'fields reservation')}>
      <dt>${recordCheck.candidateLabel}</dt><dd>${recordCheck.candidate(escape(s.name))}</dd>
      <dt>${label}</dt><dd><del>${before}</del><span class="visually-hidden"> (removed)</span> <strong class="recorded-value">${recordCheck.underReview}</strong></dd>
      <dt>${recordCheck.selfContact}</dt><dd>${list(contactLines(s))}</dd>
      <dt>${recordCheck.basis}</dt><dd>${basis}</dd></dl></div></article>
  <p class="lead self-line">${fixed ? recordCheck.selfCorrected : recordCheck.selfConfirmed}</p>
  <p class="caption">${recordedAsApplied}</p>
  ${done ? `${move ? departureCard(move, noted) : ''}${noted ? finalBlock(s, now) : ''}` : `<div class="actions">${button('Continue →', 'receipt', true)}</div>`}`;
}

// ---- Stage -----------------------------------------------------------------------------------------------
export const stage3: Stage = {
  screens: stage3Screens,
  page(s, now) {
    switch (s.screen) {
      case 's3-record': return recordPage(s, now);
      case 's3-call': return callPage(s, now);
      case 's3-end': return endPage(s, now);
      default: return briefPage(s, now);
    }
  },
  activity,
  sidebar(s) {
    const current = ({ 's3-brief': 0, 's3-record': 1, 's3-call': 1, 's3-end': 2 } as Record<string, number>)[s.screen] ?? 0;
    return { title: 'Assignment 3', steps: ['Briefing', 'Record check', 'Review'], current, progress: null, feedTitle: coordinatorLog };
  },
  click(action, el, ctx: Context) {
    const s = ctx.state();
    switch (action) {
      case 'strike': {
        const i = Number(el.dataset.line);
        ctx.send({ type: 'strike', now: ctx.now(), line: i }, false);
        const now = ctx.state();
        set(`#contact-${i}`, contactLine(now, i));
        set('#decision-slot', decisionBlock(now));
        document.querySelector<HTMLElement>(`[data-line="${i}"]`)?.focus();
        ctx.announce(`${recordCheck.elleryLines[i]}${struckLines(now).includes(i) ? ` ${recordCheck.struckSpoken}` : ''}.`);
        watchEllery(ctx);
        return true;
      }
      case 'write-reply': {
        replyOpen = true;
        set('#reply-slot', replyBox(ctx.state()));
        document.querySelector<HTMLElement>('#reply-text')?.focus();
        return true;
      }
      case 'ask-ellery':
      case 'send-reply': {
        if (action === 'ask-ellery') {
          const q = elleryQuestions[Number(el.dataset.question)];
          if (!q || s.edition !== 28) return true;
          ctx.send({ type: 'draft', value: q.ask, now: ctx.now() }, false);
        }
        ctx.send({ type: 'send-reply', now: ctx.now() }, false);
        if (!sentReply(ctx.state())) return true;
        set('#reply-slot', replyBox(ctx.state()));
        refreshThread(ctx.state());
        document.querySelector<HTMLElement>('#reply-sent')?.focus();
        watchEllery(ctx);
        return true;
      }
      case 'decide': ctx.send({ type: 'decide', now: ctx.now() }); document.querySelector<HTMLElement>('#decided')?.focus(); return true;
      case 'next':
        // Continue while Ellery is still typing delivers their lines at once; the next press continues.
        if (s.screen !== 's3-record' || !decision(s) || !typingNow(s)) return false;
        deliverAll(ctx);
        document.querySelector<HTMLElement>('#thread li:last-child')?.setAttribute('tabindex', '-1');
        document.querySelector<HTMLElement>('#thread li:last-child')?.focus();
        return true;
      case 'drawing':
        if (!attended(s, 'drawing')) ctx.send({ type: 'attend', now: ctx.now(), what: 'drawing' }, false);
        openDialog(drawing.label, drawingView(), el);
        return true;
      case 'receipt': {
        ctx.send({ type: 'receipt', now: ctx.now() });
        (document.querySelector<HTMLElement>('#dep-card[tabindex]') ?? document.querySelector<HTMLElement>('#cliffhanger'))?.focus();
        return true;
      }
      case 'voicemail': ctx.send({ type: 'voicemail', now: ctx.now() }); document.querySelector<HTMLElement>('#call')?.focus(); return true;
      case 'continue-departure': ctx.send({ type: 'continue-departure', now: ctx.now() }); document.querySelector<HTMLElement>('#cliffhanger')?.focus(); return true;
      case 'replay': ctx.send({ type: 'replay', now: ctx.now() }); scrollTo(0, 0); return true;
      // Ellery's hives photo: opening it is recorded silently; the dialog opens as for any attachment (main.ts).
      case 'attachment': if (el.dataset.photo === 'hives' && !attended(s, 'hives')) ctx.send({ type: 'attend', now: ctx.now(), what: 'hives' }, false); return false;
      default: return false;
    }
  },
  afterRender(ctx) {
    clearTimeout(typingTimer);
    if (ctx.state().screen !== 's3-record') replyOpen = false;
    if (ctx.state().screen === 's3-record') watchEllery(ctx);
    // Pressing Play is recorded once per attempt. The voicemail is the player's own choice: it plays whatever the game-sound setting.
    const audio = document.querySelector<HTMLAudioElement>('.voicemail audio');
    audio?.addEventListener('play', () => { if (!listened(ctx.state())) ctx.send({ type: 'listened', now: ctx.now() }, false); });
    // 0347's voice note: pressing Play is recorded silently (nothing logged).
    document.querySelector<HTMLAudioElement>('audio.voice-note')?.addEventListener('play', () => { if (!attended(ctx.state(), 'voice')) ctx.send({ type: 'attend', now: ctx.now(), what: 'voice' }, false); });
  },
};

/** Listeners that live for the page: writing to Ellery. Ellery reacts to writing and erasing, never to the words. */
export function bindStage3(app: HTMLElement, ctx: Context) {
  app.addEventListener('input', e => {
    const el = e.target as HTMLTextAreaElement;
    if (el.id !== 'reply-text' || ctx.state().screen !== 's3-record') return;
    const before = ctx.state().events.length;
    ctx.send({ type: 'draft', now: ctx.now(), value: el.value }, false);
    const b = document.querySelector<HTMLButtonElement>('#send-reply'); if (b) b.disabled = !ctx.state().draft.trim();
    if (ctx.state().events.length !== before) { set('#typing-slot', typingLine(ctx.state())); watchEllery(ctx); }
  });
}
