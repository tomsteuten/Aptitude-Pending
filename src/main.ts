import './style.css';
import '@fontsource-variable/inter';
import { candidateId, nextCandidateId, titles, secondWindow, restart, consoleLine, prototypeLabel, changedComment, locations, ui } from './content';
import { strokePath, pointCount, maxStrokes, maxPoints, padWidth, padHeight } from './signature';
import { setSound, isOn, preference, unlock, isUnlocked, setLoops, setHidden, cue, rememberOn, soundState } from './sound';
import {
  initial, restore, reduce, storageKey, startedAt, isItem, canWithdraw, canSubmitAbout, dayOneEndedAt, onStage2, playtestDay1, playtestStage2, playtestStage3, playtestEnding,
  departureAt, coachNamed, departedAt, endedAt, offerOutcome, epilogueSeen, onlineCount, freshMove, approved, currentStage, finalChoice, notApplied, ending, truthSeen, truthAvailable, newsMethod,
  playtestTruth, truthEndings, truthWithdrawAt, called, playtestCredits, type TruthEnding, type Action, type State, type Event,
} from './state';
import { pad, feedTime, noticeText, clock, hhmm, attachmentView } from './ui';
import { bell, refreshBell, toggleBell, bellOpen, notifications, toast, clearToasts } from './ui/notify';
import { departurePill, syncDeparture, type DepartureText } from './ui/departure';
import { onlineLine } from './ui/presence';
import { playStrikes, resetStrikes } from './ui/strike';
import { openDialog } from './ui/dialog';
import { signTag } from './ui/tracker';
import { stage1, signatureRegion, setTypingSignature, previousResponse } from './stages/stage1';
import { stage2, bindStage2 } from './stages/stage2';
import { stage3 } from './stages/stage3';
import { stage4, bindStage4, refreshResponse, responseStroke } from './stages/stage4';
import { truthStage, revealOnOpen } from './stages/truth';
import { epilogueStage, rollCues } from './stages/epilogue';
import type { Context, Stage } from './stages/types';

const app = document.querySelector<HTMLDivElement>('#app')!;
let storageAvailable = true;
let state: State = initial(Date.now());
try { state = restore(localStorage.getItem(storageKey), Date.now()); } catch { storageAvailable = false; }

const stages: Stage[] = [stage1, stage2, stage3, stage4, truthStage, epilogueStage];
/** The stage that owns a screen. While withdrawn, the stage being resumed. */
const stageOf = (s: State): Stage => { const where = s.screen === 'withdrawn' && s.resumeScreen ? s.resumeScreen : s.screen; return stages.find(d => d.screens.includes(where)) ?? stage1; };
const button = (text: string, action: string, primary = false) => `<button type="button" data-action="${action}" class="${primary ? 'primary' : 'secondary'}">${text}</button>`;

// ---- Persistence ----------------------------------------------------------------------
function save() { if (secondary) return; try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { storageAvailable = false; } }
function send(action: Action, redraw = true) {
  const before = state.events.length;
  const notesBefore = new Set(notifications(state).map(n => n.id));
  const onlineBefore = onlineCount(state);
  state = reduce(state, action);
  save();
  if (redraw) render(); else refreshChrome();
  const added = state.events.slice(before);
  // Stings arrive as toasts when they happen; a reload never replays them, but the bell keeps them.
  // A sting's toast is read as soon as its page has been shown: the count only ever means something not yet seen.
  // A note with an action (phase 6g: Northgate Today · Breaking) stays unread in the bell until it has done it.
  for (const n of notifications(state).reverse()) if (!notesBefore.has(n.id) && n.toast && !state.read.includes(n.id)) {
    const act = n.action;
    toast(n, () => undefined, act ? { label: act.label, run: () => { stageOf(state).click?.(act.name, document.body, ctx); } } : undefined);
    if (!act) markRead([n.id]);
  }
  const online = onlineCount(state);
  if (added.length || online !== onlineBefore) {
    announceEvents(added, online !== onlineBefore ? `${ui.online(online)}.` : '');
    // The Stage 2 approval: the hum has just cut to silence (it is no longer wanted), then the stamp.
    if (added.some(e => e.type === 'approved')) cue('stamp', stampAfterMs);
    // The final allocation, confirmed in the player's name. The Unapplied ending is silent: the coach stops, nothing else.
    else if (added.some(e => e.type === 'final' && e.ending !== 'unapplied')) cue('stamp');
    else if (added.some(e => e.type === 'final' || e.type === 'unapplied')) { /* silence */ }
    else if (added.some(e => e.type === 'voicemail')) cue('buzz');
    // The printer is for responses applied to people (the Item 01 and Item 04 receipts), the submitted allocation and the
    // record checks. Every other answer is an ordinary log line: the soft tick. (It printed after every item until v2.)
    else if (added.some(e => (e.type === 'applied' && printed.includes(e.item)) || e.type === 'submitted' || e.type === 'checked')) cue('print');
    else if (added.some(e => activity(e).length)) cue('tick');
    // v2: after an ending, a missed call from the contact buzzes, a moment after the ending's own sound.
    if (added.some(e => (e.type === 'final' && e.ending !== 'unapplied') || e.type === 'unapplied' || e.type === 'withdrawn') && truthAvailable(state) && newsMethod(state) === 1) cue('buzz', arrivalBuzzMs);
    // Phase 6: the end-of-stage departure card appears with the stage's last action (it has no Continue), so its clack follows that action's sound.
    if (added.some(e => e.type === 'departure' && e.reason === 'stage')) cue('flap', flapAfterMs);
  }
}
const stampAfterMs = 700;
/** The end-of-stage departure card's clack waits for the stamp or printer. */
const flapAfterMs = 1100;
/** The arrival's phone buzz waits for the ending's stamp (or result) to finish. */
const arrivalBuzzMs = 1200;
/** The Stage 1 items with a receipt: the printer plays when they are applied. */
const printed: string[] = ['choice', 'm2'];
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
  // Phase 4b: before the offer was answered nothing was released, so only the queue is mentioned.
  const resumed = last?.type === 'resumed' && state.screen !== 'withdrawn' ? `<p class="observed">${offerOutcome(state) === null ? '' : 'Your released place cannot be restored. '}You have been moved to the end of the queue.</p>` : '';
  // The withdrawn page is shared by every stage; the sidebar still follows the stage being resumed.
  return resumed + (state.screen === 'withdrawn' ? stage1 : stageOf(state)).page(state, Date.now());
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
/** On a phone: one status row above the page, with Details (which holds Withdraw application, as the desktop sidebar does). */
function statusRow() {
  const sb = stageOf(state).sidebar(state);
  const parts = [sb.title, sb.steps[sb.current], sb.progress ? `<span id="status-progress">${sb.progress.done} / ${sb.progress.total}</span>` : ''].filter(Boolean);
  return `<div class="status-row" id="status-row"><p class="status-text">${parts.join(' · ')}</p>
  <button type="button" class="details-toggle" data-action="details" aria-expanded="${detailsOpen}" aria-controls="details">${ui.details}</button></div>`;
}

const speaker = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor"/>';
/** Sound is on by default (from Start application); the player can turn it off. Its name says its state. */
const soundToggle = (text = false) => `<button type="button" class="sound-toggle${text ? ' with-text' : ''}" data-action="sound" ${text ? '' : `aria-label="${isOn() ? ui.soundOn : ui.soundOff}"`}>${speaker}${isOn()
  ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
  : '<path d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'}</svg>${text ? `<span>${isOn() ? ui.soundOn : ui.soundOff}</span>` : ''}</button>`;
function refreshSound() { document.querySelectorAll('.sound-toggle').forEach(b => { b.outerHTML = soundToggle(b.classList.contains('with-text')); }); syncSound(); }
/** Focus the sound button the player can see: the header's on desktop, the one in Details on a phone (or Details itself). */
function focusSoundToggle() {
  const visible = (sel: string) => { const el = document.querySelector<HTMLElement>(sel); return el && el.getClientRects().length ? el : null; };
  (visible('.header-sound .sound-toggle') ?? visible('.sound-toggle.with-text') ?? visible('[data-action="details"]'))?.focus();
}

// ---- Sound: what the page wants to hear, derived from the state and what is on screen (docs/sound.md) ------------
let chipShown = false, cardShown = false;
function syncSound() {
  // The hum plays from Start application, cuts to silence at the Stage 2 approval, and is silent the next morning.
  setLoops({ hum: !secondary && startedAt(state) !== null && !approved(state) && state.screen !== 'epilogue' && state.screen !== 'truth', typing: !!app.querySelector('.mail.typing'),
    coach: !secondary && state.screen === 's4-final' && !finalChoice(state) });
  const chip = !!app.querySelector('.viewing'), card = !!app.querySelector('.dep-card .actions');
  if (chip && !chipShown) cue('joined');
  if (card && !cardShown) cue('flap');
  chipShown = chip; cardShown = card;
}
new MutationObserver(() => syncSound()).observe(app, { childList: true, subtree: true });
/** The first start: sound begins with this click. The first time ever, one toast says so, with the off switch in it.
 * The toast is shown once About you is on screen, so a page change does not clear it. */
function startSound() {
  const first = preference() === null;
  unlock();
  if (!first || !isOn()) return () => undefined;
  rememberOn();
  return () => toast({ id: 'sound-on', at: Date.now(), title: ui.soundToast.title, line: ui.soundToast.line, toast: true }, () => undefined,
    { label: ui.soundToast.off, run: () => { setSound(false); refreshSound(); focusSoundToggle(); } });
}

/** The header's departure pill: labelled in words, the old time struck through until the next stage begins. */
function pillText(): DepartureText {
  const now = Date.now();
  const end = endedAt(state);
  // Phase 6b: once the call has not connected, the next coach, with no time.
  if (called(state)) return { departed: false, time: '—', from: null, held: false, next: true };
  // After the Unapplied ending Intake 15 stays unprocessed: no departure time at all.
  if (ending(state) === 'unapplied' && notApplied(state)) return { departed: false, time: '—', from: null, held: false };
  if (end !== null && (truthSeen(state) || epilogueSeen(state))) return { departed: true, time: hhmm(departedAt(end)), from: null, held: false };
  const at = departureAt(state, now);
  // Until Item 01 the header is the posting's closing time: a real job ad doesn't mention a coach.
  if (!coachNamed(state)) return { departed: false, time: clock(at, now), from: null, held: false, closing: now >= at ? 'closed' : 'open' };
  const move = freshMove(state);
  // Item 01 on screen: the closing wording, struck through, beside the coach.
  const renamed = state.screen === 'choice' && !move ? (now >= at ? 'closed' : 'open') : undefined;
  return { departed: false, time: clock(at, now), from: move ? clock(move.from, now) : null, held: now >= at, renamed };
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
  resetStrikes();
  if (renderedScreen !== null && renderedScreen !== state.screen) clearToasts();
  renderedScreen = state.screen;
  app.innerHTML = `<header><span class="brand"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span class="brand-name">APTITUDE<span class="brand-light">PENDING</span></span></span>
  <span class="header-label"><span class="header-portal">Candidate portal <span class="dot"></span> <span class="header-session">Candidate ${candidateId}</span></span>${departurePill(pillText())}${bell(state)}<span class="header-sound">${soundToggle()}</span></span></header>
  <div class="layout">${statusRow()}${sidebar()}<main id="main" tabindex="-1">${storageAvailable ? '' : `<p class="observed storage">${ui.storage}</p>`}${content()}</main></div>
  <p id="announce" class="visually-hidden" role="status" aria-live="polite"></p>
  <p class="build">${prototypeLabel} · ${__BUILD__}</p>`;
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
  syncDeparture();
  afterRender();
  strikes();
}

// ---- Declaration (Day 1) ----------------------------------------------------------------------
function enableContinue() { const b = app.querySelector<HTMLButtonElement>('.actions .primary'); if (b && state.screen === 'about') b.disabled = !canSubmitAbout(state); }
function refreshSignature(focus?: string) {
  const r = document.querySelector('#signature-region'); if (r) r.innerHTML = signatureRegion(state);
  enableContinue();
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

/** The emergency contact's "Enter …" message, shown when the field is left empty. */
function contactError(el: HTMLInputElement, show: boolean) {
  const msg = document.querySelector<HTMLElement>('#contact-error'); if (!msg) return;
  msg.hidden = !show;
  el.setAttribute('aria-invalid', String(show));
  el.setAttribute('aria-describedby', show ? 'contact-hint contact-error' : 'contact-hint');
}
app.addEventListener('focusout', e => { const el = e.target as HTMLInputElement; if (el.id === 'contact-name' && state.screen === 'about') contactError(el, !el.value.trim()); });

// ---- Input ---------------------------------------------------------------------------------------------
app.addEventListener('input', e => {
  const el = e.target as HTMLInputElement;
  if (el.id === 'first-name') { state = reduce(state, { type: 'name', value: el.value }); save(); }
  if (el.id === 'contact-name') { state = reduce(state, { type: 'contact', value: el.value }); save(); enableContinue(); if (el.value.trim()) contactError(el, false); }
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
  if (stageOf(state).click?.(action, el, ctx)) return;
  if (action === 'bell') { toggleBell(state, markRead); if (bellOpen()) document.querySelector<HTMLElement>('#bell-panel .bell-title')?.setAttribute('tabindex', '-1'); return; }
  if (action === 'attachment') { const key = el.dataset.photo as keyof typeof locations; if (locations[key]) openDialog(locations[key].label, attachmentView(key), el); return; }
  if (action === 'details') {
    detailsOpen = !detailsOpen;
    el.setAttribute('aria-expanded', String(detailsOpen));
    document.querySelector('#details')?.classList.toggle('open', detailsOpen);
    return;
  }
  if (action === 'continue-departure') { send({ type: 'continue-departure', now }); document.querySelector<HTMLElement>('#cliffhanger')?.focus(); return; }
  if (action === 'start') { const soundToast = startSound(); send({ type: 'start', now, zone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown zone' }); soundToast(); }
  else if (action === 'sound') {
    const inDetails = el.classList.contains('with-text');
    setSound(!isOn()); if (startedAt(state) !== null) unlock(); refreshSound();
    document.querySelector<HTMLElement>(inDetails ? '.sound-toggle.with-text' : '.header-sound .sound-toggle')?.focus();
  }
  else if (action === 'sign-type') { setTypingSignature(true); state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('#typed-signature'); }
  else if (action === 'sign-draw') { setTypingSignature(false); state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('[data-action="sign-type"]'); }
  else if (action === 'sign-clear') { state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('[data-action="sign-type"]'); }
  // v3: the last button. Intake 16's application starts at once, without the confirmation: the loop.
  else if (action === 'reapply') { try { localStorage.removeItem(storageKey); history.replaceState(null, '', location.pathname); } catch { /* storage unavailable */ } state = initial(now); save(); render(); document.title = titles.normal; scrollTo(0, 0); }
  else if (action === 'reset') { if (confirm(restart.confirm)) { try { localStorage.removeItem(storageKey); } catch { /* storage unavailable */ } state = initial(now); save(); render(); document.title = titles.normal; } }
  else if (action === 'begin') { send({ type: 'begin', now }); scrollTo(0, 0); }
  else if (action === 'truth') { if (!truthSeen(state)) revealOnOpen(); send({ type: 'truth', now }); scrollTo(0, 0); }
  else if (action === 'morning') { send({ type: 'epilogue', now }); scrollTo(0, 0); }
  else if (action === 'confirm') { send({ type: 'confirm', now }, true); document.querySelector<HTMLElement>('#confirmed')?.focus(); }
  else if (action === 'next') { send({ type: 'next', now, considered: strongestConsidered(now) }); scrollTo(0, 0); }
  else if (['accept', 'decline', 'withdraw', 'resume', 'leave-epilogue'].includes(action)) { send({ type: action as 'accept', now }); scrollTo(0, 0); }
});

// The bell's list closes with Esc (focus back to the bell) or a click elsewhere.
document.addEventListener('keydown', e => { if (e.key === 'Escape' && bellOpen()) { toggleBell(state, markRead, false); document.querySelector<HTMLElement>('#bell')?.focus(); } });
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

/** Pointer hover and keyboard focus time per option on the current item. */
const dwell = new Map<number, number>();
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
app.addEventListener('pointerover', e => { if (!isItem(state.screen)) return; const o = optionIndex(e.target); if (o !== null && dwellStart?.option !== o) dwellBegin(o); });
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
  dwell.clear(); dwellStart = null;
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

/** A second window on the same device is registered as the next candidate and does not load the application. */
let secondary = false;
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('aptitude-pending') : null;
if (channel) {
  channel.onmessage = m => {
    if (secondary) return;
    if (m.data === 'hello') { channel.postMessage('here'); send({ type: 'second-window', now: Date.now() }, false); }
    else if (m.data === 'here' && !secondary) becomeSecondary();
  };
  channel.postMessage('hello');
}
function becomeSecondary() {
  secondary = true;
  setLoops({ hum: false, typing: false });
  document.title = `Candidate ${nextCandidateId} · Application`;
  app.innerHTML = `<header><span class="brand"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span>APTITUDE<span class="brand-light">PENDING</span></span></span><span class="header-label">Candidate portal <span class="dot"></span> <span class="header-session">Candidate ${nextCandidateId}</span></span></header>
  <div class="layout single"><main id="main" tabindex="-1"><div class="eyebrow">Candidate ${nextCandidateId}</div><h1 tabindex="-1">${secondWindow.heading}</h1><p class="lead">${secondWindow.text}</p></main></div>
`;
}

/** Signature pad: pointer, pen or touch strokes in viewBox units. */
let drawing: { stroke: number[]; path: SVGPathElement; kind: 'signature' | 'response' } | null = null;
function padPoint(pad: SVGSVGElement, e: PointerEvent): [number, number] {
  const r = pad.getBoundingClientRect();
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
  return [clamp((e.clientX - r.left) / r.width * padWidth, padWidth), clamp((e.clientY - r.top) / r.height * padHeight, padHeight)];
}
/** Two pads: the signature (About you) and the final stage's drawn response. */
type PadKind = 'signature' | 'response';
const drawnStrokes = (kind: PadKind) => { const v = kind === 'signature' ? state.signature : state.response; return v?.kind === 'drawn' ? v.strokes : []; };
const padOpen = (kind: PadKind) => kind === 'signature' ? state.screen === 'about' : state.screen === 's4-final' && !finalChoice(state);
app.addEventListener('pointerdown', e => {
  const pad = (e.target as Element).closest?.('#pad, #response-pad') as SVGSVGElement | null;
  const kind: PadKind = pad?.id === 'response-pad' ? 'response' : 'signature';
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
  state = reduce(state, { type: 'sign', signature: { kind: 'drawn', strokes } }); save();
  refreshSignature();
}
app.addEventListener('pointerup', endStroke);
app.addEventListener('pointercancel', endStroke);

/** A returning player (already started) hears sound again from their first gesture, unless they turned it off.
 * A new player's sound starts with Start application itself, so nothing is fetched before that click. */
function resumeSound() {
  if (secondary || isUnlocked() || startedAt(state) === null) return;
  unlock(); syncSound();
  removeEventListener('pointerdown', resumeSound); removeEventListener('keydown', resumeSound);
}
addEventListener('pointerdown', resumeSound);
addEventListener('keydown', resumeSound);
if (import.meta.env.DEV) Object.assign(window, { __sound: soundState, __rollCues: rollCues });

console.info(consoleLine);
document.title = titles.normal;
favicon(false);
bindStage2(app, ctx);
bindStage4(app, ctx);
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown zone';
const switches = new URLSearchParams(location.search).get('t');
/** `?t=stage2` (or `?t=stage2-declined`) opens Stage 2 straight away, filling in Stage 1 first if needed. */
if (switches === 'stage2' || switches === 'stage2-declined') {
  const now = Date.now();
  if (!onStage2(state)) {
    if (dayOneEndedAt(state) === null) state = playtestDay1(now, zone(), switches === 'stage2');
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
    state = playtestStage2(now, zone(), switches === 'stage3', dayOneEndedAt(state) === null ? null : state);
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
    state = playtestStage3(now, zone(), switches === 'stage4', dayOneEndedAt(state) === null || state.screen === 'withdrawn' ? null : state);
    state = reduce(state, { type: 'begin', now });
    save();
  }
}
/** `?t=truth` opens the truth straight away, in a fresh run, with its variants (docs/stage-4.md#playtest-switches-phase-4). */
if (switches === 'truth') {
  const q = new URLSearchParams(location.search);
  const index = (name: string, list: string[], fallback: number) => { const i = list.indexOf(q.get(name) ?? ''); return i < 0 ? fallback : i; };
  const e = q.get('ending');
  state = playtestTruth(Date.now(), zone(), {
    ending: truthEndings.includes(e as TruthEnding) ? e as TruthEnding : 'coordinator', declined: q.has('declined'), moved: q.has('moved'), name: 'Sam',
    news: index('via', ['writing', 'phone', 'person', 'someone'], 0), relationship: index('rel', ['partner', 'parent', 'child', 'sibling', 'friend', 'other'], 4),
    choice: index('chose', ['haddad', 'okonkwo', 'neither', 'refer'], 0),
    at: truthWithdrawAt.find(x => x === q.get('at')),
  });
  revealOnOpen();
  save();
}
/** `?t=epilogue` shows the next morning straight away, filling in an ending (and the truth) first if needed. */
if (switches === 'epilogue') {
  if (endedAt(state) === null) state = playtestEnding(Date.now(), zone());
  if (state.screen !== 'epilogue') {
    state = reduce(state, { type: 'truth', now: Date.now() });
    state = reduce(state, { type: 'epilogue', now: Date.now() });
  }
  save();
}
/** `?t=credits` opens the next morning at the call, not yet made: one press plays the call, the roll and the last line. */
if (switches === 'credits') { state = playtestCredits(Date.now(), zone(), state); save(); }
/** Playtest switches that fill in earlier stages leave nothing unread. */
if (switches) { state = reduce(state, { type: 'read', ids: notifications(state).map(n => n.id) }); save(); }
render(null);
if (switches === 'credits') {
  document.querySelector('#dial')?.scrollIntoView({ block: 'center' });
  document.querySelector<HTMLElement>('#dial [data-action="call"]')?.focus({ preventScroll: true });
}
if (document.visibilityState === 'visible') send({ type: 'visible', now: Date.now() }, false);
