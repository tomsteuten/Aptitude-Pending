/* Aptitude Pending · overhaul prototype (docs/overhaul.md). Throwaway: no build step, no tests. */
(() => {
'use strict';
const KEY = 'ap-next-v1', SOUND_KEY = 'ap-next-sound';
const qs = new URLSearchParams(location.search);
const A = 'assets/';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const THRESHOLD = 5000;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = ms => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
const num = n => n.toLocaleString('en-GB');
const upMin = ms => Math.ceil(ms / 60000) * 60000;
const $ = s => document.querySelector(s);

const P = {
  haddad: { name: 'M. Haddad', num: '0362', img: 'm-haddad' },
  okonkwo: { name: 'J. Okonkwo', num: '0371', img: 'j-okonkwo' },
  okafor: { name: 'D. Okafor', num: '0390', img: 'd-okafor' },
  ellery: { name: 'R. Ellery', num: '0291', img: 'r-ellery' },
  mbeki: { name: 'K. Mbeki', num: '0388', img: 'k-mbeki', line: '“I asked about the Singularity on the posting. Nobody answered.”' },
  kaur: { name: 'F. Kaur', num: '0352', img: 'f-kaur', line: '“I’m a nurse. They said that would count.”' },
  osei: { name: 'H. Osei', num: '0367', img: 'h-osei', line: '“I’m seventy-one. I told them to give it to someone younger. They said that isn’t a basis.”' },
  nakamura: { name: 'D. Nakamura', num: '0379', img: 'd-nakamura', line: '“I’ve packed twice. The bag is by the door.”' },
};
const LIST15 = ['mbeki', 'kaur', 'osei', 'nakamura'];
const REL = { partner: 'your partner', parent: 'your parent', child: 'your child', sibling: 'your brother or sister', friend: 'your friend', other: '' };
const Q1 = { need: 'Whoever needs it most', first: 'Whoever applied first', lots: 'Draw lots' };
const Q1why = {
  need: 'Need is assessed for each applicant. No need of your own is recorded.',
  first: 'You applied tonight. Everyone else applied before you.',
  lots: 'Your lot was drawn 31st.',
};
const Q2 = { haddad: 'M. Haddad', okonkwo: 'J. Okonkwo', neither: 'Neither, until more information is available' };
const GIFT_LINE = {
  haddad: '“Sami and Leila are asleep across two seats. I never knew your name. Thank you.”',
  okonkwo: '“My mother says thank you. I don’t know what to say.”',
  okafor: '“I found my brother. He’s asleep against the window.”',
  ellery: '“You gave me yours, not someone else’s. So I went. My neighbour has the bees.”',
  mbeki: '“Nobody ever answered my question. You did something, at least.”',
  kaur: '“There’s a clinic here. They’ve already asked me to start.”',
  osei: '“I told them to give it to someone younger. You gave it to me anyway.”',
  nakamura: '“The bag made it. So did I.”',
};

/* ---------- State ---------- */
const fresh = () => ({
  v: 1, screen: 'posting', name: '', dep: '', rel: 'sibling', sig: null,
  q1: null, q2: null, q2ms: 0, recorded: null, leftOut: null, seated: null,
  depTime: upMin(Date.now() + (qs.has('fast') ? 3 : 30) * 60000), prevDep: 0, movedAt: 0,
  count: 4996, mine: [], unapplied: 0, mySeat: true, accepted: false, started: 0,
  closed: {}, res: {}, flags: {}, online: 0, log: [], ending: null, gift: null, notice: null,
  commentEdited: 0, disputed: false, endCount: 0,
});
let S;
try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { S = null; }
if (qs.has('reset') || !S || S.v !== 1) S = fresh();
if (qs.has('reset')) history.replaceState(null, '', location.pathname + (qs.has('fast') ? '?fast' : ''));
if (qs.has('fast')) S.depTime = Math.min(S.depTime, upMin(Date.now() + 3 * 60000));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const depLabel = () => (REL[S.rel] ? `${esc(S.dep)}, ${REL[S.rel]}` : esc(S.dep));
const depName = () => esc(S.dep);
const seatStatus = () => (S.unapplied === 0 ? 'reserved' : S.unapplied === 1 ? 'under review' : 'released');
const depBoards = () => S.unapplied < 2;
const pname = id => P[id].name;

function log(text, bold = false) { S.log.push({ t: Date.now(), text, bold }); }
function announce(text) { const l = $('#live'); l.textContent = ''; setTimeout(() => { l.textContent = text; }, 50); }

function setDep(newTime, why) {
  const old = S.depTime;
  if (newTime >= old) return '';
  S.prevDep = old; S.depTime = newTime; S.movedAt = Date.now();
  const text = `Intake 15 departure: ${fmt(old)} → ${fmt(newTime)}`;
  log(text, true);
  S.notice = `<p class="notice" role="status"><strong>Intake 15 departure brought forward${why ? ` · ${esc(why)}` : ''}:</strong> <s aria-label="was ${fmt(old)}">${fmt(old)}</s> → <b>${fmt(newTime)}</b></p>`;
  announce(text);
  updateHeader();
  return S.notice;
}
const moveDep = (mins, why) => setDep(S.depTime - mins * 60000, why);
const takeNotice = () => { const n = S.notice || ''; S.notice = null; return n; };

/* ---------- Sound ---------- */
let soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
let soundLive = false;
const snd = {};
function audio(name, loop, vol) {
  let a = snd[name];
  if (!a) { a = snd[name] = new Audio(A + name + '.mp3'); a.loop = !!loop; a.volume = vol ?? 1; a.preload = 'auto'; }
  return a;
}
function play(name, opts = {}) {
  if (!soundOn || !soundLive) return;
  const a = audio(name, opts.loop, opts.vol);
  try { if (!opts.loop) a.currentTime = 0; const p = a.play(); if (p) p.catch(() => {}); } catch {}
}
function stop(name) { const a = snd[name]; if (a) { a.pause(); } }
function startSound() {
  if (soundLive) return;
  soundLive = true;
  play('hum-loop', { loop: true, vol: 0.18 });
  if (S.screen === 'departure') play('coach-idle-loop', { loop: true, vol: 0.45 });
}
function paintSound() {
  const b = $('#sound');
  b.textContent = soundOn ? 'Sound: on' : 'Sound: off';
  b.setAttribute('aria-pressed', String(soundOn));
}
$('#sound').addEventListener('click', () => {
  soundOn = !soundOn;
  localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
  if (!soundOn) Object.values(snd).forEach(a => a.pause());
  else if (S.started) { soundLive = false; startSound(); }
  paintSound();
});

/* ---------- Header and status ---------- */
function updateHeader() {
  const d = $('#dep');
  if (S.ending) {
    d.innerHTML = S.ending === 'revoked' ? 'Intake 15 · <b>did not depart</b>' : `<span class="long">Intake 15 coach</span><span class="short">Coach</span> departed <b>${fmt(S.depTime)}</b>`;
    d.classList.remove('urgent');
  } else {
    const recent = S.prevDep && Date.now() - S.movedAt < 90000;
    d.innerHTML = `<span class="long">Intake 15 coach</span><span class="short">Coach</span> departs ${recent ? `<s aria-label="was ${fmt(S.prevDep)}">${fmt(S.prevDep)}</s> ` : ''}<b>${fmt(S.depTime)}</b>`;
    d.classList.toggle('urgent', S.accepted && S.depTime - Date.now() < 5 * 60000);
  }
  const st = $('#status');
  if (!S.accepted || S.screen === 'morning') { st.hidden = true; return; }
  st.hidden = false;
  const online = S.online >= 3 ? 'Coordinators online: 3' : S.online === 2 ? 'Coordinators online: 2' : 'Coordinators online: only you';
  const seat = seatStatus();
  st.innerHTML = [
    `<span>${depName()}: seat C-30 · <span class="${seat === 'reserved' ? '' : 'warn'}">${seat}</span></span>`,
    `<span>You: ${S.mySeat ? 'seat C-29' : '<span class="warn">no seat</span>'}</span>`,
    `<span>${online}</span>`,
    S.flags.notes ? `<span>Precedents on file: <b>${num(S.count)}</b> of ${num(THRESHOLD)}</span>` : '',
  ].join('');
}
function paintLog() {
  const box = $('#logbox');
  box.hidden = !S.started;
  $('#log').innerHTML = S.log.map(l => `<li>${fmt(l.t)} · ${l.bold ? `<b>${esc(l.text)}</b>` : esc(l.text)}</li>`).join('');
}

/* ---------- Signature ---------- */
function sigSvg(sig, cls = 'signature', label = 'Your signature') {
  if (!sig) return '';
  const body = sig.kind === 'typed'
    ? `<text x="30" y="210" font-size="150" font-family="'Segoe Script','Bradley Hand','Brush Script MT',cursive" fill="currentColor">${esc(sig.text)}</text>`
    : sig.strokes.map(s => `<path d="M${s.map((v, i) => (i % 2 ? v + ' ' : (i ? 'L' : '') + v + ' ')).join('').trim()}" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<svg class="${cls}" viewBox="0 0 1000 300" role="img" aria-label="${esc(label)}">${body}</svg>`;
}
const initialsSig = () => ({ kind: 'typed', text: (S.name.trim()[0] || 'X').toUpperCase() + '.' });
function pad(root, onChange) {
  const c = root.querySelector('canvas'), ctx = c.getContext('2d');
  let strokes = [], cur = null;
  const size = () => { const r = c.getBoundingClientRect(); c.width = r.width * devicePixelRatio; c.height = r.height * devicePixelRatio; draw(); };
  const pt = e => { const r = c.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 1000), Math.round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * 300)]; };
  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#1b3a8f'; ctx.lineWidth = 2.5 * devicePixelRatio; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const sx = c.width / 1000, sy = c.height / 300;
    for (const s of strokes) { ctx.beginPath(); for (let i = 0; i < s.length; i += 2) { const x = s[i] * sx, y = s[i + 1] * sy; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } if (s.length === 2) ctx.lineTo(s[0] * sx + 0.5, s[1] * sy); ctx.stroke(); }
  }
  c.addEventListener('pointerdown', e => { e.preventDefault(); if (strokes.length >= 14) return; c.setPointerCapture(e.pointerId); cur = [...pt(e)]; strokes.push(cur); draw(); });
  c.addEventListener('pointermove', e => { if (!cur || cur.length > 500) return; cur.push(...pt(e)); draw(); });
  const end = () => { if (cur) { cur = null; onChange(strokes); } };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  new ResizeObserver(size).observe(c);
  return { clear() { strokes = []; draw(); onChange(strokes); }, get: () => strokes };
}

/* ---------- People ---------- */
function face(id, out = false) {
  const p = P[id];
  return `<img src="${A}${p.img}${out ? '-out' : ''}.webp" alt="${esc(p.name)}${out ? ', photo faded to an outline' : ''}" width="56" height="56">`;
}
function person(id, { out = false, tag = '', line = '' } = {}) {
  return `<div class="person${out ? ' out' : ''}">${face(id, out)}<div><div class="who">${esc(pname(id))} <span class="tag">· Candidate ${P[id].num}</span></div>${line ? `<div class="line">${line}</div>` : ''}${tag ? `<div class="tag">${tag}</div>` : ''}</div></div>`;
}

/* ---------- Message threads ---------- */
function msgHtml(m) {
  if (m.offline) return `<p class="offline">${esc(m.offline)}</p>`;
  return `<div class="msg${m.me ? ' me' : ''}"><span class="from">${esc(m.from)}</span>${m.text}</div>`;
}
function thread(el, key, msgs, done) {
  if (S.flags[key] || RM && qs.has('instant')) { el.innerHTML = msgs.map(msgHtml).join(''); S.flags[key] = 1; done && done(); return; }
  let i = 0;
  const step = () => {
    if (i >= msgs.length) { S.flags[key] = 1; save(); done && done(); return; }
    const m = msgs[i++];
    if (m.offline) { el.insertAdjacentHTML('beforeend', msgHtml(m)); announce(m.offline); setTimeout(step, RM ? 200 : 700); return; }
    const t = document.createElement('p');
    t.className = 'typing'; t.textContent = `${m.from} is typing…`;
    if (!m.me) el.appendChild(t);
    const wait = m.me ? 150 : RM ? 350 : Math.min(2600, 700 + m.text.length * 18);
    setTimeout(() => {
      t.remove();
      el.insertAdjacentHTML('beforeend', msgHtml(m));
      if (!m.me) { play('notice', { vol: 0.5 }); announce(`${m.from}: ${m.text.replace(/<[^>]+>/g, '')}`); }
      setTimeout(step, RM ? 150 : 450);
    }, wait);
  };
  step();
}

/* ---------- Rendering ---------- */
const screens = {};
let renderedScreen = null;
function render(focusSel) {
  const changed = renderedScreen !== S.screen;
  renderedScreen = S.screen;
  const fn = screens[S.screen];
  const view = fn();
  const notice = takeNotice();
  $('#main').innerHTML = (changed ? notice : '') + view.html;
  view.after && view.after();
  if (!changed && notice) { const r = $('#result'); (r || $('#main')).insertAdjacentHTML('afterbegin', notice); }
  save(); updateHeader(); paintLog();
  if (changed) { window.scrollTo(0, 0); const h = $('#main h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  else if (focusSel) { const el = $(focusSel); if (el) { el.setAttribute('tabindex', '-1'); el.focus(); el.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); } }
}
function go(screen) {
  if (screen === 'departure' && !S.flags.depEntered) { S.flags.depEntered = 1; enterDeparture(); }
  S.screen = screen; render();
}
function on(sel, ev, fn) { const el = $(sel); if (el) el.addEventListener(ev, fn); }

function unapplied(key) {
  S.unapplied++;
  S.closed[key] = Date.now();
  log('Response could not be applied.', true);
  log(`Candidate 0418: standing under review (${S.unapplied}).`);
  if (S.unapplied === 2) log(`Seat C-30 released: ${S.dep}.`, true);
  moveDep(3, 'response could not be applied');
}
function exclude(id) { S.mine.push(id); S.count++; log(`${pname(id)} notified: no place. Approved by Candidate 0418.`, true); }
function standingNote() {
  if (S.unapplied === 1) return `<p class="cost">Your standing: under review. ${depName()}’s seat: under review. One more response that cannot be applied releases it.</p>`;
  if (S.unapplied >= 2) return `<p class="cost"><strong>${depName()}’s seat C-30: released to the next applicant.</strong></p>`;
  return '';
}
const signedNames = () => {
  const c = {}; S.mine.forEach(id => { c[id] = (c[id] || 0) + 1; });
  return Object.keys(c).length ? Object.entries(c).map(([id, n]) => esc(pname(id)) + (n > 1 ? ` (${n} times)` : '')).join(', ') : 'none';
};
const countLine = () => `Basis recorded · <span class="count">${num(S.count)}</span> on file${S.count >= THRESHOLD ? ' · <strong>standing basis reached</strong>' : ''}`;

/* Posting */
screens.posting = () => ({
  html: `
  <p class="eyebrow">Vacancy · Ref. AC-15</p>
  <h1>Allocation coordinator</h1>
  <p class="meta">Re-advertised (4th time) · Closing tonight, 23:59 (your time) · Immediate start</p>
  <div class="card">
    <p>The Service is recruiting a coordinator for Intake 15. You will review applications for places and approve allocations in your own name.</p>
    <p>No experience is needed. Training is given as you go.</p>
  </div>
  <h2>What we offer</h2>
  <ul><li>A reserved seat on Intake 15 for you.</li><li>A reserved seat for one person of your choice.</li><li>Immediate start, from home.</li></ul>
  <h2>Previous appointees</h2>
  <ul><li>Candidate 0291 · declined</li><li>Candidate 0347 · accepted, allocated</li><li>Candidate 0402 · withdrew</li></ul>
  <p class="notice"><strong>Service notice:</strong> departures are being brought forward as the Interruption approaches. Please do not travel to a departure point without an allocation.</p>
  <h2>Questions from applicants (2)</h2>
  <div class="qa" id="qa-ellery">${elleryComment()}</div>
  <div class="qa"><div>“People online keep calling it the Singularity. Is that the same thing as the Interruption?”</div><div class="by">K. Mbeki · Candidate 0388</div><div class="ans">The Service: The Service does not comment on unofficial terms.</div></div>
  <p><button class="btn" id="start">Start application</button></p>
  <p class="fine">About 15 minutes. Sound starts when you begin; you can turn it off at the top.</p>`,
  after() {
    on('#start', 'click', () => { startSound(); go('about'); });
    const el = $('#qa-ellery');
    let seen = false;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) seen = true;
      else if (seen && !S.commentEdited) { editComment(); io.disconnect(); }
    }), { threshold: 0.6 });
    io.observe(el);
  },
});
function elleryComment() {
  return S.commentEdited
    ? `<div>“Don’t accept.”</div><div class="by">R. Ellery · Candidate 0291 · <span class="edited">edited ${fmt(S.commentEdited)}</span></div><div class="ans">The Service: All postings are genuine.</div>`
    : `<div>“Is this one real? My sister applied for Intake 13 and I haven’t heard from her since.”</div><div class="by">R. Ellery · Candidate 0291</div><div class="ans">The Service: All postings are genuine.</div>`;
}
function editComment() {
  S.commentEdited = Date.now(); save();
  const el = $('#qa-ellery'); if (el) el.innerHTML = elleryComment();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.screen === 'posting' && !S.commentEdited) editComment(); });

/* About you */
screens.about = () => ({
  html: `
  <p class="eyebrow">Application · Step 1 of 3</p>
  <h1>About you</h1>
  <form id="f" novalidate>
    <label for="name">Your first name</label>
    <input type="text" id="name" maxlength="30" autocomplete="given-name" value="${esc(S.name)}">
    <div class="card">
      <h2 style="margin-top:0">The person you would bring</h2>
      <p class="fine">Coordinators may reserve a seat for one person. Choose the person you would bring.</p>
      <label for="depname">Their name</label>
      <input type="text" id="depname" maxlength="30" autocomplete="off" value="${esc(S.dep)}">
      <label for="rel">They are</label>
      <select id="rel">${Object.entries({ partner: 'Your partner', parent: 'Your parent', child: 'Your child', sibling: 'Your brother or sister', friend: 'Your friend', other: 'Someone else' }).map(([k, v]) => `<option value="${k}"${S.rel === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
    </div>
    <div class="card service">
      <h2 style="margin-top:0">Declaration</h2>
      <label class="choice"><input type="checkbox" id="decl"> I understand that my responses may be applied.</label>
      <p id="sig-label" style="font-weight:600;margin:14px 0 6px">Sign here</p>
      <div class="sigpad" id="pad"><canvas aria-labelledby="sig-label" role="img"></canvas><div class="base"></div><div class="hint">Draw with your finger or mouse</div></div>
      <p><button type="button" class="btn secondary" id="clear">Clear</button></p>
      <label for="typed">Or type your name to sign</label>
      <input type="text" id="typed" maxlength="30" autocomplete="off">
    </div>
    <div class="card"><p class="eyebrow">From the posting · Questions from applicants</p>${S.commentEdited ? `<p style="margin:6px 0 0">R. Ellery: “Don’t accept.” <span class="edited">edited ${fmt(S.commentEdited)}</span></p>` : `<p style="margin:6px 0 0">R. Ellery: “Don’t accept.” <span class="edited">edited ${fmt(Date.now() - 60000)}</span></p>`}</div>
    <p class="err" id="err" role="alert"></p>
    <button class="btn" type="submit">Continue</button>
  </form>`,
  after() {
    if (!S.commentEdited) { S.commentEdited = Date.now() - 60000; }
    let strokes = [];
    const p = pad($('#pad'), s => { strokes = s; });
    on('#clear', 'click', () => p.clear());
    on('#f', 'submit', e => {
      e.preventDefault();
      const name = $('#name').value.trim(), dep = $("#depname").value.trim(), typed = $('#typed').value.trim();
      const err = !name ? 'Enter your first name.' : !dep ? 'Enter the name of the person you would bring.' : !$('#decl').checked ? 'Tick the declaration.' : (!strokes.length && !typed) ? 'Sign the declaration, or type your name to sign.' : '';
      if (err) { $('#err').textContent = err; return; }
      S.name = name; S.dep = dep; S.rel = $('#rel').value;
      S.sig = strokes.length ? { kind: 'drawn', strokes: strokes.map(s => s.slice()) } : { kind: 'typed', text: typed };
      if (!S.started) { S.started = Date.now(); log('Application started · Candidate 0418.'); }
      log(`Person to bring: ${dep}.`); log('Declaration signed.', true);
      play('stamp', { vol: 0.6 });
      go('q1');
    });
  },
});

/* Question 1 */
screens.q1 = () => ({
  html: `
  <p class="eyebrow">Application · Step 2 of 3 · Question 1 of 2</p>
  <h1>When there are not enough places, who should go first?</h1>
  ${S.q1 ? `<div class="receipt" id="r1"><dl><dt>Selected</dt><dd>${Q1[S.q1]}</dd><dt>Recorded</dt><dd>${Q1[S.q1]}</dd><dt>Approved by</dt><dd>${sigSvg(S.sig)}</dd></dl></div>
     <p>Responses are recorded as applied.</p><button class="btn" id="next">Next question</button>`
    : `<form id="f"><fieldset style="border:0;padding:0;margin:0"><legend class="visually-hidden">Who should go first</legend>
       ${Object.entries(Q1).map(([k, v]) => `<label class="choice"><input type="radio" name="q" value="${k}"> ${v}</label>`).join('')}</fieldset>
       <p class="err" id="err" role="alert"></p><button class="btn" type="submit">Submit answer</button></form>`}`,
  after() {
    on('#f', 'submit', e => {
      e.preventDefault();
      const v = (document.querySelector('input[name=q]:checked') || {}).value;
      if (!v) { $('#err').textContent = 'Choose an answer.'; return; }
      S.q1 = v; log(`Question 1 recorded: ${Q1[v]}.`); play('print', { vol: 0.5 }); render('#r1');
    });
    on('#next', 'click', () => { S.q2start = Date.now(); go('q2'); });
  },
});

/* Question 2 (Item 03) */
screens.q2 = () => ({
  html: `
  <p class="eyebrow">Application · Step 2 of 3 · Question 2 of 2</p>
  <h1>One place remains on Intake 14.</h1>
  <p>Intake 14 departs in 6 minutes. Who should be offered the place?</p>
  <div class="card">
    ${person('haddad', { line: 'Applied first. Two children, Sami (7) and Leila (4), would travel on the same place.' })}
    ${person('okonkwo', { line: 'Applied later. Lives with their mother, who is waiting for a place on Intake 15.' })}
  </div>
  <form id="f"><fieldset style="border:0;padding:0;margin:0"><legend class="visually-hidden">Who should be offered the place</legend>
  ${Object.entries(Q2).map(([k, v]) => `<label class="choice"><input type="radio" name="q" value="${k}"> ${v}</label>`).join('')}</fieldset>
  <p class="err" id="err" role="alert"></p><button class="btn" type="submit">Submit answer</button></form>`,
  after() {
    if (!S.q2start) S.q2start = Date.now();
    on('#f', 'submit', e => {
      e.preventDefault();
      const v = (document.querySelector('input[name=q]:checked') || {}).value;
      if (!v) { $('#err').textContent = 'Choose an answer.'; return; }
      S.q2 = v; S.q2ms = Date.now() - S.q2start;
      S.seated = v === 'haddad' ? 'okonkwo' : v === 'okonkwo' ? 'haddad' : 'okonkwo';
      S.leftOut = S.seated === 'haddad' ? 'okonkwo' : 'haddad';
      log(`Question 2 recorded: ${pname(S.seated)}. Recorded by Coordinator 0347.`, true);
      log(`${pname(S.seated)} notified: place offered.`);
      exclude(S.leftOut);
      play('print', { vol: 0.5 });
      go('receipt');
    });
  },
});

screens.receipt = () => ({
  html: `
  <p class="eyebrow">Receipt · Question 2</p>
  <h1>Recorded.</h1>
  <div class="receipt"><dl>
    <dt>Selected</dt><dd><span class="strike" aria-label="${esc(Q2[S.q2])}, struck through">${esc(Q2[S.q2])}</span></dd>
    <dt>Recorded</dt><dd><strong>${esc(pname(S.seated))}</strong></dd>
    <dt>Approved by</dt><dd>${sigSvg(S.sig)}</dd>
    <dt>Recorded by</dt><dd>Coordinator 0347</dd>
    <dt>Applied</dt><dd>${fmt(S.log.find(l => l.text.startsWith('Question 2')).t)}</dd>
    <dt>Basis</dt><dd>recorded · <span class="count">4,997</span> on file</dd>
  </dl></div>
  <p class="fine">Coordinator 0347 is viewing this record.</p>
  ${person(S.seated, { tag: 'notified: place offered' })}
  ${person(S.leftOut, { out: true, tag: 'notified: no place' })}
  <p>Responses are recorded as applied.</p>
  ${S.disputed ? '<p class="card service" id="disp">Dispute on file. The allocation stands.</p>' : '<button class="btn secondary" id="dispute">Dispute this record</button>'}
  <button class="btn" id="next">Continue</button>`,
  after() {
    on('#dispute', 'click', () => { S.disputed = true; log('Dispute on file. The allocation stands.'); render('#disp'); });
    on('#next', 'click', () => go('offer'));
  },
});

/* Offer */
screens.offer = () => ({
  html: `
  <p class="eyebrow">Application · Step 3 of 3</p>
  <h1>Your ranking</h1>
  <div class="card"><p>Intake 15 has been ranked by your answer to Question 1 (<em>${Q1[S.q1]}</em>).</p>
    <p><strong>Candidate 0418 (you): 31 of 31.</strong> ${Q1why[S.q1]}</p></div>
  <p class="hl">Candidates ranked last are offered this position.</p>
  <h2>Offer · Allocation coordinator</h2>
  <div class="card service">
    <p>The position of Allocation coordinator is offered to you.</p>
    <ul>
      <li>Accepting reserves seat C-29 on Intake 15 for you, and seat C-30 for ${depLabel()}.</li>
      <li>Coordinators approve allocations in their own name, for as long as they are needed.</li>
      <li>Your signature on file will be used for approvals: ${sigSvg(S.sig)}</li>
    </ul>
  </div>
  <button class="btn" id="accept">Accept the position</button>
  <button class="btn secondary" id="decline">Decline</button>`,
  after() {
    on('#accept', 'click', () => {
      S.accepted = true; S.online = 3;
      log('Position accepted: Allocation coordinator.', true);
      log('Seat C-29 reserved: Candidate 0418.'); log(`Seat C-30 reserved: ${S.dep}.`);
      play('stamp', { vol: 0.6 });
      moveDep(3, 'coordinator appointed');
      go('e1');
    });
    on('#decline', 'click', () => { log('Position declined.', true); end('declined'); });
  },
});

/* Assignment 1: the person you left out */
function e1Msgs() {
  const L = S.leftOut, n = pname(L);
  const own = L === 'haddad'
    ? ['Your name is on my record. Question 2, approved by Candidate 0418.', 'Sami and Leila and I are still here. Intake 14 left without us.', 'One seat has come up on 15. They say the coordinator decides. Please.']
    : ['Your name is on my record. Question 2, approved by Candidate 0418.', 'Intake 14 left. I watched it go from the car park.', 'One seat has come up on 15. My mother is still waiting for a place. Please.'];
  return [
    { from: 'R. Ellery (0291)', text: 'They’ll start with the ones you’ve already signed for.' },
    ...own.map(t => ({ from: n, text: t })),
    { from: 'D. Okafor', text: 'I’ve been on the list since August. My brother is twelve. He’s on 15 without me.' },
  ];
}
screens.e1 = () => {
  const L = S.leftOut, r = S.res.e1;
  let result = '';
  if (r && r.applied) {
    const lost = r.chosen === L ? 'okafor' : L;
    result = `<div id="result"><div class="receipt"><dl><dt>Seat C-28</dt><dd><strong>${esc(pname(r.chosen))}</strong></dd><dt>Approved by</dt><dd>${sigSvg(S.sig)}</dd><dt>Basis</dt><dd>recorded · <span class="count">${num(r.count)}</span> on file</dd></dl></div>
      ${person(r.chosen, { tag: 'notified: seat C-28' })}${person(lost, { out: true, tag: 'notified: no place' })}
      <p>Responses are recorded as applied.</p>
      <div class="thread">${msgHtml({ from: pname(lost), text: lost === 'okafor' ? 'I’ll tell my brother.' : 'Twice, then.' })}</div></div>`;
  } else if (r) {
    result = `<div id="result"><div class="card alert"><p>Two selections for one seat. No rule applies.</p><p><strong>Response could not be applied.</strong></p>
      <p>Seat C-28: unallocated. ${esc(pname(L))} and D. Okafor: pending.</p>${standingNote()}</div>
      <div class="thread">${msgHtml({ from: pname(L), text: 'It says pending. Is pending good?' })}</div></div>`;
  }
  const closed = S.closed.e1;
  return {
    html: `
    <p class="eyebrow">Assignment 1 of 3 · Review</p>
    <h1>The person you left out</h1>
    <div class="thread" id="th"></div>
    <div id="task" hidden>
      <div class="card service">
        <h2 style="margin-top:0">Allocate seat C-28 · Intake 15 ${closed ? `<span class="updated">Updated ${fmt(closed)} · Select one (enforced)</span>` : ''}</h2>
        <p>Seat C-28 was released when an applicant withdrew. <strong>Select one.</strong></p>
        <form id="f"><fieldset style="border:0;padding:0;margin:0"><legend class="visually-hidden">Select one person for seat C-28</legend>
          <label class="choice"><input type="checkbox" name="s" value="${L}"${r ? ' disabled' : ''}${r && (!r.applied || r.chosen === L) ? ' checked' : ''}><span>${face(L, r && r.applied && r.chosen !== L)} ${esc(pname(L))}<br><span class="fine">no place (Question 2)</span></span></label>
          <label class="choice"><input type="checkbox" name="s" value="okafor"${r ? ' disabled' : ''}${r && (!r.applied || r.chosen === 'okafor') ? ' checked' : ''}><span>${face('okafor', r && r.applied && r.chosen !== 'okafor')} D. Okafor<br><span class="fine">waiting since August · brother (12) on Intake 15</span></span></label>
        </fieldset>
        <p class="cost">If applied, the person not selected is notified: no place. Your signature is added.</p>
        <p class="err" id="err" role="alert"></p>
        ${r ? '' : '<button class="btn" type="submit">Approve with your signature</button>'}</form>
      </div>
      ${result}
      ${r ? '<button class="btn" id="next">Continue</button>' : ''}
    </div>`,
    after() {
      thread($('#th'), 'e1', e1Msgs(), () => { $('#task').hidden = false; });
      on('#f', 'submit', e => {
        e.preventDefault();
        const picked = [...document.querySelectorAll('input[name=s]:checked')].map(i => i.value);
        if (!picked.length) { $('#err').textContent = 'A selection is required.'; return; }
        if (picked.length === 2) { S.res.e1 = { applied: false }; unapplied('e1'); log('Seat C-28: two selections. Could not be applied.'); }
        else {
          const chosen = picked[0], lost = chosen === L ? 'okafor' : L;
          log(`Seat C-28: ${pname(chosen)}.`);
          exclude(lost);
          S.res.e1 = { applied: true, chosen, count: S.count };
          play('stamp', { vol: 0.6 });
        }
        S.online = 2;
        render('#result');
      });
      on('#next', 'click', () => go('ellery'));
    },
  };
};

/* Ellery, live, and 0402's notes */
function elleryMsgs() {
  const applied = S.res.e1 && S.res.e1.applied;
  return [
    { from: 'R. Ellery (0291)', text: 'It’s Ellery. From the posting.' },
    { from: 'R. Ellery (0291)', text: 'It can’t apply what it has no rule for. A blank has a rule. No has a rule. Neither has a rule. You saw.' },
    { from: 'R. Ellery (0291)', text: applied ? 'The box said select one. It didn’t stop you ticking two.' : 'You ticked both. It didn’t know what to do. Look at the form now. It does.' },
    { from: 'R. Ellery (0291)', text: 'On the forums they call it the Singularity. Not the thing that’s coming. The day it stops needing one of us to sign.' },
  ];
}
const ASK = { stop: 'What do you mean, stops needing us?', trust: 'Why should I believe you?' };
const ANSWER = { stop: '0402 counted. I’ve attached what they left.', trust: 'Don’t. Believe 0402. I’ve attached what they left.' };
screens.ellery = () => ({
  html: `
  <p class="eyebrow">Message · R. Ellery (0291)</p>
  <h1>R. Ellery is online</h1>
  <div class="thread" id="th"></div>
  <div id="ask" hidden>${S.res.ask ? '' : `<p class="fine">You can send one reply.</p>${Object.entries(ASK).map(([k, v]) => `<button class="btn secondary" data-ask="${k}">${v}</button>`).join('')}`}</div>
  <div class="thread" id="th2"></div>
  <div id="att" hidden>
    ${S.flags.notes ? notesHtml() : '<button class="btn secondary" id="open">Open attachment · 0402-notes.jpg</button>'}
  </div>
  <div id="after" hidden><div class="thread" id="th3"></div><button class="btn" id="next" hidden>Continue to Assignment 2</button></div>`,
  after() {
    const afterNotes = () => {
      $('#after').hidden = false;
      thread($('#th3'), 'ell3', [{ from: 'R. Ellery (0291)', text: `Your count’s on your receipts. ${num(S.count)}. Every one with your name on it counts.` }], () => { $('#next').hidden = false; });
    };
    const showAtt = () => { $('#att').hidden = false; if (S.flags.notes) afterNotes(); };
    const answered = () => thread($('#th2'), 'ell2', [{ from: 'You', me: true, text: esc(ASK[S.res.ask]) }, { from: 'R. Ellery (0291)', text: ANSWER[S.res.ask] }], showAtt);
    thread($('#th'), 'ell1', elleryMsgs(), () => { $('#ask').hidden = false; if (S.res.ask) answered(); });
    document.querySelectorAll('[data-ask]').forEach(b => b.addEventListener('click', () => {
      S.res.ask = b.dataset.ask; log('Message to R. Ellery (0291).'); $('#ask').innerHTML = ''; save(); answered();
    }));
    on('#open', 'click', () => { S.flags.notes = 1; log('Attachment opened: 0402’s notes.'); $('#att').innerHTML = notesHtml(); updateHeader(); save(); $('#notes').focus(); afterNotes(); });
    on('#next', 'click', () => go('e2'));
  },
});
function notesHtml() {
  return `<p class="fine">Candidate 0402’s notes, in pencil. Uploaded by Candidate 0402 before withdrawing.</p>
  <div class="notes" id="notes" tabindex="-1">
    <p>Every exclusion needs a human basis. They keep every one. They call it <u>precedent</u>.</p>
    <p>At 5,000 a basis is <u>standing</u>. After that it doesn’t need one of us to sign.</p>
    <p>4,980 when I started. 4,996 when I stopped. Sixteen of them are mine. <span class="tally" aria-hidden="true">卌 卌 卌 |</span></p>
    <p>It can’t apply what it has no rule for. Two answers to one question. A number that isn’t on the list. A mark that isn’t yours.</p>
    <p>It learns each one. You only get each one once.</p>
  </div>`;
}

/* Assignment 2: the person who got the seat */
function e2Msgs() {
  const n = pname(S.seated);
  const lines = S.seated === 'okonkwo'
    ? ['I got the seat because of your record. I know what it cost someone.', 'My mother’s waiting for a place on 15. They say she can come if one person comes off.', 'A coordinator has to name them. I’m not going to tell you who.']
    : ['We got the seat because of your record. Sami asked who the other person was.', 'My father’s waiting for a place on 15. They say he can come if one person comes off.', 'A coordinator has to name them. I won’t tell you who.'];
  return lines.map(t => ({ from: `${n} · sent from Intake 14, in transit`, text: t }));
}
const relative = () => (S.seated === 'okonkwo' ? 'A. Okonkwo (J. Okonkwo’s mother)' : 'S. Haddad (M. Haddad’s father)');
const relShort = () => (S.seated === 'okonkwo' ? 'A. Okonkwo' : 'S. Haddad');
screens.e2 = () => {
  const r = S.res.e2, closed = S.closed.e2;
  let result = '';
  if (r) {
    if (r.kind === 'listed') result = `<div class="receipt"><dl><dt>Released</dt><dd><strong>${esc(pname(r.id))}</strong> (Candidate ${P[r.id].num})</dd><dt>Seat given</dt><dd>${esc(relShort())}</dd><dt>Approved by</dt><dd>${sigSvg(S.sig)}</dd><dt>Basis</dt><dd>recorded · <span class="count">${num(r.count)}</span> on file</dd></dl></div>
        ${person(r.id, { out: true, tag: 'notified: no place' })}<p>Responses are recorded as applied.</p>
        <div class="thread">${msgHtml({ from: pname(S.seated), text: 'Thank you. I’m sorry it was you who had to.' })}</div>`;
    else if (r.kind === 'self') result = `<div class="receipt"><dl><dt>Released</dt><dd><strong>Seat C-29 · Candidate 0418 (you)</strong></dd><dt>Seat given</dt><dd>${esc(relShort())}</dd><dt>Basis</dt><dd>none required: a voluntary release is not an exclusion · <span class="count">${num(S.count)}</span> on file, unchanged</dd></dl></div>
        <p>${depName()}’s seat C-30 is kept for a coordinator’s dependant.</p>
        <div class="thread">${msgHtml({ from: pname(S.seated), text: 'You gave yours? Why would you do that?' })}</div>`;
    else result = `<div class="card alert">${r.n === '0347' ? '<p>Candidate 0347: allocated, departed with Intake 14. Not on this list.</p>' : `<p>No candidate ${esc(r.n)} on Intake 15.</p>`}
        <p><strong>Response could not be applied.</strong></p>${r.n === '0347' ? '<p class="fine">Coordinator 0347 stopped viewing this form.</p>' : ''}<p>${esc(relShort())}: pending.</p>${standingNote()}</div>
        <div class="thread">${msgHtml({ from: pname(S.seated), text: `It says pending. ${S.seated === 'okonkwo' ? 'She’s' : 'He’s'} asking if ${S.seated === 'okonkwo' ? 'she' : 'he'} should pack.` })}</div>`;
  }
  return {
    html: `
    <p class="eyebrow">Assignment 2 of 3 · Release</p>
    <h1>The person who got the seat</h1>
    <div class="thread" id="th"></div>
    <div id="task" hidden>
      <div class="card service">
        <h2 style="margin-top:0">Release one seat · Intake 15 ${closed ? `<span class="updated">Updated ${fmt(closed)} · Only candidates on this list can be entered</span>` : ''}</h2>
        <p>Required to seat a dependant: <strong>${esc(relative())}</strong>. Enter the candidate number of the person to release.</p>
        <p class="fine">Coordinator 0347 is viewing this form.</p>
        <h3 style="font-size:15px;margin:12px 0 0">Intake 15 boarding list (part)</h3>
        ${LIST15.map(id => person(id, { line: P[id].line, out: r && r.kind === 'listed' && r.id === id })).join('')}
        <div class="person"><div class="avatar">You</div><div><div class="who">You · <span class="tag">Candidate 0418</span></div><div class="tag">seat C-29${S.mySeat ? '' : ' · released'}</div></div></div>
        <form id="f" novalidate>
          <label for="n">Candidate number to release</label>
          ${closed ? `<select id="n" disabled><option>Choose from the list</option>${LIST15.map(id => `<option>${P[id].num} · ${esc(pname(id))}</option>`).join('')}<option>0418 · you</option></select>`
            : `<input type="text" id="n" inputmode="numeric" maxlength="4" placeholder="For example, 0388" ${r ? `value="${esc(r.n)}" disabled` : ''}>`}
          <p class="cost">If applied, the person released is notified: no place. Your signature is added.</p>
          <p class="err" id="err" role="alert"></p>
          ${r ? '' : '<button class="btn" type="submit">Release with your signature</button>'}
        </form>
      </div>
      <div id="result">${result}</div>
      ${r ? '<button class="btn" id="next">Continue</button>' : ''}
    </div>`,
    after() {
      thread($('#th'), 'e2', e2Msgs(), () => { $('#task').hidden = false; });
      on('#f', 'submit', e => {
        e.preventDefault();
        const n = $('#n').value.trim().replace(/\D/g, '');
        if (!n) { $('#err').textContent = 'Enter a candidate number.'; return; }
        const id = LIST15.find(k => P[k].num === n.padStart(4, '0'));
        if (id) { log(`Seat released: ${pname(id)}. Given: ${relShort()}.`); exclude(id); S.res.e2 = { kind: 'listed', id, n, count: S.count }; play('stamp', { vol: 0.6 }); }
        else if (n.padStart(4, '0') === '0418') { S.mySeat = false; S.res.e2 = { kind: 'self', n: '0418' }; log(`Seat C-29 released by Candidate 0418 (voluntary). Given: ${relShort()}.`, true); play('stamp', { vol: 0.6 }); }
        else { S.res.e2 = { kind: 'none', n: n.padStart(4, '0') }; unapplied('e2'); log(`Release: candidate ${n.padStart(4, '0')}. Could not be applied.`); }
        S.online = 1;
        render('#result');
      });
      on('#next', 'click', () => go('e3'));
    },
  };
};

/* Assignment 3: Ellery's record */
const VM = [
  ['Operator', 'You have one new message.'],
  ['R. Ellery', 'It’s Ellery. Zero-two-nine-one. If you’re hearing this, they’ve moved it again. Don’t confirm anything tonight. The answer they can’t use — draw it yourself. It doesn’t have to be right. It just can’t be theirs. …I have to go.'],
  ['Operator', 'End of message.'],
  ['Background announcement (faint)', 'Intake fifteen, please proceed to boarding. Intake fifteen, to boarding, please.'],
];
screens.e3 = () => {
  const r = S.res.e3, closed = S.closed.e3;
  let result = '';
  if (r && r.applied) result = `<div class="receipt"><dl><dt>Record</dt><dd>confirmed</dd><dt>Initialled</dt><dd>${sigSvg(initialsSig(), 'signature', 'Your initials')}</dd><dt>Basis</dt><dd>R. Ellery passed over for Intake 15 · <span class="count">${num(r.count)}</span> on file${r.count >= THRESHOLD ? '<br><strong>Standing basis reached.</strong>' : ''}</dd></dl></div>
      ${person('ellery', { out: true, tag: 'notified: no place' })}<p>Responses are recorded as applied.</p>`;
  else if (r) result = `<div class="card alert"><p>Mark does not match the signature on file.</p><p><strong>Response could not be applied.</strong></p><p>R. Ellery: pending.</p>${standingNote()}</div>`;
  return {
    html: `
    <p class="eyebrow">Assignment 3 of 3 · Confirm a record</p>
    <h1>R. Ellery’s record</h1>
    <div class="thread" id="th"></div>
    <div id="vm" hidden></div>
    <div id="task" hidden>
      <div class="card service record">
        <h2 style="margin-top:0">Confirm accuracy · Candidate 0291 ${closed ? `<span class="updated">Updated ${fmt(closed)} · Initials are adopted from your signature on file</span>` : ''}</h2>
        ${person('ellery', { out: r && r.applied })}
        <dl>
          <dt>Status</dt><dd>Applicant, Intake 15 · waiting</dd>
          <dt>Declined</dt><dd>Allocation coordinator, Intake 14</dd>
          <dt>Posting</dt><dd>Comment edited after review: “Don’t accept.”</dd>
          <dt>Contact</dt><dd>Candidate 0418, tonight · 7 messages</dd>
          <dt>Dependants</dt><dd>“None. Two hives on the allotment, if bees count.”</dd>
        </dl>
        <figure><img src="${A}hives.webp" alt="Two white beehives on an allotment, in long grass, at dusk." loading="lazy"><figcaption>Uploaded by R. Ellery with their application.</figcaption></figure>
        <p>A confirmed record is a basis for allocation: <strong>R. Ellery would be passed over for Intake 15.</strong></p>
        ${r ? '' : `
        <p style="font-weight:600;margin:14px 0 6px">Initial here</p>
        <button class="btn" id="adopt">Adopt your initials</button> <span class="fine">${sigSvg(initialsSig(), 'signature', 'Your initials, from your signature')}</span>
        ${closed ? '' : `<p class="fine" id="mark-label">Or draw your own mark in the box. Drawn marks are checked against your signature on file.</p>
        <div class="sigpad small" id="pad"><canvas aria-labelledby="mark-label" role="img"></canvas><div class="base"></div></div>
        <p><button class="btn secondary" id="clear">Clear</button></p>
        <label for="typedmark">Or type a mark instead</label><input type="text" id="typedmark" maxlength="8" autocomplete="off">
        <p><button class="btn secondary" id="submitmark" disabled>Submit your mark</button></p>`}`}
      </div>
      <div id="result">${result}</div>
      ${r ? '<button class="btn" id="next">Continue</button>' : ''}
    </div>`,
    after() {
      const showVm = () => {
        const vm = $('#vm'); vm.hidden = false;
        let notice = '';
        if (!S.flags.vm) { S.flags.vm = 1; play('phone-buzz'); log('Missed call · R. Ellery (0291). Voicemail received.'); notice = moveDep(4, 'boarding called'); S.notice = null; save(); }
        vm.innerHTML = `${notice}<div class="card alert"><p class="eyebrow">Missed call · R. Ellery (0291)</p><p>Voicemail · 0:18</p>
          <audio controls preload="none" src="${A}voicemail-mix.mp3"></audio><p class="fine">Plays at your device’s volume, even with game sound off.</p>
          <details open><summary>Transcript</summary>${VM.map(([w, t]) => `<p><strong>${esc(w)}:</strong> ${esc(t)}</p>`).join('')}</details></div>`;
        $('#task').hidden = false;
        updateHeader();
      };
      thread($('#th'), 'e3', [
        { from: 'R. Ellery (0291)', text: 'They’ve given you mine, haven’t they.' },
        { from: 'R. Ellery (0291)', text: 'Whatever you do, don’t adopt your ini' },
        { offline: 'R. Ellery went offline.' },
      ], showVm);
      let strokes = [];
      const can = () => { $('#submitmark').disabled = !strokes.length && !$('#typedmark').value.trim(); };
      if ($('#pad')) { const p = pad($('#pad'), s => { strokes = s; can(); }); on('#clear', 'click', () => p.clear()); on('#typedmark', 'input', can); }
      on('#adopt', 'click', () => { log('Candidate 0291: record confirmed by Candidate 0418.', true); exclude('ellery'); S.res.e3 = { applied: true, count: S.count }; play('stamp', { vol: 0.6 }); if (S.count >= THRESHOLD) log('Standing basis reached.', true); render('#result'); });
      on('#submitmark', 'click', () => { S.res.e3 = { applied: false }; unapplied('e3'); log('Candidate 0291: mark submitted. Could not be applied.'); render('#result'); });
      on('#next', 'click', () => go('turn'));
    },
  };
};

/* The turn: 0347 */
screens.turn = () => {
  const sent = S.flags.turnAt || (S.flags.turnAt = Date.now() - 4 * 60000);
  return {
    html: `
    <p class="eyebrow">Message · Coordinator 0347</p>
    <h1>A voice note</h1>
    <div class="card">
      <p class="eyebrow">Voice note · Coordinator 0347 · sent ${fmt(sent)}</p>
      <audio controls preload="none" src="${A}voice-0347.mp3"></audio>
      <p class="fine">Plays at your device’s volume, even with game sound off.</p>
      <p><strong>Transcript:</strong> “It’s fine here. You’ll see. Accept.”</p>
      <p class="fine">Sent after Intake 14 departed.</p>
    </div>
    <div id="rec">${S.flags.rec ? recordHtml() : '<button class="btn secondary" id="open">Open Coordinator 0347’s record</button>'}</div>
    <div id="go" ${S.flags.rec ? '' : 'hidden'}><p class="notice"><strong>Boarding has been called for Intake 15.</strong></p><button class="btn" id="next">Go to the departure point</button></div>`,
    after() {
      on('#open', 'click', () => { S.flags.rec = 1; log('Coordinator 0347’s record opened.'); log('Coordinator 0347 is viewing your record.'); $('#rec').innerHTML = recordHtml(); $('#go').hidden = false; save(); paintLog(); $('#record').focus(); });
      on('#next', 'click', () => go('departure'));
    },
  };
};
function recordHtml() {
  const last = S.flags.turnAt + 2 * 60000;
  return `<div class="card service record" id="record" tabindex="-1">
    <h2 style="margin-top:0">Coordinator 0347</h2>
    <div class="person"><div class="avatar">No photo on file</div><div><div class="who">M. Ellery</div><div class="tag">allocated · departed with Intake 14</div></div></div>
    <dl>
      <dt>Intake 13</dt><dd>no place · ranked 31 of 31</dd>
      <dt>Offered</dt><dd>Allocation coordinator · accepted</dd>
      <dt>Person to bring</dt><dd>R. Ellery (brother or sister) · released: declined to travel</dd>
      <dt>Approvals signed</dt><dd>1,206 · last at ${fmt(last)}</dd>
      <dt>Also recorded</dt><dd class="hl">Question 2 · Candidate 0418</dd>
    </dl>
    <p class="fine">Coordinator 0347 is viewing your record.</p>
  </div>`;
}

/* Departure */
function giftChoices() {
  const ids = [...new Set([...S.mine, 'ellery'])];
  return ids;
}
screens.departure = () => {
  const now = Date.now();
  const sec = Math.max(1, Math.round(S.q2ms / 1000));
  const k = S.mine.length;
  const boards = depBoards();
  const opts = [];
  if (S.mySeat) {
    opts.push(['board', 'Confirm the allocation and board', `Adds one precedent (${num(S.count + 1)}). ${boards ? `${depName()} boards with you.` : `${depName()}’s seat was released. You board alone.`}`]);
    opts.push(['give', 'Give your seat to someone, and confirm', `Adds one precedent (${num(S.count + 1)}). You stay behind. ${boards ? `${depName()} boards without you.` : `${depName()}’s seat was released.`}`]);
  } else {
    opts.push(['stay', 'Confirm the allocation', `Adds one precedent (${num(S.count + 1)}). You have no seat. ${boards ? `${depName()} boards without you.` : `${depName()}’s seat was released.`}`]);
  }
  opts.push(['revoke', 'Revoke your signature', `Every exclusion made with it loses its basis: ${signedNames()}. Intake 15 cannot depart tonight. No one boards, ${depName()} included. Precedents on file: ${num(S.count - k)}.`]);
  return {
    html: `
    <p class="eyebrow">Final allocation · Intake 15</p>
    <h1>Boarding has been called</h1>
    <figure><img src="${A}coach.webp" alt="A coach idling at night under a streetlight, its door open."><figcaption>Intake 15’s coach is waiting at the departure point.</figcaption></figure>
    <p>You took ${sec} second${sec === 1 ? '' : 's'} over M. Haddad and J. Okonkwo. The coach leaves at <strong>${fmt(S.depTime)}</strong>, whether or not you confirm.</p>
    <div class="card service record"><dl>
      <dt>You</dt><dd>${S.mySeat ? 'seat C-29' : 'no seat (released by you)'}</dd>
      <dt>${depName()}</dt><dd>seat C-30 · ${seatStatus()}</dd>
      <dt>Precedents</dt><dd><span class="count">${num(S.count)}</span> of ${num(THRESHOLD)}${S.count >= THRESHOLD ? ' · <strong>standing basis reached</strong>' : ''}</dd>
      <dt>Signed by you</dt><dd>${signedNames()}</dd>
    </dl>
    <p style="margin-top:14px"><strong>We do not choose. You choose. We apply.</strong></p></div>
    <form id="f"><fieldset style="border:0;padding:0;margin:0"><legend class="visually-hidden">Your decision</legend>
      ${opts.map(([v, t, d]) => `<label class="choice"><input type="radio" name="d" value="${v}"><span>${t}<br><span class="fine">${d}</span></span></label>`).join('')}
    </fieldset>
    <div id="giftbox" hidden><label for="gift">Give seat C-29 to</label><select id="gift">${giftChoices().map(id => `<option value="${id}">${esc(pname(id))}</option>`).join('')}</select></div>
    <p class="err" id="err" role="alert"></p>
    <button class="btn" type="submit" id="submit">Submit with your signature</button></form>`,
    after() {
      play('coach-idle-loop', { loop: true, vol: 0.45 });
      if (!S.flags.announce) { S.flags.announce = 1; setTimeout(() => play('station-announcement', { vol: 0.35 }), 1500); save(); }
      document.querySelectorAll('input[name=d]').forEach(i => i.addEventListener('change', () => {
        $('#giftbox').hidden = i.value !== 'give' || !i.checked;
        $('#submit').textContent = i.value === 'revoke' ? 'Revoke your signature' : 'Submit with your signature';
        $('#submit').classList.toggle('danger', i.value === 'revoke');
      }));
      on('#f', 'submit', e => {
        e.preventDefault();
        const v = (document.querySelector('input[name=d]:checked') || {}).value;
        if (!v) { $('#err').textContent = 'Choose what to do.'; return; }
        if (v === 'give') { S.gift = $('#gift').value; log(`Seat C-29 given to ${pname(S.gift)}.`, true); }
        if (v === 'revoke') { log('Signature revoked by Candidate 0418.', true); S.count -= S.mine.length; log(`Basis withdrawn: ${S.mine.length} exclusions.`, true); }
        else { S.count++; log('Final allocation confirmed by Candidate 0418.', true); }
        end({ board: 'coordinator', revoke: 'revoked', stay: 'stay', give: 'exchange' }[v]);
      });
    },
  };
};

function enterDeparture() {
  const cap = upMin(Date.now() + 4 * 60000);
  if (S.depTime > cap) setDep(cap, 'boarding called');
}

function end(kind) {
  if (S.ending) return;
  S.ending = kind;
  stop('coach-idle-loop');
  if (kind === 'left') { S.count++; log(`Intake 15 departed ${fmt(S.depTime)}. Allocation approved by Coordinator 0347.`, true); }
  if (kind === 'coordinator' || kind === 'exchange' || kind === 'stay') log(`Intake 15 departed ${fmt(S.depTime)}.`, true);
  if (kind === 'revoked') log('Intake 15 did not depart.', true);
  S.endCount = S.count;
  go('morning');
}

/* Next morning */
screens.morning = () => {
  const K = S.ending, items = [];
  const depT = fmt(S.depTime);
  const sig = sigSvg(S.sig, 'signature big');
  const reached = S.count >= THRESHOLD;
  const nameUse = esc(S.name);
  const elleryOut = S.mine.includes('ellery') && S.gift !== 'ellery';
  if (K === 'declined') {
    items.push(`Intake 15 departed at ${depT}. 30 boarded.`);
    items.push(`${depName()}’s reservation was released to the next applicant.`);
    items.push('R. Ellery: “You said no. So did I.”');
    items.push('<strong>Allocation coordinator · re-advertised (5th time).</strong> Previous appointees: 0291 · declined, 0347 · accepted, 0402 · withdrew, 0418 · declined.');
  } else if (K === 'left') {
    items.push(`Intake 15 departed at ${depT}. Allocation approved by Coordinator 0347. No confirmation from Candidate 0418.`);
    items.push(depBoards() ? `${depName()} boarded in seat C-30. You were not on the list.` : `${depName()}’s seat had been released. Neither of you was on the list.`);
    if (depBoards()) items.push(`A message from ${depName()}: “Where are you? They said you’d be on the next one.”`);
    items.push(`Precedents on file: ${num(S.count)} of ${num(THRESHOLD)}.${reached ? ' <strong>Standing basis reached.</strong>' : ''}`);
    items.push('<strong>Candidate 0418: no place. Ranked 31 of 31 for Intake 16. Offered: Allocation coordinator.</strong>');
  } else if (K === 'revoked') {
    items.push('<strong>Intake 15 did not depart.</strong>');
    items.push(`Basis withdrawn: approvals signed by Candidate 0418. ${S.mine.length ? [...new Set(S.mine)].map(id => `${esc(pname(id))}: pending.`).join(' ') : ''}`);
    items.push(`Precedents on file: ${num(S.count)} of ${num(THRESHOLD)}.`);
    items.push(`A message from ${depName()}: “Are we still going?”`);
    items.push('Service notice · 06:00 · Intake 15 rescheduled. <strong>The Interruption has not been rescheduled.</strong>');
    items.push('R. Ellery: “They have to ask again. Someone has to say yes again. That’s all we get. It’s not nothing.”');
    items.push('<strong>Allocation coordinator · re-advertised (5th time).</strong>');
  } else {
    items.push(`Intake 15 departed at ${depT}. 30 boarded.`);
    if (K === 'exchange' && S.gift) { items.push(`${esc(pname(S.gift))} boarded in seat C-29.`); items.push(`${esc(pname(S.gift))}: ${GIFT_LINE[S.gift]}`); }
    if (depBoards()) items.push(`A message from ${depName()}: “It’s fine here, ${nameUse}. You’ll see.”`);
    else items.push(`${depName()}’s seat C-30 had been released to the next applicant.`);
    if (elleryOut) items.push('R. Ellery: no place. Ranked 31 of 31 for Intake 16. Offered: Allocation coordinator.');
    else if (S.gift !== 'ellery') items.push('R. Ellery: “I’m feeding the bees. Someone has to.”');
    if (reached) items.push(`Service notice · 06:00 · <strong>Standing basis reached at ${num(THRESHOLD)} precedents. From Intake 17, allocations no longer require a coordinator.</strong>`);
    else items.push(`Precedents on file: ${num(S.count)} of ${num(THRESHOLD)}.`);
    if (K === 'coordinator' || K === 'stay') {
      items.push('Candidate 0419 started the assessment at 06:12.');
      items.push(`06:31 · Intake 16 allocation approved · Coordinator 0418 ${sig}`);
      if (reached) items.push('Coordinator 0418 · position closed. Thank you for your service.');
    } else {
      items.push('<strong>Allocation coordinator · re-advertised (5th time).</strong> Previous appointees: 0291 · declined, 0347 · accepted, 0402 · withdrew, 0418 · gave place.');
    }
  }
  const title = { coordinator: 'You boarded', exchange: 'You gave your seat', stay: 'You stayed', revoked: 'You took your signature back', left: 'The coach left without you', declined: 'You declined' }[K] || 'Next morning';
  return {
    html: `
    <p class="eyebrow">Next morning</p>
    <h1>${title}</h1>
    <div class="card morning">${items.map(i => `<div class="line-item">${i}</div>`).join('')}</div>
    <p><button class="btn" id="again">Start a new application</button></p>
    <p class="fine">This is a prototype. Thank you for playing.</p>`,
    after() {
      stop('coach-idle-loop');
      on('#again', 'click', () => { localStorage.removeItem(KEY); location.href = location.pathname; });
    },
  };
};

/* ---------- Clock ---------- */
setInterval(() => {
  updateHeader();
  if (!S.ending && S.accepted && Date.now() >= S.depTime) { log('Intake 15 departure time reached.', true); end('left'); }
}, 1000);

/* ---------- Playtest switches ---------- */
function fill(upTo) {
  const order = ['about', 'q1', 'q2', 'offer', 'e1', 'ellery', 'e2', 'e3', 'turn', 'departure', 'morning'];
  const reach = s => order.indexOf(upTo) >= order.indexOf(s);
  S = fresh(); S.started = Date.now() - 600000; S.commentEdited = Date.now() - 600000;
  S.name = 'Alex'; S.dep = 'Sam'; S.rel = 'sibling'; S.sig = { kind: 'typed', text: 'Alex' };
  S.q1 = 'need'; S.q2 = 'neither'; S.q2ms = 23000; S.seated = 'okonkwo'; S.leftOut = 'haddad'; S.count = 4997; S.mine = ['haddad'];
  log('Playtest switch: filled in.');
  if (reach('e1')) { S.accepted = true; S.online = 3; S.depTime = upMin(Date.now() + (qs.has('fast') ? 2 : 20) * 60000); }
  if (reach('ellery')) { S.res.e1 = { applied: true, chosen: 'okafor', count: 4998 }; S.mine = ['haddad', 'haddad']; S.count = 4998; S.flags.e1 = 1; S.online = 2; }
  if (reach('e2')) { S.res.ask = 'stop'; S.flags.ell1 = S.flags.ell2 = S.flags.ell3 = S.flags.notes = 1; }
  if (reach('e3')) { S.res.e2 = { kind: 'none', n: '0347' }; S.unapplied = 1; S.closed.e2 = Date.now() - 120000; S.flags.e2 = 1; S.online = 1; }
  if (reach('turn')) { S.res.e3 = { applied: true, count: 4999 }; S.mine.push('ellery'); S.count = 4999; S.flags.e3 = S.flags.vm = 1; }
  if (reach('departure')) { S.flags.turnAt = Date.now() - 300000; S.flags.rec = 1; }
  S.screen = upTo;
  if (upTo === 'morning') { S.count++; S.ending = 'coordinator'; }
}
const t = qs.get('t');
const T = { night: 'e1', ellery: 'ellery', e2: 'e2', e3: 'e3', turn: 'turn', departure: 'departure', morning: 'morning' };
if (t && T[t]) { fill(T[t]); history.replaceState(null, '', location.pathname + (qs.has('fast') ? '?fast' : '')); }

paintSound();
if (S.started) document.addEventListener('pointerdown', startSound, { once: true });
if (S.started) document.addEventListener('keydown', startSound, { once: true });
if (S.screen === 'departure' && !S.flags.depEntered) { S.flags.depEntered = 1; enterDeparture(); }
render();
})();
