// The sting's strikethrough: once the element is on screen, a pause, a ruler-straight line across the old value,
// then the recorded value fades in. It plays once per sting; afterwards (and under reduced motion) it is shown finished.
import { reducedMotion } from './motion';

export const pauseMs = 500, drawMs = 500;
/** Attributes for a strike group: finished already if played. */
export const strikeAttrs = (id: string, played: string[], cls = '') => `data-strike="${id}" class="${cls ? `${cls} ` : ''}strike${played.includes(id) ? ' striking strike-done instant' : ''}"`;

let observer: IntersectionObserver | null = null;
const timers = new Set<number>();
function finish(el: HTMLElement, instant: boolean) { el.classList.add('striking', 'strike-done'); if (instant) el.classList.add('instant'); }

/** Start every unplayed strike group under `root`. `onPlayed` records it. */
export function playStrikes(root: ParentNode, played: string[], onPlayed: (id: string) => void) {
  const pending = [...root.querySelectorAll<HTMLElement>('[data-strike]:not(.strike-done):not(.strike-waiting)')];
  if (!pending.length) return;
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    pending.forEach(el => { finish(el, true); if (!played.includes(el.dataset.strike!)) onPlayed(el.dataset.strike!); });
    return;
  }
  observer ??= new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target as HTMLElement;
    observer!.unobserve(el);
    const later = (ms: number, fn: () => void) => { const t = window.setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    later(pauseMs, () => {
      el.classList.add('striking');
      later(drawMs, () => { el.classList.add('strike-done'); if (el.isConnected) onPlayed(el.dataset.strike!); });
    });
  }), { threshold: 0, rootMargin: '0px 0px -15% 0px' });
  pending.forEach(el => { el.classList.add('strike-waiting'); observer!.observe(el); });
}
/** Forget strikes on a page that has been replaced. */
export function resetStrikes() { observer?.disconnect(); observer = null; timers.forEach(t => clearTimeout(t)); timers.clear(); }
