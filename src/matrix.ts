// The pattern items' tiles, drawn as inline SVG from simple rules (restored from prototype 28, commit 91c4860).
// Every tile has a text description, so the items can be solved without seeing them.

export type Tile =
  /** A square with a dot in one corner: 0 top left, 1 top right, 2 bottom right, 3 bottom left (clockwise). */
  | { kind: 'square'; corner: number }
  /** Head-and-shoulders figures. `struck`: the last one is outlined, with a line drawn through it. */
  | { kind: 'people'; count: number; struck?: boolean };
export type Grid = (Tile | null)[][];

const corners = ['top left', 'top right', 'bottom right', 'bottom left'];
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function describe(t: Tile): string {
  switch (t.kind) {
    case 'square': return `Square, dot ${corners[t.corner % 4]}`;
    case 'people': return `${plural(t.count, 'figure')}${t.struck ? ', one struck through' : ''}`;
  }
}

const escapeText = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const figure = (cx: number, cy: number, s: number, filled: boolean, cls = '') =>
  `<g ${cls ? `class="${cls}" ` : ''}${filled ? 'fill="currentColor"' : 'fill="none"'} stroke="${filled ? 'none' : 'currentColor'}" stroke-width="2"><circle cx="${cx}" cy="${cy - 7 * s}" r="${5 * s}"/><path d="M${cx - 10 * s} ${cy + 12 * s}Q${cx} ${cy - 4 * s} ${cx + 10 * s} ${cy + 12 * s}Z"/></g>`;

function body(t: Tile): string {
  switch (t.kind) {
    case 'square': {
      // The dot sits in the top-left corner; the square turns a quarter clockwise for each corner after it.
      return `<g transform="rotate(${(t.corner % 4) * 90} 50 50)"><rect x="27" y="27" width="46" height="46" fill="none" stroke="currentColor" stroke-width="4"/>
        <circle cx="36" cy="36" r="6" fill="currentColor"/></g>`;
    }
    case 'people': {
      const rows = t.count <= 3 ? 1 : 2;
      const perRow = Math.ceil(t.count / rows);
      const s = t.count <= 3 ? 1.1 : 0.85;
      const out: string[] = [];
      for (let i = 0; i < t.count; i++) {
        const row = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, t.count - row * perRow);
        const cx = 50 + (col - (inRow - 1) / 2) * 26, cy = rows === 1 ? 52 : 34 + row * 34;
        const last = i === t.count - 1;
        if (!(t.struck && last)) { out.push(figure(cx, cy, s, true)); continue; }
        // The strike: the figure becomes outlined and a ruler-straight line is drawn through it, by CSS (static under reduced motion).
        out.push(figure(cx, cy, s, true, 'fig-was'), figure(cx, cy, s, false, 'fig-out'));
        out.push(`<line class="fig-strike" x1="${cx - 13 * s}" y1="${cy + 9 * s}" x2="${cx + 13 * s}" y2="${cy - 13 * s}" pathLength="1" stroke-width="2.5" stroke-linecap="round"/>`);
      }
      return out.join('');
    }
  }
}

/** A tile as SVG. Decorative: its label is given beside it. */
export function tileSvg(t: Tile, cls = 'tile'): string {
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${body(t)}</svg>`;
}

export function gridDescription(grid: Grid): string {
  return grid.map((row, r) => `Row ${r + 1}: ${row.map(c => c ? describe(c) : 'blank').join('; ')}`).join('. ') + '.';
}

export function matrixFigure(grid: Grid): string {
  return `<figure class="matrix" role="img" aria-label="${escapeText(gridDescription(grid))}">${grid.flatMap(row => row.map(c =>
    c ? `<div class="cell">${tileSvg(c)}</div>` : '<div class="cell missing" aria-hidden="true">?</div>')).join('')}</figure>`;
}

export const optionLetter = (i: number) => String.fromCharCode(65 + i);
/** Answer tiles as radio buttons named "Option A: description". */
export function tileOptions(legend: string, options: Tile[]): string {
  return `<fieldset class="field" id="answer-field"><legend>${legend}</legend><div class="options tiles">${options.map((t, i) => {
    const letter = optionLetter(i);
    return `<label class="option tile-option"><input type="radio" name="answer" value="${i}"/><span class="option-letter" aria-hidden="true">${letter}</span>${tileSvg(t)}<span class="visually-hidden">Option ${letter}: ${escapeText(describe(t))}</span></label>`;
  }).join('')}</div></fieldset>`;
}
