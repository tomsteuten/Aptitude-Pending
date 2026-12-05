// The header's departure pill: "Intake 15 coach departs 22:55", labelled in words so it never reads as the current time.
// A move is shown as a change: the old time struck through, then the new one fading in, until the next stage begins.
// It plays once, when the move happens while the player watches; a reload shows the finished state. See docs/ui.md#departure.
import { deadline } from '../content';
import { escape } from '../ui';

export type DepartureText = { time: string; from: string | null; held: boolean; departed: boolean; boarding?: boolean; status?: string };
let shown: string | null = null;

const coach = '<svg class="dep-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><path d="M4 3h12a2 2 0 0 1 2 2v9a1 1 0 0 1-1 1h-1v1.5a1 1 0 0 1-2 0V15H6v1.5a1 1 0 0 1-2 0V15H3a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2Zm0 2v4h12V5Zm1 6.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm10 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z" fill="currentColor"/></svg>';

export function departurePill(d: DepartureText) {
  // After the player confirmed the final allocation (phase 14): boarding, with no time to strike or hold.
  if (d.status) return `<p class="dep" id="dep-board" data-key="${escape(d.status)}">${coach}<strong class="dep-time">${escape(d.status)}</strong></p>`;
  if (d.boarding) return `<p class="dep boarding" id="dep-board" data-key="boarding"><span class="visually-hidden">${deadline.boarding}.</span>
  <span class="dep-visual" aria-hidden="true">${coach}<span class="dep-long">${deadline.boarding}</span><span class="dep-short">${deadline.boardingShort}</span></span></p>`;
  const spoken = d.departed ? `${deadline.departed} ${d.time}.` : deadline.spoken(d.time, d.from, d.held);
  const key = `${d.departed}|${d.time}|${d.from ?? ''}|${d.held}`;
  const label = d.departed
    ? `<span class="dep-long">${deadline.departed}</span><span class="dep-short">${deadline.departedShort}</span>`
    : `<span class="dep-long">${deadline.departs}</span><span class="dep-short">${deadline.departsShort}</span>`;
  const from = d.from && !d.departed ? `<del class="dep-from">${escape(d.from)}</del>` : '';
  const note = d.departed ? '' : d.held
    ? `<span class="dep-held"><span class="dep-long">· ${deadline.held}</span><span class="dep-short">· ${deadline.heldShort}</span></span>`
    : d.from ? `<span class="dep-note dep-long">· ${deadline.broughtForward}</span>` : '';
  return `<p class="dep${d.from && !d.departed ? ' moved' : ''}${d.held && !d.departed ? ' held' : ''}" id="dep-board" data-key="${escape(key)}"><span class="visually-hidden">${escape(spoken)}</span>
  <span class="dep-visual" aria-hidden="true">${coach}${label}${from}<strong class="dep-time">${escape(d.time)}</strong>${note}</span></p>`;
}

/** After the pill is (re)drawn: if the departure moved while it was on screen, play the change once. */
export function syncDeparture() {
  const el = document.querySelector<HTMLElement>('#dep-board');
  if (!el) return;
  const key = el.dataset.key ?? '';
  const before = shown;
  shown = key;
  if (before === null || before === key || (!el.classList.contains('moved') && !key.startsWith('true|'))) return;
  el.classList.remove('playing'); void el.offsetWidth; el.classList.add('playing');
}
