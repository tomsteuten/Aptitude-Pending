// The header's departure board: "Intake 15 · Departs 22:55". When the time moves earlier while the player watches,
// each changed character flips over (split-flap) and the board is highlighted. Reduced motion: highlight only.
import { ui } from '../content';
import { escape } from '../ui';
import { reducedMotion } from './motion';

export type BoardText = { verb: string; time: string; held: boolean };
let shown: string | null = null;

export function departureBoard(b: BoardText) {
  const full = `Intake 15 · ${b.verb} ${b.time}${b.held ? ` · ${ui.held}` : ''}`;
  return `<p class="dep-board" id="dep-board" data-time="${escape(b.time)}" data-key="${escape(full)}"><span class="visually-hidden">${escape(full)}</span>
  <span aria-hidden="true" class="dep-visual"><span class="dep-label">Intake 15 · ${b.verb}</span>
  <span class="flaps">${[...b.time].map(c => `<span class="flap${/\d/.test(c) ? '' : ' sep'}">${escape(c)}</span>`).join('')}</span>${b.held ? `<span class="dep-held">${ui.held}</span>` : ''}</span></p>`;
}

/** After the board is (re)drawn: flip the characters that changed since it was last shown. */
export function syncDeparture() {
  const el = document.querySelector<HTMLElement>('#dep-board');
  if (!el) return;
  const now = el.dataset.time ?? '';
  const before = shown;
  shown = now;
  if (before === null || before === now) return;
  el.classList.remove('changed'); void el.offsetWidth; el.classList.add('changed');
  window.setTimeout(() => el.classList.remove('changed'), 2400);
  if (reducedMotion()) return;
  const flaps = [...el.querySelectorAll<HTMLElement>('.flap')];
  let k = 0;
  flaps.forEach((f, i) => { if (before.length !== now.length || before[i] !== now[i]) { f.style.setProperty('--k', String(k++)); f.classList.add('flip'); } });
}
