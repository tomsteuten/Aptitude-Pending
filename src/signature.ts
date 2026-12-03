// The signed declaration: strokes drawn on a pad (viewBox units, 1000 × 300) or a typed name.

export type Signature = { kind: 'drawn'; strokes: number[][] } | { kind: 'typed'; text: string };
export const padWidth = 1000, padHeight = 300;
export const maxStrokes = 12, maxPoints = 400;

const escape = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export const pointCount = (strokes: number[][]) => strokes.reduce((n, s) => n + s.length / 2, 0);

export function validSignature(v: unknown): v is Signature {
  if (!v || typeof v !== 'object') return false;
  const x = v as Record<string, unknown>;
  if (x.kind === 'typed') return typeof x.text === 'string' && x.text.trim().length > 0 && x.text.length <= 40;
  if (x.kind !== 'drawn' || !Array.isArray(x.strokes) || !x.strokes.length || x.strokes.length > maxStrokes) return false;
  const strokes = x.strokes as unknown[];
  if (!strokes.every(s => Array.isArray(s) && s.length >= 2 && s.length % 2 === 0
    && s.every((n, i) => Number.isInteger(n) && n >= 0 && n <= (i % 2 ? padHeight : padWidth)))) return false;
  return pointCount(strokes as number[][]) <= maxPoints;
}

/** Initials (prototype 23): drawn like a signature, or typed, up to 4 characters. */
export const maxInitials = 4;
export function validInitials(v: unknown): v is Signature {
  if (!validSignature(v)) return false;
  return v.kind === 'drawn' || v.text.length <= maxInitials;
}

export const strokePath = (s: number[]) => s.length === 2 ? `M${s[0]} ${s[1]}h0.1`
  : `M${s[0]} ${s[1]}` + Array.from({ length: s.length / 2 - 1 }, (_, i) => ` L${s[2 * i + 2]} ${s[2 * i + 3]}`).join('');

/** The signature as an image labelled "Your signature" (or another label, such as "Your initials"). */
export function signatureSvg(sig: Signature | null, cls = 'signature', label = 'Your signature'): string {
  if (!sig) return '';
  const body = sig.kind === 'drawn'
    ? sig.strokes.map(s => `<path d="${strokePath(s)}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
    : `<text x="40" y="200" font-size="130" font-family="'Segoe Script','Bradley Hand','Brush Script MT','Snell Roundhand',cursive" fill="currentColor">${escape(sig.text)}</text>`;
  return `<svg class="${cls}" viewBox="0 0 ${padWidth} ${padHeight}" role="img" aria-label="${label}" focusable="false">${body}</svg>`;
}
