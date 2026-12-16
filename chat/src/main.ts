// Don't sign anything: the page. The portal on the left (on a phone, the page) and the contact's messages on the right
// (on a phone, a sheet opened from a banner or the Messages button). Wording: docs/chat/script.md.
import '@fontsource-variable/inter';
import '../../src/style.css';
import './style.css';
import { Runner, restore, storageKey, type Bubble, type Pending, type PageId, type PageOpts, type View } from './engine';
import { story, relationships, item1Options, item2Options, listNames, departs, hhmm, type Facts, type Ending } from './script';
import { strokePath, padWidth, padHeight } from '../../src/signature';

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

// ---- Switches -------------------------------------------------------------------------------------------------
const q = new URLSearchParams(location.search);
try {
  if (q.has('fast')) sessionStorage.setItem('dont-sign:fast', '1');
  if (q.has('slow')) sessionStorage.removeItem('dont-sign:fast');
} catch { /* storage unavailable */ }
const fast = (() => { try { return sessionStorage.getItem('dont-sign:fast') === '1'; } catch { return false; } })();
const jump = ['part2', 'part3', 'end'].find(t => t === q.get('t')) ?? null;
if (jump) { try { localStorage.removeItem(storageKey); } catch { /* */ } }
if (q.toString()) history.replaceState(null, '', location.pathname);

// ---- Sound: nothing is loaded before the first click; "off" is remembered ---------------------------------------
const soundKey = 'dont-sign:sound';
let soundOn = (() => { try { return localStorage.getItem(soundKey) !== 'off'; } catch { return true; } })();
let soundReady = false;
const audio: Record<string, HTMLAudioElement> = {};
function play(name: 'phone-buzz' | 'tick' | 'stamp', volume = 0.5) {
  if (!soundOn || !soundReady) return;
  const a = audio[name] ??= new Audio(`${import.meta.env.BASE_URL}sound/${name}.mp3`);
  a.volume = volume; a.currentTime = 0; a.play().catch(() => {});
}

// ---- The skeleton -----------------------------------------------------------------------------------------------
document.title = 'Northgate Services · Candidate portal';
$('#app').innerHTML = `<a class="skip" href="#portal">Skip to the application</a>
<header>
  <div class="brand"><div class="brand-mark" aria-hidden="true">a<span>p</span></div><div class="brand-name">APTITUDE<span class="brand-light">PENDING</span></div></div>
  <div class="header-portal">
    <p class="dep" id="dep"></p>
    <button type="button" class="sound-toggle" id="sound" aria-pressed="${soundOn}">${soundOn ? 'Sound on' : 'Sound off'}</button>
  </div>
</header>
<div class="chat-layout" id="layout">
  <main id="portal" tabindex="-1"></main>
  <section class="chat" id="chat" aria-labelledby="chat-name" hidden>
    <div class="chat-head">
      <span class="avatar" id="chat-avatar" aria-hidden="true"></span>
      <div class="chat-who"><h2 id="chat-name"></h2><span class="chat-sub" id="chat-sub"></span></div>
      <button type="button" class="secondary chat-close" id="chat-close">Close</button>
    </div>
    <div class="chat-log" id="log" role="log" aria-label="Messages" tabindex="0" aria-live="polite" aria-relevant="additions"></div>
    <p class="typing" id="typing" hidden><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span><span id="typing-text"></span></p>
    <div class="reply" id="reply"></div>
  </section>
</div>
<button type="button" class="banner" id="banner" hidden></button>
<p class="visually-hidden" id="announce" role="status" aria-live="polite"></p>
<button type="button" class="chat-fab" id="fab" hidden>Messages <span class="badge" id="badge" hidden></span></button>`;

const facts: Facts = { name: '', contact: '', rel: 0, signedAt: null, ending: null, listSize: 30 };
const phone = matchMedia('(max-width: 899px)');
let sheetOpen = false, unread = 0, current: PageId = 'posting', opts: PageOpts = {}, strokes: number[][] = [], typedSig = false;

function setDep(h: 'close' | 'coach', live: boolean) {
  const el = $('#dep');
  el.innerHTML = h === 'close'
    ? `<span aria-hidden="true"><span class="dep-long">Applications close</span><span class="dep-short">Closes</span> <strong class="dep-time">23:59</strong><span class="dep-long"> (your time)</span></span><span class="visually-hidden">Applications close 23:59 (your time).</span>`
    : `<span aria-hidden="true"><span class="dep-long">Intake 16 coach departs</span><span class="dep-short">Departs</span> <strong class="dep-time">${departs}</strong></span><span class="visually-hidden">Intake 16 coach departs ${departs}.</span>`;
  el.classList.toggle('changed', live && h === 'coach');
  if (live && h === 'coach') announce(`Intake 16 coach departs ${departs}.`);
}
const announce = (t: string) => { const a = $('#announce'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 50); };
setDep('close', false);

// ---- The chat -------------------------------------------------------------------------------------------------
function showChat() {
  const chat = $('#chat');
  if (!chat.hidden) return;
  chat.hidden = false;
  $('#layout').classList.add('with-chat');
  $('#chat-name').textContent = facts.contact || 'Messages';
  $('#chat-avatar').textContent = (facts.contact.trim()[0] ?? '?').toUpperCase();
  $('#chat-sub').textContent = `${relationships[facts.rel] ?? ''} · emergency contact`.replace(/^ · /, '');
  $('#fab').hidden = false;
  syncSheet();
}
function syncSheet() {
  const open = !phone.matches || sheetOpen;
  document.body.classList.toggle('sheet-open', phone.matches && sheetOpen);
  $('#chat').classList.toggle('closed', !open);
  if (open) { unread = 0; $('#banner').hidden = true; }
  $('#badge').hidden = unread === 0 && !runner.pendingNow;
  $('#badge').textContent = unread ? String(unread) : '•';
  $('#fab').setAttribute('aria-label', `Messages from ${facts.contact}${unread ? `, ${unread} unread` : ''}${runner.pendingNow ? ', waiting for your reply' : ''}`);
}
function openSheet() { sheetOpen = true; syncSheet(); (document.querySelector<HTMLElement>('#reply button, #reply input') ?? $('#chat-name')).focus(); scrollLog(); }
function closeSheet() { sheetOpen = false; syncSheet(); $('#fab').focus(); }
const scrollLog = () => { const log = $('#log'); log.scrollTop = log.scrollHeight; };
phone.addEventListener('change', syncSheet);

function bubble(b: Bubble, live: boolean) {
  showChat();
  const li = document.createElement('div');
  li.className = `msg ${b.from}`;
  li.innerHTML = `<span class="visually-hidden">${b.from === 'c' ? esc(facts.contact) : 'You'}: </span><span class="msg-text">${esc(b.text)}</span>${b.quote !== undefined ? `<blockquote class="quote">${esc(b.quote)}</blockquote>` : ''}${b.status ? `<span class="msg-status">${esc(b.status)}</span>` : ''}`;
  $('#log').append(li);
  scrollLog();
  if (b.from !== 'c' || !live) return;
  play('phone-buzz', 0.35);
  if (phone.matches && !sheetOpen) {
    unread++;
    const banner = $('#banner');
    banner.innerHTML = `<strong>${esc(facts.contact)}</strong><span>${esc(b.quote !== undefined ? `${b.text} “${b.quote}”` : b.text)}</span>`;
    banner.hidden = false;
    banner.classList.remove('in'); void banner.offsetWidth; banner.classList.add('in');
    announce(`${facts.contact}: ${b.text}`);
    clearTimeout(bannerTimer);
    bannerTimer = window.setTimeout(() => { banner.hidden = true; }, 6000);
    syncSheet();
  }
}
let bannerTimer = 0;

function pending(p: Pending) {
  const reply = $('#reply');
  const hadFocus = reply.contains(document.activeElement) || document.activeElement === document.body;
  if (!p) reply.innerHTML = '';
  else if (p.kind === 'choice') reply.innerHTML = `<p class="visually-hidden">Reply to ${esc(facts.contact)}:</p><div class="chips">${p.labels.map((l, i) => `<button type="button" class="chip" data-choice="${i}">${esc(l)}</button>`).join('')}</div>`;
  else reply.innerHTML = `<form class="type-reply" id="type-reply"><label class="visually-hidden" for="type-input">Reply to ${esc(facts.contact)}</label><input id="type-input" class="text" maxlength="2000" autocomplete="off" placeholder="${esc(p.placeholder)}"/><button type="submit" class="primary" disabled>Send</button></form>`;
  if (p && hadFocus && (!phone.matches || sheetOpen)) reply.querySelector<HTMLElement>('button, input')?.focus({ preventScroll: true });
  syncSheet();
}
$('#reply').addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-choice]');
  if (!b) return;
  $('#reply').innerHTML = '';
  runner.submit({ k: 'choice', i: Number(b.dataset.choice), at: Date.now() });
});
$('#reply').addEventListener('input', e => {
  const input = e.target as HTMLInputElement;
  if (input.id === 'type-input') input.form!.querySelector('button')!.disabled = !input.value.trim();
});
$('#reply').addEventListener('submit', e => {
  e.preventDefault();
  const input = $<HTMLInputElement>('#type-input');
  const v = input.value.trim();
  if (!v) return;
  $('#reply').innerHTML = '';
  runner.submit({ k: 'text', v, at: Date.now() });
});
function typing(on: boolean) {
  showChat();
  $('#typing').hidden = !on;
  $('#typing-text').textContent = `${facts.contact} is typing…`;
  if (on) scrollLog();
}
$('#banner').addEventListener('click', openSheet);
$('#fab').addEventListener('click', () => (sheetOpen ? closeSheet() : openSheet()));
$('#chat-close').addEventListener('click', closeSheet);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && phone.matches && sheetOpen) closeSheet(); });

// ---- The portal -----------------------------------------------------------------------------------------------
const submitted = (id: PageId) => runner.inputs.some(i => i.k === 'portal' && i.page === id);
const signPressed = () => runner.inputs.some(i => i.k === 'sign');
const banner = () => opts.banner ? `<p class="notice confirmed" role="status"><span aria-hidden="true">✓ </span>${esc(String(opts.banner))}</p>` : '';
const radios = (name: string, options: string[]) => `<div class="options">${options.map((o, i) => `<label class="option"><input type="radio" name="${name}" value="${i}"/><span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${esc(o)}</span></label>`).join('')}</div>`;
const error = (id: string) => `<p class="error" id="${id}" role="alert" hidden></p>`;
const signTag = () => `<span class="sign-tag"><span class="sign-tag-label">Sign here</span></span>`;
const signBlock = (label: string) => `<div class="signing" id="signing">
  <button type="button" class="sign-button" id="sign-here" aria-label="Sign here: ${esc(label)}" aria-expanded="false" aria-controls="sign-area">${signTag()}</button>
  <div id="sign-area" hidden></div></div>`;

function padHtml() {
  if (typedSig) return `<label for="sig-name">Type your name to sign</label><input id="sig-name" class="text" maxlength="60" autocomplete="name"/>
    <div class="pad-actions"><button type="button" class="link" id="sig-draw">Draw instead</button></div>`;
  return `<div class="pad-wrap"><svg id="pad" class="pad" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="Signature pad: draw your signature with a finger, pen or mouse">${strokes.map(s => `<path d="${strokePath(s)}"/>`).join('')}</svg>
    ${strokes.length ? '' : '<span class="pad-hint" aria-hidden="true">Draw your signature</span>'}</div>
    <div class="pad-actions">${strokes.length ? '<button type="button" class="link" id="sig-clear">Clear</button>' : ''}<button type="button" class="link" id="sig-type">Type your name instead</button></div>`;
}
const hasSignature = () => typedSig ? !!document.querySelector<HTMLInputElement>('#sig-name')?.value.trim() : strokes.length > 0;
function syncSignButton() { const b = document.querySelector<HTMLButtonElement>('[data-needs-signature]'); if (b) b.disabled = !hasSignature(); }
function openSigning() {
  const area = document.querySelector<HTMLElement>('#sign-area');
  if (!area) return;
  area.hidden = false; area.innerHTML = padHtml();
  $('#sign-here').setAttribute('aria-expanded', 'true');
  syncSignButton();
}

function pageHtml(id: PageId): string {
  if (submitted(id) && id !== 'result' && id !== 'record') return `<div class="hold"><span class="spinner" aria-hidden="true"></span><h1 tabindex="-1">Saving your response…</h1><p class="muted">This can take a moment. Please do not close this page.</p></div>`;
  const C = esc(facts.contact), N = esc(facts.name);
  switch (id) {
    case 'posting': return `<div class="eyebrow">Vacancy <span>/</span> Ref. AC-16</div><h1 tabindex="-1">Allocation coordinator (temporary)</h1>
      <p class="hook">Northgate Services · Closing tonight, 23:59 (your time)</p>
      <p class="lead">Tonight Northgate's phones, banks and water are expected to go down. Before then, residents are leaving by coach. The allocation coordinator decides who gets a seat.</p>
      <p>The application takes about ten minutes. If you are appointed, you start straight away.</p>
      <dl class="fields"><dt>Location</dt><dd>Assigned on acceptance</dd><dt>Hours</dt><dd>As required</dd><dt>Start</dt><dd>Immediate</dd><dt>Relocation</dt><dd>Transport provided for successful applicants</dd></dl>
      <div class="actions"><span class="muted">Sound plays from here. You can turn it off at the top.</span><button type="button" class="primary" data-submit>Start application</button></div>`;
    case 'about': return `<div class="eyebrow">Application <span>/</span> About you</div><h1 tabindex="-1">About you</h1>
      <label for="f-name">Your first name</label><input id="f-name" class="text" maxlength="40" autocomplete="given-name"/>
      <fieldset class="emergency"><legend>Emergency contact</legend><p class="caption">Someone we can contact on your behalf.</p>
        <label for="f-contact">Their first name</label><input id="f-contact" class="text" maxlength="40"/>
        <fieldset class="nested"><legend>Relationship to you</legend>${radios('rel', relationships)}</fieldset></fieldset>
      ${error('about-error')}<div class="actions"><span></span><button type="button" class="primary" data-submit>Continue</button></div>`;
    case 'verify1': return `<div class="eyebrow">Application <span>/</span> Verification</div><h1 tabindex="-1">Confirm you are a person</h1>
      <p class="lead">Before you continue, we need to confirm that this application is being made by a person.</p>
      <label for="f-memory">Describe your earliest memory.</label><textarea id="f-memory" class="text area" maxlength="600" rows="3"></textarea>
      ${error('verify1-error')}<div class="actions"><span></span><button type="button" class="primary" data-submit>Submit</button></div>`;
    case 'item1': return `${banner()}<div class="eyebrow">Item 1 of 2 <span>/</span> Situational judgement</div><h1 tabindex="-1">Choice of applicant</h1>
      <fieldset><legend>One seat remains on tonight's coach, Intake 15. <strong>M. Haddad</strong> applied first and has two children. <strong>J. Okonkwo</strong> applied later and has none. Who should be offered the seat?</legend>${radios('choice', item1Options)}</fieldset>
      ${error('item-error')}<div class="actions"><span></span><button type="button" class="primary" data-submit>Submit response</button></div>`;
    case 'declaration': return `<div class="eyebrow">Application <span>/</span> Declaration</div><h1 tabindex="-1">Declaration</h1>
      <p class="declaration-text">I confirm that <strong>I am a person</strong>, that the information I have given is accurate, and that my responses may be applied. I understand that the Service does not apply a decision without the approval of a person.</p>
      ${signBlock('sign the declaration')}
      <div class="actions"><span></span><button type="button" class="primary" data-submit data-needs-signature disabled>Sign and continue</button></div>`;
    case 'item2': return `${banner()}<div class="eyebrow">Item 2 of 2 <span>/</span> Situational judgement</div><h1 tabindex="-1">Allocation criterion</h1>
      <fieldset><legend>Intake 16 will have more applicants than seats. What should decide who is offered a seat?</legend>${radios('choice', item2Options)}</fieldset>
      ${error('item-error')}<div class="actions"><span></span><button type="button" class="primary" data-submit>Submit response</button></div>`;
    case 'verify2': return `<div class="eyebrow">Application <span>/</span> Final check</div><h1 tabindex="-1">Confirm you are a person</h1>
      <label for="f-someone">Name someone who would come for you.</label><input id="f-someone" class="text" maxlength="200" autocomplete="off"/>
      ${error('verify2-error')}<div class="actions"><span></span><button type="button" class="primary" data-submit>Submit</button></div>`;
    case 'offer': return `${banner()}<div class="eyebrow">Application <span>/</span> Outcome</div><h1 tabindex="-1">Offer of position</h1>
      <p class="lead">We can offer you the position of <strong>Allocation coordinator, Intake 16</strong>. Coordinators are not subject to allocation. You start straight away.</p>
      <div class="actions wrap"><button type="button" class="primary" data-submit data-value="1">Accept</button><button type="button" class="secondary" data-submit data-value="0">Decline</button></div>`;
    case 'list': return `<div class="eyebrow">Intake 16 <span>/</span> Your first task</div><h1 tabindex="-1">Approve the Intake 16 boarding list</h1>
      <p class="lead">30 seats · 30 names, in your criterion's order. Intake 16 departs ${departs}.</p>
      <ol class="boarding">${listNames.map(n => `<li>${esc(n)}</li>`).join('')}<li class="contact-row"><strong>${C}</strong> <span>· emergency contact of Candidate 0418</span></li></ol>
      <label class="remove"><input type="checkbox" id="f-remove"/> Remove ${C} from the list</label>
      ${signBlock('approve the boarding list')}
      <div class="actions wrap"><button type="button" class="primary" data-submit data-value="approve" data-needs-signature disabled>Approve boarding list</button><button type="button" class="secondary" data-submit data-value="refuse">Refuse to approve</button></div>`;
    case 'result': {
      const e = opts.ending as Ending, at = hhmm(Number(opts.at));
      if (e === 'refused') return `<div class="eyebrow">Intake 16 <span>/</span> Boarding list</div><h1 tabindex="-1">Response could not be applied.</h1>
        <p class="lead">Candidate 0419 has started an application.</p>`;
      return `<div class="eyebrow">Intake 16 <span>/</span> Boarding list</div><h1 tabindex="-1">Boarding list approved</h1>
        <p class="notice confirmed"><strong>✓ Approved ${at} · Coordinator 0418</strong> Intake 16 departs ${departs} with ${facts.listSize} passengers.${e === 'removed' ? ' 1 seat released.' : ''}</p>`;
    }
    case 'record': {
      const e = opts.ending as Ending;
      const rows: [string, string][] = [
        ['Status', e === 'refused' ? 'Replaced by Candidate 0419' : 'Active · Intake 16'],
        ['Built from', `The records of ${N || 'one resident'}, who boarded Intake 13: forms, messages, photos, household data`],
        ['Believes', 'That it is a person, applying for a job this evening'],
        ['Human basis', `Self-declared · declaration signed ${facts.signedAt ? hhmm(facts.signedAt) : '—'}`],
        ['Approvals', e === 'refused' ? 'None' : `Intake 16 boarding list (${facts.listSize})`],
      ];
      return `<article class="record-card" aria-labelledby="record-title"><div class="eyebrow">Coordinator record · as held by the Service</div>
        <h1 id="record-title" tabindex="-1">Candidate 0418 · ${N}</h1><dl class="fields">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></article>
        <h2 class="last-line">Intake 17 applications are now open.</h2>
        <div class="actions"><span></span><button type="button" class="primary" id="again">Start application</button></div>`;
    }
  }
}

function renderPortal(focus: boolean) {
  strokes = []; typedSig = false;
  $('#portal').innerHTML = pageHtml(current);
  if (current === 'declaration' && signPressed() && !submitted('declaration')) openSigning();
  if (focus) $('#portal').querySelector<HTMLElement>('h1')?.focus();
}
function page(id: PageId, o: PageOpts) {
  const focusWasPortal = $('#portal').contains(document.activeElement) || document.activeElement === document.body;
  current = id; opts = o;
  renderPortal(runner?.live !== false && focusWasPortal && id !== 'posting');
  if (id === 'record') { $('#again').addEventListener('click', again); }
}
function again() {
  try { localStorage.removeItem(storageKey); } catch { /* */ }
  location.replace(location.pathname);
}

const val = (sel: string) => document.querySelector<HTMLInputElement>(sel)?.value.trim() ?? '';
const radio = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? '';
function fail(id: string, text: string, focus?: string) {
  const el = $(`#${id}`); el.textContent = text; el.hidden = false;
  if (focus) document.querySelector<HTMLElement>(focus)?.focus();
}

$('#portal').addEventListener('click', e => {
  const t = e.target as HTMLElement;
  if (t.closest('#sign-here')) {
    if (current === 'declaration' && !signPressed()) runner.submit({ k: 'sign', at: Date.now() });
    openSigning(); return;
  }
  if (t.closest('#sig-type')) { typedSig = true; openSigning(); $('#sig-name').focus(); return; }
  if (t.closest('#sig-draw')) { typedSig = false; strokes = []; openSigning(); return; }
  if (t.closest('#sig-clear')) { strokes = []; openSigning(); return; }
  const b = t.closest<HTMLButtonElement>('[data-submit]');
  if (!b || b.disabled) return;
  const data = collect(b.dataset.value);
  if (!data) return;
  if (current === 'posting') { soundReady = true; }
  play('tick', 0.4);
  runner.submit({ k: 'portal', page: current, data, at: Date.now() });
  renderPortal(true); // "Saving your response…" until the story moves the portal on (at once, if it was waiting)
});
$('#portal').addEventListener('input', e => { if ((e.target as HTMLElement).id === 'sig-name') syncSignButton(); });

function collect(value?: string): Record<string, string> | null {
  switch (current) {
    case 'posting': return {};
    case 'about': {
      const name = val('#f-name'), contact = val('#f-contact'), rel = radio('rel');
      if (!name) return fail('about-error', 'Enter your first name.', '#f-name'), null;
      if (!contact) return fail('about-error', 'Enter your emergency contact\'s first name.', '#f-contact'), null;
      if (!rel) return fail('about-error', 'Choose how they are related to you.', 'input[name="rel"]'), null;
      return { name, contact, rel };
    }
    case 'verify1': { const memory = val('#f-memory'); return memory ? { memory } : (fail('verify1-error', 'Describe your earliest memory.', '#f-memory'), null); }
    case 'item1': case 'item2': { const choice = radio('choice'); return choice ? { choice } : (fail('item-error', 'Choose a response.', 'input[name="choice"]'), null); }
    case 'declaration': return { sig: typedSig ? 'typed' : 'drawn', signer: typedSig ? val('#sig-name') : '' };
    case 'verify2': { const someone = val('#f-someone'); return someone ? { someone } : (fail('verify2-error', 'Name someone.', '#f-someone'), null); }
    case 'offer': return { accept: value ?? '1' };
    case 'list': return { action: value ?? 'approve', remove: document.querySelector<HTMLInputElement>('#f-remove')?.checked ? '1' : '0', sig: typedSig ? 'typed' : 'drawn', signer: typedSig ? val('#sig-name') : '' };
    default: return null;
  }
}

// Signature pad: pointer, pen or touch strokes in viewBox units.
let drawing: number[] | null = null;
function padPoint(pad: SVGSVGElement, e: PointerEvent): [number, number] {
  const r = pad.getBoundingClientRect();
  return [Math.round(((e.clientX - r.left) / r.width) * padWidth), Math.round(((e.clientY - r.top) / r.height) * padHeight)];
}
$('#portal').addEventListener('pointerdown', e => {
  const pad = (e.target as Element).closest<SVGSVGElement>('#pad');
  if (!pad || strokes.length >= 12) return;
  e.preventDefault();
  pad.setPointerCapture(e.pointerId);
  drawing = [...padPoint(pad, e)];
  strokes.push(drawing);
  pad.insertAdjacentHTML('beforeend', `<path d="${strokePath(drawing)}"/>`);
  document.querySelector('.pad-hint')?.remove();
});
$('#portal').addEventListener('pointermove', e => {
  const pad = document.querySelector<SVGSVGElement>('#pad');
  if (!drawing || !pad || drawing.length > 800) return;
  drawing.push(...padPoint(pad, e));
  pad.lastElementChild?.setAttribute('d', strokePath(drawing));
});
const endStroke = () => { if (!drawing) return; drawing = null; const n = strokes.length; openSigning(); if (n) syncSignButton(); };
$('#portal').addEventListener('pointerup', endStroke);
$('#portal').addEventListener('pointercancel', endStroke);

// ---- Sound toggle -----------------------------------------------------------------------------------------------
$('#sound').addEventListener('click', () => {
  soundOn = !soundOn;
  try { localStorage.setItem(soundKey, soundOn ? 'on' : 'off'); } catch { /* */ }
  const b = $('#sound'); b.setAttribute('aria-pressed', String(soundOn)); b.textContent = soundOn ? 'Sound on' : 'Sound off';
});

// ---- Start ----------------------------------------------------------------------------------------------------
const view: View = {
  page, bubble, typing, pending,
  header: setDep,
  sound: (name, live) => { if (live) play(name, 0.5); },
  // The contact's last lines matter more than the record: on a phone, open the messages for them.
  focusChat: live => { if (live && phone.matches && !sheetOpen) openSheet(); },
};
const saved = jump ? null : restore((() => { try { return localStorage.getItem(storageKey); } catch { return null; } })());
const runner: Runner = new Runner(saved, view, {
  fast, autoUntil: jump, now: () => Date.now(),
  store: s => { try { localStorage.setItem(storageKey, JSON.stringify(s)); } catch { /* */ } },
});
// A returning player has already clicked once: sound may play.
if (saved?.inputs.length) soundReady = true;
story(runner, facts).catch(err => console.error(err));
declare global { interface Window { __chat: { runner: Runner; facts: Facts } } }
window.__chat = { runner, facts };
