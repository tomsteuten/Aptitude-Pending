// Applicant portraits. Until real photos exist, each person gets a plain generated head-and-shoulders silhouette,
// varied by name and identical every time. Outlined means out: excluded people are drawn outline-only and faded.
// Portraits are decorative; the person's name is always rendered beside them.

/** Slugs with a real photo at public/applicants/<slug>.webp. Phase 3 (assets) fills this in. */
export const photos = new Set<string>();

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const skins = ['#e2c4ab', '#c99f80', '#a97a58', '#8a5a3c', '#6b4430', '#d6b391'];
const hairs = ['#2b2421', '#4a3426', '#7a5a3a', '#a8a39d', '#191717', '#5c3b2e', '#b08a5a'];
const clothes = ['#5b6b73', '#7d6a55', '#3f5246', '#8a8f96', '#6b4e57', '#45505e', '#9a8a6e'];

function silhouette(name: string, out: boolean): string {
  const h = hash(name);
  const pick = <T>(list: T[], shift: number) => list[(h >>> shift) % list.length];
  const rx = 6.6 + ((h >>> 3) % 3) * 0.6, ry = 8.2 + ((h >>> 5) % 3) * 0.5;
  const style = (h >>> 7) % 5;
  const shoulder = 15 + ((h >>> 11) % 3);
  const ink = out ? 'fill="none" stroke="#7a857d" stroke-width="1"' : '';
  const fill = (c: string) => out ? ink : `fill="${c}"`;
  const hair = pick(hairs, 13), skin = pick(skins, 17), cloth = pick(clothes, 21);
  const behind = style === 1 ? `<path d="M${20 - rx - 2} 30 L${20 - rx - 2} 14 Q20 1.5 ${20 + rx + 2} 14 L${20 + rx + 2} 30 Z" ${fill(hair)}/>` : '';
  const top = style === 0 ? `<ellipse cx="20" cy="${16 - ry + 4.5}" rx="${rx + 0.8}" ry="5.2" ${fill(hair)}/>`
    : style === 2 ? `<ellipse cx="20" cy="${16 - ry + 4.5}" rx="${rx + 0.8}" ry="5" ${fill(hair)}/><circle cx="20" cy="${16 - ry - 1.8}" r="2.8" ${fill(hair)}/>`
    : style === 3 ? [-5, -2.5, 0, 2.5, 5].map((dx, i) => `<circle cx="${20 + dx}" cy="${16 - ry + 3 + (i % 2) * 1.2}" r="3.2" ${fill(hair)}/>`).join('')
    : style === 1 ? `<ellipse cx="20" cy="${16 - ry + 4.5}" rx="${rx + 1}" ry="5.4" ${fill(hair)}/>` : '';
  return `<svg viewBox="0 0 40 40" focusable="false">${out ? '' : '<rect width="40" height="40" fill="#e4e7e2"/>'}${behind}
    <path d="M${20 - shoulder} 41 Q${20 - shoulder} 29 20 28 Q${20 + shoulder} 29 ${20 + shoulder} 41 Z" ${fill(cloth)}/>
    <rect x="17.4" y="21" width="5.2" height="8" ${fill(skin)}/>
    <ellipse cx="20" cy="16" rx="${rx}" ry="${ry}" ${fill(skin)}/>${top}</svg>`;
}

export function portrait(name: string, opts: { out?: boolean; size?: 'sm' | 'md' } = {}): string {
  const cls = `portrait ${opts.size ?? 'sm'}${opts.out ? ' out' : ''}`;
  const s = slug(name);
  if (photos.has(s)) return `<span class="${cls}" aria-hidden="true"><img src="${import.meta.env.BASE_URL}applicants/${s}.webp" alt="" loading="lazy"/></span>`;
  return `<span class="${cls}" aria-hidden="true" data-person="${s}">${silhouette(name, !!opts.out)}</span>`;
}

/** A portrait followed by the person's name. */
export const person = (name: string, out = false) => `<span class="person">${portrait(name, { out })}<span>${name}</span></span>`;
