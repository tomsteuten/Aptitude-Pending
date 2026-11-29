import './style.css';
import '@fontsource-variable/inter';
import { candidateId, nextCandidateId, footer, titles, secondWindow, restart, consoleLine, prototypeLabel, changedComment, deadline, locations, ui } from './content';
import { strokePath, pointCount, maxStrokes, maxPoints, padWidth, padHeight } from './signature';
import { setSound, isOn, preference, printer, tick } from './sound';
import {
  initial, restore, reduce, storageKey, startedAt, isItem, canWithdraw, canSubmitAbout, dayOneEndedAt, onStage2, playtestDay1, playtestEnding,
  departureAt, departedAt, endedAt, epilogueSeen, onlineCount, type Action, type State, type Event,
} from './state';
import { pad, feedTime, noticeText, clock, hhmm, attachmentView } from './ui';
import { bell, refreshBell, toggleBell, bellOpen, notifications, toast } from './ui/notify';
import { departureBoard, syncDeparture, type BoardText } from './ui/departure';
import { onlineLine } from './ui/presence';
import { playStrikes, resetStrikes } from './ui/strike';
import { openDialog } from './ui/dialog';
import { signTag } from './ui/tracker';
import { stage1, signatureRegion, setTypingSignature, previousResponse } from './stages/stage1';
import { stage2, bindStage2 } from './stages/stage2';
import { epilogueStage } from './stages/epilogue';
import type { Context, Stage } from './stages/types';

const app = document.querySelector<HTMLDivElement>('#app')!;
let storageAvailable = true;
let state: State = initial(Date.now());
try { state = restore(localStorage.getItem(storageKey), Date.now()); } catch { storageAvailable = false; }

const stages: Stage[] = [stage1, stage2, epilogueStage];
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
  for (const n of notifications(state).reverse()) if (!notesBefore.has(n.id) && n.toast && !state.read.includes(n.id)) toast(n, () => markRead([n.id]));
  const online = onlineCount(state);
  if (added.length || online !== onlineBefore) {
    announceEvents(added, online !== onlineBefore ? `${ui.online(online)}.` : '');
    if (added.some(e => e.type === 'applied' || e.type === 'submitted' || e.type === 'approved')) printer(); else if (added.some(e => activity(e).length)) tick();
  }
}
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
  ${earlier.length ? `<details class="feed-earlier"${feedOpen ? ' open' : ''}><summary>${ui.feedEarlier(earlier.length)}</summary><ol>${earlier.map(li).join('')}</ol></details>` : ''}
  ${rows.length > 1 ? `<p class="feed-more">${rows.length - 1} earlier</p>` : ''}</section>`;
}
let feedOpen = false;
function announceEvents(events: Event[], extra = '') { announce([events.flatMap(activity).join(' ').replace(/<[^>]+>/g, ''), extra].filter(Boolean).join(' ')); }

// ---- Page ---------------------------------------------------------------------------------
function content() {
  const last = state.events[state.events.length - 1];
  const resumed = last?.type === 'resumed' && state.screen !== 'withdrawn' ? '<p class="observed">Your released place cannot be restored. You have been moved to the end of the queue.</p>' : '';
  // The withdrawn page is shared by every stage; the sidebar still follows the stage being resumed.
  return resumed + (state.screen === 'withdrawn' ? stage1 : stageOf(state)).page(state, Date.now());
}

const progress = (p: NonNullable<ReturnType<Stage['sidebar']>['progress']>) => `<span>${p.label}</span><strong>${p.done} / ${p.total}</strong><progress max="${p.total}" value="${p.done}" aria-label="${p.label}"></progress>`;
/** Intake 15's departure: a clock time, never a countdown. */
function departure() {
  const now = Date.now();
  const end = endedAt(state);
  if (end !== null && epilogueSeen(state)) return `<span>${deadline.departed(hhmm(departedAt(end)))}</span>`;
  const at = departureAt(state, now);
  return `<span>${deadline.label}</span><strong>${clock(at, now)}</strong>${now >= at ? `<span class="held">${deadline.held}</span>` : ''}`;
}
function sidebar() {
  const sb = stageOf(state).sidebar(state);
  return `<aside aria-label="${sb.title} overview"><div class="eyebrow">${sb.title}</div>
  ${sb.steps.length ? `<ol class="steps">${sb.steps.map((s, i) => `<li class="${sb.current === i ? 'current' : ''}" ${sb.current === i ? 'aria-current="step"' : ''}><span>${pad(i + 1)}</span>${s}</li>`).join('')}</ol>` : ''}
  ${sb.progress ? `<div class="progress" id="progress">${progress(sb.progress)}</div>` : ''}
  <p class="departure" id="departure">${departure()}</p>
  ${onlineLine(state)}
  <div id="feed">${feed()}</div>
  ${canWithdraw(state) ? `<div class="withdraw">${button('Withdraw application', 'withdraw')}</div>` : ''}</aside>`;
}

const soundToggle = () => `<button type="button" class="sound-toggle" data-action="sound" aria-pressed="${isOn()}">Sound: ${isOn() ? 'on' : 'off'}</button>`;
function refreshSound() { const b = document.querySelector('.sound-toggle'); if (b) b.outerHTML = soundToggle(); }

/** The header's departure board. */
function boardText(): BoardText {
  const now = Date.now();
  const end = endedAt(state);
  if (end !== null && epilogueSeen(state)) return { verb: ui.departed, time: hhmm(departedAt(end)), held: false };
  const at = departureAt(state, now);
  return { verb: ui.departs, time: clock(at, now), held: now >= at };
}
function refreshChrome() {
  const f = document.querySelector('#feed'); if (f) f.innerHTML = feed();
  const d = document.querySelector('#departure'); if (d) d.innerHTML = departure();
  const o = document.querySelector('#online'); if (o) o.outerHTML = onlineLine(state);
  const b = document.querySelector<HTMLElement>('#dep-board');
  const next = departureBoard(boardText());
  if (b && b.dataset.key !== /data-key="([^"]*)"/.exec(next)?.[1]) { b.outerHTML = next; syncDeparture(); }
  refreshBell(state);
  const n = document.querySelector<HTMLElement>('#notice');
  if (n) { n.textContent = noticeText(state.notice); n.hidden = !state.notice; }
}

function render(focus: string | null = 'h1') {
  resetStrikes();
  app.innerHTML = `<header><span class="brand"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span class="brand-name">APTITUDE<span class="brand-light">PENDING</span></span></span>
  <span class="header-label"><span class="header-portal">Candidate portal <span class="dot"></span> <span class="header-session">Candidate ${candidateId}</span></span>${departureBoard(boardText())}${bell(state)}${soundToggle()}</span></header>
  <div class="layout">${sidebar()}<main id="main" tabindex="-1">${content()}</main></div>
  <p id="announce" class="visually-hidden" role="status" aria-live="polite"></p>
  <footer><span>${footer}</span><span id="save-status">${storageAvailable ? 'Progress saved on this browser' : 'Browser storage unavailable · keep this tab open'}</span><span class="build">${prototypeLabel} · ${__BUILD__}</span></footer>`;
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
  if (stageOf(state).click?.(action, el, ctx)) return;
  if (action === 'bell') { toggleBell(state, markRead); if (bellOpen()) document.querySelector<HTMLElement>('#bell-panel .bell-title')?.setAttribute('tabindex', '-1'); return; }
  if (action === 'attachment') { const key = el.dataset.photo as keyof typeof locations; if (locations[key]) openDialog(locations[key].label, attachmentView(key), el); return; }
  if (action === 'start') { if (preference() !== 'off') setSound(true, false); send({ type: 'start', now, zone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown zone' }); }
  else if (action === 'sound') { setSound(!isOn()); refreshSound(); document.querySelector<HTMLElement>('.sound-toggle')?.focus(); }
  else if (action === 'sign-type') { setTypingSignature(true); state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('#typed-signature'); }
  else if (action === 'sign-draw') { setTypingSignature(false); state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('[data-action="sign-type"]'); }
  else if (action === 'sign-clear') { state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('[data-action="sign-type"]'); }
  else if (action === 'reset') { if (confirm(restart.confirm)) { try { localStorage.removeItem(storageKey); } catch { /* storage unavailable */ } state = initial(now); save(); render(); document.title = titles.normal; } }
  else if (action === 'begin') { send({ type: 'begin', now }); scrollTo(0, 0); }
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
    awayTitle(true);
  } else { send({ type: 'visible', now: Date.now() }, false); awayTitle(false); morning(); }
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
  document.title = `Candidate ${nextCandidateId} · Application`;
  app.innerHTML = `<header><span class="brand"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span>APTITUDE<span class="brand-light">PENDING</span></span></span><span class="header-label">Candidate portal <span class="dot"></span> <span class="header-session">Candidate ${nextCandidateId}</span></span></header>
  <div class="layout single"><main id="main" tabindex="-1"><div class="eyebrow">Candidate ${nextCandidateId}</div><h1 tabindex="-1">${secondWindow.heading}</h1><p class="lead">${secondWindow.text}</p></main></div>
  <footer><span>${footer}</span></footer>`;
}

/** Signature pad: pointer, pen or touch strokes in viewBox units. */
let drawing: { stroke: number[]; path: SVGPathElement } | null = null;
function padPoint(pad: SVGSVGElement, e: PointerEvent): [number, number] {
  const r = pad.getBoundingClientRect();
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
  return [clamp((e.clientX - r.left) / r.width * padWidth, padWidth), clamp((e.clientY - r.top) / r.height * padHeight, padHeight)];
}
const drawnStrokes = () => state.signature?.kind === 'drawn' ? state.signature.strokes : [];
app.addEventListener('pointerdown', e => {
  const pad = (e.target as Element).closest?.('#pad') as SVGSVGElement | null;
  if (!pad || state.screen !== 'about' || drawnStrokes().length >= maxStrokes) return;
  e.preventDefault();
  try { pad.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pad.append(path);
  drawing = { stroke: padPoint(pad, e), path };
  path.setAttribute('d', strokePath(drawing.stroke));
  pad.parentElement?.querySelector('.pad-hint')?.remove();
});
app.addEventListener('pointermove', e => {
  if (!drawing) return;
  const pad = drawing.path.ownerSVGElement!;
  const [x, y] = padPoint(pad, e);
  const s = drawing.stroke;
  if (Math.hypot(x - s[s.length - 2], y - s[s.length - 1]) < 6 || pointCount(drawnStrokes()) + s.length / 2 >= maxPoints) return;
  s.push(x, y);
  drawing.path.setAttribute('d', strokePath(s));
});
function endStroke() {
  if (!drawing) return;
  const strokes = [...drawnStrokes(), drawing.stroke];
  drawing = null;
  state = reduce(state, { type: 'sign', signature: { kind: 'drawn', strokes } }); save();
  refreshSignature();
}
app.addEventListener('pointerup', endStroke);
app.addEventListener('pointercancel', endStroke);

/** Sound can only start after a gesture: resume a remembered or automatic "on" at the first one. */
function resumeSound() { if (!isOn() && preference() !== 'off' && state.screen !== 'posting' && !secondary) { setSound(true, false); refreshSound(); } }
addEventListener('pointerdown', resumeSound, { once: true });
addEventListener('keydown', resumeSound, { once: true });

console.info(consoleLine);
document.title = titles.normal;
favicon(false);
bindStage2(app, ctx);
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
/** `?t=epilogue` shows the next morning straight away, filling in an ending first if needed. */
if (switches === 'epilogue' && endedAt(state) === null) { state = playtestEnding(Date.now(), zone()); save(); }
/** The epilogue opens from 09:00 the morning after an ending, on load or on returning to the tab. */
function morning() {
  const landed = state.screen;
  send({ type: 'epilogue', now: Date.now(), force: switches === 'epilogue' }, false);
  if (state.screen !== landed) { render(); scrollTo(0, 0); }
}
render(null);
if (document.visibilityState === 'visible') send({ type: 'visible', now: Date.now() }, false);
morning();
