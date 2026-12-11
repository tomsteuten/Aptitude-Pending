// The next morning, after the truth: what happened overnight, the Item 03 person still here, and Ellery's line.
// Wording in docs/stage-4.md#the-next-morning and #the-next-morning-v2.
import { candidateId, ellery, epilogue as text, coordinatorLog, applicants, elleryIndex, senderNames, share, finale, bedName, emergency } from '../content';
import { runSummary } from '../summary';
import { portrait } from '../portrait';
import {
  epilogueScreens, endedAt, departedAt, boardedCount, elleryBed, ending, placeHolder, seatKept, elleryBoarded, elleryConfirmed,
  finalChoice, nextApplicant, choiceSelected, stayer, withdrewBeforeOffer, called, creditsShown, recordedAllocation, autoBoard, emergencyContact,
  cleanName, type Event, type State,
} from '../state';
import { button, shortDate, restartLink, escape, pad } from '../ui';
import { soundUrl, prefetchOperator, playOperator, operatorReady, ring, primeSong, startSong, stopSong, songWanted, pauseSong, resumeSong } from '../sound';
import { reducedMotion } from '../ui/motion';
import type { Context } from './types';
import type { Stage } from './types';

/** Ellery's line: the first that fits (docs/stage-4.md). Ellery takes a place only if it cost no one else theirs.
 * v2: a withdrawal once the offer is answered releases the seat, so it follows the release rows too; before the offer
 * nothing was released (phase 4b). */
export function ellerysLine(s: State): string {
  const k = ending(s), t = text.ellery, confirmed = elleryConfirmed(s);
  if (withdrewBeforeOffer(s)) return t.leftEarly;
  if (k === 'unapplied') return confirmed ? t.unappliedConfirmed : t.unapplied;
  const holder = placeHolder(s);
  if (holder === elleryIndex) return k === 'exchange' ? (confirmed ? t.givenConfirmed : t.given) : t.released;
  if (elleryBed(s) !== null) return t.placed;
  if (seatKept(s)) return confirmed ? t.keptConfirmed : t.kept;
  if (k === 'exchange') return (confirmed ? t.gaveConfirmed : t.gave)(applicants[finalChoice(s)!.to!]);
  // The place was released to someone ranked ahead of Ellery, or Ellery was passed over.
  const next = nextApplicant(s);
  return next.passedOver || holder === null || holder === 'you' ? t.passedOver : t.wentTo(applicants[holder]);
}
/** The Item 03 person who got no place and is still here, once Item 03 was answered. */
export const chosenName = (s: State) => choiceSelected(s) === null ? null : senderNames[stayer(s)];

function activity(e: Event, s: State): string[] | null {
  if (e.type === 'called') return [finale.call.log(contactOf(s) === null ? null : escape(contactOf(s)!))];
  if (e.type === 'credits') return [];
  if (e.type !== 'epilogue') return null;
  const [departed, next] = ending(s) === 'unapplied' ? text.logNotDeparted : text.log(boardedCount(s));
  return [`<strong>${departed}</strong>`, next];
}

function page(s: State, now: number) {
  const end = endedAt(s) ?? now;
  const departed = ending(s) === 'unapplied' ? text.notDeparted
    : `${text.departed(shortDate(departedAt(end)), boardedCount(s))}${seatKept(s) ? ` ${text.reserved}` : ''}`;
  // Outlined means out: Ellery's portrait is solid only if they left on Intake 15, or if nothing went.
  const gone = elleryBoarded(s), out = !(gone || ending(s) === 'unapplied');
  const chosen = chosenName(s);
  return `${called(s) ? `<p class="service-banner" id="service-banner" role="status">${finale.banner}</p>` : ''}<div class="eyebrow">Candidate ${candidateId} <span>/</span> ${text.eyebrow}</div><h1 tabindex="-1">${text.title}</h1>
  <p class="lead">${departed}</p>
  <p>${text.next}</p>
  ${chosen ? `<figure class="message" id="chosen-message">${portrait(chosen, { size: 'md', out: true })}<figcaption><strong>${text.chosenFrom(chosen)}</strong><q>${text.chosenLine}</q></figcaption></figure>` : ''}
  <figure class="message" id="ellery-message">${portrait(ellery, { size: 'md', out })}<figcaption><strong>${text.from}</strong>${gone ? `<span class="caption">${text.sentBefore}</span>` : ''}<q>${ellerysLine(s)}</q></figcaption></figure>
  ${notice(s, end)}${contactVoicemail(s)}<div class="dial" id="dial" tabindex="-1">${dial(s)}</div>${credits(s)}
  ${creditsShown(s) ? `<section class="last" id="last" aria-labelledby="last-line"><h2 class="last-line" id="last-line" tabindex="-1">${finale.last}</h2>
  <div class="actions">${button(text.leave, 'leave-epilogue', true)}</div></section>${shareBox(s, now)}` : ''}${restartLink()}`;
}

// ---- Phase 6b: the ending, D then F (docs/stage-4.md#phase-6b-the-ending-d-then-f) ---------------------------------------
/** The emergency contact's first name as typed (unescaped), or null after a withdrawal on About you. */
export const contactOf = (s: State) => emergencyContact(s)?.name ?? null;
const contactHtml = (s: State) => { const c = contactOf(s); return c === null ? null : escape(c); };

/** 1. The notice: an email in the portal's own style, listing exactly what the player typed. */
function notice(s: State, end: number) {
  const t = finale.notice, c = emergencyContact(s), name = cleanName(s.name);
  const items = [
    t.name(escape(name)),
    t.contact(c ? { name: escape(c.name), relationship: emergency.relationship.options[c.relationship] } : null),
    t.household,
    t.signature(ending(s) === 'unapplied'),
    t.responses,
  ];
  return `<article class="mail notice-mail" id="notice-mail" aria-labelledby="notice-title"><div class="mail-head"><span class="mail-from">
    <strong id="notice-title">${t.title}</strong><span class="caption">From: ${t.from} · ${t.time}</span></span></div>
    <div class="mail-body"><p>${t.opening(shortDate(departedAt(end)))}</p><p>${t.listTitle}</p><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>
    <p>${t.misuse}</p><p>${t.advice}</p><p class="caption">${t.reference}</p></div></article>`;
}

/** 2. The voicemail. Its player and length appear only once the recording has loaded; the transcript is always there. */
function contactVoicemail(s: State) {
  const v = finale.voicemail, c = contactHtml(s);
  return `<section class="call" id="contact-voicemail" aria-labelledby="cvm-title"><div class="call-head"><span><strong id="cvm-title">${v.missed(c)}</strong>
    <span class="caption">${v.time} · <span id="cvm-length">${v.label}</span> · <em>${v.transcribed}</em></span></span></div>
    <figure class="voicemail" id="cvm-player" hidden><figcaption class="visually-hidden">${v.player(c)}</figcaption>
    <audio controls preload="metadata" src="${soundUrl('voicemail-contact')}" aria-label="${v.player(c)}"></audio></figure>
    <section class="transcript" aria-labelledby="cvm-transcript"><h2 id="cvm-transcript">${v.transcript}</h2><p class="words"><q>${v.words}</q></p></section></section>`;
}
const mss = (sec: number) => `${Math.floor(sec / 60)}:${pad(Math.round(sec % 60))}`;
function bindVoicemail() {
  const audio = document.querySelector<HTMLAudioElement>('#cvm-player audio');
  if (!audio) return;
  const show = () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    document.querySelector<HTMLElement>('#cvm-player')!.hidden = false;
    const len = document.querySelector('#cvm-length'); if (len) len.textContent = finale.voicemail.length(mss(audio.duration));
  };
  if (audio.readyState >= 1) show(); else audio.addEventListener('loadedmetadata', show, { once: true });
}

/** 3. The call. One press: ringing, then the operator's words, then (recorded) the quiet. */
let phase: 'idle' | 'ringing' | 'operator' = 'idle';
let callTimer = 0;
/** Without the recording (or with sound off): about three seconds of rings, then the words for `operatorMs`. The recording
 * (public/sound/operator-not-connected.mp3, delivered 10 December 2026) holds its own two ring tones; its words start
 * `operatorSpeechAt` in (docs/asset-prompts.md#ending-voice-clips-phase-6b). */
export const ringMs = 3000, operatorMs = 3000, operatorSpeechAt = 4400;
const calling = (s: State) => `<p class="calling">${finale.call.calling(contactHtml(s))}</p>`;
const operator = `<p class="operator" id="operator"><q>${finale.call.operator}</q></p>`;
function dial(s: State) {
  // Once made, the call's words sit under the log's own line, so they read as its result.
  if (called(s)) return `<p class="call-result">${finale.call.log(contactHtml(s))}</p>${operator}`;
  if (phase === 'ringing') return calling(s);
  if (phase === 'operator') return calling(s) + operator;
  return `<div class="actions">${button(finale.call.button(contactHtml(s)), 'call', true)}</div>`;
}
function setDial(s: State) { const d = document.querySelector<HTMLElement>('#dial'); if (d) d.innerHTML = dial(s); }
function call(ctx: Context) {
  const s = ctx.state();
  if (phase !== 'idle' || called(s)) return;
  primeSong(); prefetchOperator();
  phase = 'ringing'; setDial(s);
  document.querySelector<HTMLElement>('#dial')?.focus();
  ctx.announce(finale.call.calling(contactOf(s)));
  // The recording, when it is ready, rings by itself; otherwise the browser rings, and the recording's words follow if it
  // has arrived by then.
  const whole = operatorReady() ? playOperator() : null;
  if (whole === null) ring(2);
  clearTimeout(callTimer);
  callTimer = window.setTimeout(() => {
    phase = 'operator'; setDial(ctx.state());
    ctx.announce(`"${finale.call.operator}"`);
    const ms = whole !== null ? whole - operatorSpeechAt : playOperator(operatorSpeechAt) ?? operatorMs;
    callTimer = window.setTimeout(() => {
      phase = 'idle';
      if (ctx.state().screen !== 'epilogue') return;
      ctx.send({ type: 'call', now: ctx.now() }, false);
      if (called(ctx.state())) openRoll(ctx, true);
    }, Math.max(0, ms) + 400);
  }, whole !== null ? Math.min(operatorSpeechAt, whole) : ringMs);
}

/** 4. The quiet: the morning news (phase 6e, docs/stage-4.md#phase-6e-the-morning-news). The same list is the bulletin
 * that rolls over the page and, afterwards, the still list on the page. */
export function headlines(s: State): [string, string][] {
  const n = finale.roll.news, k = ending(s), holder = placeHolder(s), out: [string, string][] = [];
  if (k === 'unapplied') out.push(n.notDeparted);
  else {
    out.push(n.departed(boardedCount(s)));
    if (seatKept(s)) out.push(n.seatKept);
    else if (typeof holder === 'number') out.push(n.seatTaken(applicants[holder]));
  }
  out.push(n.signature(k === 'unapplied'), n.incident, n.colesworths);
  // M. Haddad is still here, with two children, unless the player chose J. Okonkwo for Intake 14.
  if (choiceSelected(s) !== null && stayer(s) === 0) out.push(n.haddad);
  out.push(n.bank);
  if (recordedAllocation(s) !== null) out.push(n.approvedBy(escape(cleanName(s.name))));
  out.push(n.hospital);
  if (!elleryBoarded(s)) out.push(n.ellery);
  out.push(n.signals, n.contact(contactHtml(s)), n.hall);
  return out;
}
const dateline = (s: State) => finale.roll.dateline(shortDate(departedAt(endedAt(s) ?? Date.now())));
function rollList(s: State, level: 2 | 3) {
  const r = finale.roll, h = `h${level}`;
  const block = (title: string, body: string, cls = '') => `<section class="roll-block${cls}"><${h}>${title}</${h}>${body}</section>`;
  let first: string;
  if (ending(s) === 'unapplied') {
    first = `<p class="roll-sub">${r.notDeparted}</p><ul>${applicants.map(a => `<li>${a} · ${r.remained}</li>`).join('')}</ul>`;
  } else {
    const beds = withdrewBeforeOffer(s) ? autoBoard() : recordedAllocation(s) ?? autoBoard();
    const lines = beds.flatMap((a, i) => a === null ? [] : [`${bedName(i)} · ${applicants[a]}${a === elleryIndex ? ` · ${r.didNotBoard}` : ''}`]);
    const holder = placeHolder(s);
    if (seatKept(s)) lines.push(`${bedName(29)} · ${r.reserved}`);
    else if (typeof holder === 'number') lines.push(`${bedName(29)} · ${applicants[holder]}`);
    first = `<p class="roll-sub">${r.departed(boardedCount(s))}</p><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul>`;
  }
  const news = headlines(s).map(([small, line]) => `<li><span class="kicker">${small}</span> <span class="headline">${line}</span></li>`).join('');
  return `<div class="roll-list news">${block(r.headlinesTitle, `<ol class="headlines">${news}</ol>`, ' headlines-block')}${block(r.intakeTitle, first, ' passengers')}
    ${block(r.morning, `<ul class="outages">${r.outages.map(([t, who, line]) => `<li><span class="when"><time>${t}</time> · <span class="who">${who}</span></span> <span class="said">${line}</span></li>`).join('')}</ul>`)}
    <section class="roll-block advert" aria-label="${r.advert.label}"><p class="ad-label">${r.advert.label}</p><p class="ad-title">${r.advert.title}</p><p>${r.advert.text}</p></section>
    <ul class="made-by">${r.madeBy.map(m => `<li>${m}</li>`).join('')}</ul></div>`;
}
function credits(s: State) {
  if (!called(s)) return '';
  const r = finale.roll;
  return `<section class="credits" id="credits" aria-labelledby="credits-title"><h2 id="credits-title">${r.label}</h2>
    ${creditsShown(s) ? `<p class="dateline">${dateline(s)}</p>${rollList(s, 3)}` : ''}<div class="actions">${button(creditsShown(s) ? r.again : r.play, 'play-credits', !creditsShown(s))}</div></section>`;
}

/** How long the bulletin takes, the song's fade under its end, and when *Apply for Intake 16* appears (after the first few
 * headlines). */
export const rollMs = 100_000, fadeMs = 8000, applyMs = 15_000;
let roll: HTMLElement | null = null;
let rollTimers: number[] = [];
/** The bulletin's own clock, so Pause stops everything where it is: time played so far, and when it last (re)started. */
let played = 0, since = 0, paused = false;
let anim: Animation | null = null;
let cues: { at: number; run: () => void; done: boolean }[] = [];
function schedule() {
  rollTimers.forEach(t => clearTimeout(t)); rollTimers = [];
  since = Date.now();
  for (const c of cues) if (!c.done) rollTimers.push(window.setTimeout(() => { c.done = true; c.run(); }, Math.max(0, c.at - played)));
}
const lyricsHtml = () => finale.lyrics.map(v => `<p>${v.join('<br>')}</p>`).join('');
function openRoll(ctx: Context, record: boolean) {
  if (roll) return;
  if (record) ctx.send({ type: 'credits', now: ctx.now() }, true);
  const s = ctx.state(), still = reducedMotion(), r = finale.roll;
  const song = songWanted();
  void startSong().then(ok => { if (!ok && song && roll === el) offerSong(el); });
  const el = document.createElement('div');
  el.className = `roll${still ? ' still' : ''}`;
  el.id = 'roll';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'roll-title'); el.tabIndex = -1;
  el.innerHTML = `<div class="roll-bar"><div class="masthead"><h2 class="outlet" id="roll-title">${r.label}</h2><p class="dateline">${dateline(s)}</p></div>
    <div class="roll-controls">${song ? `<p class="now-playing">${r.nowPlaying}</p><details class="lyrics"><summary>${r.lyrics}</summary><div class="lyrics-text">${lyricsHtml()}</div></details>` : ''}
    <button type="button" class="secondary" data-roll="pause">${r.pause}</button>
    <button type="button" class="primary" data-roll="apply"${still ? '' : ' hidden'}>${r.apply}</button></div></div>
    <div class="roll-view"><div class="roll-track">${rollList(s, 3)}</div></div>`;
  document.body.append(el);
  roll = el;
  const app = document.querySelector<HTMLElement>('#app'); if (app) app.inert = true;
  el.querySelector('[data-roll="apply"]')!.addEventListener('click', closeRoll);
  el.querySelector('[data-roll="pause"]')!.addEventListener('click', togglePause);
  document.addEventListener('keydown', escape_);
  el.focus();
  played = 0; paused = false; anim = null;
  cues = [{ at: rollMs - fadeMs, run: () => stopSong(fadeMs), done: false }];
  if (!still) {
    const view = el.querySelector<HTMLElement>('.roll-view')!, track = el.querySelector<HTMLElement>('.roll-track')!;
    if (typeof track.animate === 'function') {
      anim = track.animate([{ transform: `translateY(${view.clientHeight}px)` }, { transform: `translateY(-${track.scrollHeight}px)` }], { duration: rollMs, easing: 'linear', fill: 'forwards' });
    }
    cues.push({ at: applyMs, run: () => { const b = roll?.querySelector<HTMLElement>('[data-roll="apply"]'); if (b) b.hidden = false; }, done: false });
    cues.push({ at: rollMs, run: closeRoll, done: false });
  }
  schedule();
}
/** Pause stops the bulletin and the song where they are; Resume carries on from there. */
function togglePause() {
  if (!roll) return;
  const b = roll.querySelector<HTMLButtonElement>('[data-roll="pause"]')!;
  if (!paused) {
    paused = true; played += Date.now() - since;
    rollTimers.forEach(t => clearTimeout(t)); rollTimers = [];
    anim?.pause(); pauseSong();
    b.textContent = finale.roll.resume;
  } else {
    paused = false;
    anim?.play();
    schedule();
    // Resumed during the fade: the song fades over what is left of it.
    void resumeSong().then(ok => { if (ok && played > rollMs - fadeMs) stopSong(Math.max(0, rollMs - played)); });
    b.textContent = finale.roll.pause;
  }
}
/** The browser refused to start the song: the player's own press starts it. */
function offerSong(el: HTMLElement) {
  const label = el.querySelector('.now-playing');
  if (!label) return;
  label.outerHTML = `<button type="button" class="secondary now-playing" data-roll="song">${finale.roll.playSong}</button>`;
  const b = el.querySelector<HTMLButtonElement>('[data-roll="song"]')!;
  b.addEventListener('click', () => {
    void startSong(false).then(ok => { if (ok) b.outerHTML = `<p class="now-playing">${finale.roll.nowPlaying}</p>`; });
  });
}
function escape_(e: KeyboardEvent) { if (e.key === 'Escape' && roll) { e.preventDefault(); closeRoll(); } }
/** The bulletin ends, or the player applies for Intake 16: the song stops, and the last line stands alone in silence. */
function closeRoll() {
  if (!roll) return;
  rollTimers.forEach(t => clearTimeout(t)); rollTimers = [];
  cues = []; anim = null; paused = false;
  stopSong();
  document.removeEventListener('keydown', escape_);
  roll.remove(); roll = null;
  const app = document.querySelector<HTMLElement>('#app'); if (app) app.inert = false;
  const last = document.querySelector<HTMLElement>('#last-line');
  last?.scrollIntoView({ block: 'center' });
  last?.focus({ preventScroll: true });
}
/** For tests and reloads: whether the roll is on screen. */
export const rollOpen = () => roll !== null;

// ---- Phase 5: Send this to Tom (docs/stage-4.md#phase-5-send-this-to-tom) --------------------------------------------
/** The version and commit the summary names. */
const build = `${__VERSION__} · ${__BUILD__}`;
const summary = (s: State, now: number) => runSummary(s, now, build);
const shareBox = (s: State, now: number) => `<section class="share" id="share" aria-labelledby="share-title">
  <h2 id="share-title">${share.title}</h2><p>${share.intro}</p>
  <div class="actions">${button(share.button, 'share')}</div>
  <p id="share-status" class="share-status" role="status" aria-live="polite"></p>
  <details id="share-preview"><summary>${share.preview}</summary><pre id="share-text" tabindex="0">${escape(summary(s, now))}</pre></details></section>`;

/** Opens the share sheet where there is one, otherwise copies. Nothing is sent unless the player sends it. */
async function sendSummary(s: State, now: number) {
  const text = summary(s, now);
  const pre = document.querySelector<HTMLElement>('#share-text'), status = document.querySelector<HTMLElement>('#share-status');
  if (pre) pre.textContent = text;
  const say = (line: string) => { if (status) status.textContent = line; };
  const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void>; canShare?: (d: ShareData) => boolean };
  const data = { title: share.sheetTitle, text };
  if (typeof nav.share === 'function' && (typeof nav.canShare !== 'function' || nav.canShare(data))) {
    try { await nav.share(data); say(share.shared); return; }
    catch (e) { if ((e as Error)?.name === 'AbortError') { say(share.cancelled); return; } }
  }
  try { await navigator.clipboard.writeText(text); say(share.copied); }
  catch {
    say(share.failed);
    const details = document.querySelector<HTMLDetailsElement>('#share-preview');
    if (details) details.open = true;
    if (pre) { const range = document.createRange(); range.selectNodeContents(pre); const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(range); pre.focus(); }
  }
}

export const epilogueStage: Stage = {
  screens: epilogueScreens,
  page,
  activity,
  click: (action, _el, ctx) => {
    if (action === 'share') { void sendSummary(ctx.state(), ctx.now()); return true; }
    if (action === 'call') { call(ctx); return true; }
    if (action === 'play-credits') { if (called(ctx.state())) { primeSong(); openRoll(ctx, !creditsShown(ctx.state())); } return true; }
    return false;
  },
  afterRender: ctx => { bindVoicemail(); if (!called(ctx.state())) prefetchOperator(); },
  sidebar: () => ({ title: 'Candidate ' + candidateId, steps: [], current: -1, progress: null, feedTitle: coordinatorLog }),
};
