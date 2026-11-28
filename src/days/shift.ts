// The day framework's "Next shift" panel: the next day opens at 09:00 local time, or early on request.
import { nextShift } from '../content';
import { dayOneEndedAt, onDay2, unlockAt, type State } from '../state';
import { button, shortDate } from '../ui';
import type { Context } from './types';

/** Playtest switch (`?t=day2`): the next day is open straight away. */
let forced = false;
export const forceUnlock = (v: boolean) => { forced = v; };
export const isForced = () => forced;

export function shiftUnlocked(s: State, now: number): boolean {
  const end = dayOneEndedAt(s);
  return end !== null && (forced || now >= unlockAt(end));
}

export function shiftPanel(s: State, now: number): string {
  const end = dayOneEndedAt(s);
  if (end === null || onDay2(s)) return '';
  const open = shiftUnlocked(s, now);
  return `<section class="shift" id="shift" aria-labelledby="shift-title"><h2 id="shift-title">${nextShift.title}</h2>
  <p><strong>${nextShift.what}</strong><br/>${nextShift.starts(shortDate(unlockAt(end)))}</p>
  <div class="actions">${open ? button(nextShift.begin, 'begin', true) : button(nextShift.early, 'early-shift', true)}</div></section>`;
}

/** Redraw the panel at 09:00 if the page is left open. */
let timer = 0;
export function watchUnlock(ctx: Context) {
  clearTimeout(timer);
  const s = ctx.state(), end = dayOneEndedAt(s);
  if (end === null || onDay2(s) || shiftUnlocked(s, ctx.now())) return;
  const wait = unlockAt(end) - ctx.now();
  if (wait > 2 ** 31 - 1) return;
  timer = window.setTimeout(() => {
    const panel = document.querySelector('#shift');
    if (panel) panel.outerHTML = shiftPanel(ctx.state(), ctx.now());
  }, wait + 50);
}
