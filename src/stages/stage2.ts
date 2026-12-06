// Stage 2 — the night: three one-person assignments and Ellery, live. Wording in docs/stage-2.md.
// Each assignment is one signature request with one answer the Service cannot apply; each such answer works once.
import { a1, a2, a3, elleryLive, ellerySender, stage2 as night, people, begins, about, type PersonId } from '../content';
import { stage2Screens, find, has, a1Result, a2Result, a3Result, loser3, seated, countAt, refusals, type Event, type State } from '../state';
import { escape, hhmm, num, button, personRow, receipt, sig, attachment, updatedBadge, viewingChip } from '../ui';
import { strokePath, padWidth, padHeight, signatureSvg, type Signature } from '../signature';
import { portrait } from '../portrait';
import { openDialog } from '../ui/dialog';
import { contact, nameOf, noPlace, methodShort, appliedReceipt, refusedCard, moveNotice, refusalLog } from './shared';
import type { Msg, Stage } from './types';

const ellery = (text: string): Msg => ({ from: ellerySender, text });
const from = (id: PersonId, text: string): Msg => ({ from: people[id].name, text });
const refusalNo = (s: State, at: number) => refusals(s).indexOf(at) + 1;
const standingLine = (s: State, at: number) => countAt(s, at) === 5000 ? [`<strong>${night.log.standingReached}</strong>`] : [];

/** Initials adopted from the signature on file: the first letter of each typed word, or of the first name. */
export function initials(s: State): Signature {
  const sg = s.signature;
  const words = sg?.kind === 'typed' ? sg.text.trim().split(/\s+/) : [s.name.trim()];
  const text = words.filter(Boolean).slice(0, 3).map(w => `${w[0].toUpperCase()}.`).join('') || 'X.';
  return { kind: 'typed', text };
}
const initialsSvg = (s: State, label = a3.initialsLabel) => signatureSvg(initials(s), 'signature initials', label);

/** Messages from R. Ellery to the player by the time of their record (Assignment 3). */
const elleryMessages = (s: State) => 1 + elleryLive.messages.length + 2 + (has(s, 'reply') ? 1 : 0) + (has(s, 'notes') ? 1 : 0) + a3.messages.length;

// ---- Log ------------------------------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'a1': {
      const r = a1Result(s)!;
      return r.applied ? [a1.log.seat(nameOf(r.chosen)), `<strong>${noPlaceLog(s, r.lost)}</strong>`, ...standingLine(s, e.at)] : [a1.log.both, ...refusalLog(s, refusalNo(s, e.at))];
    }
    case 'reply': return [elleryLive.log.reply];
    case 'notes': return [elleryLive.log.notes];
    case 'a2': {
      const r = a2Result(s)!, rel = a2.relShort[seated(s) as 'okonkwo' | 'haddad'];
      if (r.kind === 'listed') return [a2.log.listed(nameOf(r.id), rel), `<strong>${noPlaceLog(s, r.id)}</strong>`, ...standingLine(s, e.at)];
      if (r.kind === 'self') return [`<strong>${a2.log.self(rel)}</strong>`];
      return [a2.log.refused(r.number), ...refusalLog(s, refusalNo(s, e.at))];
    }
    case 'voicemail': return [a3.log.voicemail];
    case 'a3': return e.adopt ? [`<strong>${a3.log.adopted}</strong>`, `<strong>${noPlaceLog(s, 'ellery')}</strong>`, ...standingLine(s, e.at)] : [a3.log.mark, ...refusalLog(s, refusalNo(s, e.at))];
    default: return null;
  }
}
const noPlaceLog = (s: State, id: PersonId) => `${nameOf(id)} notified: no place · ${methodShort(s)}. Approved by Candidate 0418.`;

// ---- Assignment 1 -------------------------------------------------------------------------------------
function a1Page(s: State) {
  const L = loser3(s)!;
  const e = find(s, 'a1'), r = a1Result(s);
  const closed = r && !r.applied ? e!.at : null;
  const opts: { id: PersonId; tag: string }[] = [{ id: L, tag: a1.loserTag }, { id: 'okafor', tag: a1.okaforTag }];
  const out = (id: PersonId) => !!r && r.applied && r.lost === id;
  const checked = (id: PersonId) => !!e && e.picks.includes(id);
  const control = closed ? 'radio' : 'checkbox';
  let result = '';
  if (r?.applied) result = appliedReceipt(s, e!.at, [[a1.seat, `<strong>${nameOf(r.chosen)}</strong>`]], r.lost) + `<div class="thread" data-thread="a1r"></div>`;
  else if (r) result = refusedCard(s, e!.at, a1.both, a1.bothPending(nameOf(L)), moveNotice(s, e!.at)) + `<div class="thread" data-thread="a1r"></div>`;
  const accept = find(s, 'offer')!;
  return `${e ? '' : moveNotice(s, accept.at, begins(1))}
  <div class="eyebrow">${a1.eyebrow}</div><h1 tabindex="-1">${a1.title}</h1>
  <div class="thread" data-thread="a1"></div>
  <div data-after="a1" hidden>
    <section class="task card" aria-labelledby="task-title"><h2 id="task-title">${a1.card}${closed ? ` ${updatedBadge(night.updated(hhmm(closed), a1.closed))}` : ''}</h2>
      <p>${a1.released} <strong>${a1.selectOne}</strong></p>
      <fieldset class="choices"><legend class="visually-hidden">${a1.card}: ${a1.selectOne}</legend>${opts.map(o => `<label class="option person-option${out(o.id) ? ' out' : ''}"><input type="${control}" name="seat" value="${o.id}" ${checked(o.id) && !closed ? 'checked' : ''} ${e ? 'disabled' : ''}/>
        ${portrait(people[o.id].name, { out: out(o.id), size: 'md' })}<span><strong>${people[o.id].name}</strong><br><span class="caption">${o.tag}</span></span></label>`).join('')}</fieldset>
      <p class="cost">${a1.cost}</p>
      <p class="error" id="a1-error" hidden>${a1.required}</p>
      ${e ? '' : `<div class="actions">${button(a1.approve, 'a1', true)}</div>`}
    </section>
    ${result ? `<div id="result" tabindex="-1">${result}</div><div data-after="a1r" hidden><div class="actions">${button(night.continue, 'next', true)}</div></div>` : ''}
  </div>`;
}

// ---- Ellery, live -------------------------------------------------------------------------------------
export const notesHtml = () => `<div class="notes-paper" id="notes">${elleryLive.notes.map(l => `<p>${l}</p>`).join('')}<p class="tally" aria-hidden="true"><s>||||</s> <s>||||</s> <s>||||</s> |</p></div>`;
function elleryPage(s: State) {
  const reply = find(s, 'reply');
  return `<div class="eyebrow">${elleryLive.eyebrow}</div><h1 tabindex="-1">${elleryLive.title}</h1>
  <div class="chat-head">${portrait('R. Ellery', { size: 'md' })}<span>${ellerySender}</span></div>
  <div class="thread" data-thread="e1"></div>
  <div data-after="e1" hidden>
    ${reply ? '<div class="thread" data-thread="e2"></div>' : `<div class="reply" id="reply"><p class="caption">${elleryLive.oneReply}</p><div class="actions wrap">${(['stop', 'trust'] as const).map(k => button(elleryLive.asks[k], `ask-${k}`)).join('')}</div></div>`}
    ${reply ? `<div data-after="e2" hidden>
      <button type="button" class="attachment" data-action="notes" aria-haspopup="dialog"><span class="thumb notes-thumb" aria-hidden="true"></span><span class="attachment-text"><span class="attachment-label">${elleryLive.attachment}</span><span class="caption">${elleryLive.attachmentCaption}</span></span></button>
      ${has(s, 'notes') ? `<div class="thread" data-thread="e3"></div><div data-after="e3" hidden><div class="actions">${button(elleryLive.continue, 'next', true)}</div></div>` : ''}
    </div>` : ''}
  </div>`;
}

// ---- Assignment 2 -------------------------------------------------------------------------------------
function a2Page(s: State) {
  const who = seated(s) as 'okonkwo' | 'haddad';
  const e = find(s, 'a2'), r = a2Result(s);
  const closed = r && (r.kind === 'coordinator' || r.kind === 'none') ? e!.at : null;
  const listedOut = r?.kind === 'listed' ? r.id : null;
  let result = '';
  if (r?.kind === 'listed') result = appliedReceipt(s, e!.at, [[a2.released, `<strong>${nameOf(r.id)}</strong> (Candidate ${r.number})`], [a2.seatGiven, a2.relShort[who]]], r.id);
  else if (r?.kind === 'self') result = `${receipt([[a2.released, `<strong>${a2.self}</strong>`], [a2.seatGiven, a2.relShort[who]], [night.receipt.approvedBy, sig(s.signature)], [night.receipt.basis, a2.selfBasis(`<span class="count">${num(countAt(s, e!.at))}</span>`)]])}
    <p>${a2.kept(contact(s))}</p>`;
  else if (r) result = refusedCard(s, e!.at, r.kind === 'coordinator' ? a2.coordinator : a2.none(escape(r.number)), a2.pending(a2.relShort[who]), `${r.kind === 'coordinator' ? `<p class="caption">${a2.stopped}</p>` : ''}${moveNotice(s, e!.at)}`);
  const field = closed
    ? `<select id="release-number" class="text" disabled><option>${a2.chooseList}</option>${a2.listed.map(id => `<option>${people[id].num} · ${people[id].name}</option>`).join('')}<option>0418 · ${a2.you}</option></select>`
    : `<input id="release-number" class="text number" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" ${e ? `value="${escape(e.number)}" disabled` : ''} aria-describedby="a2-cost"/>`;
  return `<div class="eyebrow">${a2.eyebrow}</div><h1 tabindex="-1">${a2.title}</h1>
  <div class="chat-head">${portrait(people[who].name, { size: 'md' })}<span>${a2.from(people[who].name)}</span></div>
  <div class="thread" data-thread="a2"></div>
  <div data-after="a2" hidden>
    <section class="task card" aria-labelledby="task-title"><h2 id="task-title">${a2.card}${closed ? ` ${updatedBadge(night.updated(hhmm(closed), a2.closed))}` : ''}</h2>
      <p>${a2.requiredLine} <strong>${a2.required[who]}</strong>. ${a2.enter}</p>
      ${e ? '' : `<div class="record-meta">${viewingChip(a2.viewing)}</div>`}
      <h3>${a2.list}</h3>
      <div class="faces">${a2.listed.map(id => personRow(id, { line: a2.lines[id], out: listedOut === id })).join('')}
        <div class="person-row you"><span class="portrait md you-mark" aria-hidden="true">${a2.you}</span><div class="person-text"><span class="who">${a2.you} <span class="num">· Candidate 0418</span></span><span class="tag">${a2.yourSeat}${r?.kind === 'self' ? ' · released' : ''}</span></div></div></div>
      <div class="field"><label class="field-label" for="release-number">${a2.field}</label>${field}</div>
      <p class="cost" id="a2-cost">${a2.cost}</p>
      <p class="error" id="a2-error" hidden>${a2.empty}</p>
      ${e ? '' : `<div class="actions">${button(a2.release, 'a2', true)}</div>`}
    </section>
    ${result ? `<div id="result" tabindex="-1">${result}<div class="thread" data-thread="a2r"></div></div><div data-after="a2r" hidden><div class="actions">${button(night.continue, 'next', true)}</div></div>` : ''}
  </div>`;
}

// ---- Assignment 3 -------------------------------------------------------------------------------------
function a3Page(s: State) {
  const e = a3Result(s), vm = find(s, 'voicemail');
  const closed = e && !e.adopt ? e.at : null;
  let result = '';
  if (e?.adopt) result = appliedReceipt(s, e.at, [[a3.recordConfirmed, a3.basisPassed], [a3.initialled, initialsSvg(s, 'Your initials')]], 'ellery');
  else if (e) result = refusedCard(s, e.at, a3.noMatch, a3.pending, moveNotice(s, e.at));
  const voicemail = vm ? `<section class="missed card" aria-labelledby="missed">${moveNotice(s, vm.at)}
    <h2 id="missed" tabindex="-1">${a3.missed}</h2><p>${a3.length}</p>
    <audio controls preload="none" src="${import.meta.env.BASE_URL}sound/voicemail-mix.mp3"></audio>
    <p class="caption">${a3.deviceVolume}</p>
    <h3>${a3.transcript}</h3><div class="transcript">${a3.voicemail.map(([w, t]) => `<p><strong>${w}:</strong> ${t}</p>`).join('')}</div></section>` : '';
  const mark = e || closed ? '' : `<p class="caption" id="mark-hint">${a3.markHint}</p>
    <div class="pad-wrap small"><svg id="mark-pad" class="pad" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="${a3.markPad}"></svg></div>
    <div class="pad-actions"><button type="button" class="link" data-action="mark-clear">${about.clear}</button></div>
    <label class="field-label" for="typed-mark">${a3.typeMark}</label><input id="typed-mark" class="text" type="text" maxlength="8" autocomplete="off"/>
    <div class="actions">${button(a3.submitMark, 'mark', false, 'disabled')}</div>`;
  return `<div class="eyebrow">${a3.eyebrow}</div><h1 tabindex="-1">${a3.title}</h1>
  <div class="chat-head">${portrait('R. Ellery', { size: 'md' })}<span>${ellerySender}</span></div>
  <div class="thread" data-thread="a3"></div>
  <div data-after="a3" hidden>${voicemail}
    ${vm ? `<section class="task card record" aria-labelledby="task-title"><h2 id="task-title">${a3.card}${closed ? ` ${updatedBadge(night.updated(hhmm(closed), a3.closed))}` : ''}</h2>
      ${personRow('ellery', { out: !!e?.adopt })}
      ${receipt(a3.record(elleryMessages(s)))}
      ${attachment('hives', a3.hivesLabel, a3.hivesCaption)}
      <p>${a3.confirmed} <strong>${a3.passed}</strong></p>
      ${e ? '' : `<h3>${a3.initialHere}</h3><div class="adopt">${button(a3.adopt, 'adopt', true)}${initialsSvg(s)}</div>`}
      ${mark}
    </section>
    ${result ? `<div id="result" tabindex="-1">${result}</div><div class="actions">${button(a3.continue, 'next', true)}</div>` : ''}` : ''}
  </div>`;
}

export const stage2: Stage = {
  screens: stage2Screens,
  page(s) {
    switch (s.screen) {
      case 'ellery': return elleryPage(s);
      case 'a2': return a2Page(s);
      case 'a3': return a3Page(s);
      default: return a1Page(s);
    }
  },
  threads(s) {
    const L = loser3(s)!, who = seated(s) as 'okonkwo' | 'haddad';
    const r1 = a1Result(s), r2 = a2Result(s), reply = find(s, 'reply');
    const applied1 = !!r1?.applied;
    return {
      a1: [ellery(a1.messages.ellery), ...a1.messages[L as 'haddad' | 'okonkwo'].map(t => from(L, t)), from('okafor', a1.messages.okafor)],
      a1r: r1 ? [r1.applied ? from(r1.lost, r1.lost === 'okafor' ? a1.replies.okafor : a1.replies.item3) : from(L, a1.replies.pending)] : [],
      e1: [...elleryLive.messages.map(ellery), ellery(has(s, 'a1') && applied1 ? elleryLive.applied : elleryLive.notApplied), ellery(elleryLive.singularity)],
      e2: reply ? [{ from: 'You', text: elleryLive.asks[reply.ask], me: true }, ellery(elleryLive.answers[reply.ask])] : [],
      e3: [ellery(elleryLive.count(num(countAt(s))))],
      a2: a2.messages[who].map(t => ({ from: a2.from(people[who].name), text: t })),
      a2r: r2 ? [{ from: people[who].name, text: r2.kind === 'listed' ? a2.replies.listed : r2.kind === 'self' ? a2.replies.self : a2.replies.pending[who] }] : [],
      a3: [...a3.messages.map(ellery), { from: '', text: a3.offline, offline: true }],
    };
  },
  arrived(key, ctx) {
    const s = ctx.state();
    if (key === 'a3' && !has(s, 'voicemail')) ctx.send({ type: 'voicemail', now: ctx.now() }, '#missed');
  },
  activity,
  step(s) { return { stage: 2, current: stage2Screens.indexOf(s.screen) }; },
  click(action, el, ctx) {
    const now = ctx.now();
    if (action === 'a1') {
      const picks = [...document.querySelectorAll<HTMLInputElement>('input[name="seat"]:checked')].map(i => i.value as PersonId);
      if (!picks.length) { const er = document.querySelector<HTMLElement>('#a1-error'); if (er) er.hidden = false; document.querySelector<HTMLInputElement>('input[name="seat"]')?.focus(); return true; }
      ctx.send({ type: 'a1', picks, now }, '#result');
      return true;
    }
    if (action === 'ask-stop' || action === 'ask-trust') { ctx.send({ type: 'reply', ask: action === 'ask-stop' ? 'stop' : 'trust', now }, null); document.querySelector<HTMLElement>('[data-thread="e2"]')?.setAttribute('tabindex', '-1'); document.querySelector<HTMLElement>('[data-thread="e2"]')?.focus(); return true; }
    if (action === 'notes') {
      if (!has(ctx.state(), 'notes')) ctx.send({ type: 'notes', now }, null);
      openDialog(elleryLive.notesTitle, notesHtml(), document.querySelector<HTMLElement>('[data-action="notes"]'));
      return true;
    }
    if (action === 'a2') {
      const v = (document.querySelector<HTMLInputElement>('#release-number')?.value ?? '').replace(/\D/g, '');
      if (!v) { const er = document.querySelector<HTMLElement>('#a2-error'); if (er) er.hidden = false; document.querySelector<HTMLElement>('#release-number')?.focus(); return true; }
      ctx.send({ type: 'a2', number: v.padStart(4, '0').slice(-4), now }, '#result');
      return true;
    }
    if (action === 'adopt') { ctx.send({ type: 'a3', adopt: true, now }, '#result'); return true; }
    if (action === 'mark') { if (!(el as HTMLButtonElement).disabled) ctx.send({ type: 'a3', adopt: false, now }, '#result'); return true; }
    return false;
  },
};
