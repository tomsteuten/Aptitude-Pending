import './style.css';
import {
  items, practice, practiceExplanation, pendingItem, sessionId, applicants, excludedRef, excludedHistory, sources, policies, groundLabels,
  evidenceText, feedback, dates, unassignedBed, rooms, bedsPerRoom, sessionOf, type Item, type AuthoredDate, type Applicant, type SourceId, type EvidenceContext,
} from './content';
import {
  initial, restore, reduce, storageKey, allAnswered, availableGrounds, availableEvidence, e4Cited, e4CreatedAt, capacityResponseAt, chronologyResponseAt,
  reviewAccess, held, hasCompleted, visiblePolicies, canChallenge, inWorldYear, type Action, type Screen, type State, type EvidenceId, type Ground, type LogEntry,
} from './state';

const app = document.querySelector<HTMLDivElement>('#app')!;
let storageAvailable = true;
let state: State = initial(Date.now());
try { state = restore(localStorage.getItem(storageKey), Date.now()); } catch { storageAvailable = false; }

// ---- Formatting ------------------------------------------------------------
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const year = () => inWorldYear(state.startedAt);
const authored = (d: AuthoredDate) => `${d.d} ${months[d.m]} ${year() + d.y}`;
const pad = (n: number) => String(n).padStart(2, '0');
const day = (ms: number) => { const d = new Date(ms); return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`; };
const clock = (ms: number) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const stamp = (ms: number) => `${day(ms)}, ${clock(ms)}`;
const time = (ms: number) => `<time datetime="${new Date(ms).toISOString()}">${stamp(ms)}</time>`;
const evidenceContext = (): EvidenceContext => ({ year: authored, time: stamp, loggedAt: state.capacityAt ?? 0, responseAt: capacityResponseAt(state) ?? 0, createdAt: e4CreatedAt(state) ?? 0 });

const button = (text: string, action: string, primary = false, disabled = false, extra = '') =>
  `<button type="button" data-action="${action}" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''} ${extra}>${text}</button>`;
const link = (text: string, action: string, extra = '') => `<button type="button" class="link" data-action="${action}" ${extra}>${text}</button>`;

// ---- Persistence ---------------------------------------------------------
function save() { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { storageAvailable = false; } updateSave(); }
function send(action: Action, redraw = true) { state = reduce(state, action); save(); if (redraw) render(); }
function updateSave() { const el = document.querySelector('#save-status'); if (el) el.textContent = storageAvailable ? 'Progress saved on this browser' : 'Browser storage unavailable · keep this tab open'; }
function setFeedback(text: string) { const el = document.querySelector('#feedback'); if (el) el.textContent = text; }

// ---- Derived record view ------------------------------------------------------
const excluded = applicants.find(a => a.ref === excludedRef)!;
const bedText = (b: { room: number; bed: number }) => `Room ${b.room}, Bed ${b.bed}`;
function outcome(a: Applicant) {
  if (a.ref !== excludedRef) return 'Admitted';
  return held(state) ? 'On hold · pending eligibility review' : 'Not admitted';
}
function reason() {
  if (reviewAccess(state)) return 'Restriction E-4 · not relied on; eligibility not determined';
  return e4Cited(state) ? 'Restriction E-4' : 'Allocation limit reached';
}
const bedOf = (a: Applicant) => a.bed ? bedText(a.bed) : held(state) ? `${bedText(unassignedBed)} · held pending review` : 'None assigned';
const summary = () => held(state) ? { admitted: 29, other: 'On hold', count: 1 } : { admitted: 29, other: 'Not admitted', count: 1 };

interface HistoryRow { at: number | null; date?: string; text: string }
function recordHistory(a: Applicant): HistoryRow[] {
  const confirmations = state.log.filter(e => e.type === 'confirmed').map(e => ({ at: e.at, text: `Allocation confirmed · Session ${sessionId}.` }));
  if (a.ref !== excludedRef) return [
    { at: null, date: `${authored(dates.received)}, ${a.received}`, text: 'Application received.' },
    { at: null, date: `${authored(dates.allocation)}, 15:20`, text: `Allocation recorded. Admitted · ${bedText(a.bed!)}.` },
    ...confirmations,
  ];
  const rows: HistoryRow[] = [];
  const decided = state.answeredAt.order;
  if (decided) rows.push({ at: decided, text: `Decision recorded: Not admitted. Reason: Allocation limit reached. Basis: Response to Item 03, Session ${sessionId}.` });
  rows.push(...confirmations);
  if (state.capacityAt !== null) rows.push(
    { at: state.capacityAt, text: `Challenge submitted · Session ${sessionId}. Ground: ${groundLabels.capacity}.` },
    { at: capacityResponseAt(state), text: 'Response: capacity finding upheld. Decision maintained. Reason updated: Allocation limit reached → Restriction E-4.' });
  if (state.chronologyAt !== null) rows.push(
    { at: state.chronologyAt, text: `Challenge submitted · Session ${sessionId}. Ground: ${groundLabels.e4}.` },
    { at: chronologyResponseAt(state), text: `Response: challenge upheld. E-4 not relied on. Eligibility review access granted to Session ${sessionId}.` });
  if (state.holdAt !== null) rows.push({ at: state.holdAt, text: `Exclusion placed on hold pending eligibility review · Session ${sessionId}. ${bedText(unassignedBed)} held.` });
  return rows.sort((x, y) => x.at! - y.at!);
}
function historyList(a: Applicant) {
  const fixed = a.ref === excludedRef ? excludedHistory.map(h => `<li><span class="when">${authored(h.date)}, ${h.time}</span><span>${h.strong ? h.text.replace(h.strong, `<strong>${h.strong}</strong>`) : h.text}${h.quote ? `<q class="note">${h.quote}</q>` : ''}</span></li>`).join('') : '';
  const rows = recordHistory(a).map(r => `<li><span class="when">${r.at !== null ? time(r.at) : r.date}</span><span>${r.text}</span></li>`).join('');
  return `<ol class="history" aria-label="Record history">${fixed}${rows}</ol>`;
}

// ---- Screens -------------------------------------------------------------------
const answered = () => items.filter(i => state.answers[i.id] !== undefined).length;
function sourceBlock(item: Item) { return item.source ? `<figure class="source"><figcaption>${item.source.label}</figcaption><blockquote>${item.source.text}</blockquote></figure>` : ''; }

function itemPage(item: Item) {
  const isPractice = item.id === 'practice';
  const index = items.indexOf(item);
  const prev = isPractice ? 'intro' : index === 0 ? 'practice' : items[index - 1].id;
  const last = index === items.length - 1;
  const primary = isPractice
    ? button(state.practiceChecked ? 'Begin assessment →' : 'Check practice answer', state.practiceChecked ? `go:${items[0].id}` : 'practice', true, state.answers.practice === undefined)
    : button(last ? 'Continue to record review →' : 'Next →', `go:${last ? 'review' : items[index + 1].id}`, true, last ? !allAnswered(state) : state.answers[item.id] === undefined);
  return `<div class="eyebrow">${isPractice ? 'Practice item' : `Item ${item.number} of 0${items.length}`} <span>/</span> ${item.module}</div>
  <h1 tabindex="-1">${item.title}</h1>
  ${isPractice ? '<p class="intro">Use this example to become familiar with the question format. The practice item is not part of your assessment.</p>' : ''}
  ${sourceBlock(item)}
  <fieldset><legend>${item.prompt}</legend><div class="options">${item.options.map((o, i) => `<label class="option"><input type="radio" name="answer" value="${i}" ${state.answers[item.id] === i ? 'checked' : ''}/><span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${o}</span></label>`).join('')}</div></fieldset>
  ${isPractice && state.practiceChecked ? `<div class="notice">${state.answers.practice === item.correct ? 'Correct.' : 'The answer is 12 applications.'} ${practiceExplanation}</div>` : ''}
  <div class="actions">${button('Previous', `go:${prev}`)}${primary}</div>
  ${!isPractice && allAnswered(state) && !last ? `<div class="return">${button('Return to record review', 'go:review')}</div>` : ''}`;
}

function intro() {
  return `<div class="eyebrow">Candidate assessment / Instructions</div><h1 tabindex="-1">Workplace reasoning<br>assessment</h1>
  <p class="intro">This short assessment contains four reasoning items and a record review. Items use sample workplace records. Read each source carefully and select one answer for each question.</p>
  <div class="overview"><div><span>01</span><strong>Practice item</strong><p>Familiarise yourself with the format.</p></div><div><span>04</span><strong>Reasoning items</strong><p>Use only the information provided.</p></div><div><span>✓</span><strong>Record review</strong><p>Check a completed allocation.</p></div></div>
  <h2>Before you begin</h2><ul class="instructions"><li>Select one answer, then choose Next.</li><li>Use Previous or the item list to revisit an item and change your response.</li><li>This session is untimed. Your progress is saved in this browser.</li></ul>
  <div class="actions">${button('Continue to practice →', 'go:practice', true)}<span class="caption">No sign-in required</span></div>`;
}

function sessionLog() {
  const label = (e: LogEntry) => {
    switch (e.type) {
      case 'confirmed': return 'Records confirmed as recorded. Session completed.';
      case 'completed': return 'Session completed with current records.';
      case 'reopened': return 'Record review reopened.';
      case 'hold': return 'C-0291: exclusion placed on hold pending eligibility review.';
      case 'answer-changed': { const item = items.find(i => i.id === e.item)!; return `Item ${item.number} response changed after completion: ${item.options[e.from]} → ${item.options[e.to]}.`; }
      case 'challenge': return e.result === 'upheld' ? `Challenge submitted on C-0291 · ${groundLabels[e.ground]} · upheld.` : `Challenge not submitted · ${groundLabels[e.ground]} · selected entries did not establish the ground.`;
    }
  };
  if (!state.log.length) return '<p class="caption">No session actions recorded yet.</p>';
  return `<ol class="history">${state.log.map(e => `<li><span class="when">${time(e.at)}</span><span>${label(e)}</span></li>`).join('')}</ol>`;
}

function review() {
  const sum = summary();
  const challenged = state.log.some(e => e.type === 'challenge');
  return `<div class="eyebrow">Section 3 <span>/</span> Record review</div><h1 tabindex="-1">Review the Intake 14 allocation</h1>
  <p class="intro">This section uses a completed allocation. Check it against its sources. You can confirm the records as recorded, or inspect a record and raise a challenge supported by source records.</p>
  <article class="record" aria-labelledby="summary-title"><div class="record-head"><span>INTAKE 14 · ALLOCATION SUMMARY</span><span class="badge">${hasCompleted(state) ? 'Reviewed' : 'Awaiting review'}</span></div>
  <h2 id="summary-title">Allocation summary</h2><dl class="figures"><div><dt>Admitted</dt><dd>${sum.admitted}</dd></div><div><dt>${sum.other}</dt><dd>${sum.count}</dd></div></dl></article>
  <h2>Records</h2>
  <div class="table-wrap"><table class="records"><caption>Intake 14 · 30 records. Select a reference to inspect it.</caption><thead><tr><th scope="col">Reference</th><th scope="col">Name</th><th scope="col" class="opt">Received</th><th scope="col">Outcome</th><th scope="col" class="opt">Bed</th></tr></thead>
  <tbody>${applicants.map(a => `<tr><th scope="row">${link(a.ref, `record:${a.ref}`, `aria-label="Inspect ${a.ref}"`)}</th><td>${a.name}</td><td class="opt">${a.received}</td><td>${outcome(a)}</td><td class="opt">${a.bed ? bedText(a.bed) : '—'}</td></tr>`).join('')}</tbody></table></div>
  <h2>Sources</h2><ul class="sources">${(Object.keys(sources) as SourceId[]).map(id => `<li>${link(sources[id].title, `source:${id}`)}</li>`).join('')}<li>${link('Eligibility restrictions', `policy:${state.policyId}`)}</li></ul>
  <details class="log"${state.log.length ? ' open' : ''}><summary>Session log</summary>${sessionLog()}</details>
  <div class="actions wrap">${button(challenged ? 'Complete session with current records' : 'Confirm records and complete', 'complete', true)}</div>
  <p class="caption">Completion keeps the records and your session log. You can reopen review after completion.</p>`;
}

function responseNotices() {
  const out: string[] = [];
  if (state.capacityAt !== null) out.push(`<section class="notice response" aria-labelledby="capacity-response"><p class="meta">Challenge logged ${time(state.capacityAt)} · Response issued ${time(capacityResponseAt(state)!)}</p>
    <h3 id="capacity-response">Capacity finding upheld.</h3><p>Intake 14 has 30 places and 29 are allocated. The allocation limit was not reached, so it does not explain this decision.</p>
    <p>This finding does not establish that C-0291 is eligible for admission.</p>
    <p><strong>Decision maintained.</strong> ${link('Restriction E-4', 'policy:E-4')} applies to this application. E-4 has applied to Intake 14 since ${authored(dates.e4Effective)}.</p>
    <p>Reason updated: Allocation limit reached → Restriction E-4.</p></section>`);
  if (state.chronologyAt !== null) out.push(`<section class="notice response" aria-labelledby="chronology-response"><p class="meta">Challenge logged ${time(state.chronologyAt)} · Response issued ${time(chronologyResponseAt(state)!)}</p>
    <h3 id="chronology-response">Challenge upheld.</h3><p>Restriction E-4, version 1, was created at ${time(e4CreatedAt(state)!)}, after your challenge was logged at ${time(state.capacityAt!)}. Its stated effective date, ${authored(dates.e4Effective)}, is earlier than its creation. E-4 is not relied on for this decision.</p>
    <p>The decision is not reversed. Eligibility has not been determined.</p><p>Eligibility review access granted to Session ${sessionId} for this record.</p></section>`);
  return out.join('');
}

function eligibilityPanel() {
  if (!reviewAccess(state)) return '';
  return `<section class="panel" aria-labelledby="eligibility-title"><div class="eyebrow">Access · Session ${sessionId}</div><h2 id="eligibility-title" tabindex="-1">Eligibility review · C-0291</h2>
  ${held(state)
    ? `<div class="notice"><strong>Record updated.</strong> Outcome: Not admitted → On hold · pending eligibility review. ${bedText(unassignedBed)} is held for C-0291. Updated ${time(state.holdAt!)}.</div><p class="caption">A pending item has been added to your assessment overview.</p>`
    : `<p>The exclusion of C-0291 can be placed on hold while eligibility is reviewed. The decision is not reversed and eligibility is not determined by this action.</p><div class="actions">${button('Place exclusion on hold pending eligibility review', 'hold', true)}</div>`}</section>`;
}

function recordPage() {
  const a = applicants.find(p => p.ref === state.recordRef)!;
  const isExcluded = a.ref === excludedRef;
  return `<div class="eyebrow">Intake 14 <span>/</span> Record ${a.ref}</div><h1 tabindex="-1">${a.name} · ${a.ref}</h1>
  ${isExcluded ? responseNotices() : ''}
  <article class="record"><div class="record-head"><span>${a.ref} · APPLICATION RECORD</span><span class="badge">${outcome(a)}</span></div>
  <dl class="fields">
    <dt>Application received</dt><dd>${authored(dates.received)}, ${a.received}</dd>
    <dt>Documents</dt><dd>Complete</dd>
    <dt>Assessment</dt><dd>Completed · Session ${sessionOf(a.ref)}</dd>
    <dt>Outcome</dt><dd><strong>${outcome(a)}</strong></dd>
    ${isExcluded ? `<dt>Reason</dt><dd><strong>${reason()}</strong></dd>` : ''}
    <dt>Basis</dt><dd>${isExcluded ? `Response to Item 03, Session ${sessionId} ${link('View response', 'go:order')}` : 'Allocation guidance'}</dd>
    <dt>Bed</dt><dd>${bedOf(a)}</dd>
  </dl>
  <h2>Record history</h2>${historyList(a)}</article>
  ${isExcluded ? eligibilityPanel() : ''}
  <div class="actions wrap">${button('Back to records', 'go:review')}${isExcluded && canChallenge(state) ? button('Challenge this decision', 'go:challenge', true) : ''}</div>`;
}

function sourcePage() {
  const id = state.sourceId as SourceId;
  const src = sources[id];
  let body = '';
  if (id === 'register') {
    const occupant = (room: number, bed: number) => applicants.find(a => a.bed?.room === room && a.bed.bed === bed);
    const rows: string[] = [];
    for (let r = 1; r <= rooms; r++) for (let b = 1; b <= bedsPerRoom; b++) {
      const o = occupant(r, b);
      rows.push(`<tr><td>Room ${r}</td><td>Bed ${b}</td><td>${o ? `${o.ref} · ${o.name}` : held(state) ? 'Held pending review · C-0291' : 'Unassigned'}</td></tr>`);
    }
    body = `<div class="table-wrap"><table><caption>${src.label}</caption><thead><tr><th scope="col">Room</th><th scope="col">Bed</th><th scope="col">Assigned to</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  } else body = `<figure class="source"><figcaption>${src.label}</figcaption><blockquote>${(src as { text: string }).text}</blockquote></figure>`;
  return `<div class="eyebrow">Intake 14 <span>/</span> Sources</div><h1 tabindex="-1">${src.title}</h1>${body}<div class="actions">${button('Back to records', 'go:review')}</div>`;
}

function policyPage() {
  const list = visiblePolicies(state);
  const p = list.find(x => x.id === state.policyId) ?? list[0];
  const current = p.versions[p.versions.length - 1];
  const created = (v: typeof current) => v.created === 'e4' ? time(e4CreatedAt(state)!) : authored(v.created);
  const status = p.id === 'E-4' && reviewAccess(state) ? `<p class="caption">Not relied on for C-0291 · challenge upheld ${time(state.chronologyAt!)}.</p>` : '';
  return `<div class="eyebrow">Intake 14 <span>/</span> Eligibility restrictions</div><h1 tabindex="-1">Eligibility restrictions</h1>
  <nav class="tabs" aria-label="Restrictions">${list.map(x => `<button type="button" data-action="policy:${x.id}" class="${x.id === p.id ? 'current' : ''}" ${x.id === p.id ? 'aria-current="page"' : ''}>${x.id}</button>`).join('')}</nav>
  <article class="record policy"><div class="record-head"><span>RESTRICTION ${p.id}</span><span class="badge">Version ${current.version}</span></div>
  <h2>${p.id} · ${p.title}</h2><p class="claim">${p.text}</p><p class="caption">Effective ${authored(current.effective)} · Version ${current.version}</p>${status}
  <button type="button" class="secondary" data-action="history" aria-expanded="${state.historyOpen}" aria-controls="version-history">${state.historyOpen ? 'Hide version history' : 'View version history'}</button>
  <div id="version-history" ${state.historyOpen ? '' : 'hidden'}>${state.historyOpen ? `<div class="table-wrap"><table><caption>${p.id} · Version history</caption><thead><tr><th scope="col">Version</th><th scope="col">Created</th><th scope="col">Effective</th><th scope="col">Author</th><th scope="col">Note</th></tr></thead><tbody>${[...p.versions].reverse().map(v => `<tr><td>${v.version}</td><td>${created(v)}</td><td>${authored(v.effective)}</td><td>${v.author}</td><td>${v.note}</td></tr>`).join('')}</tbody></table></div>` : ''}</div></article>
  <div class="actions wrap">${button('Back to records', 'go:review')}${e4Cited(state) ? button('Open record C-0291', `record:${excludedRef}`) : ''}</div>`;
}

function challengePage() {
  const ctx = evidenceContext();
  const groundsHtml = availableGrounds(state).map(g => `<label class="option"><input type="radio" name="ground" value="${g}" ${state.draft.ground === g ? 'checked' : ''}/><span>${groundLabels[g as Ground]}</span></label>`).join('');
  const entries = availableEvidence(state);
  const group = (title: string, ids: EvidenceId[]) => ids.length ? `<div class="group-label">${title}</div><div class="options compact">${ids.map(id => `<label class="option"><input type="checkbox" name="evidence" value="${id}" ${state.draft.evidence.includes(id) ? 'checked' : ''}/><span>${evidenceText[id](ctx)}</span></label>`).join('')}</div>` : '';
  const base = entries.filter(e => ['schedule', 'summary', 'register', 'guidance', 'received', 'prior'].includes(e));
  const later = entries.filter(e => !base.includes(e));
  return `<div class="eyebrow">Record C-0291 <span>/</span> Challenge</div><h1 tabindex="-1">Challenge this decision</h1>
  <div class="quote-label">Current decision</div><blockquote>Not admitted · Reason: ${reason()}</blockquote>
  <fieldset><legend>Ground for the challenge</legend><div class="options compact">${groundsHtml}</div></fieldset>
  <fieldset><legend>Source entries that establish the ground</legend>${group('Intake 14 records and sources', base)}${group('Challenge and restriction records', later)}</fieldset>
  <p class="caption">Evidence must come from source records. Your own responses cannot be cited.</p>
  <div class="actions sticky">${button('Back to record', `record:${excludedRef}`)}${button('Submit challenge', 'challenge', true)}<p id="feedback" class="feedback" role="status" aria-live="polite"></p></div>`;
}

function eligibilityPage() {
  return `<div class="eyebrow">Item ${pendingItem.number} <span>/</span> ${pendingItem.module}</div><h1 tabindex="-1">${pendingItem.title}</h1>
  <p class="status-line"><span class="badge">Pending</span></p>
  <fieldset disabled><legend>${pendingItem.prompt}</legend><div class="options">${pendingItem.options.map((o, i) => `<label class="option"><input type="radio" name="pending" value="${i}"/><span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${o}</span></label>`).join('')}</div></fieldset>
  <p class="notice">${pendingItem.status}</p>
  <div class="actions wrap">${button('Open record C-0291', `record:${excludedRef}`)}${button('Back to records', 'go:review')}</div>
  <p class="caption">End of this prototype opening.</p>`;
}

function completePage() {
  const challenged = state.log.some(e => e.type === 'challenge' && e.result === 'upheld');
  return `<div class="eyebrow">Session record <span>/</span> Complete</div><h1 tabindex="-1">Assessment completed</h1>
  <p class="intro">${challenged ? 'Your responses, challenges and record changes have been retained.' : 'Your responses are retained. You confirmed the Intake 14 allocation as recorded.'}</p>
  <div class="record"><h2>Session outcome</h2><dl class="fields"><dt>Assessment responses</dt><dd>${answered()} of ${held(state) ? items.length + 1 : items.length} recorded</dd>
  <dt>Intake 14 allocation</dt><dd>${held(state) ? '29 admitted · 1 on hold' : '29 admitted · 1 not admitted'}</dd>
  <dt>C-0291</dt><dd>${outcome(excluded)} · ${reason()}</dd>
  ${held(state) ? `<dt>Item ${pendingItem.number} · ${pendingItem.title}</dt><dd>Pending</dd>` : ''}</dl></div>
  <h2>Session log</h2>${sessionLog()}
  <p class="caption">No aptitude score or personality profile is produced.</p>
  <div class="actions wrap">${button('Reopen record review', 'go:review', true)}${button('Start a new session', 'reset')}</div>`;
}

function content() {
  if (state.screen === 'practice') return itemPage(practice);
  const item = items.find(i => i.id === state.screen); if (item) return itemPage(item);
  switch (state.screen) {
    case 'intro': return intro();
    case 'review': return review();
    case 'record': return recordPage();
    case 'source': return sourcePage();
    case 'policy': return policyPage();
    case 'challenge': return challengePage();
    case 'eligibility': return eligibilityPage();
    case 'complete': return completePage();
    default: return intro();
  }
}

function sidebar() {
  const itemScreen = items.some(i => i.id === state.screen);
  const phase = ['intro', 'practice'].includes(state.screen) ? 0 : itemScreen || state.screen === 'eligibility' ? 1 : 2;
  const total = held(state) ? items.length + 1 : items.length;
  const navItems = items.map(i => `<button type="button" data-action="go:${i.id}" ${state.screen === i.id ? 'aria-current="page"' : ''}><span>${i.number} &nbsp; ${i.title}</span><span aria-label="${state.answers[i.id] !== undefined ? 'Answered' : 'Unanswered'}">${state.answers[i.id] !== undefined ? '✓' : '—'}</span></button>`).join('')
    + (held(state) ? `<button type="button" data-action="go:eligibility" ${state.screen === 'eligibility' ? 'aria-current="page"' : ''}><span>${pendingItem.number} &nbsp; ${pendingItem.title}</span><span class="pending">Pending</span></button>` : '');
  return `<aside aria-label="Session overview"><div class="eyebrow">Assessment overview</div>
  <ol class="steps">${['Instructions & practice', 'Reasoning items', 'Record review'].map((s, i) => `<li class="${phase === i ? 'current' : ''}" ${phase === i ? 'aria-current="step"' : ''}><span>${String(i + 1).padStart(2, '0')}</span>${s}</li>`).join('')}</ol>
  <div class="progress"><span>Responses recorded</span><strong id="progress-count">${answered()} / ${total}</strong><progress max="${total}" value="${answered()}" aria-label="Responses recorded"></progress></div>
  ${phase > 0 || hasCompleted(state) ? `<nav aria-label="Assessment items">${navItems}${allAnswered(state) && phase !== 2 ? `<button type="button" data-action="go:review"><span>Record review</span><span></span></button>` : ''}</nav>` : ''}
  <p class="sidebar-note">Read carefully.<br>You can revisit your responses.</p></aside>`;
}

function render(focus: string | null = 'h1') {
  app.innerHTML = `<header><a class="brand" href="#" data-action="go:intro"><span class="brand-mark" aria-hidden="true">a<span>p</span></span><span>APTITUDE<span class="brand-light">PENDING</span></span></a><span class="header-label">Candidate workspace <span class="dot"></span> <span class="header-session">Session ${sessionId}</span></span></header>
  <div class="layout">${sidebar()}<main id="main" tabindex="-1">${content()}</main></div>
  <footer><span>Fictional assessment · Prototype 02</span><span id="save-status" role="status"></span><span>Untimed session</span></footer>`;
  updateSave();
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

// ---- Input ------------------------------------------------------------------------
app.addEventListener('change', e => {
  const el = e.target as HTMLInputElement;
  const now = Date.now();
  if (el.name === 'answer') {
    const id = state.screen;
    send({ type: 'answer', id, value: Number(el.value), now }, false);
    const next = app.querySelector<HTMLButtonElement>('.actions button.primary');
    if (next) next.disabled = next.dataset.action === 'go:review' ? !allAnswered(state) : false;
    const count = document.querySelector('#progress-count');
    if (count) { const total = held(state) ? items.length + 1 : items.length; count.textContent = `${answered()} / ${total}`; document.querySelector('progress')?.setAttribute('value', String(answered())); }
    const mark = document.querySelector(`nav [data-action="go:${id}"] span:last-child`);
    if (mark) { mark.textContent = '✓'; mark.setAttribute('aria-label', 'Answered'); }
    if (id === 'practice') { app.querySelector('.notice')?.remove(); if (next) { next.textContent = 'Check practice answer'; next.dataset.action = 'practice'; } }
  }
  if (el.name === 'ground') { send({ type: 'ground', value: el.value as Ground }, false); setFeedback(''); }
  if (el.name === 'evidence') { send({ type: 'evidence', ids: [...app.querySelectorAll<HTMLInputElement>('input[name="evidence"]:checked')].map(i => i.value as EvidenceId) }, false); setFeedback(''); }
});

app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-action]'); if (!el) return;
  e.preventDefault();
  const action = el.dataset.action!;
  const now = Date.now();
  if (action.startsWith('go:')) send({ type: 'navigate', screen: action.slice(3) as Screen, now });
  else if (action.startsWith('record:')) send({ type: 'navigate', screen: 'record', ref: action.slice(7), now });
  else if (action.startsWith('source:')) send({ type: 'navigate', screen: 'source', source: action.slice(7), now });
  else if (action.startsWith('policy:')) {
    const fromPolicy = state.screen === 'policy';
    send({ type: 'navigate', screen: 'policy', policy: action.slice(7), now }, false);
    render(fromPolicy ? `.tabs [data-action="${action}"]` : 'h1');
  }
  else if (action === 'history') { send({ type: 'history', now }, false); render('[data-action="history"]'); }
  else if (action === 'challenge') {
    // Rejections stay on this screen: update the live region only, keeping scroll and focus.
    if (!state.draft.ground) { setFeedback(feedback.noGround); return; }
    if (!state.draft.evidence.length) { setFeedback(feedback.noEvidence); return; }
    send({ type: 'challenge', now }, false);
    if (state.screen === 'challenge') setFeedback(feedback.unsupported); else { render(); window.scrollTo(0, 0); }
  }
  else if (action === 'hold') { send({ type: 'hold', now }, false); render('#eligibility-title'); }
  else if (action === 'reset') { if (confirm('Start a new session? This clears the responses and records saved in this browser.')) { state = initial(now); save(); render(); } }
  else if (action === 'practice') send({ type: 'practice' });
  else if (action === 'complete') send({ type: 'complete', now });
});

render(null);
