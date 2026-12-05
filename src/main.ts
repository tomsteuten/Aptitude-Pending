import './style.css';
import '@fontsource-variable/inter';
import { candidateId, nextCandidateId, titles, secondWindow, consoleLine, prototypeLabel, changedComment, locations, ui } from './content';
import { strokePath, pointCount, maxStrokes, maxPoints, padWidth, padHeight } from './signature';
import { setSound, isOn, preference, unlock, isUnlocked, setLoops, setHidden, cue, vibrate, rememberOn, pullAway, soundState } from './sound';
import {
  initial, restore, reduce, storageKey, previousStorageKey, sharpMove, startedAt, isItem, canWithdraw, canSubmitAbout, dayOneEndedAt, onStage2, playtestDay1, playtestStage2, playtestStage3, playtestEnding,
  boardingRows, departureAt, departedAt, endedAt, epilogueSeen, onlineCount, freshMove, approved, currentStage, finalChoice, notApplied, ending, type Action, type State, type Event,
} from './state';
import { pad, feedTime, noticeText, clock, hhmm, attachmentView, restartButton, restartConfirm } from './ui';
import { bell, refreshBell, toggleBell, bellOpen, notifications, toast, clearToasts, keepToasts } from './ui/notify';
import { departurePill, syncDeparture, type DepartureText } from './ui/departure';
import { onlineLine } from './ui/presence';
import { playStrikes, resetStrikes } from './ui/strike';
import { openDialog } from './ui/dialog';
import { signTag } from './ui/tracker';
import { stage1, signatureRegion, setTypingSignature, previousResponse } from './stages/stage1';
import { stage2, watchPeople, bindStage2, refreshInitialsPad, closeAutoQuestion } from './stages/stage2';
import { stage3, bindStage3 } from './stages/stage3';
import { stage4, bindStage4, refreshResponse, responseStroke } from './stages/stage4';
import { bindClosing, closingClick, watchBoarding } from './stages/closing';
import { epilogueStage } from './stages/epilogue';
import type { Context, Stage } from './stages/types';

const app = document.querySelector<HTMLDivElement>('#app')!;
let storageAvailable = true;
let ownershipStored = false;
let state: State = initial(Date.now());
let secondary = true;
let booting = true;
let playSoundOnLoad = false;
const ownerKey = 'aptitude-pending:active-window';
const windowId = Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-');

function ownsSave() {
  if (secondary) return false;
  if (!ownershipStored) return true;
  try {
    const owner = localStorage.getItem(ownerKey);
    if (owner && owner !== windowId) { showLocked(); return false; }
  } catch { storageAvailable = false; }
  return true;
}

const stages: Stage[] = [stage1, stage2, stage3, stage4, epilogueStage];
/** The stage that owns a screen. While withdrawn, the stage being resumed. */
const stageOf = (s: State): Stage => { const where = s.screen === 'withdrawn' && s.resumeScreen ? s.resumeScreen : s.screen; return stages.find(d => d.screens.includes(where)) ?? stage1; };
const button = (text: string, action: string, primary = false) => `<button type="button" data-action="${action}" class="${primary ? 'primary' : 'secondary'}">${text}</button>`;

// ---- Persistence ----------------------------------------------------------------------
function save() { if (!ownsSave()) return; try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { storageAvailable = false; } }
function send(action: Action, redraw = true) {
  if (!ownsSave()) return;
  const before = state.events.length;
  const notesBefore = new Set(notifications(state).map(n => n.id));
  const onlineBefore = onlineCount(state);
  state = reduce(state, action);
  save();
  if (redraw) render(); else refreshChrome();
  const added = state.events.slice(before);
  // Stings arrive as toasts when they happen; a reload never replays them, but the bell keeps them.
  // A sting's toast is read as soon as its page has been shown: the count only ever means something not yet seen.
  for (const n of notifications(state).reverse()) if (!notesBefore.has(n.id) && n.toast && !state.read.includes(n.id)) { toast(n, () => undefined); markRead([n.id]); }
  const online = onlineCount(state);
  if (added.length || online !== onlineBefore) {
    announceEvents(added, online !== onlineBefore ? `${ui.online(online)}.` : '');
    // The Stage 2 approval: the hum has just cut to silence (it is no longer wanted), then the stamp.
    if (added.some(e => e.type === 'approved')) cue('stamp', stampAfterMs);
    // The final allocation, confirmed in the player's name. The Unapplied ending is silent: the coach stops, nothing else.
    else if (added.some(e => (e.type === 'final' && e.ending !== 'unapplied') || (e.type === 'withdrawn' && currentStage(state) === 4))) { cue('stamp'); cue('flap'); pullAway(); }
    else if (added.some(e => e.type === 'final' || e.type === 'unapplied')) { /* silence */ }
    else if (added.some(e => e.type === 'voicemail')) { cue('buzz'); vibrate(); }
    // Departure opens: the boarding announcement, once, faint, under the coach (never on a reload: only when the stage begins).
    else if (added.some(e => e.type === 'stage' && e.stage === 4)) cue('announce', announceAfterMs);
    else if (added.some(e => e.type === 'applied' || e.type === 'submitted' || e.type === 'decided')) cue('print');
    else if (added.some(e => activity(e).length)) cue('tick');
  }
}
const stampAfterMs = 700, announceAfterMs = 2000;
const announce = (text: string) => { const el = document.querySelector('#announce'); if (el) el.textContent = text; };
function markRead(ids: string[]) {
  const was = state.read.length;
  state = reduce(state, { type: 'read', ids });
  if (state.read.length !== was) { save(); refreshBell(state); }
}
const strikes = (root: ParentNode = document) => playStrikes(root, state.played, id => { state = reduce(state, { type: 'played', id }); save(); });
const ctx: Context = { state: () => state, send, announce, now: () => Date.now(), strikes };

// ---- Activity feed -----------------------------------------------------------------------
/** Every stage's wording for an event; the log keeps all stages. */
const activity = (e: Event): string[] => { for (const d of stages) { const lines = d.activity(e, state); if (lines) return lines; } return []; };
/** The log keeps the full history; it shows the latest entries, with the rest behind a disclosure. Key lines are bold and marked. */
const feedShown = 6;
function feed() {
  const rows = state.events.flatMap(e => activity(e).map(text => ({ at: e.at, text }))).reverse();
  if (!rows.length) return '';
  const li = (r: { at: number; text: string }) => `<li class="${r.text.startsWith('<strong>') ? 'key' : ''}"><time datetime="${new Date(r.at).toISOString()}">${feedTime(r.at)}</time><span>${r.text}</span></li>`;
  const earlier = rows.slice(feedShown);
  return `<section class="feed" aria-labelledby="feed-title"><div class="eyebrow" id="feed-title">${stageOf(state).sidebar(state).feedTitle}</div>
  <ol>${rows.slice(0, feedShown).map(li).join('')}</ol>
  ${earlier.length ? `<details class="feed-earlier"${feedOpen ? ' open' : ''}><summary>${ui.feedEarlier(earlier.length)}</summary><ol>${earlier.map(li).join('')}</ol></details>` : ''}</section>`;
}
let feedOpen = false;
function announceEvents(events: Event[], extra = '') { announce([events.flatMap(activity).join(' ').replace(/<[^>]+>/g, ''), extra].filter(Boolean).join(' ')); }

// ---- Page ---------------------------------------------------------------------------------
function content() {
  const last = state.events[state.events.length - 1];
  const resumed = last?.type === 'resumed' && state.screen !== 'withdrawn' ? '<p class="observed">Your released place cannot be restored. You have been moved to the end of the queue.</p>' : '';
  if (state.screen !== 'about') soundLine = false;
  // The withdrawn page is shared by every stage; the sidebar still follows the stage being resumed.
  return resumed + (soundLine ? soundLineHtml() : '') + (state.screen === 'withdrawn' ? stage1 : stageOf(state)).page(state, Date.now());
}

const progress = (p: NonNullable<ReturnType<Stage['sidebar']>['progress']>) => `<span>${p.label}</span><strong>${p.done} / ${p.total}</strong><progress max="${p.total}" value="${p.done}" aria-label="${p.label}"></progress>`;
/** The sidebar. On a phone it is the Details panel under the status row. */
let detailsOpen = false;
function sidebar() {
  const sb = stageOf(state).sidebar(state);
  return `<aside id="details" class="${detailsOpen ? 'open' : ''}" aria-label="${sb.title} overview"><div class="eyebrow">${sb.title}</div>
  ${sb.steps.length ? `<ol class="steps">${sb.steps.map((s, i) => `<li class="${sb.current === i ? 'current' : ''}" ${sb.current === i ? 'aria-current="step"' : ''}><span>${pad(i + 1)}</span>${s}</li>`).join('')}</ol>` : ''}
  ${sb.progress ? `<div class="progress" id="progress">${progress(sb.progress)}</div>` : ''}
  ${onlineLine(state)}
  <div id="feed">${feed()}</div>
  <div class="details-sound">${soundToggle(true)}</div>
  ${canWithdraw(state) ? `<div class="withdraw">${button('Withdraw application', 'withdraw')}</div>` : ''}</aside>`;
}
/** On a phone: one status row above the page, with Details. Withdraw is in Details and at the end of the page (phase 14). */
function statusRow() {
  const sb = stageOf(state).sidebar(state);
  const parts = [sb.title, sb.steps[sb.current], sb.progress ? `<span id="status-progress">${sb.progress.done} / ${sb.progress.total}</span>` : ''].filter(Boolean);
  return `<div class="status-row" id="status-row"><p class="status-text">${parts.join(' · ')}</p>
  <button type="button" class="details-toggle" data-action="details" aria-expanded="${detailsOpen}" aria-controls="details">${ui.details}</button></div>`;
}
/** On a phone, Withdraw also ends the page (Departure has it as its fourth option already). Hidden on wider screens: the sidebar has it. */
const endWithdraw = () => canWithdraw(state) && state.screen !== 's4-final' ? `<p class="end-withdraw"><button type="button" class="link" data-action="withdraw">Withdraw application</button></p>` : '';

const speaker = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor"/>';
/** Sound is on by default (from Start application); the player can turn it off. Its name says its state. */
const soundToggle = (text = false) => `<button type="button" class="sound-toggle${text ? ' with-text' : ''}" data-action="sound" ${text ? '' : `aria-label="${isOn() ? ui.soundOn : ui.soundOff}"`}>${speaker}${isOn()
  ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
  : '<path d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'}</svg>${text ? `<span>${isOn() ? ui.soundOn : ui.soundOff}</span>` : ''}</button>`;
function refreshSound() {
  document.querySelectorAll('.sound-toggle').forEach(b => { b.outerHTML = soundToggle(b.classList.contains('with-text')); });
  const line = document.querySelector('#sound-line'); if (line) line.outerHTML = soundLineHtml();
  syncSound();
}
/** On the first start, a line at the top of About you says sound is on, with its switch (prototype 22; it was a toast).
 * It goes when the player leaves About you. */
let soundLine = false;
const soundLineHtml = () => `<p class="sound-line" id="sound-line">${isOn() ? ui.soundLine.on : ui.soundLine.off} <button type="button" class="link" data-action="sound-line">${isOn() ? ui.soundLine.turnOff : ui.soundLine.turnOn}</button></p>`;

// ---- Sound: what the page wants to hear, derived from the state and what is on screen (docs/sound.md) ------------
let chipShown = false, cardShown = false;
function syncSound() {
  // The hum plays from Start application, cuts to silence at the Stage 2 approval, and is silent the next morning.
  setLoops({ hum: !secondary && startedAt(state) !== null && !approved(state) && state.screen !== 'epilogue', typing: !!app.querySelector('.mail.typing, .chat-typing, .typing-line:not(.hesitating)'),
    coach: !secondary && state.screen === 's4-final' && !finalChoice(state) });
  const chip = !!app.querySelector('.viewing'), card = !!app.querySelector('.dep-card .actions');
  if (chip && !chipShown) cue('joined');
  if (card && !cardShown) cue('flap');
  chipShown = chip; cardShown = card;
}
new MutationObserver(() => syncSound()).observe(app, { childList: true, subtree: true });
/** The first start: sound begins with this click. The first time ever, a line on About you says so, with its switch. */
function startSound() {
  const first = preference() === null;
  unlock();
  if (!first || !isOn()) return;
  rememberOn();
  soundLine = true;
}

/** The header's departure pill: labelled in words, the old time struck through until the next stage begins. */
function pillText(): DepartureText {
  const now = Date.now();
  const end = endedAt(state);
  // After the Unapplied ending Intake 15 stays unprocessed: no departure time at all.
  if (ending(state) === 'unapplied' && notApplied(state)) return { status: state.edition === 28 ? 'Coach held at Northgate' : undefined, departed: false, time: '—', from: null, held: false };
  if (end !== null && ending(state) !== 'unapplied' && (currentStage(state) === 4 || epilogueSeen(state))) return { departed: true, time: hhmm(departedAt(end)), from: null, held: false };
  // Once the player has confirmed the final allocation it is no longer held: it is boarding (phase 14).
  const f = finalChoice(state);
  if (f && f.ending !== 'unapplied' && ending(state) !== null) return { departed: false, boarding: true, time: '', from: null, held: false };
  const at = departureAt(state, now);
  if (state.edition === 28) {
    const status = now >= at || currentStage(state) >= 4 ? 'Held for your signature' : sharpMove(state) ? 'Boarding called' : undefined;
    return { departed: false, time: clock(at, now), from: null, held: now >= at, status };
  }
  const move = freshMove(state);
  return { departed: false, time: clock(at, now), from: move ? clock(move.from, now) : null, held: now >= at };
}
let deadlineTimer = 0;
function scheduleDeparture() {
  clearTimeout(deadlineTimer);
  if (state.edition !== 28 || !startedAt(state) || endedAt(state) !== null) return;
  const remaining = departureAt(state, Date.now()) - Date.now();
  if (remaining > 0) deadlineTimer = window.setTimeout(() => { if (!secondary) refreshChrome(); }, remaining + 1);
}
function refreshChrome() {
  const f = document.querySelector('#feed'); if (f) f.innerHTML = feed();
  const o = document.querySelector('#online'); if (o) o.outerHTML = onlineLine(state);
  const b = document.querySelector<HTMLElement>('#dep-board');
  const next = departurePill(pillText());
  if (b && b.dataset.key !== /data-key="([^"]*)"/.exec(next)?.[1]) { b.outerHTML = next; syncDeparture(); }
  refreshBell(state);
  const n = document.querySelector<HTMLElement>('#notice');
  if (n) { n.textContent = noticeText(state.notice); n.hidden = !state.notice; }
}

let renderedScreen: string | null = null;
function render(focus: string | null = 'h1') {
  if (secondary) return;
  resetStrikes();
  if (renderedScreen !== null && renderedScreen !== state.screen) clearToasts();
  renderedScreen = state.screen;
  app.innerHTML = `<header><span class="brand"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span class="brand-name">APTITUDE<span class="brand-light">PENDING</span></span></span>
  <span class="header-label"><span class="header-portal">Candidate portal <span class="dot"></span> <span class="header-session">Candidate ${candidateId}</span></span>${departurePill(pillText())}${bell(state)}<span class="header-sound">${soundToggle()}</span></span></header>
  <div class="layout">${statusRow()}${sidebar()}<main id="main" tabindex="-1">${storageAvailable ? '' : `<p class="observed storage">${ui.storage}</p>`}${content()}${endWithdraw()}</main></div>
  <p id="announce" class="visually-hidden" role="status" aria-live="polite"></p>
  <p class="build">${prototypeLabel} · ${__BUILD__}</p>`;
  keepToasts();
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
  syncDeparture();
  scheduleDeparture();
  afterRender();
  watchBoarding(ctx);
  watchPeople(ctx);
  strikes();
}

// ---- Declaration (Day 1) ----------------------------------------------------------------------
function enableContinue() { const b = app.querySelector<HTMLButtonElement>('.actions .primary'); if (b && state.screen === 'about') b.disabled = !canSubmitAbout(state); }
function refreshSignature(focus?: string) {
  const r = document.querySelector('#signature-region'); if (r) r.innerHTML = signatureRegion(state);
  enableContinue();
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

// ---- Input ---------------------------------------------------------------------------------------------
app.addEventListener('input', e => {
  const el = e.target as HTMLInputElement;
  if (el.id === 'first-name') { state = reduce(state, { type: 'name', value: el.value }); save(); }
  if (el.id === 'typed-signature') {
    const text = el.value.trim();
    state = reduce(state, { type: 'sign', signature: text ? { kind: 'typed', text: el.value.slice(0, 40) } : null }); save(); enableContinue();
    const tag = document.querySelector('#signature-region .sign-tag'); if (tag) tag.outerHTML = signTag(null, !!text);
  }
});
app.addEventListener('change', e => {
  const el = e.target as HTMLInputElement;
  const now = Date.now();
  const enable = (ok: boolean) => { const b = app.querySelector<HTMLButtonElement>('.actions .primary'); if (b) b.disabled = !ok; };
  if (el.type !== 'radio') return;
  if (state.screen === 'about') { send({ type: 'about', id: el.name, value: Number(el.value) }, false); enable(canSubmitAbout(state)); }
  else if (state.screen === 'example') { send({ type: 'example', value: Number(el.value) }, false); document.querySelector('#previous')!.innerHTML = previousResponse(state); enable(true); }
  else if (isItem(state.screen)) { send({ type: 'answer', value: Number(el.value), now }, false); enable(true); }
});
app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-action]'); if (!el) return;
  e.preventDefault();
  const now = Date.now();
  const action = el.dataset.action!;
  if (secondary) {
    if (action === 'takeover' || action === 'new-confirm') claim(true, action === 'new-confirm');
    else if (action === 'new-request' || action === 'new-cancel') showLocked(action === 'new-request');
    return;
  }
  if (!ownsSave()) return;
  if (stageOf(state).click?.(action, el, ctx)) return;
  if (action === 'bell') { toggleBell(state, markRead); if (bellOpen()) document.querySelector<HTMLElement>('#bell-panel .bell-title')?.setAttribute('tabindex', '-1'); return; }
  if (action === 'attachment') { const key = el.dataset.photo as keyof typeof locations; if (locations[key]) openDialog(locations[key].label, attachmentView(key), el); return; }
  if (action === 'details') {
    detailsOpen = !detailsOpen;
    el.setAttribute('aria-expanded', String(detailsOpen));
    document.querySelector('#details')?.classList.toggle('open', detailsOpen);
    return;
  }
  if (closingClick(action, ctx)) return;
  if (action === 'continue-departure') { send({ type: 'continue-departure', now }); document.querySelector<HTMLElement>('#cliffhanger')?.focus(); return; }
  if (action === 'start') { startSound(); send({ type: 'start', now, zone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown zone' }); scrollTo(0, 0); }
  else if (action === 'sound-line') { setSound(!isOn()); unlock(); refreshSound(); document.querySelector<HTMLElement>('[data-action="sound-line"]')?.focus(); }
  else if (action === 'sound') {
    const inDetails = el.classList.contains('with-text');
    setSound(!isOn()); if (startedAt(state) !== null) unlock(); refreshSound();
    document.querySelector<HTMLElement>(inDetails ? '.sound-toggle.with-text' : '.header-sound .sound-toggle')?.focus();
  }
  else if (action === 'sign-type') { setTypingSignature(true); state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('#typed-signature'); }
  else if (action === 'sign-draw') { setTypingSignature(false); state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('[data-action="sign-type"]'); }
  else if (action === 'sign-clear') { state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('[data-action="sign-type"]'); }
  else if (action === 'reset') { const p = el.closest<HTMLElement>('[data-restart]'); if (p) { p.innerHTML = restartConfirm(); p.querySelector<HTMLElement>('#reset-question')?.focus(); } }
  else if (action === 'reset-cancel') closeReset();
  else if (action === 'reset-confirm') { try { localStorage.removeItem(storageKey); } catch { /* storage unavailable */ } state = initial(now); save(); render(); scrollTo(0, 0); document.title = titles.normal; }
  else if (action === 'begin') { send({ type: 'begin', now }); scrollTo(0, 0); }
  else if (action === 'morning') { send({ type: 'epilogue', now }); scrollTo(0, 0); }
  else if (action === 'confirm') { send({ type: 'confirm', now }, true); document.querySelector<HTMLElement>('#confirmed')?.focus(); }
  else if (action === 'next') { send({ type: 'next', now, considered: strongestConsidered(now) }); scrollTo(0, 0); }
  else if (['accept', 'decline', 'withdraw', 'resume', 'leave-epilogue'].includes(action)) { send({ type: action as 'accept', now }); scrollTo(0, 0); }
});

/** Close the Start a new application panel: the link comes back, with focus. */
function closeReset() {
  const p = document.querySelector<HTMLElement>('[data-restart]');
  if (!p?.querySelector('.reset-confirm')) return false;
  p.innerHTML = restartButton();
  p.querySelector<HTMLElement>('[data-action="reset"]')?.focus();
  return true;
}
// The bell's list closes with Esc (focus back to the bell) or a click elsewhere; so does the Start a new application panel.
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (bellOpen()) { toggleBell(state, markRead, false); document.querySelector<HTMLElement>('#bell')?.focus(); return; }
  if (state.screen === 's2-board' && closeAutoQuestion(state)) return;
  if (!document.querySelector('dialog[open]')) closeReset();
});
document.addEventListener('click', e => { if (bellOpen() && !(e.target as HTMLElement).closest?.('#bell-wrap')) toggleBell(state, markRead, false); });
app.addEventListener('toggle', e => { const t = e.target as HTMLElement; if (t.classList?.contains('feed-earlier')) feedOpen = (t as HTMLDetailsElement).open; }, true);

// ---- Browser signals: time away is noticed, including across a closed tab -----------------------------
document.addEventListener('visibilitychange', () => {
  if (secondary) return;
  if (document.visibilityState === 'hidden') {
    if (state.screen === 'example' && state.exampleAnswer !== null) changeComment();
    send({ type: 'hidden', now: Date.now() }, false);
    awayTitle(true); setHidden(true);
  } else { setHidden(false); send({ type: 'visible', now: Date.now() }, false); awayTitle(false); }
});
addEventListener('pagehide', () => { if (secondary) return; state = reduce(state, { type: 'hidden', now: Date.now() }); save(); });

// ---- Prototype 05 behaviours -----------------------------------------------------------------------------

/** Pointer hover and keyboard focus time per option on the current item. Only deliberate attention counts (prototype 21):
 * a mouse that has actually moved onto an option, or keyboard focus. Touch never counts, nor a pointer resting where an option appeared. */
const dwell = new Map<number, number>();
let pointerMoved = false;
let dwellStart: { option: number; at: number } | null = null;
function dwellEnd(now: number) { if (dwellStart) { dwell.set(dwellStart.option, (dwell.get(dwellStart.option) ?? 0) + now - dwellStart.at); dwellStart = null; } }
function dwellBegin(option: number) { const now = Date.now(); dwellEnd(now); dwellStart = { option, at: now }; }
function strongestConsidered(now: number) {
  dwellEnd(now);
  const best = [...dwell.entries()].filter(([o]) => o !== state.answers[state.screen]).sort((a, b) => b[1] - a[1])[0];
  dwell.clear();
  return best ? { option: best[0], ms: best[1] } : null;
}
const optionIndex = (el: EventTarget | null) => { const input = (el as HTMLElement | null)?.closest('.option')?.querySelector<HTMLInputElement>('input[name="answer"]'); return input ? Number(input.value) : null; };
const deliberate = (e: PointerEvent) => e.pointerType === 'mouse' && pointerMoved;
app.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || (!e.movementX && !e.movementY)) return;
  if (!pointerMoved) { pointerMoved = true; const o = isItem(state.screen) ? optionIndex(e.target) : null; if (o !== null && dwellStart?.option !== o) dwellBegin(o); }
});
app.addEventListener('pointerover', e => { if (!isItem(state.screen) || !deliberate(e)) return; const o = optionIndex(e.target); if (o !== null && dwellStart?.option !== o) dwellBegin(o); });
app.addEventListener('pointerout', e => { const o = optionIndex(e.target); const to = optionIndex(e.relatedTarget); if (o !== null && to !== o) dwellEnd(Date.now()); });
app.addEventListener('focusin', e => { if (!isItem(state.screen)) return; const o = optionIndex(e.target); if (o !== null) dwellBegin(o); });
app.addEventListener('focusout', e => { if (optionIndex(e.target) !== null) dwellEnd(Date.now()); });

/** Ellery's comment changes the first time it is out of sight, and stays changed. */
function changeComment() {
  if (state.commentChanged) return;
  send({ type: 'comment', now: Date.now() }, false);
  const q = document.querySelector('#comment'); if (q) q.textContent = changedComment;
}
let observer: IntersectionObserver | null = null;
function afterRender() {
  observer?.disconnect();
  const fig = document.querySelector('.previous');
  if (fig && !state.commentChanged && 'IntersectionObserver' in window) {
    let seen = false;
    observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) seen = true; else if (seen) { changeComment(); observer?.disconnect(); } });
    observer.observe(fig);
  }
  dwell.clear(); dwellStart = null; pointerMoved = false;
  stageOf(state).afterRender?.(ctx);
}
app.addEventListener('change', e => { if ((e.target as HTMLInputElement).name === 'example') afterRender(); });

/** The tab title and favicon change while the player is away. */
function favicon(dim: boolean) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="${dim ? '#9aa59e' : '#214e40'}"/><text x="16" y="22" font-family="Arial" font-size="17" text-anchor="middle" fill="#fff">ap</text></svg>`;
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.append(link); }
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  link.dataset.state = dim ? 'away' : 'normal';
}
let titleTimer = 0;
function awayTitle(away: boolean) {
  clearTimeout(titleTimer);
  if (away && startedAt(state)) {
    document.title = titles.held; favicon(true);
    titleTimer = window.setTimeout(() => { document.title = titles.return; }, 30_000);
  } else { document.title = titles.normal; favicon(false); }
}

// Only the active window may restore, reset, or write this origin's application.
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('aptitude-pending') : null;
let fallbackBusy = false;
if (channel) channel.onmessage = ({ data }) => {
  if (data === 'claimed' && !secondary) ownsSave();
  if (data === 'hello' && !secondary) {
    channel.postMessage('here');
    send({ type: 'second-window', now: Date.now() }, false);
  }
  if (data === 'here') fallbackBusy = true;
};
addEventListener('storage', event => { if (event.key === ownerKey && !secondary) ownsSave(); });

function showLocked(confirm = false) {
  booting = false;
  secondary = true;
  clearTimeout(titleTimer);
  clearToasts();
  setLoops({ hum: false, typing: false, coach: false });
  document.title = `Candidate ${nextCandidateId} · Application`;
  app.innerHTML = `<div class="layout single"><main id="main"><div class="eyebrow">Candidate portal</div>
    <h1 tabindex="-1">Candidate ${nextCandidateId}</h1><p>${secondWindow.text}</p>
    ${confirm ? `<p>This clears the saved answers, signature and allocation on this browser.</p>
      <div class="actions">${button('Clear and start again', 'new-confirm', true)}${button('Cancel', 'new-cancel')}</div>`
    : `<div class="actions wrap">${button('Continue this application here', 'takeover', true)}${button('Start a new application', 'new-request')}</div>`}</main></div>`;
  app.querySelector<HTMLElement>(confirm ? '[data-action="new-cancel"]' : 'h1')?.focus();
}
function loadApplication(fresh: boolean) {
  secondary = false;
  ownershipStored = false;
  try {
    localStorage.setItem(ownerKey, windowId);
    ownershipStored = true;
    const raw = localStorage.getItem(storageKey) ?? localStorage.getItem(previousStorageKey);
    state = fresh ? initial(Date.now()) : restore(raw, Date.now());
    localStorage.setItem(storageKey, JSON.stringify(state));
    localStorage.removeItem(previousStorageKey);
  } catch { storageAvailable = false; if (fresh) state = initial(Date.now()); }
  channel?.postMessage('claimed');
  setTypingSignature(false);
  document.title = titles.normal;
  startApplication();
  booting = false;
  if (playSoundOnLoad) resumeSound();
}
async function claim(takeover = false, fresh = false) {
  if (navigator.locks) {
    try {
      await navigator.locks.request('aptitude-pending:application', takeover ? { steal: true } : { ifAvailable: true }, async lock => {
        if (!lock) { showLocked(); channel?.postMessage('hello'); return; }
        loadApplication(fresh);
        await new Promise<void>(resolve => addEventListener('pagehide', () => resolve(), { once: true }));
      });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') { showLocked(); return; }
      if (!(error instanceof DOMException && error.name === 'SecurityError')) throw error;
    }
  }
  // In insecure contexts, discover live tabs and fence their writes with the owner key.
  if (!takeover && channel) {
    fallbackBusy = false; channel.postMessage('hello');
    await new Promise(resolve => setTimeout(resolve, 100));
    if (fallbackBusy) { showLocked(); return; }
  }
  loadApplication(fresh);
}

/** Signature pad: pointer, pen or touch strokes in viewBox units. */
let drawing: { stroke: number[]; path: SVGPathElement; kind: PadKind } | null = null;
function padPoint(pad: SVGSVGElement, e: PointerEvent): [number, number] {
  const r = pad.getBoundingClientRect();
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
  return [clamp((e.clientX - r.left) / r.width * padWidth, padWidth), clamp((e.clientY - r.top) / r.height * padHeight, padHeight)];
}
/** Three pads: the signature (About you), the Stage 2 initials (prototype 23) and the final stage's drawn response. */
type PadKind = 'signature' | 'response' | 'initials';
const drawnStrokes = (kind: PadKind) => { const v = kind === 'signature' ? state.signature : kind === 'initials' ? state.initialsDraft : state.response; return v?.kind === 'drawn' ? v.strokes : []; };
const padOpen = (kind: PadKind) => kind === 'signature' ? state.screen === 'about' : kind === 'initials' ? state.screen === 's2-end' && !approved(state) && state.initials === null
  : state.screen === 's4-final' && !finalChoice(state);
app.addEventListener('pointerdown', e => {
  const pad = (e.target as Element).closest?.('#pad, #response-pad, #initials-pad') as SVGSVGElement | null;
  const kind: PadKind = pad?.id === 'response-pad' ? 'response' : pad?.id === 'initials-pad' ? 'initials' : 'signature';
  if (!pad || !padOpen(kind) || drawnStrokes(kind).length >= maxStrokes) return;
  e.preventDefault();
  try { pad.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pad.append(path);
  drawing = { stroke: padPoint(pad, e), path, kind };
  path.setAttribute('d', strokePath(drawing.stroke));
  pad.parentElement?.querySelector('.pad-hint')?.remove();
});
app.addEventListener('pointermove', e => {
  if (!drawing) return;
  const pad = drawing.path.ownerSVGElement!;
  const [x, y] = padPoint(pad, e);
  const s = drawing.stroke;
  if (Math.hypot(x - s[s.length - 2], y - s[s.length - 1]) < 6 || pointCount(drawnStrokes(drawing.kind)) + s.length / 2 >= maxPoints) return;
  s.push(x, y);
  drawing.path.setAttribute('d', strokePath(s));
});
function endStroke() {
  if (!drawing) return;
  const { kind } = drawing;
  const strokes = [...drawnStrokes(kind), drawing.stroke];
  drawing = null;
  if (kind === 'response') { send({ type: 'respond', response: { kind: 'drawn', strokes } }, false); refreshResponse(state); responseStroke(); return; }
  if (kind === 'initials') { send({ type: 'initials-draft', initials: { kind: 'drawn', strokes } }, false); refreshInitialsPad(state); return; }
  state = reduce(state, { type: 'sign', signature: { kind: 'drawn', strokes } }); save();
  refreshSignature();
}
app.addEventListener('pointerup', endStroke);
app.addEventListener('pointercancel', endStroke);

/** A returning player (already started) hears sound again from their first gesture, unless they turned it off.
 * A new player's sound starts with Start application itself, so nothing is fetched before that click. */
function resumeSound() {
  if (booting) { playSoundOnLoad = true; return; }
  if (secondary || isUnlocked() || startedAt(state) === null) return;
  unlock(); syncSound();
  removeEventListener('pointerdown', resumeSound); removeEventListener('keydown', resumeSound);
}
addEventListener('pointerdown', resumeSound);
addEventListener('keydown', resumeSound);
if (import.meta.env.DEV) (window as unknown as { __sound: typeof soundState }).__sound = soundState;

console.info(consoleLine);
document.title = titles.normal;
favicon(false);
bindStage2(app, ctx);
bindStage3(app, ctx);
bindStage4(app, ctx);
bindClosing(app, ctx);
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown zone';
function startApplication() {
  const switches = new URLSearchParams(location.search).get('t');
  /** A stage switch on a game that has reached an ending starts a fresh application, filled in to that point (prototype 23.1). */
  if (switches && /^stage[234](-declined)?$/.test(switches) && endedAt(state) !== null) state = initial(Date.now(), state.edition);
  /** `?t=stage2` (or `?t=stage2-declined`) opens Stage 2 straight away, filling in Stage 1 first if needed. */
  if (switches === 'stage2' || switches === 'stage2-declined') {
    const now = Date.now();
    if (!onStage2(state)) {
      if (dayOneEndedAt(state) === null) state = playtestDay1(now, zone(), switches === 'stage2', state.edition);
      if (state.screen === 'epilogue') state = reduce(state, { type: 'leave-epilogue', now });
      if (state.screen === 'withdrawn') state = reduce(state, { type: 'resume', now });
      state = reduce(state, { type: 'begin', now });
      save();
    }
  }
  /** `?t=stage3` (or `?t=stage3-declined`) opens Stage 3 straight away, filling in Stages 1 and 2 first if needed. */
  if (switches === 'stage3' || switches === 'stage3-declined') {
    const now = Date.now();
    if (currentStage(state) < 3) {
      if (state.screen === 'epilogue') state = reduce(state, { type: 'leave-epilogue', now });
      if (state.screen === 'withdrawn') state = reduce(state, { type: 'resume', now });
      state = playtestStage2(now, zone(), switches === 'stage3', dayOneEndedAt(state) === null ? null : state, state.edition);
      state = reduce(state, { type: 'begin', now });
      save();
    }
  }
  /** `?t=stage4` (or `?t=stage4-declined`) opens Departure, the final stage, filling in Stages 1–3 first if needed. */
  if (switches === 'stage4' || switches === 'stage4-declined') {
    const now = Date.now();
    if (currentStage(state) < 4) {
      if (state.screen === 'epilogue') state = reduce(state, { type: 'leave-epilogue', now });
      if (state.screen === 'withdrawn') state = reduce(state, { type: 'resume', now });
      state = playtestStage3(now, zone(), switches === 'stage4', dayOneEndedAt(state) === null || state.screen === 'withdrawn' ? null : state, state.edition);
      state = reduce(state, { type: 'begin', now });
      save();
    }
  }
  /** `?t=epilogue` shows the next morning straight away, filling in an ending first if needed. */
  if (switches === 'epilogue') {
    if (endedAt(state) === null) state = playtestEnding(Date.now(), zone(), state.edition);
    state = reduce(state, { type: 'board', count: 30, now: Date.now() });
    // Some endings have fewer than 30 boarders.
    state = reduce(state, { type: 'board', count: boardingRows(state).length, now: Date.now() });
    state = reduce(state, { type: 'epilogue', now: Date.now() });
    state = reduce(state, { type: 'closing-next', now: Date.now() });
    state = reduce(state, { type: 'closing-next', now: Date.now() });
    state = reduce(state, { type: 'morning-reveal', now: Date.now() });
    save();
  }
  /** Playtest switches that fill in earlier stages leave nothing unread. */
  if (switches) {
    state = reduce(state, { type: 'read', ids: notifications(state).map(n => n.id) }); save();
    // Applied once: a reload keeps the player's progress rather than re-running the switch.
    const params = new URLSearchParams(location.search); params.delete('t');
    history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
  }
  render(null);
  if (document.visibilityState === 'visible') send({ type: 'visible', now: Date.now() }, false);
}
void claim();
addEventListener('pageshow', e => { if (e.persisted) { secondary = true; void claim(); } });
