// The ending's saved, forward-only presentation. Allocation decisions stay in state.ts.
import { applicants, applicantName, bedName, ellery, replyText, peopleText, posting, postingDetails, coordinatorLog } from '../content';
import { portrait } from '../portrait';
import { transportUpdated, mbekiMessage, mbekiIndex, boardingRows, boardingProgress, closingPhase, farewellLines, farewellReply, farewellSaid, ending, endedAt, maxReply, type State } from '../state';
import { button, escape, hhmm, restartLink } from '../ui';
import { reducedMotion } from '../ui/motion';
import { ellerysLine } from './epilogue';
import type { Context } from './types';

export function decisionReceipt(s: State) {
  if (s.edition !== 28) return '';
  const held = ending(s) === 'unapplied';
  const aboard = new Set(boardingRows(s).map(row => row.who));
  const cast = ['M. Haddad', 'J. Okonkwo', 'K. Mbeki', ellery, 'A. Moreau'];
  const listed = cast.filter(name => aboard.has(applicants.indexOf(name)));
  const stayed = cast.filter(name => !aboard.has(applicants.indexOf(name)));
  const children = transportUpdated(s) ? 'Sami and Leila are listed for transport with Haddad.' : 'Sami and Leila are still missing from the transport list.';
  return `<section class="decision-receipt" aria-label="Departure result"><h2>${held ? 'The coach stayed at Northgate.' : 'Intake 15 has its boarding list.'}</h2>
    <p>${held ? 'Everyone is still waiting, including you. Your response is on file, and the Service has no signed allocation it can use.' : aboard.has('you') ? 'You kept C-30 and will travel with Intake 15.' : 'You will stay at Northgate. Your name is off the boarding list.'}</p>
    ${held ? '' : `<dl class="fields">${listed.length ? `<dt>On the coach list</dt><dd>${listed.join(', ')}.</dd>` : ''}${stayed.length ? `<dt>Staying here</dt><dd>${stayed.join(', ')}.</dd>` : ''}</dl>`}
    <p>${children}</p></section>`;
}

export function boardingSection(s: State) {
  if (endedAt(s) === null || ending(s) === 'unapplied') return '';
  const rows = boardingRows(s), progress = boardingProgress(s);
  const row = (who: number | 'you', bed: number, i: number) => `<li class="board-row${i < progress ? ' boarded' : ''}">${portrait(who === 'you' ? 'Candidate 0418' : applicants[who])}<span class="board-who"><strong>${who === 'you' ? `Candidate 0418 · ${escape(s.name.trim() || 'You')}` : applicantName(who)}</strong><span class="caption">${bedName(bed)} · <span class="boarding-status">${i < progress ? 'Boarded' : 'Boarding'}</span></span></span></li>`;
  const left = applicants.map((_, i) => i).filter(i => !rows.some(r => r.who === i));
  return `<section class="boarding departure-boarding" id="departure-boarding" aria-labelledby="departure-boarding-title"><h2 id="departure-boarding-title">Block C · boarding list</h2><p class="boarding-count" role="status">${progress} of ${rows.length} boarded</p>
  ${progress < rows.length ? button('Show all', 'boarding-all') : ''}<ol class="boarding-list" tabindex="0" aria-label="Block C boarding progress">${rows.map((r, i) => row(r.who, r.bed, i)).join('')}</ol>
  <h3>Not boarded</h3><ul class="people">${left.map(i => `<li class="person-row">${portrait(applicants[i], { out: true })}<span><strong>${applicantName(i)}</strong>${i === mbekiIndex && mbekiMessage(s) ? `<span class="own-line">${peopleText.chair}</span>` : ''}<span class="caption">Not boarded</span></span></li>`).join('')}${rows.some(r => r.who === 'you') ? '' : `<li class="person-row">${portrait('Candidate 0418', { out: true })}<span>Candidate 0418 · ${escape(s.name.trim() || 'You')}<span class="caption">Not boarded</span></span></li>`}</ul></section>`;
}
export const boardingDone = (s: State) => ending(s) === 'unapplied' || boardingProgress(s) >= boardingRows(s).length;
export function farewellText(s: State): string[] {
  // The old morning note becomes two messages, with 0419 reserved for the morning sequence.
  const line = ellerysLine(s).replace(/ ?0419 started at six\./g, '').trim();
  const sentences = line.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(x => x.trim()) ?? [line];
  const split = Math.max(1, Math.ceil(sentences.length / 2));
  return [sentences.slice(0, split).join(' '), sentences.slice(split).join(' ') || "I'm still here."];
}
export function farewellPage(s: State) {
  const n = farewellLines(s), reply = farewellReply(s), answered = farewellSaid(s), texts = farewellText(s);
  const answer = s.events.find((e): e is Extract<import('../state').Event,{type:'farewell'}> => e.type === 'farewell' && e.line === 2);
  const offline = answered || (n >= 2 && !reply && s.events.some(e => e.type === 'closing' && e.phase !== 'chat'));
  return `<div class="eyebrow">Intake 15 <span>/</span> One last message</div><h1 tabindex="-1">R. Ellery (0291)</h1><section class="chat encounter" aria-label="Conversation with R. Ellery"><div class="chat-head">${portrait(ellery, { size: 'md', out: false })}<span class="chat-name"><strong>R. Ellery (0291)</strong><span class="chat-status${offline ? ' offline' : ''}">${offline ? 'Offline' : 'Online'}</span></span></div>
  <ol class="thread" id="farewell-thread" aria-live="polite">${texts.slice(0, n).map(text => `<li class="said"><span class="said-text">${text}</span></li>`).join('')}${reply ? `<li class="said mine"><span class="said-text">${escape(reply.text)}</span><span class="seen">Seen ${hhmm(reply.at)}</span></li>` : ''}${answered ? `<li class="said"><span class="said-text">${replyText(answer?.rule)}</span></li>` : ''}</ol>
  ${n < 2 || (reply && !answered) ? `<p class="chat-typing">R. Ellery is typing…</p>` : ''}
  ${reply || s.edition === 28 ? '' : `<div class="reply-box"><label for="closing-reply" class="field-label">Write to R. Ellery</label><textarea id="closing-reply" class="text" maxlength="${maxReply}" rows="2">${escape(s.closingDraft)}</textarea><div class="actions">${button('Send', 'closing-send', false, !s.closingDraft.trim(), 'id="closing-send"')}</div></div>`}</section>
  <div class="actions">${button('Continue →', 'closing-next', true)}</div>`;
}
export function finalPosting(s: State) {
  const paused = ending(s) === 'unapplied';
  return `<div class="eyebrow">Vacancy <span>/</span> Ref. AC-15</div><h1 tabindex="-1">${posting.title}</h1><p class="hook">${paused ? '<span>Vacancy under review. Applications are paused.</span>' : '<span>Re-advertised (5th time) · Previous appointees: 0291, 0347, 0402, 0418</span><span>Closing tonight, 23:59 (your time)</span>'}</p><p class="intro">${posting.text}</p><dl class="fields">${postingDetails.map(([k,v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${restartLink()}`;
}
let boardingTimer = 0, closingTimer = 0;
export function watchBoarding(ctx: Context) {
  clearTimeout(boardingTimer);
  const s = ctx.state();
  if (endedAt(s) === null || ending(s) === 'unapplied' || s.screen === 'epilogue' || boardingDone(s)) return;
  if (reducedMotion()) { ctx.send({ type: 'board', count: boardingRows(s).length, now: ctx.now() }); return; }
  boardingTimer = window.setTimeout(() => {
    ctx.send({ type: 'board', count: boardingProgress(ctx.state()) + 1, now: ctx.now() }, false);
    const progress = boardingProgress(ctx.state());
    document.querySelectorAll('#departure-boarding .boarding-list > li').forEach((li, i) => {
      li.classList.toggle('boarded', i < progress);
      const status = li.querySelector('.boarding-status'); if (status) status.textContent = i < progress ? 'Boarded' : 'Boarding';
      if (i === progress - 1) li.scrollIntoView({block:'nearest'});
    });
    const count = document.querySelector('.boarding-count'); if (count) count.textContent = `${progress} of ${boardingRows(ctx.state()).length} boarded`;
    if (boardingDone(ctx.state())) document.querySelector('[data-action="boarding-all"]')?.remove();
    const go = document.querySelector<HTMLButtonElement>('[data-action="morning"]'); if (go) go.disabled = !boardingDone(ctx.state());
    watchBoarding(ctx);
  }, 300);
}
export function watchClosing(ctx: Context) {
  clearTimeout(closingTimer);
  const s = ctx.state(), phase = closingPhase(s);
  if (s.screen !== 'epilogue' || phase === 'posting') return;
  if (phase === 'chat' && (farewellLines(s) < 2 || (farewellReply(s) && !farewellSaid(s)))) {
    closingTimer = window.setTimeout(() => ctx.send({ type: 'closing-line', now: ctx.now() }), 1200);
  } else if (phase === 'morning' && !s.events.some(e => e.type === 'morning-reveal')) {
    closingTimer = window.setTimeout(() => ctx.send({ type: 'morning-reveal', now: ctx.now() }), 1600);
  }
}
export const closingSidebar = () => ({ title: 'Candidate 0418', steps: [], current: -1, progress: null, feedTitle: coordinatorLog });
export function closingClick(action: string, ctx: Context) {
  if (action === 'boarding-all') { ctx.send({ type: 'board', count: boardingRows(ctx.state()).length, now: ctx.now() }); document.querySelector<HTMLElement>('[data-action="morning"]')?.focus(); return true; }
  if (action === 'closing-send') { ctx.send({ type: 'closing-send', now: ctx.now() }); return true; }
  if (action === 'closing-next') { ctx.send({ type: 'closing-next', now: ctx.now() }); scrollTo(0, 0); return true; }
  return false;
}
export function bindClosing(app: HTMLElement, ctx: Context) {
  app.addEventListener('input', e => {
    const el = e.target as HTMLTextAreaElement; if (el.id !== 'closing-reply') return;
    ctx.send({ type: 'closing-draft', value: el.value }, false);
    const b = document.querySelector<HTMLButtonElement>('#closing-send'); if (b) b.disabled = !ctx.state().closingDraft.trim();
  });
}
