// Stage 4 — Pre-departure checks: Candidate 0291's record, the sharp departure move and Ellery's voicemail, Intake 16's
// Item 09, and the player's own record (its sting). Wording in docs/stage-4.md.
import { checks, recordCheck, voicemail, intake16, stage4End, stage4Log, recap, coordinatorLog, ellery, candidateId, recordedAsApplied } from '../content';
import { portrait } from '../portrait';
import {
  stage4Screens, offerOutcome, stageStartedAt, departureAtStageStart, departureAt, recordChecked, selfChecked, voicemailAt, listened, itemSaved, reviewAt,
  sharpThisAttempt, sharpMove, stageMove, departureNoted, elleryViewed, releasedSeen, type Event, type State,
} from '../state';
import { button, greeting, hhmm, clock, noticeSlot, departureCard, restartLink, escape } from '../ui';
import { strikeAttrs } from '../ui/strike';
import { soundUrl } from '../sound';
import type { Context, Stage } from './types';

const declined = (s: State) => offerOutcome(s) === false;
const eyebrow = (part: string) => `<div class="eyebrow">Assignment 4 <span>/</span> ${part}</div>`;
const fields = (rows: [string, string][]) => `<dl class="fields">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const list = (lines: string[]) => `<ul class="contact">${lines.map(l => `<li>${l}</li>`).join('')}</ul>`;

// ---- Activity feed ---------------------------------------------------------------------------------
function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'stage': return e.stage === 4 ? [e.replay ? stage4Log.restarted : stage4Log.started] : null;
    case 'checked':
      if (e.self) return [e.confirmed ? `<strong>${stage4Log.selfConfirmed}</strong>` : stage4Log.selfNot];
      return [e.confirmed ? `<strong>${stage4Log.elleryConfirmed}</strong>` : stage4Log.elleryNot];
    case 'voicemail': return [stage4Log.voicemail];
    case 'listened': return [stage4Log.listened];
    case 'item09': return [stage4Log.item[e.value === null ? 0 : e.value + 1]];
    case 'review': return [`<strong>${stage4Log.review(declined(s))}</strong>`];
    default: return null;
  }
}

// ---- 1. Briefing ---------------------------------------------------------------------------------------
function briefPage(s: State, now: number) {
  return `${noticeSlot(s)}${eyebrow('Briefing')}<h1 tabindex="-1">${checks.title}</h1>
  <section class="recap" aria-labelledby="recap-title"><h2 id="recap-title">${recap.later}</h2>
  <ul><li>${checks.recapAck}</li><li>${recap.departure(clock(departureAtStageStart(s, now), now))}</li></ul></section>
  <p class="greeting">${greeting(s, stageStartedAt(s) ?? now)}</p>
  <p class="lead">${declined(s) ? checks.declined : checks.accepted}</p>
  <div class="table-wrap"><table class="tasks"><caption>${checks.tasksCaption}</caption>
  <thead><tr><th scope="col">${checks.task}</th><th scope="col">${checks.assignedBy}</th></tr></thead>
  <tbody>${checks.tasks.map(([t, by]) => `<tr><td>${t}</td><td>${by}</td></tr>`).join('')}</tbody></table></div>
  <h2>${checks.todayTitle}</h2><ol class="today">${checks.today.map(t => `<li>${t}</li>`).join('')}</ol>
  <div class="actions">${button('Begin →', 'next', true)}</div>`;
}

// ---- The record check, twice: Candidate 0291's record, then the player's own ----------------------------------
function checkButtons() {
  return `<p class="caption">${recordCheck.basisNote}</p>
  <div class="actions">${button(recordCheck.confirm, 'check', true, false, 'data-confirmed="true"')}${button(recordCheck.decline, 'check', false, false, 'data-confirmed="false"')}</div>`;
}
const checkOutcome = (e: { at: number; confirmed: boolean }, self: boolean) =>
  `<p class="notice" id="checked" tabindex="-1"><strong>${e.confirmed ? (self ? recordCheck.selfConfirmed : recordCheck.confirmed)(hhmm(e.at)) : recordCheck.notConfirmed(hhmm(e.at))}</strong></p>`;

function recordPage(s: State) {
  const done = recordChecked(s);
  return `${noticeSlot(s)}${eyebrow('Task 1 of 2')}<h1 tabindex="-1">${recordCheck.title('0291')}</h1>
  <p class="intro">${recordCheck.assigned} ${recordCheck.intro}</p>
  <article class="coord open check-record" aria-labelledby="check-title"><div class="coord-head">${portrait(ellery, { size: 'md', out: true })}
    <span class="coord-name"><strong id="check-title">Candidate 0291 · ${ellery}</strong></span></div>
    <div class="coord-body">${fields([...recordCheck.ellery, [recordCheck.elleryContact, list(recordCheck.elleryLines)]])}</div></article>
  ${done ? `${checkOutcome(done, false)}<div class="actions">${button('Continue →', 'next', true)}</div>` : checkButtons()}`;
}

// ---- 2. The sharp move, then the voicemail ---------------------------------------------------------------------
function callPage(s: State, now: number) {
  const at = voicemailAt(s), move = sharpMove(s);
  const card = sharpThisAttempt(s) && move ? departureCard(move.from, move.to, at !== null).replace('data-action="continue-departure"', 'data-action="voicemail"') : '';
  if (at === null) return `${noticeSlot(s)}${eyebrow(voicemail.eyebrow)}<h1 tabindex="-1" class="visually-hidden">${voicemail.eyebrow}</h1>${card}`;
  return `${noticeSlot(s)}${eyebrow(voicemail.eyebrow)}<h1 tabindex="-1" class="visually-hidden">${voicemail.eyebrow}</h1>${card}
  <section class="call" id="call" tabindex="-1" aria-labelledby="call-title"><div class="call-head">${portrait(ellery, { size: 'md', out: true })}
    <span><strong id="call-title">${voicemail.missed}</strong><span class="caption">${clock(at, now)} · ${voicemail.length}</span></span></div>
    <figure class="voicemail"><figcaption class="visually-hidden">${voicemail.player}</figcaption>
    <audio controls preload="none" src="${soundUrl('voicemail-mix')}" aria-label="${voicemail.player}"></audio></figure>
    <section class="transcript" aria-labelledby="transcript-title"><h2 id="transcript-title">${voicemail.transcript}</h2>
    <dl>${voicemail.lines.map(([who, text]) => `<dt>${who}</dt><dd${who === ellery ? ' class="words"' : ''}>${text}</dd>`).join('')}</dl></section></section>
  <div class="actions">${button('Continue →', 'next', true)}</div>`;
}

// ---- 3. Intake 16 · Item 09 --------------------------------------------------------------------------------
function itemPage(s: State) {
  const saved = itemSaved(s);
  const options = intake16.options.map((o, i) => `<label class="option"><input type="radio" name="setting" value="${i}" ${(saved ? saved.value : s.draft) === i ? 'checked' : ''} ${saved ? 'disabled' : ''}/><span>${o}</span></label>`).join('');
  const outcome = saved ? `<p class="notice" id="saved" tabindex="-1"><strong>${saved.value === null ? intake16.blank(hhmm(saved.at)) : intake16.set(hhmm(saved.at), intake16.options[saved.value].replace(' by the applicant', ''))}</strong>${saved.value === null ? ` ${intake16.blankRecorded}` : ''}</p>
    <div class="actions">${button('Continue →', 'next', true)}</div>` : `<div class="actions">${button(intake16.save, 'save-item', true)}</div>`;
  return `${noticeSlot(s)}${eyebrow('Task 2 of 2')}<h1 tabindex="-1">${intake16.title}</h1>
  <p class="intro">${intake16.assigned} <q class="words">${intake16.request}</q></p>
  <p>${intake16.intro}</p>
  ${fields(intake16.fields)}
  <fieldset><legend>${intake16.legend} <span class="muted">${intake16.optional}</span></legend><div class="options">${options}</div></fieldset>
  ${outcome}`;
}

// ---- 4. The player's own record (the sting) ---------------------------------------------------------------
function contactLines(s: State) {
  const l = recordCheck.selfLines, at = voicemailAt(s);
  return [l.comment, l.annotation, ...(elleryViewed(s) ? [l.record] : []), ...(releasedSeen(s) ? [l.released] : []),
    ...(at !== null ? [l.voicemail(hhmm(at), listened(s))] : []), ...(itemSaved(s)?.value === null ? [l.blank] : [])];
}
function finalBlock(s: State, now: number) {
  const dep = departureAt(s, now);
  return `<section class="cliffhanger final" id="cliffhanger" tabindex="-1" aria-labelledby="final-title"><h2 id="final-title">${stage4End.final}</h2>
  ${now >= dep ? `<p>${stage4End.held(clock(dep, now))}</p>` : ''}</section>
  <p class="build-end">${stage4End.buildEnd}</p>
  <p class="restart"><button type="button" class="link" data-action="replay">${stage4End.replay}</button></p>${restartLink()}`;
}
function endPage(s: State, now: number) {
  const review = reviewAt(s)!, done = selfChecked(s), ellerysCheck = recordChecked(s);
  const [label, before] = recordCheck.reservation[declined(s) ? 'declined' : 'accepted'];
  const basis = ellerysCheck?.confirmed ? recordCheck.basisConfirmed(hhmm(ellerysCheck.at)) : recordCheck.basisVoicemail(hhmm(voicemailAt(s) ?? review));
  const move = stageMove(s, 4), noted = !move || departureNoted(s, 4);
  return `${eyebrow('Review')}<h1 tabindex="-1">${recordCheck.title(candidateId)}</h1>
  <p class="intro">${recordCheck.assigned}</p>
  <article class="coord open check-record" aria-labelledby="self-title"><div class="coord-head">${portrait('Candidate 0418', { size: 'md' })}
    <span class="coord-name"><strong id="self-title">Candidate ${recordCheck.candidate(escape(s.name))}</strong></span></div>
    <div class="coord-body"><dl ${strikeAttrs(`res-${review}`, s.played, 'fields reservation')}>
      <dt>${label}</dt><dd><del>${before}</del><span class="visually-hidden"> (removed)</span> <strong class="recorded-value">${recordCheck.underReview}</strong></dd>
      <dt>${recordCheck.selfContact}</dt><dd>${list(contactLines(s))}</dd>
      <dt>${recordCheck.basis}</dt><dd>${basis}</dd></dl></div></article>
  ${done ? `${checkOutcome(done, true)}<p class="caption">${recordedAsApplied}</p>${move ? departureCard(move.from, move.to, noted) : ''}${noted ? finalBlock(s, now) : ''}` : checkButtons()}`;
}

// ---- Stage -----------------------------------------------------------------------------------------------
export const stage4: Stage = {
  screens: stage4Screens,
  page(s, now) {
    switch (s.screen) {
      case 's4-record': return recordPage(s);
      case 's4-call': return callPage(s, now);
      case 's4-item': return itemPage(s);
      case 's4-end': return endPage(s, now);
      default: return briefPage(s, now);
    }
  },
  activity,
  sidebar(s) {
    const current = ({ 's4-brief': 0, 's4-record': 1, 's4-call': 1, 's4-item': 2, 's4-end': 3 } as Record<string, number>)[s.screen] ?? 0;
    const done = (recordChecked(s) ? 1 : 0) + (itemSaved(s) ? 1 : 0);
    return { title: 'Assignment 4', steps: ['Briefing', 'Record check', 'Intake 16', 'Review'], current, progress: current >= 1 ? { label: 'Tasks', done, total: 2 } : null, feedTitle: coordinatorLog };
  },
  click(action, el, ctx: Context) {
    switch (action) {
      case 'check': ctx.send({ type: 'check', now: ctx.now(), confirmed: el.dataset.confirmed === 'true' }); document.querySelector<HTMLElement>('#checked')?.focus(); return true;
      case 'voicemail': ctx.send({ type: 'voicemail', now: ctx.now() }); document.querySelector<HTMLElement>('#call')?.focus(); return true;
      case 'save-item': ctx.send({ type: 'save-item', now: ctx.now() }); document.querySelector<HTMLElement>('#saved')?.focus(); return true;
      case 'continue-departure': ctx.send({ type: 'continue-departure', now: ctx.now() }); document.querySelector<HTMLElement>('#cliffhanger')?.focus(); return true;
      case 'replay': ctx.send({ type: 'replay', now: ctx.now() }); scrollTo(0, 0); return true;
      default: return false;
    }
  },
  afterRender(ctx) {
    // Pressing Play is recorded once per attempt. The voicemail is the player's own choice: it plays whatever the game-sound setting.
    const audio = document.querySelector<HTMLAudioElement>('.voicemail audio');
    audio?.addEventListener('play', () => { if (!listened(ctx.state())) ctx.send({ type: 'listened', now: ctx.now() }, false); });
  },
};
