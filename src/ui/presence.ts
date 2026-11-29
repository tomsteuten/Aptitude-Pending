// Presence: how many coordinators are online, who is viewing, and Coordinator 0347's pointer when it moves a card.
import { ui, watcher } from '../content';
import { onlineCount, type State } from '../state';
import { reducedMotion } from './motion';

export const onlineLine = (s: State) => `<p class="online" id="online"><span class="online-dot" aria-hidden="true"></span>${ui.online(onlineCount(s))}</p>`;
/** A Google-Docs-style chip. Shown only while 0347 is online. */
export const viewing = (s: State, what: 'record' | 'board' | 'allocation') => onlineCount(s) < 2 ? ''
  : `<span class="viewing"><span class="avatar" aria-hidden="true">${watcher.slice(2)}</span><span>${ui.viewing(what)}</span></span>`;

const pointerSvg = '<svg viewBox="0 0 16 20" width="16" height="20" aria-hidden="true" focusable="false"><path d="M1 1v15.5l4.2-4 2.9 6.4 2.7-1.2-2.9-6.3H14Z" fill="currentColor" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';

/** 0347's labelled pointer carries a copy of the card from `from` (where it was) to `to` (where it is now).
 * Purely visual: the move has already been recorded and announced. Reduced motion: the card simply appears, highlighted. */
export function animateMove(from: DOMRect | null, to: HTMLElement | null, done: () => void) {
  if (!to) { done(); return; }
  if (reducedMotion() || !from) { done(); return; }
  const end = to.getBoundingClientRect();
  const ghost = document.createElement('div');
  ghost.className = 'ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.innerHTML = `<div class="ghost-card">${to.innerHTML}</div><span class="ghost-pointer">${pointerSvg}<span class="ghost-label">${ui.pointer}</span></span>`;
  Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${end.width}px` });
  document.body.append(ghost);
  to.style.visibility = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => { ghost.style.transform = `translate(${end.left - from.left}px, ${end.top - from.top}px)`; }));
  window.setTimeout(() => { ghost.remove(); to.style.visibility = ''; done(); }, 1100);
}
