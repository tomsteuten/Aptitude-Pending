// Abstract-reasoning tiles drawn as inline SVG from simple rules. Every tile has a text description,
// so the items can be solved without seeing them.

export type Shade = 'solid' | 'mid' | 'hollow';
export type Tile =
  | { kind: 'square'; rot: number; reflect?: boolean; hollow?: boolean }
  | { kind: 'people'; count: number; outlined?: number }
  | { kind: 'card'; shade: Shade; dots: number; letter: string };
export type Grid = (Tile | null)[][];

const shadeName: Record<Shade, string> = { solid: 'Filled', mid: 'Half-filled', hollow: 'Outline-only' };
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function describe(t: Tile): string {
  switch (t.kind) {
    case 'square': return `Square rotated ${t.rot}°${t.reflect ? ', reflected' : ''}${t.hollow ? ', hollow marker' : ''}`;
    case 'people': return `${plural(t.count, 'figure')}${t.outlined ? `, ${t.outlined} outlined` : ''}`;
    // The letter is a mark on every card (phase 6d): last, so it does not read as an option label.
    case 'card': return `${shadeName[t.shade]} card, ${plural(t.dots, 'dot')}, marked ${t.letter}`;
  }
}

const escapeText = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const figure = (cx: number, cy: number, s: number, filled: boolean, fill = 'currentColor') =>
  `<g ${filled ? `fill="${fill}"` : 'fill="none"'} stroke="${filled ? 'none' : 'currentColor'}" stroke-width="2"><circle cx="${cx}" cy="${cy - 7 * s}" r="${5 * s}"/><path d="M${cx - 10 * s} ${cy + 12 * s}Q${cx} ${cy - 4 * s} ${cx + 10 * s} ${cy + 12 * s}Z"/></g>`;

function body(t: Tile): string {
  switch (t.kind) {
    case 'square': {
      const transform = `rotate(${t.rot} 50 50)${t.reflect ? ' translate(100 0) scale(-1 1)' : ''}`;
      return `<g transform="${transform}"><rect x="27" y="27" width="46" height="46" fill="none" stroke="currentColor" stroke-width="4"/>
        <circle cx="64" cy="36" r="6" ${t.hollow ? 'fill="none" stroke="currentColor" stroke-width="2.5"' : 'fill="currentColor"'}/></g>`;
    }
    case 'people': {
      const rows = t.count <= 3 ? 1 : 2;
      const perRow = Math.ceil(t.count / rows);
      const s = t.count <= 3 ? 1.1 : 0.85;
      const out: string[] = [];
      for (let i = 0; i < t.count; i++) {
        const row = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, t.count - row * perRow);
        const cx = 50 + (col - (inRow - 1) / 2) * 26, cy = rows === 1 ? 52 : 34 + row * 34;
        out.push(figure(cx, cy, s, i < t.count - (t.outlined ?? 0)));
      }
      return out.join('');
    }
    case 'card': {
      const fillOpacity = { solid: 0.85, mid: 0.3, hollow: 0 }[t.shade];
      const wide = t.letter.length > 1; // a two-digit candidate label, such as 47
      const dots = Array.from({ length: t.dots }, (_, i) => `<circle cx="${50 + (i - (t.dots - 1) / 2) * 12}" cy="80" r="3.6" fill="currentColor"/>`).join('');
      return `<rect x="14" y="8" width="72" height="84" rx="8" fill="currentColor" fill-opacity="${fillOpacity}" stroke="currentColor" stroke-width="3"/>
        ${figure(50, 46, 1.25, true, t.shade === 'solid' ? '#fff' : 'currentColor')}
        <rect x="20" y="13" width="${wide ? 24 : 17}" height="17" rx="3" fill="#fff" stroke="currentColor" stroke-width="1.5"/>
        <text x="${wide ? 32 : 28.5}" y="26" font-size="${wide ? 11 : 13}" font-family="Arial, sans-serif" font-weight="700" text-anchor="middle" fill="currentColor">${escapeText(t.letter)}</text>
        <rect x="24" y="72" width="52" height="16" rx="8" fill="#fff" fill-opacity="${t.shade === 'solid' ? 0.9 : 0}"/>${dots}`;
    }
  }
}

/** A tile as SVG. Decorative tiles are hidden from assistive technology (their label is given elsewhere). */
export function tileSvg(t: Tile, cls = 'tile'): string {
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${body(t)}</svg>`;
}

export function gridDescription(grid: Grid): string {
  return grid.map((row, r) => `Row ${r + 1}: ${row.map(c => c ? describe(c) : 'missing').join('; ')}`).join('. ') + '.';
}

/** A hand-drawn mark left on one cell: a pen circle around a figure, with a note beneath. */
export interface Annotation { row: number; col: number; note: string; description: string }
function annotationSvg(note: string): string {
  // A slightly uneven loop around the lower-right figure of a four-figure cell, and handwriting beneath it.
  return `<svg class="annotation" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <path d="M63 55 C75 54 79 63 78 71 C77 81 69 86 61 85 C51 84 47 76 48 68 C49 60 55 55 66 56.5" fill="none" stroke="#8a2f2a" stroke-width="2.2" stroke-linecap="round"/>
    <text x="50" y="97" text-anchor="middle" font-size="10" font-family="'Segoe Print','Bradley Hand','Comic Sans MS',cursive" fill="#8a2f2a" transform="rotate(-4 50 95)">${escapeText(note)}</text></svg>`;
}

export function matrixFigure(grid: Grid, annotation?: Annotation): string {
  const label = gridDescription(grid) + (annotation ? ` ${annotation.description}` : '');
  return `<figure class="matrix" role="img" aria-label="${escapeText(label)}">${grid.flatMap((row, r) => row.map((c, k) => {
    const mark = annotation && annotation.row === r && annotation.col === k ? annotationSvg(annotation.note) : '';
    return c ? `<div class="cell">${tileSvg(c)}${mark}</div>` : '<div class="cell missing" aria-hidden="true">?</div>';
  })).join('')}</figure>`;
}

/** Answer tiles as radio buttons named "Option A: description". */
export function tileOptions(options: Tile[], selected: number | undefined): string {
  return `<div class="options tiles">${options.map((t, i) => {
    const letter = String.fromCharCode(65 + i);
    return `<label class="option tile-option"><input type="radio" name="answer" value="${i}" ${selected === i ? 'checked' : ''}/><span class="option-letter" aria-hidden="true">${letter}</span>${tileSvg(t)}<span class="visually-hidden">Option ${letter}: ${escapeText(describe(t))}</span></label>`;
  }).join('')}</div>`;
}
