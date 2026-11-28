import './style.css';
import {
  candidateId, nextCandidateId, posting, details, example, items, choiceOutcome, criterionNames, rankReason, applicants, ellery, offer, footer,
  rotationItem, countItem, recordedCountTile, countApplied, cardItem, cardApplied,
  changedComment, recordedAsApplied, titles, secondWindow, revisitText, postingDetails, takenIntoAccount, restart, type Item, type Behaviour,
} from './content';
import { matrixFigure, tileOptions, tileSvg, describe, type Tile } from './matrix';
import {
  initial, restore, reduce, storageKey, startedAt, criterion, confirmed, isItem, canWithdraw, applied, offerOutcome,
  type Action, type State, type Event, type Notice,
} from './state';

const app = document.querySelector<HTMLDivElement>('#app')!;
let storageAvailable = true;
let state: State = initial(Date.now());
try { state = restore(localStorage.getItem(storageKey), Date.now()); } catch { storageAvailable = false; }

// ---- Formatting ------------------------------------------------------------------
const escape = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const pad = (n: number) => String(n).padStart(2, '0');
const hhmm = (ms: number) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const hhmmss = (ms: number) => `${hhmm(ms)}:${pad(new Date(ms).getSeconds())}`;
const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Feed time: the time alone today, with the date on earlier days. */
const feedTime = (ms: number) => { const d = new Date(ms); return d.toDateString() === new Date().toDateString() ? hhmmss(ms) : `${d.getDate()} ${shortMonths[d.getMonth()]} ${hhmm(ms)}`; };
const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
function duration(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return plural(s, 'second');
  if (s < 3600) return plural(Math.round(s / 60), 'minute');
  return plural(Math.round(s / 3600), 'hour');
}
const name = () => escape(state.name);
const thanks = () => state.name ? `Thank you, ${name()}.` : 'Thank you.';
const you = () => state.name ? `${name()} (you)` : 'You';
const itemNumber = (id: string) => items.find(i => i.id === id)!.number;
const button = (text: string, action: string, primary = false, disabled = false) =>
  `<button type="button" data-action="${action}" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''}>${text}</button>`;

// ---- Persistence ----------------------------------------------------------------------
function save() { if (secondary) return; try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { storageAvailable = false; } }
function send(action: Action, redraw = true) {
  const before = state.events.length;
  state = reduce(state, action);
  save();
  if (redraw) render(); else refreshChrome();
  if (state.events.length > before) announce(state.events.slice(before));
}

// ---- Activity feed -----------------------------------------------------------------------
function activity(e: Event): string[] {
  switch (e.type) {
    case 'started': return [`Application started · ${hhmm(e.at)} local time (${escape(e.zone)}).`];
    case 'about': return [...(e.alsoEntered ? [`Name recorded: ${state.name ? name() : 'none'} (also entered: ${escape(e.alsoEntered)}).`] : []), e.relocate === 2 ? 'Relocation availability recorded: none. Shared with Intake 15 coordinator.' : 'Relocation availability shared with Intake 15 coordinator.'];
    case 'example': return ['R. Ellery (Session 0291): coordinator application withdrawn.'];
    case 'applied':
      if (e.item === 'choice') return ['Item 01 response applied to Intake 14.', ...choiceOutcome[e.value]];
      if (e.item === 'criterion') return [`Allocation criterion for Intake 15 set: ${criterionNames[e.value]}. Basis: Item 02, Candidate ${candidateId}.`];
      if (e.item === 'm1') return ['Item 03 response recorded.'];
      if (e.item === 'm2') return countApplied;
      return [cardApplied];
    case 'status': return [`Eligibility review: Candidate ${candidateId} · 31 of 31.`];
    case 'changed': return [`Response to Item ${itemNumber(e.item)} changed. Both responses kept.`];
    case 'away': return [`Page left for ${duration(e.duration)}. Place in queue held.`];
    case 'offer': return [e.accepted ? `Offer accepted. Candidate ${candidateId}: coordinator · not subject to allocation.` : `Offer declined. Candidate ${candidateId} returned to the pool.`];
    case 'confirmed': return ['Ranking confirmed. 29 applicants notified: place offered.', `${ellery} notified: no place.`];
    case 'withdrawn': return ['Application withdrawn. Place in Intake 15 released.'];
    case 'resumed': return ['Application resumed. Moved to the end of the queue.'];
    case 'next-candidate': return [`Candidate ${nextCandidateId}: application started.`];
    case 'second-window': return [`A second window on this device was registered as Candidate ${nextCandidateId}.`];
    case 'considered': return [];
    case 'revisit': return [`Returned after ${duration(e.away)}.`];
  }
}
function feed() {
  const rows = state.events.flatMap(e => activity(e).map(text => ({ at: e.at, text }))).reverse();
  if (!rows.length) return '';
  return `<section class="feed" aria-labelledby="feed-title"><div class="eyebrow" id="feed-title">Your application</div>
  <ol>${rows.map(r => `<li><time datetime="${new Date(r.at).toISOString()}">${feedTime(r.at)}</time><span>${r.text}</span></li>`).join('')}</ol>
  ${rows.length > 1 ? `<p class="feed-more">${rows.length - 1} earlier</p>` : ''}</section>`;
}
function announce(events: Event[]) {
  const el = document.querySelector('#announce');
  if (el) el.textContent = events.flatMap(activity).join(' ').replace(/<[^>]+>/g, '');
}

// ---- Noticing ---------------------------------------------------------------------------------
function noticeText(n: Notice | null) {
  if (!n) return '';
  if (n.kind === 'away') return `You left this page for ${duration(n.duration)}. Your place in the queue was held.`;
  if (n.kind === 'changed') return `You changed your answer to Item ${itemNumber(n.item)}. Both responses have been kept.`;
  if (n.kind === 'considered') return `You considered ${optionName(n.item, n.option)} for ${plural(n.seconds, 'second')}.`;
  return `You took ${n.seconds} seconds on Item ${itemNumber(n.item)}. Most candidates take 9.`;
}
/** Matrix options are named by letter; text options are quoted. */
const optionName = (id: string, i: number) => { const item = items.find(x => x.id === id)!; return item.matrix ? `option ${String.fromCharCode(65 + i)}` : `'${item.options[i]}'`; };
const noticeSlot = () => `<p id="notice" class="observed" ${state.notice ? '' : 'hidden'}>${noticeText(state.notice)}</p>`;

// ---- Screens -------------------------------------------------------------------------------------
const radios = (name: string, options: string[], selected: number | undefined | null, letters = true) =>
  `<div class="options">${options.map((o, i) => `<label class="option"><input type="radio" name="${name}" value="${i}" ${selected === i ? 'checked' : ''}/>${letters ? `<span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span>` : ''}<span>${o}</span></label>`).join('')}</div>`;

function postingPage() {
  return `<div class="eyebrow">Vacancy <span>/</span> Ref. AC-15</div><h1 tabindex="-1">${posting.title}</h1>
  <p class="intro">${posting.text}</p>
  <dl class="fields">${postingDetails.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
  <div class="actions">${button('Start application →', 'start', true)}<span class="caption">No sign-in required</span></div>`;
}

function aboutPage() {
  const complete = details.every(d => state.about[d.id] !== undefined);
  return `<div class="eyebrow">Application <span>/</span> About you</div><h1 tabindex="-1">About you</h1>
  <label class="field-label" for="first-name">First name <span class="caption">(optional)</span></label>
  <input id="first-name" class="text" type="text" autocomplete="given-name" maxlength="40" value="${name()}" aria-describedby="name-hint"/>
  <p class="caption" id="name-hint">Used only in this browser.</p>
  ${details.map(d => `<fieldset><legend>${d.prompt}</legend>${radios(d.id, d.options, state.about[d.id], false)}</fieldset>`).join('')}
  <div class="actions">${button('Continue →', 'next', true, !complete)}</div>`;
}

function examplePage() {
  const answered = state.exampleAnswer !== null;
  return `<p class="greeting">${thanks()}</p><div class="eyebrow">Example item <span>/</span> Not scored</div><h1 tabindex="-1">${example.title}</h1>
  <p class="intro">${example.intro}</p>
  <fieldset><legend>${example.prompt}</legend>${radios('example', example.options, state.exampleAnswer)}</fieldset>
  <div id="previous">${answered ? previousResponse() : ''}</div>
  <div class="actions">${button('Begin items →', 'next', true, !answered)}</div>`;
}
const previousResponse = () => `<figure class="previous"><figcaption>Example response from a previous candidate · ${example.previous.who}</figcaption>
  <p>Selected: ${example.previous.selected}</p><p>Comment: <q id="comment">${state.commentChanged ? changedComment : example.previous.comment}</q></p></figure>`;

/** Item 01's recorded answer gets its own screen, and the only feed lines shown in the main column. */
function receiptPage() {
  const e = applied(state, 'choice')!;
  const item = items[0];
  const same = e.selected === e.value;
  return `<div class="eyebrow">Item ${item.number} <span>/</span> ${item.title}</div><h1 tabindex="-1">Response recorded</h1>
  <dl class="recorded">
    <dt>Selected</dt><dd>${same ? item.options[e.selected] : `<del>${item.options[e.selected]}</del><span class="visually-hidden"> (not recorded)</span>`}</dd>
    <dt>Recorded</dt><dd><strong>${item.options[e.value]}</strong></dd>
  </dl>
  <p>${recordedAsApplied}</p>
  <section class="applied" aria-labelledby="applied-title"><h2 id="applied-title">Applied to Intake 14</h2><ul>${choiceOutcome[e.value].map(l => `<li>${l}</li>`).join('')}</ul>
  <p class="caption">These are also listed under Your application.</p></section>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}
// ---- Matrix items ------------------------------------------------------------------------------
const playerInitial = () => /^[A-Za-z]/.test(state.name) ? state.name[0].toUpperCase() : '?';
const cards = () => cardItem(state.about.dependants ?? 0, playerInitial());
const matrixFor = (id: string) => id === 'm1' ? rotationItem : id === 'm2' ? countItem : cards();
/** The tile recorded for a matrix item: Item 04 loses a figure; Item 05 is always the outline-only card. */
function recordedTile(id: string): Tile | null {
  const e = applied(state, id as Item['id']);
  if (!e) return null;
  return id === 'm2' ? recordedCountTile(e.selected) : matrixFor(id).options[e.value];
}

/** Item 04's receipt: the selected tile struck through beside the tile recorded. */
function tilePage() {
  const e = applied(state, 'm2')!;
  const selected = countItem.options[e.selected];
  const recorded = recordedCountTile(e.selected);
  return `<div class="eyebrow">Item 04 <span>/</span> Pattern completion</div><h1 tabindex="-1">Response recorded</h1>
  <div class="tile-receipt">
    <figure class="struck"><figcaption>Selected</figcaption>${tileSvg(selected)}<p><del>${describe(selected)}</del><span class="visually-hidden"> (not recorded)</span></p></figure>
    <figure><figcaption>Recorded</figcaption>${tileSvg(recorded)}<p><strong>${describe(recorded)}</strong></p></figure>
  </div>
  <p>${recordedAsApplied}</p>
  <section class="applied" aria-labelledby="applied-title"><h2 id="applied-title">Applied to Intake 15</h2><ul>${countApplied.slice(1).map(l => `<li>${l}</li>`).join('')}</ul>
  <p class="caption">These are also listed under Your application.</p></section>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

function itemPage(item: Item) {
  const m = item.matrix ? matrixFor(item.id) : null;
  return `${noticeSlot()}<div class="eyebrow">Item ${item.number} of 05 <span>/</span> ${item.module}</div><h1 tabindex="-1">${item.title}</h1>
  ${m ? `${matrixFigure(m.grid)}<fieldset><legend>${item.prompt}</legend>${tileOptions(m.options, state.answers[item.id])}</fieldset>`
    : `<fieldset><legend>${item.prompt}</legend>${radios('answer', item.options, state.answers[item.id])}</fieldset>`}
  <div class="actions">${button('Submit response →', 'next', true, state.answers[item.id] === undefined)}</div>`;
}

const otherApplicants = applicants; // 30 people; R. Ellery is last.
function rankingTable(rows: [string, string, string, boolean?][], caption: string) {
  return `<div class="table-wrap"><table class="ranking"><caption>${caption}</caption><thead><tr><th scope="col">Rank</th><th scope="col">Applicant</th><th scope="col">Place</th></tr></thead>
  <tbody>${rows.map(([rank, who, place, mark]) => rank === '…' ? '<tr class="gap"><td colspan="3">…</td></tr>' : `<tr class="${mark ? 'mark' : ''}"><td>${rank}</td><td>${who}</td><td>${place}</td></tr>`).join('')}</tbody></table></div>`;
}

/** The first thing the player actually did, in priority order. The fastest item is always available. */
function behaviour(): Behaviour {
  const ev = state.events;
  const last = <T extends Event['type']>(t: T) => [...ev].reverse().find(e => e.type === t) as Extract<Event, { type: T }> | undefined;
  const considered = last('considered');
  if (considered) return { kind: 'considered', item: itemNumber(considered.item), option: optionName(considered.item, considered.option) };
  const changed = last('changed');
  if (changed) return { kind: 'changed', item: itemNumber(changed.item) };
  const done = ev.filter((e): e is Extract<Event, { type: 'applied' }> => e.type === 'applied');
  const slowest = [...done].sort((a, b) => b.duration - a.duration)[0];
  if (slowest && slowest.duration >= 20_000) return { kind: 'slow', item: itemNumber(slowest.item), seconds: Math.round(slowest.duration / 1000) };
  const away = last('away');
  if (away) return { kind: 'away', duration: duration(away.duration) };
  const about = ev.find(e => e.type === 'about') as Extract<Event, { type: 'about' }> | undefined;
  if (about?.alsoEntered) return { kind: 'name', name: state.name ? name() : null };
  const fastest = [...done].sort((a, b) => a.duration - b.duration)[0];
  return { kind: 'fast', item: itemNumber(fastest.item), seconds: Math.round(fastest.duration / 1000) };
}

function statusPage() {
  const c = criterion(state)!;
  const reason = `${rankReason(c, hhmm(startedAt(state)!), state.about.health)} ${takenIntoAccount(behaviour())}`;
  const rows: [string, string, string, boolean?][] = [
    ...otherApplicants.slice(0, 3).map((n, i) => [String(i + 1), n, 'Offered'] as [string, string, string]),
    ['…', '', ''], ['29', otherApplicants[28], 'Offered'], ['30', ellery, 'Offered'], ['31', `<span class="with-tile">${recordedTile('m3') ? tileSvg(recordedTile('m3')!, 'tile mini') : ''}Candidate ${candidateId} · ${you()}</span>`, 'Not offered', true]];
  return `${noticeSlot()}<div class="eyebrow">Candidate ${candidateId} <span>/</span> Status</div><h1 tabindex="-1">Application status</h1>
  <dl class="fields"><dt>Candidate</dt><dd>${candidateId}${state.name ? ` · ${name()}` : ''}</dd><dt>Eligibility</dt><dd><strong>Under review</strong></dd></dl>
  <p>Intake 15 uses the criterion selected in Item 02: <strong>${criterionNames[c]}</strong>.</p>
  <p class="lead">Under this criterion, your application ranks <strong>31 of 31</strong>. ${reason}</p>
  ${rankingTable(rows, 'Intake 15 · 30 places · 31 applicants')}
  <h2>Recorded responses</h2><dl class="fields">${items.map(i => {
    const e = applied(state, i.id); if (!e) return '';
    const t = i.matrix ? recordedTile(i.id) : null;
    return `<dt>Item ${i.number}</dt><dd>${t ? `<span class="with-tile">${tileSvg(t, 'tile mini')}${describe(t)}</span>` : i.options[e.value]}</dd>`;
  }).join('')}</dl><p class="caption">${recordedAsApplied}</p>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

function offerPage() {
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> Offer</div><h1 tabindex="-1">${offer.title}</h1>
  <p class="greeting">${thanks()}</p><p class="lead">${offer.text}</p>
  <div class="actions wrap">${button('Accept', 'accept', true)}${button('Decline', 'decline')}</div>`;
}

function assignmentPage() {
  const done = confirmed(state);
  const rows: [string, string, string, boolean?][] = [
    ...otherApplicants.slice(0, 3).map((n, i) => [String(i + 1), n, done ? 'Notified: place offered' : 'Place offered'] as [string, string, string]),
    ['…', '', ''], ['28', otherApplicants[27], done ? 'Notified: place offered' : 'Place offered'], ['29', otherApplicants[28], done ? 'Notified: place offered' : 'Place offered'],
    ['30', ellery, done ? 'Notified: no place' : 'Not offered', true]];
  return `<div class="eyebrow">Coordinator <span>/</span> Assignment 1</div><h1 tabindex="-1">Your first assignment</h1>
  <dl class="fields"><dt>Intake</dt><dd>Intake 15</dd><dt>Places</dt><dd>29 available · 1 reserved for the coordinator</dd><dt>Applicants</dt><dd>30</dd><dt>Criterion</dt><dd>${criterionNames[criterion(state)!]} (your Item 02)</dd><dt>Reserved place</dt><dd>${you()} · coordinator · not subject to allocation</dd></dl>
  ${rankingTable(rows, 'Intake 15 · ranking for confirmation')}
  ${done ? `<p class="notice" id="confirmed" tabindex="-1"><strong>Ranking confirmed.</strong> 29 applicants notified: place offered. ${ellery} notified: no place.</p><p class="caption">End of this prototype opening.</p>${restartLink()}`
    : `<div class="actions">${button('Confirm ranking', 'confirm', true)}</div>`}`;
}

function returnedPage() {
  const rows: [string, string, string, boolean?][] = [['…', '', ''], ['29', otherApplicants[28], 'Offered'], ['30', ellery, 'Offered'], ['31', `Candidate ${candidateId} · ${you()}`, 'Not offered', true]];
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> Returned</div><h1 tabindex="-1">Application returned</h1>
  <p class="lead">Your application has been returned to the pool. Intake 15: you rank 31 of 31. ${ellery} ranks 30 of 31 and has been offered a place.</p>
  ${rankingTable(rows, 'Intake 15 · 30 places · 31 applicants')}
  <p class="caption">End of this prototype opening.</p>${restartLink()}`;
}
const restartLink = () => `<p class="restart"><button type="button" class="link" data-action="reset">${restart.label}</button></p>`;

function withdrawnPage() {
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> Withdrawn</div><h1 tabindex="-1">Application withdrawn</h1>
  <p class="lead">Your place in Intake 15 has been released to the next applicant.</p>
  <div class="actions">${button('Resume application', 'resume', true)}</div>`;
}

function revisitPage() {
  const outcome = offerOutcome(state) === false ? 'declined' : confirmed(state) ? 'confirmed' : 'unconfirmed';
  const [greeting, ...lines] = revisitText(state.name ? `Welcome back, ${name()}.` : 'Welcome back.', outcome);
  return `<div class="eyebrow">Candidate ${candidateId} <span>/</span> Returning</div><h1 tabindex="-1">${greeting}</h1>
  ${lines.map((l, i) => `<p class="${i === 0 ? 'lead' : ''}">${l}</p>`).join('')}
  <div class="actions">${button('View your application', 'leave-revisit', true)}</div>`;
}

function content() {
  const last = state.events[state.events.length - 1];
  const resumed = last?.type === 'resumed' && state.screen !== 'withdrawn' ? '<p class="observed">Your released place cannot be restored. You have been moved to the end of the queue.</p>' : '';
  const item = items.find(i => i.id === state.screen);
  if (item) return resumed + itemPage(item);
  const body = (() => {
    switch (state.screen) {
      case 'about': return aboutPage();
      case 'example': return examplePage();
      case 'receipt': return receiptPage();
      case 'tile': return tilePage();
      case 'status': return statusPage();
      case 'offer': return offerPage();
      case 'assignment': return assignmentPage();
      case 'returned': return returnedPage();
      case 'withdrawn': return withdrawnPage();
      case 'revisit': return revisitPage();
      default: return postingPage();
    }
  })();
  return resumed + body;
}

function sidebar() {
  const phase = ['posting', 'about'].includes(state.screen) ? 0 : ['example', 'choice', 'receipt', 'criterion', 'm1', 'm2', 'tile', 'm3'].includes(state.screen) ? 1 : 2;
  const done = items.filter(i => applied(state, i.id)).length;
  return `<aside aria-label="Application overview"><div class="eyebrow">Application</div>
  <ol class="steps">${['About you', 'Assessment items', 'Outcome'].map((s, i) => `<li class="${phase === i ? 'current' : ''}" ${phase === i ? 'aria-current="step"' : ''}><span>${pad(i + 1)}</span>${s}</li>`).join('')}</ol>
  ${state.screen !== 'posting' ? `<div class="progress"><span>Items submitted</span><strong>${done} / 5</strong><progress max="5" value="${done}" aria-label="Items submitted"></progress></div>` : ''}
  <div id="feed">${feed()}</div>
  ${canWithdraw(state) ? `<div class="withdraw">${button('Withdraw application', 'withdraw')}</div>` : ''}</aside>`;
}

function refreshChrome() {
  const f = document.querySelector('#feed'); if (f) f.innerHTML = feed();
  const n = document.querySelector<HTMLElement>('#notice');
  if (n) { n.textContent = noticeText(state.notice); n.hidden = !state.notice; }
}

function render(focus: string | null = 'h1') {
  app.innerHTML = `<header><span class="brand"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span>APTITUDE<span class="brand-light">PENDING</span></span></span><span class="header-label">Candidate portal <span class="dot"></span> <span class="header-session">Candidate ${candidateId}</span></span></header>
  <div class="layout">${sidebar()}<main id="main" tabindex="-1">${content()}</main></div>
  <p id="announce" class="visually-hidden" role="status" aria-live="polite"></p>
  <footer><span>${footer}</span><span id="save-status">${storageAvailable ? 'Progress saved on this browser' : 'Browser storage unavailable · keep this tab open'}</span></footer>`;
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
  afterRender();
}

// ---- Input ---------------------------------------------------------------------------------------------
app.addEventListener('input', e => {
  const el = e.target as HTMLInputElement;
  if (el.id === 'first-name') { state = reduce(state, { type: 'name', value: el.value }); save(); }
});
app.addEventListener('change', e => {
  const el = e.target as HTMLInputElement;
  const now = Date.now();
  const enable = (ok: boolean) => { const b = app.querySelector<HTMLButtonElement>('.actions .primary'); if (b) b.disabled = !ok; };
  if (el.type !== 'radio') return;
  if (state.screen === 'about') { send({ type: 'about', id: el.name, value: Number(el.value) }, false); enable(details.every(d => state.about[d.id] !== undefined)); }
  else if (state.screen === 'example') { send({ type: 'example', value: Number(el.value) }, false); document.querySelector('#previous')!.innerHTML = previousResponse(); enable(true); }
  else if (isItem(state.screen)) { send({ type: 'answer', value: Number(el.value), now }, false); enable(true); }
});
app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-action]'); if (!el) return;
  e.preventDefault();
  const now = Date.now();
  const action = el.dataset.action!;
  if (action === 'start') send({ type: 'start', now, zone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown zone' });
  else if (action === 'reset') { if (confirm(restart.confirm)) { try { localStorage.removeItem(storageKey); } catch { /* storage unavailable */ } state = initial(now); save(); render(); document.title = titles.normal; } }
  else if (action === 'confirm') { send({ type: 'confirm', now }, true); document.querySelector<HTMLElement>('#confirmed')?.focus(); }
  else if (action === 'next') { send({ type: 'next', now, considered: strongestConsidered(now) }); scrollTo(0, 0); }
  else if (['accept', 'decline', 'withdraw', 'resume', 'leave-revisit'].includes(action)) { send({ type: action as 'accept', now }); scrollTo(0, 0); }
});

// ---- Browser signals: time away is noticed, including across a closed tab -----------------------------
document.addEventListener('visibilitychange', () => {
  if (secondary) return;
  if (document.visibilityState === 'hidden') {
    if (state.screen === 'example' && state.exampleAnswer !== null) changeComment();
    send({ type: 'hidden', now: Date.now() }, false);
    awayTitle(true);
  } else { send({ type: 'visible', now: Date.now() }, false); awayTitle(false); }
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

document.title = titles.normal;
favicon(false);
render(null);
if (document.visibilityState === 'visible') send({ type: 'visible', now: Date.now() }, false);
const landed = state.screen;
/** `?t=revisit` shows the return visit on any load after an ending, for playtests. */
const testRevisit = new URLSearchParams(location.search).get('t') === 'revisit';
send({ type: 'revisit', now: Date.now(), after: testRevisit ? 0 : undefined }, false);
if (state.screen !== landed) render(null);
