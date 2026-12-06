// Stage 3 — Departure: the turn (0347's voice note and record), the decision against the real clock, the coach leaving.
// Wording in docs/stage-3.md.
import { turn, departure, departed, people, threshold, status } from '../content';
import { find, answer, mySeat, personBoards, seatState, count, exclusions, finalOptions, giftChoices, departureAt, departedAt, ending, type Choice, type Event, type State } from '../state';
import { hhmm, clock, num, button, receipt, viewingChip, photoView } from '../ui';
import { contact, nameOf, moveNotice } from './shared';
import { morningPage } from './epilogue';
import type { Stage } from './types';

const minute = 60_000;

function activity(e: Event, s: State): string[] | null {
  switch (e.type) {
    case 'turn': return [];
    case 'record': return [turn.log.opened, turn.log.viewing];
    case 'boarding': return [`<strong>${turn.boarding}</strong>`];
    case 'final': {
      const t = hhmm(departedAt(s));
      if (e.choice === 'revoke') return [`<strong>${departure.log.revoked}</strong>`, `<strong>${departure.log.withdrawn(exclusions(s).length)}</strong>`, `<strong>${departure.log.didNot}</strong>`];
      return [...(e.to ? [`<strong>${departure.log.given(nameOf(e.to))}</strong>`] : []), `<strong>${departure.log.confirmed}</strong>`, `<strong>${departure.log.departed(t)}</strong>`];
    }
    case 'left': return [`<strong>${departure.log.left(hhmm(e.time))}</strong>`];
    default: return null;
  }
}

function turnPage(s: State) {
  const t = find(s, 'turn')!, rec = find(s, 'record');
  return `<div class="eyebrow">${turn.eyebrow}</div><h1 tabindex="-1">${turn.title}</h1>
  <section class="card voice"><p class="eyebrow">${turn.note(hhmm(t.at - 4 * minute))}</p>
    <audio controls preload="none" src="${import.meta.env.BASE_URL}sound/voice-0347.mp3"></audio>
    <p class="caption">Plays at your device's volume, even with game sound off.</p>
    <p><strong>Transcript:</strong> <span class="words">${turn.transcript}</span></p><p class="caption">${turn.after}</p></section>
  ${rec ? `<section class="card record" id="record" tabindex="-1" aria-labelledby="record-title"><h2 id="record-title">${turn.recordTitle}</h2>
    <div class="person-row"><span class="portrait md no-photo" aria-hidden="true"></span><div class="person-text"><span class="who">${turn.name}</span><span class="line">${turn.noPhoto}</span><span class="tag">${turn.where}</span></div></div>
    ${receipt([...turn.record(hhmm(rec.at - 2 * minute)), [turn.also, `<mark>${turn.alsoValue}</mark>`]])}
    <div class="record-meta">${viewingChip(turn.viewing)}</div></section>
    <p class="notice"><strong>${turn.boarding}</strong></p>
    <div class="actions">${button(turn.go, 'next', true)}</div>`
    : `<div class="actions">${button(turn.open, 'record', true)}</div>`}`;
}

/** "M. Haddad (2 times), R. Ellery" */
export function signedNames(s: State) {
  const c = new Map<string, number>();
  for (const x of exclusions(s)) c.set(nameOf(x.id), (c.get(nameOf(x.id)) ?? 0) + 1);
  return c.size ? [...c].map(([n, k]) => departure.times(n, k)).join(', ') : departure.none;
}

function consequence(s: State, c: Choice) {
  const p = contact(s), boards = personBoards(s), n = num(count(s) + 1);
  switch (c) {
    case 'board': return `${departure.adds(n)} ${boards ? departure.boardWith(p) : departure.boardAlone(p)}`;
    case 'give': return `${departure.adds(n)} ${boards ? departure.giveWith(p) : departure.giveReleased(p)}`;
    case 'stay': return `${departure.adds(n)} ${boards ? departure.stayWith(p) : departure.stayReleased(p)}`;
    default: return departure.revoke(signedNames(s), p, num(count(s) - exclusions(s).length));
  }
}

function departurePage(s: State, now: number) {
  const b = find(s, 'boarding')!;
  const ms = answer(s, 2)?.ms ?? 0;
  const sec = Math.max(1, Math.round(ms / 1000));
  const n = count(s);
  return `${moveNotice(s, b.at)}<div class="eyebrow">${departure.eyebrow}</div><h1 tabindex="-1">${departure.title}</h1>
  ${photoView('coach', departure.coach, 'coach')}
  <p>${departure.took(sec, clock(departureAt(s), now))}</p>
  <section class="card summary" aria-label="Summary">${receipt([
    [departure.you, mySeat(s) ? departure.youSeat : departure.youNone],
    [contact(s), `<span class="${seatState(s) ? 'alert-text' : ''}">${departure.seat(status.seatStates[seatState(s)])}</span>`],
    [departure.precedents, departure.precedentsValue(`<span class="count">${num(n)}</span>`, n >= threshold)],
    [departure.signed, signedNames(s)],
  ])}
    <p>${departure.style[answer(s, 4)?.value ?? 0]}</p>
    <p class="we"><strong>${departure.we}</strong></p></section>
  <fieldset class="field decision" id="decision-field"><legend>${departure.legend}</legend><div class="options">${finalOptions(s).map(c => `<label class="option${c === 'revoke' ? ' danger' : ''}"><input type="radio" name="decision" value="${c}"/><span><strong>${departure.options[c]}</strong><br><span class="caption">${consequence(s, c)}</span></span></label>`).join('')}</div></fieldset>
  <div class="field" id="gift-field" hidden><label class="field-label" for="gift">${departure.giveTo}</label><select id="gift" class="text">${giftChoices(s).map(id => `<option value="${id}">${people[id].name}</option>`).join('')}</select></div>
  <p class="error" id="decision-error" hidden>${departure.choose}</p>
  <div class="actions">${button(departure.submit, 'final', true, 'id="submit-final"')}</div>`;
}

function departedPage(s: State) {
  const revoked = ending(s) === 'revoked';
  return `<div class="eyebrow">${departed.eyebrow}</div><h1 tabindex="-1">${revoked ? departed.didNotTitle : departed.title(hhmm(departedAt(s)))}</h1>
  ${photoView('coach', revoked ? departed.didNotLine : departed.line, revoked ? 'coach' : 'coach leaving')}
  <div class="actions">${button(departed.continue, 'next', true)}</div>`;
}

export const stage3: Stage = {
  screens: ['turn', 'departure', 'departed', 'morning'],
  page(s, now) {
    switch (s.screen) {
      case 'departure': return departurePage(s, now);
      case 'departed': return departedPage(s);
      case 'morning': return morningPage(s);
      default: return turnPage(s);
    }
  },
  activity,
  step(s) { return { stage: 3, current: s.screen === 'turn' ? 0 : s.screen === 'morning' ? 2 : 1 }; },
  click(action, _el, ctx) {
    const now = ctx.now();
    if (action === 'record') { ctx.send({ type: 'record', now }, '#record'); return true; }
    if (action === 'final') {
      const v = document.querySelector<HTMLInputElement>('input[name="decision"]:checked')?.value as Choice | undefined;
      if (!v) { const e = document.querySelector<HTMLElement>('#decision-error'); if (e) e.hidden = false; document.querySelector<HTMLInputElement>('input[name="decision"]')?.focus(); return true; }
      const to = v === 'give' ? (document.querySelector<HTMLSelectElement>('#gift')?.value ?? null) as never : null;
      ctx.send({ type: 'final', choice: v, to, now });
      return true;
    }
    return false;
  },
};
