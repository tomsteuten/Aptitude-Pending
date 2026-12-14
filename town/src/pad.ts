// A drawing pad for the signature and the drawn response: pointer strokes in a 1000 × 300 box, or a typed line instead.
import { padWidth, padHeight, maxStrokes, maxPoints, pointCount, strokePath } from '../../src/signature';

export interface Pad { strokes: number[][]; clear(): void; destroy(): void }

/** Attach a pad to an <svg> element. `onChange` runs after every stroke. */
export function attachPad(svg: SVGSVGElement, onChange: (strokes: number[][]) => void): Pad {
  const strokes: number[][] = [];
  let current: number[] | null = null;
  const pt = (e: PointerEvent): [number, number] => {
    const r = svg.getBoundingClientRect();
    return [Math.round(Math.max(0, Math.min(padWidth, (e.clientX - r.left) / r.width * padWidth))),
      Math.round(Math.max(0, Math.min(padHeight, (e.clientY - r.top) / r.height * padHeight)))];
  };
  const draw = () => {
    svg.querySelector('g.ink')!.innerHTML = strokes.map(s => `<path d="${strokePath(s)}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  };
  const down = (e: PointerEvent) => {
    if (strokes.length >= maxStrokes || pointCount(strokes) >= maxPoints) return;
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    current = [...pt(e)];
    strokes.push(current);
    draw();
  };
  const move = (e: PointerEvent) => {
    if (!current) return;
    if (pointCount(strokes) >= maxPoints) return;
    const [x, y] = pt(e), n = current.length;
    if (Math.abs(x - current[n - 2]) + Math.abs(y - current[n - 1]) < 6) return;
    current.push(x, y);
    draw();
  };
  const up = () => { if (current) { current = null; onChange(strokes); } };
  svg.addEventListener('pointerdown', down);
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  return {
    strokes,
    clear() { strokes.length = 0; draw(); onChange(strokes); },
    destroy() { svg.removeEventListener('pointerdown', down); svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); },
  };
}
export const padSvg = (label: string, id: string) =>
  `<svg class="pad" id="${id}" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="${label}"><line x1="40" x2="960" y1="240" y2="240" stroke="#c9d3cc" stroke-width="3"/><g class="ink"></g></svg>`;
