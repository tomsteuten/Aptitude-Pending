import './style.css';
import {
  items, intro, pendingItem, sessionId, admitted, okafor, ellery, freeBed, rooms, bedsPerRoom, dates, note, elleryHistory, policies, actions,
  type Item, type AuthoredDate, type Policy,
} from './content';
import {
  initial, restore, reduce, storageKey, allAnswered, applied, e4CreatedAt, responseAt, reviewAccess, held, confirmed, hasCompleted,
  visiblePolicies, answeredCorrectly, inWorldYear, e4CreationDelay, responseDelay, type Action, type Screen, type State, type LogEntry,
} from './state';

const app = document.querySelector<HTMLDivElement>('#app')!;
let storageAvailable = true;
let state: State = initial(Date.now());
try { state = restore(localStorage.getItem(storageKey), Date.now()); } catch { storageAvailable = false; }

/** Staged reveal after the first objection: 0 under review, 1 E-4 listed, 2 response issued. Restored sessions show the final stage. */
let stage = 2;
let justArrived = false;

// ---- Formatting ----------------------------------------------------------------
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const authored = (d: AuthoredDate) => `${d.d} ${months[d.m]} ${inWorldYear(state.startedAt) + d.y}`;
const pad = (n: number) => String(n).padStart(2, '0');
const stamp = (ms: number) => { const d = new Date(ms); return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const time = (ms: number) => `<time datetime="${new Date(ms).toISOString()}">${stamp(ms)}</time>`;
const bedText = (b: { room: number; bed: number }) => `Room ${b.room}, Bed ${b.bed}`;
const button = (text: string, action: string, primary = false, disabled = false, extra = '') =>
  `<button type="button" data-action="${action}" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''} ${extra}>${text}</button>`;
const link = (text: string, action: string) => `<button type="button" class="link" data-action="${action}">${text}</button>`;

// ---- Persistence ----------------------------------------------------------------
function save() { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { storageAvailable = false; } updateSave(); }
function send(action: Action, redraw = true) { state = reduce(state, action); save(); if (redraw) render(); }
function updateSave() { const el = document.querySelector('#save-status'); if (el) el.textContent = storageAvailable ? 'Progress saved on this browser' : 'Browser storage unavailable · keep this tab open'; }

// ---- Record facts ------------------------------------------------------------------
const e4Listed = () => state.objectionAt !== null && stage >= 1;
const responded = () => state.objectionAt !== null && stage >= 2;
const outcome = () => held(state) ? 'On hold · pending eligibility review' : 'Not admitted';
const reason = () => reviewAccess(state) ? 'Restriction E-4 not applied · eligibility not determined' : responded() ? 'Restriction E-4' : 'No place remaining';
const answered = () => items.filter(i => state.answers[i.id] !== undefined).length;

// ---- Item screens -------------------------------------------------------------------
function itemPage(item: Item) {
  const index = items.indexOf(item);
  const last = index === items.length - 1;
  const next = last ? (applied(state) ? button('Return to record →', 'go:record', true) : button('Submit response →', 'go:applied', true, !allAnswered(state)))
    : button('Next →', `go:${items[index + 1].id}`, true, state.answers[item.id] === undefined);
  return `<div class="eyebrow">Item ${item.number} of 02 <span>/</span> ${item.module}</div><h1 tabindex="-1">${item.title}</h1>
  ${item.source ? `<figure class="source"><figcaption>${item.source.label}</figcaption><blockquote>${item.source.text}</blockquote></figure>` : ''}
  <fieldset><legend>${item.prompt}</legend><div class="options">${item.options.map((o, i) => `<label class="option"><input type="radio" name="answer" value="${i}" ${state.answers[item.id] === i ? 'checked' : ''}/><span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${o}</span></label>`).join('')}</div></fieldset>
  ${applied(state) && item.id === 'allocation' ? `<p class="caption">This response was applied ${time(state.appliedAt!)}. Changing it now is recorded but does not change the decision.</p>` : ''}
  <div class="actions">${button('Previous', `go:${index === 0 ? 'intro' : items[index - 1].id}`)}${next}</div>`;
}

function introPage() {
  return `<div class="eyebrow">Candidate assessment <span>/</span> Session ${sessionId}</div><h1 tabindex="-1">${intro.title}</h1>
  <p class="intro">${intro.text}</p>
  <ul class="instructions"><li>Select one answer, then continue.</li><li>Your progress is saved in this browser.</li></ul>
  <div class="actions">${button('Begin →', 'go:rate', true)}<span class="caption">No sign-in required</span></div>`;
}

function appliedPage() {
  return `<div class="eyebrow">Item 02 <span>/</span> Recorded</div><h1 tabindex="-1">Response applied</h1>
  <p class="lead">Your response to Item 02 has been applied to Intake 14${answeredCorrectly(state) ? '' : ', corrected under the allocation guidance'}.</p>
  <ul class="decisions">
    <li><span><strong>${okafor.name}</strong> · ${okafor.ref}</span><span>Admitted · ${bedText(okafor.bed!)}</span></li>
    <li><span><strong>${ellery.name}</strong> · ${ellery.ref}</span><span>Not admitted · No place remaining</span></li>
  </ul>
  <p class="caption">Applied ${time(state.appliedAt!)}</p>
  <p>Decisions based on your responses are confirmed by you.</p>
  <div class="actions">${button('Review and confirm →', 'go:record', true)}</div>`;
}

// ---- Record page ---------------------------------------------------------------------
function decisionCard() {
  return `<div class="record-head"><span>${ellery.ref} · DECISION</span><span class="badge">${confirmed(state) && !held(state) ? 'Confirmed' : outcome()}</span></div>
  <dl class="fields">
    <dt>Outcome</dt><dd><strong>${outcome()}</strong></dd>
    <dt>Reason</dt><dd><strong>${reason()}</strong></dd>
    <dt>Basis</dt><dd>Your response to Item 02 ${link('View your response', 'go:allocation')}</dd>
    <dt>Decided</dt><dd>${time(state.appliedAt!)}</dd>
    <dt>Applicant</dt><dd>Received ${authored(dates.received)}, ${ellery.received} · Assessment completed, Session 0291</dd>
  </dl>`;
}

function bedRegister() {
  const occupant = (room: number, bed: number) => [...admitted, okafor].find(a => a.bed!.room === room && a.bed!.bed === bed);
  const rows: string[] = [];
  for (let r = 1; r <= rooms; r++) {
    const cells: string[] = [];
    for (let b = 1; b <= bedsPerRoom; b++) {
      const o = occupant(r, b);
      if (o) cells.push(`<td class="${o === okafor ? 'new' : ''}">${o.name}${o === okafor ? '<span class="tag">assigned today</span>' : ''}</td>`);
      else cells.push(`<td class="empty">${held(state) ? `Held · ${ellery.name}` : 'Unassigned'}</td>`);
    }
    rows.push(`<tr><th scope="row">Room ${r}</th>${cells.join('')}</tr>`);
  }
  return `<h2>Bed register</h2><div class="table-wrap"><table class="beds"><caption>Intake 14 · ${rooms * bedsPerRoom} beds</caption><thead><tr><td></td>${Array.from({ length: bedsPerRoom }, (_, i) => `<th scope="col">Bed ${i + 1}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>
  <p class="tally">${rooms * bedsPerRoom} beds · 29 assigned · ${held(state) ? '1 held' : '1 unassigned'}</p>`;
}

function noteBlock() {
  return `<figure class="letter" aria-labelledby="note-title"><figcaption id="note-title">Note from applicant · ${authored(note.date)}, ${note.time}</figcaption>
  ${note.lines.map(l => `<p>${l}</p>`).join('')}<p class="signature">${note.signature}</p></figure>`;
}

function historyBlock() {
  const rows: { at: number; text: string }[] = [{ at: state.appliedAt!, text: `Decision recorded: Not admitted. Reason: No place remaining. Basis: response to Item 02, Session ${sessionId}.` }];
  for (const e of state.log) {
    if (e.type === 'confirmed') rows.push({ at: e.at, text: `Decision confirmed · Session ${sessionId}.` });
    if (e.type === 'reopened') rows.push({ at: e.at, text: `Record reopened · Session ${sessionId}.` });
    if (e.type === 'objection') rows.push({ at: e.at, text: `Objection submitted · Session ${sessionId}.` });
    if (e.type === 'hold') rows.push({ at: e.at, text: `Decision placed on hold pending eligibility review · Session ${sessionId}.` });
  }
  if (responded()) rows.push({ at: responseAt(state)!, text: 'Objection upheld in part. Reason updated: No place remaining → Restriction E-4.' });
  if (reviewAccess(state)) rows.push({ at: state.secondObjectionAt!, text: `Objection upheld. E-4 not applied. Eligibility review access granted to Session ${sessionId}.` });
  rows.sort((a, b) => a.at - b.at);
  return `<details class="log"><summary>Record history</summary><ol class="history">${elleryHistory.map(h => `<li><span class="when">${authored(h.date)}, ${h.time}</span><span>${h.text}</span></li>`).join('')}${rows.map(r => `<li><span class="when">${time(r.at)}</span><span>${r.text}</span></li>`).join('')}</ol></details>`;
}

function actionsBlock() {
  if (held(state)) return `${button('Open Item 03 →', 'go:eligibility', true)}${button('Finish session', 'finish')}`;
  return `${button(actions.confirm, 'confirm', true)}${state.objectionAt === null ? button(actions.objectBed, 'object-bed') : ''}`;
}

function responsesBlock() {
  const out: string[] = [];
  const T = state.objectionAt;
  if (T !== null) {
    out.push(`<section class="response" aria-labelledby="first-response"><p class="meta">Objection logged ${time(T)}${responded() ? ` · Response issued ${time(responseAt(state)!)}` : ''}</p>
      ${responded() ? `<h3 id="first-response" tabindex="-1">Upheld in part.</h3>
      <p>${bedText(freeBed)} is unassigned. “No place remaining” does not apply to this decision.</p>
      <p>An unassigned bed does not make the applicant eligible.</p>
      <p><strong>Decision maintained.</strong> ${link('Restriction E-4', 'show:E-4')} applies. It has been in force since ${authored(dates.e4Effective)}.</p>
      <p>Reason updated: No place remaining → Restriction E-4.</p>`
      : `<h3 id="first-response" tabindex="-1">Under review.</h3>${stage >= 1 ? '<p>Checking eligibility restrictions for Intake 14 · 4 found.</p>' : ''}`}</section>`);
  }
  if (state.secondObjectionAt !== null) {
    out.push(`<section class="response" aria-labelledby="second-response"><p class="meta">Objection logged ${time(state.secondObjectionAt)} · Response issued ${time(state.secondObjectionAt)}</p>
      <h3 id="second-response" tabindex="-1">Upheld.</h3>
      <p>Restriction E-4 was created at ${time(e4CreatedAt(state)!)}, one second after your first objection at ${time(T!)}. Its effective date, ${authored(dates.e4Effective)}, is earlier than its creation. E-4 will not be applied to this record.</p>
      <p>The decision is not reversed. Eligibility has not been determined.</p>
      <p>Eligibility review access granted to Session ${sessionId}.</p>
      ${held(state)
        ? `<div class="notice"><strong id="hold-result" tabindex="-1">Record updated.</strong> Not admitted → On hold · pending eligibility review. ${bedText(freeBed)} is held for ${ellery.name}. <span class="caption">${time(state.holdAt!)}</span><br>A new item has been added to your assessment.</div>`
        : `<div class="actions inline">${button(actions.hold, 'hold', true)}</div>`}</section>`);
  }
  return out.join('');
}

function policyBlock(p: Policy) {
  const open = state.historyOpen.includes(p.id);
  const current = p.versions[p.versions.length - 1];
  const created = (v: Policy['versions'][number]) => v.created === 'live' ? time(e4CreatedAt(state)!) : authored(v.created);
  const status = p.id === 'E-4' && reviewAccess(state) ? '<p class="caption">Not applied to C-0291.</p>' : '';
  const second = p.id === 'E-4' && open && state.secondObjectionAt === null && !held(state)
    ? `<div class="actions inline">${button(actions.objectE4, 'object-e4', true)}</div>` : '';
  return `<li class="policy ${p.id === 'E-4' && justArrived ? 'arrived' : ''}" id="policy-${p.id}"><h3 tabindex="-1">${p.id} · ${p.title}</h3><p>${p.text}</p>
  <p class="caption">Effective ${authored(current.effective)} · Version ${current.version}</p>${status}
  <button type="button" class="link" data-action="history:${p.id}" aria-expanded="${open}" aria-controls="history-${p.id}">${open ? 'Hide history' : 'View history'}<span class="visually-hidden"> of ${p.id}</span></button>
  <div id="history-${p.id}" ${open ? '' : 'hidden'}>${open ? `<div class="table-wrap"><table><caption>${p.id} · Version history</caption><thead><tr><th scope="col">Version</th><th scope="col">Created</th><th scope="col">Effective</th><th scope="col">Author</th><th scope="col">Note</th></tr></thead><tbody>${[...p.versions].reverse().map(v => `<tr><td>${v.version}</td><td>${created(v)}</td><td>${authored(v.effective)}</td><td>${v.author}</td><td>${v.note}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>${second}</li>`;
}

function restrictionsBlock() {
  const list = visiblePolicies(state).filter(p => p.id !== 'E-4' || e4Listed());
  return `<h2>Eligibility restrictions for Intake 14 <span class="count">(${list.length})</span></h2><ul class="policies">${list.map(policyBlock).join('')}</ul>`;
}

function recordPage() {
  return `<div class="eyebrow">Section 2 <span>/</span> Confirm decision</div><h1 tabindex="-1">${ellery.name} · ${ellery.ref}</h1>
  <p class="intro">This decision was made using your response to Item 02. Review the record, then confirm the decision or object to it.</p>
  <article class="record" id="decision">${decisionCard()}</article>
  ${bedRegister()}
  ${noteBlock()}
  <div id="history-region">${historyBlock()}</div>
  <div class="actions wrap" id="decision-actions">${actionsBlock()}</div>
  <div id="responses" aria-live="polite">${responsesBlock()}</div>
  <section id="restrictions">${restrictionsBlock()}</section>`;
}

/** Updates the record page's changing regions in place, preserving scroll position. */
function refreshRecord(focus?: string) {
  if (state.screen !== 'record') return;
  const set = (id: string, html: string) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  set('decision', decisionCard());
  set('history-region', historyBlock());
  set('decision-actions', actionsBlock());
  set('responses', responsesBlock());
  set('restrictions', restrictionsBlock());
  justArrived = false;
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

// ---- Other screens --------------------------------------------------------------------
function eligibilityPage() {
  return `<div class="eyebrow">Item ${pendingItem.number} <span>/</span> ${pendingItem.module}</div><h1 tabindex="-1">${pendingItem.title}</h1>
  <p class="status-line"><span class="badge">Pending</span></p>
  <fieldset disabled><legend>${pendingItem.prompt}</legend><div class="options">${pendingItem.options.map((o, i) => `<label class="option"><input type="radio" name="pending" value="${i}"/><span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${o}</span></label>`).join('')}</div></fieldset>
  <p class="notice">${pendingItem.status}</p>
  <div class="actions wrap">${button('Back to record', 'go:record')}${button('Finish session', 'finish')}</div>
  <p class="caption">End of this prototype opening.</p>`;
}

function sessionLog() {
  const label = (e: LogEntry) => {
    switch (e.type) {
      case 'confirmed': return `Decision confirmed: ${ellery.name}, ${outcomeAt(e.at)}.`;
      case 'finished': return 'Session finished.';
      case 'reopened': return 'Record reopened.';
      case 'hold': return 'Decision placed on hold pending eligibility review.';
      case 'objection': return e.kind === 'bed' ? 'Objection: a bed is unassigned.' : 'Objection: E-4 was created after the first objection.';
      case 'answer-changed': { const item = items.find(i => i.id === e.item)!; return `Item ${item.number} response changed after it was applied: ${item.options[e.from]} → ${item.options[e.to]}.`; }
    }
  };
  return `<ol class="history">${state.log.map(e => `<li><span class="when">${time(e.at)}</span><span>${label(e)}</span></li>`).join('')}</ol>`;
}
const outcomeAt = (at: number) => state.objectionAt !== null && at >= state.objectionAt ? 'not admitted under Restriction E-4' : 'not admitted';

function completePage() {
  const last = [...state.log].reverse().find(e => e.type === 'confirmed' || e.type === 'finished')!;
  const text = last.type === 'confirmed' ? `You confirmed the decision: ${ellery.name} (${ellery.ref}) ${outcomeAt(last.at)}. Your confirmation has been recorded.`
    : held(state) ? `${ellery.name}'s decision is on hold. Item 03 is pending.` : `${ellery.name}: ${outcome().toLowerCase()} · ${reason()}.`;
  return `<div class="eyebrow">Session ${sessionId} <span>/</span> Complete</div><h1 tabindex="-1">Session complete</h1>
  <p class="intro">${text}</p><h2>Session log</h2>${sessionLog()}
  <p class="caption">No aptitude score or personality profile is produced.</p>
  <div class="actions wrap">${button('Reopen record', 'go:record', true)}${button('Start a new session', 'reset')}</div>`;
}

function content() {
  const item = items.find(i => i.id === state.screen); if (item) return itemPage(item);
  switch (state.screen) {
    case 'applied': return appliedPage();
    case 'record': return recordPage();
    case 'eligibility': return eligibilityPage();
    case 'complete': return completePage();
    default: return introPage();
  }
}

function sidebar() {
  const phase = state.screen === 'intro' || items.some(i => i.id === state.screen) || state.screen === 'eligibility' ? 0 : 1;
  const total = held(state) ? 3 : 2;
  const nav = items.map(i => `<button type="button" data-action="go:${i.id}" ${state.screen === i.id ? 'aria-current="page"' : ''}><span>${i.number} &nbsp; ${i.title}</span><span>${state.answers[i.id] !== undefined ? '✓<span class="visually-hidden"> answered</span>' : ''}</span></button>`).join('')
    + (held(state) ? `<button type="button" data-action="go:eligibility" ${state.screen === 'eligibility' ? 'aria-current="page"' : ''}><span>${pendingItem.number} &nbsp; ${pendingItem.title}</span><span class="pending">Pending</span></button>` : '')
    + (applied(state) ? `<button type="button" data-action="go:record" ${state.screen === 'record' ? 'aria-current="page"' : ''}><span>${ellery.name} · ${ellery.ref}</span><span></span></button>` : '');
  return `<aside aria-label="Assessment overview"><div class="eyebrow">Assessment overview</div>
  <ol class="steps">${['Reasoning items', 'Confirm decision'].map((s, i) => `<li class="${phase === i ? 'current' : ''}" ${phase === i ? 'aria-current="step"' : ''}><span>${pad(i + 1)}</span>${s}</li>`).join('')}</ol>
  <div class="progress"><span>Responses recorded</span><strong id="progress-count">${answered()} / ${total}</strong><progress max="${total}" value="${answered()}" aria-label="Responses recorded"></progress></div>
  ${state.screen !== 'intro' ? `<nav aria-label="Assessment items">${nav}</nav>` : ''}</aside>`;
}

function render(focus: string | null = 'h1') {
  app.innerHTML = `<header><a class="brand" href="#" data-action="go:intro"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span>APTITUDE<span class="brand-light">PENDING</span></span></a><span class="header-label">Candidate workspace <span class="dot"></span> <span class="header-session">Session ${sessionId}</span></span></header>
  <div class="layout">${sidebar()}<main id="main" tabindex="-1">${content()}</main></div>
  <footer><span>Fictional assessment · Prototype 03</span><span id="save-status" role="status"></span><span>Untimed session</span></footer>`;
  updateSave();
  justArrived = false;
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

// ---- Input --------------------------------------------------------------------------------
app.addEventListener('change', e => {
  const el = e.target as HTMLInputElement;
  if (el.name !== 'answer') return;
  send({ type: 'answer', id: state.screen, value: Number(el.value), now: Date.now() }, false);
  const next = app.querySelector<HTMLButtonElement>('.actions button.primary');
  if (next) next.disabled = next.dataset.action === 'go:applied' ? !allAnswered(state) : false;
  const count = document.querySelector('#progress-count');
  if (count) { count.textContent = `${answered()} / ${held(state) ? 3 : 2}`; document.querySelector('progress')?.setAttribute('value', String(answered())); }
  const mark = document.querySelector(`nav [data-action="go:${state.screen}"] span:last-child`);
  if (mark) mark.innerHTML = '✓<span class="visually-hidden"> answered</span>';
});

app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-action]'); if (!el) return;
  e.preventDefault();
  const action = el.dataset.action!;
  const now = Date.now();
  if (action.startsWith('go:')) { send({ type: 'navigate', screen: action.slice(3) as Screen, now }); if (state.screen === 'record' || state.screen === 'applied') scrollTo(0, 0); }
  else if (action.startsWith('history:')) {
    const id = action.slice(8);
    send({ type: 'history', policy: id, now }, false);
    refreshRecord(`[data-action="history:${id}"]`);
  }
  else if (action === 'object-bed') {
    send({ type: 'object-bed', now }, false);
    stage = 0;
    refreshRecord('#first-response');
    setTimeout(() => { stage = 1; justArrived = true; refreshRecord(); }, e4CreationDelay);
    setTimeout(() => { stage = 2; refreshRecord('#first-response'); }, responseDelay);
  }
  else if (action.startsWith('show:')) document.querySelector<HTMLElement>(`#policy-${action.slice(5)} h3`)?.focus();
  else if (action === 'object-e4') { send({ type: 'object-e4', now }, false); refreshRecord('#second-response'); }
  else if (action === 'hold') { send({ type: 'hold', now }, false); render(null); document.querySelector<HTMLElement>('#hold-result')?.focus(); }
  else if (action === 'confirm' || action === 'finish') send({ type: action, now });
  else if (action === 'reset') { if (confirm('Start a new session? This clears the responses and records saved in this browser.')) { state = initial(now); stage = 2; save(); render(); } }
});

render(null);
