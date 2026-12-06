// The header's middle: the posting's closing time until the assessment, then Intake 15's departure, labelled in words
// so it never reads as the current time. A move is shown as a change: the old time struck through, then the new one
// fading in, for about 90 seconds. It plays once, when the move happens while the player watches. See docs/ui.md.
import { header } from '../content';
import { escape } from '../ui';

export type DepartureText =
  | { kind: 'closing'; time: string }
  | { kind: 'departs'; time: string; from: string | null; urgent: boolean }
  | { kind: 'departed'; time: string }
  | { kind: 'did-not' };
let shown: string | null = null;

const coach = '<svg class="dep-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><path d="M4 3h12a2 2 0 0 1 2 2v9a1 1 0 0 1-1 1h-1v1.5a1 1 0 0 1-2 0V15H6v1.5a1 1 0 0 1-2 0V15H3a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2Zm0 2v4h12V5Zm1 6.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm10 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z" fill="currentColor"/></svg>';
const clockIcon = '<svg class="dep-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 6v4.4l2.8 1.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

export const departureKey = (d: DepartureText) => JSON.stringify(d);

export function departurePill(d: DepartureText) {
  const key = escape(departureKey(d));
  if (d.kind === 'closing') return `<p class="dep" id="dep-board" data-key="${key}">${clockIcon}<span class="dep-long">${escape(header.closes(d.time))}</span><span class="dep-short">${escape(header.closesShort(d.time))}</span></p>`;
  if (d.kind === 'did-not') return `<p class="dep" id="dep-board" data-key="${key}">${coach}<strong class="dep-time">${header.didNotDepart}</strong></p>`;
  if (d.kind === 'departed') return `<p class="dep" id="dep-board" data-key="${key}"><span class="visually-hidden">${header.departed} ${escape(d.time)}.</span><span class="dep-visual" aria-hidden="true">${coach}<span class="dep-long">${header.departed}</span><span class="dep-short">${header.departedShort}</span><strong class="dep-time">${escape(d.time)}</strong></span></p>`;
  const from = d.from ? `<del class="dep-from">${escape(d.from)}</del>` : '';
  return `<p class="dep${d.from ? ' moved' : ''}${d.urgent ? ' urgent' : ''}" id="dep-board" data-key="${key}"><span class="visually-hidden">${escape(header.spoken(d.time, d.from))}</span>
  <span class="dep-visual" aria-hidden="true">${coach}<span class="dep-long">${header.departs}</span><span class="dep-short">${header.departsShort}</span>${from}<strong class="dep-time">${escape(d.time)}</strong>${d.from ? `<span class="dep-note dep-long">· ${header.broughtForward}</span>` : ''}</span></p>`;
}

/** After the pill is (re)drawn: if it changed while on screen (a move, or the switch from the closing time), play the change once. */
export function syncDeparture() {
  const el = document.querySelector<HTMLElement>('#dep-board');
  if (!el) return;
  const key = el.dataset.key ?? '';
  const before = shown;
  shown = key;
  if (before === null || before === key) return;
  const was = JSON.parse(before) as DepartureText, now = JSON.parse(key) as DepartureText;
  const moved = now.kind === 'departs' && !!now.from && (was.kind !== 'departs' || was.time !== now.time);
  const switched = was.kind === 'closing' && now.kind === 'departs';
  if (!moved && !switched) return;
  el.classList.remove('playing', 'switching'); void el.offsetWidth; el.classList.add(moved ? 'playing' : 'switching');
}
