import './style.css';
import '@fontsource-variable/inter';
import { titles, secondWindow, nextCandidateId, consoleLine, prototypeLabel, header, soundLine as soundLineText, status, sidebars, ui, about, a3 as a3Text, departure, photos } from './content';
import { strokePath, pointCount, maxStrokes, maxPoints, padWidth, padHeight } from './signature';
import { setSound, isOn, preference, unlock, isUnlocked, setLoops, setHidden, cue, vibrate, rememberOn, soundState } from './sound';
import {
  initial, restore, reduce, storageKey, oldStorageKeys, screens, stage1Screens, stage2Screens, has, find, ending, accepted, clockLive, departureAt, departedAt, lastMove,
  freshMs, urgentMs, onlineCount, seatState, mySeat, notesOpened, count, aboutErrors, playtestStage1, playtestStage2, playtestEnding, a1Result, a2Result,
  type Action, type State, type Event,
} from './state';
import { hhmmss, clock, num, button, photoView, restartButton, restartConfirm } from './ui';
import { bell, refreshBell, toggleBell, bellOpen, notifications, toast, clearToasts, keepToasts } from './ui/notify';
import { departurePill, syncDeparture, departureKey, type DepartureText } from './ui/departure';
import { playStrikes, resetStrikes } from './ui/strike';
import { openDialog } from './ui/dialog';
import { reducedMotion } from './ui/motion';
import { stage1, signatureRegion, setTypingSignature, tryAbout } from './stages/stage1';
import { stage2 } from './stages/stage2';
import { stage3 } from './stages/stage3';
import { contact } from './stages/shared';
import type { Context, Msg, Stage } from './stages/types';

const app = document.querySelector<HTMLDivElement>('#app')!;
let storageAvailable = true;
let state: State = initial(Date.now());
let secondary = true;
let booting = true;

const stages: Stage[] = [stage1, stage2, stage3];
const stageOf = (s: State): Stage => stages.find(d => d.screens.includes(s.screen)) ?? stage1;
const at = (screen: string) => (screens as readonly string[]).indexOf(screen);

// ---- Persistence and dispatch ------------------------------------------------------------------------
function save() { if (secondary) return; try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { storageAvailable = false; } }
const announce = (text: string) => { const el = document.querySelector('#announce'); if (el) { el.textContent = ''; window.setTimeout(() => { el.textContent = text; }, 30); } };

function send(action: Action, focus: string | null | undefined = undefined) {
  if (secondary) return;
  const before = state.events.length, screenBefore = state.screen;
  const notesBefore = new Set(notifications(state).map(n => n.id));
  const onlineBefore = onlineCount(state);
  state = reduce(state, action);
  save();
  const added = state.events.slice(before);
  if (state.screen !== screenBefore || added.length) render(state.screen !== screenBefore && focus === undefined ? 'h1' : focus ?? null);
  // Stings arrive as toasts when they happen; a reload never replays them, but the bell keeps them.
  for (const n of notifications(state).reverse()) if (!notesBefore.has(n.id) && n.toast && !state.read.includes(n.id)) { toast(n); markRead([n.id]); }
  const lines = added.flatMap(activity).map(l => l.replace(/<[^>]+>/g, ''));
  if (added.some(e => e.type === 'assessed')) lines.push(header.switched);
  if (onlineCount(state) !== onlineBefore) lines.push(`${status.online(onlineCount(state))}.`);
  if (lines.length) announce(lines.join(' '));
  sounds(added);
}
function sounds(added: Event[]) {
  for (const e of added) {
    if (e.type === 'answered') cue('print');
    else if (e.type === 'about' || (e.type === 'offer' && e.accepted)) cue('stamp');
    else if (e.type === 'a1' && a1Result(state)?.applied) cue('stamp');
    else if (e.type === 'a2' && ['listed', 'self'].includes(a2Result(state)!.kind)) cue('stamp');
    else if (e.type === 'a3' && e.adopt) cue('stamp');
    else if (e.type === 'final' && e.choice !== 'revoke') cue('stamp');
    else if (e.type === 'voicemail') { cue('buzz'); vibrate(); }
    else if (e.type === 'boarding') cue('announce', 2000);
  }
}
function markRead(ids: string[]) {
  const was = state.read.length;
  state = reduce(state, { type: 'read', ids });
  if (state.read.length !== was) { save(); refreshBell(state); }
}
const ctx: Context = { state: () => state, send, announce, now: () => Date.now() };

// ---- The log: "Your record" -----------------------------------------------------------------------------
const activity = (e: Event): string[] => { for (const d of stages) { const lines = d.activity(e, state); if (lines) return lines; } return []; };
const logShown = 6;
let logEarlierOpen = false;
function logHtml() {
  const rows = state.events.flatMap(e => activity(e).map(text => ({ at: e.at, text }))).reverse();
  if (!rows.length) return '';
  const li = (r: { at: number; text: string }) => `<li class="${r.text.startsWith('<strong>') ? 'key' : ''}"><time datetime="${new Date(r.at).toISOString()}">${hhmmss(r.at)}</time><span>${r.text}</span></li>`;
  const earlier = rows.slice(logShown);
  return `<ol class="log">${rows.slice(0, logShown).map(li).join('')}</ol>
  ${earlier.length ? `<details class="log-earlier"${logEarlierOpen ? ' open' : ''}><summary>${ui.earlier(earlier.length)}</summary><ol class="log">${earlier.map(li).join('')}</ol></details>` : ''}`;
}

// ---- Header, status row, sidebar --------------------------------------------------------------------------
function pillText(now: number): DepartureText {
  const k = ending(state);
  if (k === 'revoked') return { kind: 'did-not' };
  if (k && (state.screen === 'departed' || state.screen === 'morning')) return { kind: 'departed', time: clock(departedAt(state), now) };
  if (!has(state, 'assessed')) return { kind: 'closing', time: clock(state.closing, now) };
  const m = lastMove(state), dep = departureAt(state);
  const fresh = m && m.from !== null && now - m.at < freshMs ? clock(m.from, now) : null;
  return { kind: 'departs', time: clock(dep, now), from: fresh, urgent: clockLive(state) && dep - now < urgentMs };
}
const speaker = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor"/>';
const soundToggle = () => `<button type="button" class="sound-toggle" data-action="sound" aria-label="${isOn() ? ui.soundOn : ui.soundOff}">${speaker}${isOn()
  ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
  : '<path d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'}</svg><span class="sound-text">${isOn() ? ui.soundOn : ui.soundOff}</span></button>`;
const showBell = () => at(state.screen) >= at('offer');
function headerHtml() {
  return `<header><span class="brand"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span class="brand-name">${header.brand}</span></span>
  <span class="header-middle">${departurePill(pillText(Date.now()))}</span>
  <span class="header-tools">${showBell() ? bell(state) : ''}${soundToggle()}</span>${statusRow()}</header>`;
}
function statusRow() {
  if (!accepted(state) || state.screen === 'morning') return '';
  const seat = seatState(state);
  const items = [
    `${status.seat(contact(state))} · <span class="${seat ? 'alert-text' : ''}">${status.seatStates[seat]}</span>`,
    mySeat(state) ? status.you : `<span class="alert-text">${status.youNone}</span>`,
    status.online(onlineCount(state)),
    notesOpened(state) ? status.precedents(num(count(state))) : '',
  ].filter(Boolean);
  return `<section class="status-row" id="status-row" aria-label="${status.label}"><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></section>`;
}
let recordOpen = false;
function sidebar() {
  const st = stageOf(state).step(state);
  const sb = sidebars[st.stage];
  return `<aside id="details" class="${recordOpen ? 'open' : ''}" aria-label="${sb.title}">
  <div class="eyebrow">${sb.title}</div>
  <ol class="steps">${sb.steps.map((s, i) => `<li class="${st.current === i ? 'current' : st.current > i ? 'done' : ''}" ${st.current === i ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>
  <button type="button" class="record-toggle" data-action="record-toggle" aria-expanded="${recordOpen}" aria-controls="log">${ui.recordToggle}</button>
  <section class="record-log" id="log" aria-labelledby="log-title"><h2 class="eyebrow" id="log-title">${ui.record}</h2><div id="log-body">${logHtml()}</div></section></aside>`;
}

/** On the first start, a line at the top of About you says sound is on, with its switch. It goes when the player leaves About you. */
let soundLine = false;
const soundLineHtml = () => `<p class="sound-line" id="sound-line">${isOn() ? soundLineText.on : soundLineText.off} <button type="button" class="link" data-action="sound-line">${isOn() ? soundLineText.turnOff : soundLineText.turnOn}</button></p>`;

// ---- Render ---------------------------------------------------------------------------------------------
let renderedScreen: string | null = null;
let generation = 0;
function render(focus: string | null = 'h1') {
  if (secondary) return;
  generation++;
  resetStrikes();
  if (renderedScreen !== null && renderedScreen !== state.screen) { clearToasts(); markMark([]); }
  const changed = renderedScreen !== state.screen;
  renderedScreen = state.screen;
  if (state.screen !== 'about') soundLine = false;
  const now = Date.now();
  app.innerHTML = `${headerHtml()}
  <div class="layout"><main id="main" tabindex="-1">${storageAvailable ? '' : `<p class="notice storage">${ui.storage}</p>`}${soundLine ? soundLineHtml() : ''}${stageOf(state).page(state, now)}</main>${sidebar()}</div>
  <p id="announce" class="visually-hidden" role="status" aria-live="polite"></p>
  <p class="build">${prototypeLabel} · ${__BUILD__}</p>`;
  keepToasts();
  syncDeparture();
  runThreads();
  playStrikes(document, state.played, id => { state = reduce(state, { type: 'played', id }); save(); });
  watchComment();
  syncSound();
  if (changed) scrollTo(0, 0);
  if (focus) {
    const el = document.querySelector<HTMLElement>(focus);
    if (el) { if (!el.hasAttribute('tabindex') && !/^(BUTTON|INPUT|SELECT|A|TEXTAREA)$/.test(el.tagName)) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: focus === 'h1' }); if (focus !== 'h1') el.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }); }
  }
}
/** Update the parts that change without a new page: the departure pill (a fresh move fading, the alert outline) and the log. */
function refreshChrome() {
  const b = document.querySelector<HTMLElement>('#dep-board');
  const text = pillText(Date.now());
  if (b && b.dataset.key !== departureKey(text)) { b.outerHTML = departurePill(text); syncDeparture(); }
}

// ---- Threads: messages arrive one at a time, with a typing indicator (instant under reduced motion and on a reload) -----------
const delivered = new Set<string>();
/** On a reload, threads on a screen entered before this page loaded appear at once. */
const bootAt = Date.now();
let instantThreads = true;
const msgHtml = (m: Msg) => m.offline ? `<p class="offline">${m.text}</p>`
  : `<div class="msg${m.me ? ' me' : ''}"><span class="from">${m.from}</span><p>${m.text}</p></div>`;
function runThreads() {
  const stage = stageOf(state);
  const all = stage.threads?.(state) ?? {};
  const gen = generation;
  const done = (key: string) => {
    delivered.add(key);
    document.querySelectorAll<HTMLElement>(`[data-after="${key}"]`).forEach(el => { el.hidden = false; });
    window.setTimeout(() => { if (gen === generation || state.screen === renderedScreen) stage.arrived?.(key, ctx); }, 0);
  };
  document.querySelectorAll<HTMLElement>('[data-thread]').forEach(el => {
    const key = el.dataset.thread!, msgs = all[key] ?? [];
    el.setAttribute('aria-label', 'Messages');
    if (delivered.has(key) || (instantThreads && state.enteredAt < bootAt - 500) || reducedMotion() || !msgs.length) { el.innerHTML = msgs.map(msgHtml).join(''); done(key); return; }
    let i = 0;
    const step = () => {
      if (gen !== generation) return;
      if (i >= msgs.length) { done(key); return; }
      const m = msgs[i++];
      if (m.me || m.offline) { el.insertAdjacentHTML('beforeend', msgHtml(m)); if (m.offline) announce(m.text); window.setTimeout(step, m.offline ? 600 : 250); return; }
      const typing = document.createElement('p');
      typing.className = 'typing'; typing.textContent = ui.typing(m.from.replace(/ \(\d{4}\)$/, '').replace(/ · .*$/, ''));
      el.append(typing);
      window.setTimeout(() => {
        if (gen !== generation) return;
        typing.remove();
        el.insertAdjacentHTML('beforeend', msgHtml(m));
        const text = m.text.replace(/<[^>]+>/g, '');
        announce(`${m.from}: ${text}`);
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.bottom > innerHeight + 40) toast({ id: `msg-${Date.now()}`, title: ui.notes.message(m.from), line: text }, undefined, true);
        else cue('chime');
        window.setTimeout(step, 350);
      }, Math.min(1800, 600 + m.text.length * 12));
    };
    step();
  });
  instantThreads = false;
}

// ---- The example item: Ellery's comment changes while it is out of view --------------------------------------------
let commentObserver: IntersectionObserver | null = null;
let commentSeen = false;
function changeComment() {
  if (state.screen !== 'example' || has(state, 'comment')) return;
  send({ type: 'comment', now: Date.now() }, null);
}
function watchComment() {
  commentObserver?.disconnect();
  const fig = document.querySelector('#previous');
  if (!fig || has(state, 'comment') || !('IntersectionObserver' in window)) return;
  commentObserver = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) commentSeen = true;
    else if (commentSeen) { commentObserver?.disconnect(); changeComment(); }
  });
  commentObserver.observe(fig);
}

// ---- Sound ---------------------------------------------------------------------------------------------------
function syncSound() {
  const playingScreen = !['posting', 'departed', 'morning'].includes(state.screen) && !(state.screen === 'offer' && find(state, 'offer'));
  setLoops({ hum: !secondary && has(state, 'started') && playingScreen, coach: !secondary && state.screen === 'departure' && clockLive(state) });
}
function startSound() {
  const first = preference() === null;
  unlock();
  if (!first || !isOn()) return;
  rememberOn();
  soundLine = true;
}
function refreshSound() {
  document.querySelectorAll('.sound-toggle').forEach(b => { b.outerHTML = soundToggle(); });
  const line = document.querySelector('#sound-line'); if (line) line.outerHTML = soundLineHtml();
  syncSound();
}
function resumeSound() {
  if (booting || secondary || isUnlocked() || !has(state, 'started')) return;
  unlock(); syncSound();
}
addEventListener('pointerdown', resumeSound);
addEventListener('keydown', resumeSound);

// ---- Pads: the signature (About you) and the player's own mark (Assignment 3) ---------------------------------------
let markStrokes: number[][] = [];
function markMark(strokes: number[][]) {
  markStrokes = strokes;
  const b = document.querySelector<HTMLButtonElement>('[data-action="mark"]');
  const typed = document.querySelector<HTMLInputElement>('#typed-mark')?.value.trim();
  if (b) b.disabled = !markStrokes.length && !typed;
}
let drawing: { stroke: number[]; path: SVGPathElement; kind: 'signature' | 'mark' } | null = null;
function padPoint(pad: SVGSVGElement, e: PointerEvent): [number, number] {
  const r = pad.getBoundingClientRect();
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
  return [clamp((e.clientX - r.left) / r.width * padWidth, padWidth), clamp((e.clientY - r.top) / r.height * padHeight, padHeight)];
}
const strokesOf = (kind: 'signature' | 'mark') => kind === 'mark' ? markStrokes : state.signature?.kind === 'drawn' ? state.signature.strokes : [];
app.addEventListener('pointerdown', e => {
  const pad = (e.target as Element).closest?.('#pad, #mark-pad') as SVGSVGElement | null;
  if (!pad) return;
  const kind = pad.id === 'mark-pad' ? 'mark' : 'signature';
  if (strokesOf(kind).length >= maxStrokes) return;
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
  const [x, y] = padPoint(drawing.path.ownerSVGElement!, e);
  const s = drawing.stroke;
  if (Math.hypot(x - s[s.length - 2], y - s[s.length - 1]) < 6 || pointCount(strokesOf(drawing.kind)) + s.length / 2 >= maxPoints) return;
  s.push(x, y);
  drawing.path.setAttribute('d', strokePath(s));
});
function endStroke() {
  if (!drawing) return;
  const { kind, stroke } = drawing;
  drawing = null;
  if (kind === 'mark') { markMark([...markStrokes, stroke]); return; }
  state = reduce(state, { type: 'sign', signature: { kind: 'drawn', strokes: [...strokesOf('signature'), stroke] } }); save();
  refreshSignature();
}
app.addEventListener('pointerup', endStroke);
app.addEventListener('pointercancel', endStroke);
function refreshSignature(focus?: string) {
  const r = document.querySelector('#signature-region'); if (r) r.innerHTML = signatureRegion(state);
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

// ---- Input -----------------------------------------------------------------------------------------------------
app.addEventListener('input', e => {
  const el = e.target as HTMLInputElement;
  if (el.id === 'first-name') { state = reduce(state, { type: 'field', field: 'name', value: el.value }); save(); }
  if (el.id === 'contact-name') { state = reduce(state, { type: 'field', field: 'contactName', value: el.value }); save(); }
  if (el.id === 'typed-signature') {
    const text = el.value.trim();
    state = reduce(state, { type: 'sign', signature: text ? { kind: 'typed', text: el.value.slice(0, 40) } : null }); save();
    const tag = document.querySelector('#signature-region .sign-tag'); if (tag) tag.classList.toggle('filled', !!text), tag.querySelector('.sign-tag-label')!.textContent = text ? about.signed : about.signHere;
  }
  if (el.id === 'typed-mark') markMark(markStrokes);
});
app.addEventListener('change', e => {
  const el = e.target as HTMLInputElement;
  if (el.id === 'rel') { state = reduce(state, { type: 'select', field: 'rel', value: Number(el.value) }); save(); }
  if (el.id === 'declare') { state = reduce(state, { type: 'declare', value: el.checked }); save(); }
  if (el.type === 'radio' && (el.name === 'relocate' || el.name === 'health')) { state = reduce(state, { type: 'select', field: el.name, value: Number(el.value) }); save(); }
  if (el.type === 'radio' && el.name === 'example') { state = reduce(state, { type: 'select', field: 'exampleAnswer', value: Number(el.value) }); save(); const er = document.querySelector<HTMLElement>('#example-error'); if (er) er.hidden = true; }
  if (el.type === 'radio' && el.name === 'answer') { const er = document.querySelector<HTMLElement>('#answer-error'); if (er) er.hidden = true; }
  if (el.type === 'radio' && el.name === 'decision') {
    const gift = document.querySelector<HTMLElement>('#gift-field'); if (gift) gift.hidden = el.value !== 'give';
    const b = document.querySelector<HTMLElement>('#submit-final');
    if (b) { b.textContent = el.value === 'revoke' ? departure.revokeButton : departure.submit; b.classList.toggle('danger', el.value === 'revoke'); }
    const er = document.querySelector<HTMLElement>('#decision-error'); if (er) er.hidden = true;
  }
});
app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-action]'); if (!el) return;
  e.preventDefault();
  const now = Date.now();
  const action = el.dataset.action!;
  if (secondary) { if (action === 'takeover') void claim(true); return; }
  if (stageOf(state).click?.(action, el, ctx)) return;
  switch (action) {
    case 'start': startSound(); send({ type: 'start', now, zone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown zone' }); break;
    case 'about': {
      if (Object.values(aboutErrors(state)).some(Boolean)) {
        tryAbout(); render(null);
        const first = Object.entries(aboutErrors(state)).find(([, v]) => v)![0];
        const target = { name: '#first-name', contact: '#contact-name', rel: '#rel', relocate: 'input[name="relocate"]', health: 'input[name="health"]', declare: '#declare', sign: '#signature-region button, #typed-signature' }[first]!;
        document.querySelector<HTMLElement>(target)?.focus();
        break;
      }
      send({ type: 'about', now }); break;
    }
    case 'next': case 'accept': case 'decline': send({ type: action, now }); break;
    case 'sound': setSound(!isOn()); if (has(state, 'started')) unlock(); refreshSound(); document.querySelector<HTMLElement>('header .sound-toggle')?.focus(); break;
    case 'sound-line': setSound(!isOn()); unlock(); refreshSound(); document.querySelector<HTMLElement>('[data-action="sound-line"]')?.focus(); break;
    case 'sign-type': setTypingSignature(true); state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('#typed-signature'); break;
    case 'sign-draw': setTypingSignature(false); state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('[data-action="sign-type"]'); break;
    case 'sign-clear': state = reduce(state, { type: 'sign', signature: null }); save(); refreshSignature('[data-action="sign-type"]'); break;
    case 'mark-clear': document.querySelectorAll('#mark-pad path').forEach(p => p.remove()); markMark([]); break;
    case 'bell': toggleBell(state, markRead); break;
    case 'record-toggle': recordOpen = !recordOpen; el.setAttribute('aria-expanded', String(recordOpen)); document.querySelector('#details')?.classList.toggle('open', recordOpen); break;
    case 'photo': { const key = el.dataset.photo as keyof typeof photos; openDialog(key === 'hives' ? a3Text.hivesLabel : departure.coach, photoView(key, key === 'hives' ? a3Text.hivesCaption : departure.coach), el); break; }
    case 'reset': { const p = el.closest<HTMLElement>('[data-restart]'); if (p) { p.innerHTML = restartConfirm(); p.querySelector<HTMLElement>('#reset-question')?.focus(); } break; }
    case 'reset-cancel': closeReset(); break;
    case 'reset-confirm': try { localStorage.removeItem(storageKey); } catch { /* storage unavailable */ } state = initial(now); delivered.clear(); save(); render(); break;
  }
});
function closeReset() {
  const p = document.querySelector<HTMLElement>('[data-restart]');
  if (!p?.querySelector('.reset-confirm')) return false;
  p.innerHTML = restartButton();
  p.querySelector<HTMLElement>('[data-action="reset"]')?.focus();
  return true;
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (bellOpen()) { toggleBell(state, markRead, false); document.querySelector<HTMLElement>('#bell')?.focus(); return; }
  if (!document.querySelector('dialog[open]')) closeReset();
});
document.addEventListener('click', e => { if (bellOpen() && !(e.target as HTMLElement).closest?.('#bell-wrap')) toggleBell(state, markRead, false); });
app.addEventListener('toggle', e => { const t = e.target as HTMLElement; if (t.classList?.contains('log-earlier')) logEarlierOpen = (t as HTMLDetailsElement).open; }, true);

document.addEventListener('visibilitychange', () => {
  if (secondary) return;
  if (document.visibilityState === 'hidden') { changeComment(); setHidden(true); }
  else { setHidden(false); tick(); }
});

// ---- The clock: the only thing in the game that happens on a timer ----------------------------------------------
function tick() {
  if (secondary || booting) return;
  if (clockLive(state) && Date.now() >= departureAt(state)) { send({ type: 'left', now: Date.now() }); return; }
  refreshChrome();
}
window.setInterval(tick, 1000);

// ---- One window at a time ------------------------------------------------------------------------------------------
function showLocked() {
  secondary = true;
  clearToasts();
  setLoops({ hum: false, coach: false });
  document.title = `Candidate ${nextCandidateId} · Application`;
  app.innerHTML = `<div class="layout single"><main id="main"><div class="eyebrow">Candidate portal</div>
    <h1 tabindex="-1">${secondWindow.heading}</h1><p>${secondWindow.text}</p>
    <div class="actions wrap">${button(secondWindow.takeover, 'takeover', true)}</div></main></div>`;
  app.querySelector<HTMLElement>('h1')?.focus();
}
function loadApplication() {
  secondary = false;
  try {
    state = restore(localStorage.getItem(storageKey), Date.now());
    for (const k of oldStorageKeys) localStorage.removeItem(k);
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch { storageAvailable = false; }
  setTypingSignature(false);
  document.title = titles.normal;
  startApplication();
  booting = false;
  tick();
}
async function claim(takeover = false, attempt = 0) {
  if (navigator.locks) {
    try {
      await navigator.locks.request('aptitude-pending:application', takeover ? { steal: true } : { ifAvailable: true }, async lock => {
        // On a reload the page before may not have let go yet: ask again for a moment before calling this a second window.
        if (!lock) { if (attempt < 8) window.setTimeout(() => void claim(false, attempt + 1), 150); else showLocked(); return; }
        loadApplication();
        await new Promise<void>(resolve => addEventListener('pagehide', () => resolve(), { once: true }));
      });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') { showLocked(); return; }
      if (!(error instanceof DOMException && error.name === 'SecurityError')) throw error;
    }
  }
  loadApplication();
}

// ---- Playtest switches: ?t=stage2, ?t=stage3, ?t=epilogue, and &fast --------------------------------------------------
function startApplication() {
  const params = new URLSearchParams(location.search);
  const t = params.get('t'), fast = params.has('fast');
  const now = Date.now(), zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown zone';
  const live = clockLive(state);
  if (t === 'stage2' && !(live && stage2Screens.includes(state.screen))) state = playtestStage1(now, zone);
  if (t === 'stage3' && !(live && ['turn', 'departure'].includes(state.screen))) state = playtestStage2(now, zone);
  if (t === 'epilogue') state = ending(state) ? { ...state, screen: 'morning' } : reduce(playtestEnding(now, zone), { type: 'next', now });
  if (fast) state = reduce(state, { type: 'fast', now });
  if (t || fast) {
    state = reduce(state, { type: 'read', ids: notifications(state).map(n => n.id) });
    save();
    params.delete('t'); params.delete('fast');
    history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
  }
  if (stage1Screens.includes(state.screen) && state.screen !== 'posting' && !has(state, 'started')) state = { ...state, screen: 'posting' };
  render(null);
}

if (import.meta.env.DEV) (window as unknown as { __sound: typeof soundState; __state: () => State }).__sound = soundState;
if (import.meta.env.DEV) (window as unknown as { __state: () => State }).__state = () => state;
console.info(consoleLine);
document.title = titles.normal;
void claim();
addEventListener('pageshow', e => { if (e.persisted) { secondary = true; void claim(); } });
