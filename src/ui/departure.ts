// The header's departure pill: "Intake 15 coach departs 22:55", labelled in words so it never reads as the current time.
// A move is shown as a change: the old time struck through, then the new one fading in, until the next stage begins.
// It plays once, when the move happens while the player watches; a reload shows the finished state. See docs/ui.md#departure.
import { deadline, finale } from '../content';
import { escape } from '../ui';

/** `closing`: before Item 03 the pill shows the posting's closing time, not the coach. `renamed`: Item 03 is on screen and the
 * pill has just become the departure, the old closing wording struck through (`time` is the same 23:59 in both). */
export type DepartureText = { time: string; from: string | null; held: boolean; departed: boolean; closing?: 'open' | 'closed'; renamed?: 'open' | 'closed'; next?: boolean };
let shown: string | null = null;

const coach = '<svg class="dep-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><path d="M4 3h12a2 2 0 0 1 2 2v9a1 1 0 0 1-1 1h-1v1.5a1 1 0 0 1-2 0V15H6v1.5a1 1 0 0 1-2 0V15H3a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2Zm0 2v4h12V5Zm1 6.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm10 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z" fill="currentColor"/></svg>';

const clockIcon = '<svg class="dep-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm-.9 2.2v4.4l3.2 1.9.9-1.5-2.4-1.4V6.2Z" fill="currentColor"/></svg>';
const closingPill = (d: DepartureText) => {
  const closed = d.closing === 'closed', c = deadline.closing;
  const key = `closing|${d.closing}|${d.time}`;
  return `<p class="dep closing" id="dep-board" data-key="${escape(key)}"><span class="visually-hidden">${escape(c.spoken(d.time, closed))}</span>
  <span class="dep-visual" aria-hidden="true">${clockIcon}<span class="dep-long">${closed ? c.closed : c.open}</span><span class="dep-short">${closed ? c.closedShort : c.openShort}</span><strong class="dep-time">${escape(d.time)}</strong><span class="dep-long">${c.yourTime}</span></span></p>`;
};

/** Phase 6b: from the end of the call, Intake 16's coach, with no time. */
const nextPill = () => `<p class="dep" id="dep-board" data-key="next"><span class="visually-hidden">${finale.next.spoken}</span>
  <span class="dep-visual" aria-hidden="true">${coach}<span class="dep-long">${finale.next.departs}</span><span class="dep-short">${finale.next.short}</span><strong class="dep-time">—</strong></span></p>`;

export function departurePill(d: DepartureText) {
  if (d.next) return nextPill();
  if (d.closing) return closingPill(d);
  const spoken = d.departed ? `${deadline.departed} ${d.time}.` : d.renamed ? deadline.closing.namedSpoken(d.time, d.time, d.renamed === 'closed') : deadline.spoken(d.time, d.from, d.held);
  const key = `${d.departed}|${d.time}|${d.from ?? ''}|${d.held}|${d.renamed ?? ''}`;
  const label = d.departed
    ? `<span class="dep-long">${deadline.departed}</span><span class="dep-short">${deadline.departedShort}</span>`
    : `<span class="dep-long">${deadline.departs}</span><span class="dep-short">${deadline.departsShort}</span>`;
  const from = d.from && !d.departed ? `<del class="dep-from">${escape(d.from)}</del>` : '';
  // Item 03 just named the coach: the old closing wording, struck through, then the departure.
  const c = deadline.closing, was = d.renamed === 'closed' ? [c.closed, c.closedShort] : [c.open, c.openShort];
  const renamed = d.renamed && !d.departed
    ? `<del class="dep-was"><span class="dep-long">${was[0]} ${escape(d.time)} ${c.yourTime}</span><span class="dep-short">${was[1]}</span></del>` : '';
  const note = d.departed ? '' : d.held
    ? `<span class="dep-held"><span class="dep-long">· ${deadline.held}</span><span class="dep-short">· ${deadline.heldShort}</span></span>`
    : d.from ? `<span class="dep-note dep-long">· ${deadline.broughtForward}</span>` : '';
  const time = `<strong class="dep-time">${escape(d.time)}</strong>`;
  const visual = renamed ? `${coach}${renamed}<span class="dep-now">${label}${time}</span>${note}` : `${coach}${label}${from}${time}${note}`;
  return `<p class="dep${(d.from || renamed) && !d.departed ? ' moved' : ''}${d.held && !d.departed ? ' held' : ''}" id="dep-board" data-key="${escape(key)}"><span class="visually-hidden">${escape(spoken)}</span>
  <span class="dep-visual" aria-hidden="true">${visual}</span></p>`;
}

/** After the pill is (re)drawn: if the departure moved while it was on screen, play the change once. */
export function syncDeparture() {
  const el = document.querySelector<HTMLElement>('#dep-board');
  if (!el) return;
  const key = el.dataset.key ?? '';
  const before = shown;
  shown = key;
  if (before === null || before === key || !el.classList.contains('moved')) return;
  el.classList.remove('playing'); void el.offsetWidth; el.classList.add('playing');
}
