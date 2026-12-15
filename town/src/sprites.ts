// Procedural pixel art: people, the coach, props. Everything is drawn from rectangles at 16 px per tile and cached,
// so every asset in the town edition is original to this repository (SPEC.md, assets).
import { TILE } from './map';

export interface Look {
  coat: string; hair: string; skin: string; legs: string;
  kid?: boolean; bag?: string; lanyard?: boolean; hood?: boolean; hiVis?: boolean;
}

const cache = new Map<string, HTMLCanvasElement>();
function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  return [c, g];
}
function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

/** A person, 16 × 20 px (they stand a little taller than their tile). dir: 0 down, 1 left, 2 right, 3 up. frame 0–3. */
export function person(look: Look, dir: number, frame: number, outline = false): HTMLCanvasElement {
  const key = `p${JSON.stringify(look)}${dir}${frame}${outline}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const [c, g] = canvas(16, 20);
  const px = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const k = look.kid ? 3 : 0; // children are shorter: everything starts lower
  const step = frame % 2 === 1 ? (frame === 1 ? 1 : -1) : 0;
  // Shadow
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath(); g.ellipse(8, 18.5, look.kid ? 4 : 5, 1.6, 0, 0, Math.PI * 2); g.fill();
  const coat = look.hiVis ? '#d9e021' : look.coat;
  // Legs
  const ly = 14 + (look.kid ? 1 : 0);
  if (dir === 1 || dir === 2) {
    px(6 + step, ly, 2, 4, look.legs); px(8 - step, ly, 2, 4, shade(look.legs, -0.25));
  } else {
    px(5, ly, 2, 4 - Math.max(0, step), look.legs); px(9, ly, 2, 4 - Math.max(0, -step), look.legs);
    px(5, ly + 3 - Math.max(0, step), 2, 1, '#1d1d22'); px(9, ly + 3 - Math.max(0, -step), 2, 1, '#1d1d22');
  }
  // Body
  const by = 7 + k, bh = look.kid ? 5 : 7;
  px(4, by, 8, bh, coat);
  px(11, by, 1, bh, shade(coat, -0.3));
  px(4, by + bh - 1, 8, 1, shade(coat, -0.2));
  if (look.hiVis) { px(4, by + 3, 8, 1, '#c0c4c8'); }
  // Arms swing opposite the legs
  if (dir === 0 || dir === 3) { px(3, by + 1 - step, 1, 4, shade(coat, -0.15)); px(12, by + 1 + step, 1, 4, shade(coat, -0.15)); }
  else { px(dir === 1 ? 8 + step : 7 - step, by + 1, 2, 4, shade(coat, -0.15)); }
  if (look.lanyard && dir !== 3) { px(7, by, 1, 3, '#e6e6e6'); px(8, by, 1, 3, '#e6e6e6'); px(7, by + 3, 2, 2, '#f4f4f4'); }
  if (look.bag) { const bx = dir === 1 ? 11 : dir === 2 ? 2 : 12; px(bx, by + 3, 3, 4, look.bag); px(bx, by + 3, 3, 1, shade(look.bag, -0.3)); }
  // Head
  const hy = 1 + k;
  px(5, hy, 6, 6, look.skin);
  px(10, hy + 1, 1, 5, shade(look.skin, -0.15));
  if (look.hood) {
    px(4, hy - 1, 8, 3, coat); px(4, hy, 1, 6, coat); px(11, hy, 1, 6, coat);
  }
  const hair = look.hair;
  if (dir === 3) { px(5, hy, 6, 6, hair); px(5, hy + 5, 6, 1, shade(hair, -0.3)); }
  else if (dir === 0) {
    px(5, hy, 6, 2, hair); px(5, hy + 2, 1, 2, hair); px(10, hy + 2, 1, 2, hair);
    px(6, hy + 3, 1, 1, '#1b1b22'); px(9, hy + 3, 1, 1, '#1b1b22');
  } else {
    px(5, hy, 6, 2, hair);
    if (dir === 1) { px(9, hy + 2, 2, 3, hair); px(6, hy + 3, 1, 1, '#1b1b22'); }
    else { px(5, hy + 2, 2, 3, hair); px(9, hy + 3, 1, 1, '#1b1b22'); }
  }
  if (outline) {
    // Outlined means out: keep only the edge of the figure, as on the board's portraits.
    const img = g.getImageData(0, 0, 16, 20), d = img.data, out = new Uint8ClampedArray(d.length);
    const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < 16 && y < 20 && d[(y * 16 + x) * 4 + 3] > 200;
    for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) {
      if (y >= 17) continue; // no shadow
      if (solid(x, y) && (!solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1))) {
        const i = (y * 16 + x) * 4; out[i] = 226; out[i + 1] = 232; out[i + 2] = 240; out[i + 3] = 230;
      }
    }
    g.putImageData(new ImageData(out, 16, 20), 0, 0);
  }
  cache.set(key, c);
  return c;
}

/** The coach, facing east (96 × 32) or south (32 × 96). */
export function coach(vertical: boolean, lit: boolean): HTMLCanvasElement {
  const key = `coach${vertical}${lit}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const [h, g] = canvas(96, 32);
  const px = (x: number, y: number, w: number, hh: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, hh); };
  // Hand-authored top-down touring coach: chassis, tyres, glazing, roof plant and lights.
  px(3, 5, 92, 26, 'rgba(0,0,0,.4)');
  for (const x of [15, 73]) { px(x, 1, 9, 4, '#131b22'); px(x, 27, 9, 4, '#131b22'); px(x + 1, 2, 7, 1, '#555e65'); }
  px(2, 5, 92, 22, '#34484e'); px(4, 3, 88, 26, '#b9c2bb');
  px(5, 2, 85, 2, '#ede9d8'); px(6, 28, 84, 1, '#697e79');
  px(7, 6, 75, 20, '#d9d7c7');
  for (let i = 0; i < 8; i++) {
    px(9 + i * 9, 4, 7, 3, '#152b35'); px(9 + i * 9, 25, 7, 3, '#152b35');
    px(10 + i * 9, 5, 5, 1, lit ? '#e6c67a' : '#506d79');
    px(10 + i * 9, 26, 5, 1, lit ? '#e6c67a' : '#506d79');
  }
  px(9, 9, 70, 1, '#f1eddf'); px(10, 22, 70, 1, '#9daca7');
  px(27, 10, 19, 12, '#9daaa5'); px(29, 11, 15, 9, '#c5cbc1');
  for (let x = 30; x < 44; x += 3) px(x, 12, 1, 7, '#80928e');
  px(55, 12, 13, 8, '#aab6ae'); px(56, 12, 11, 1, '#f0ebd9'); px(56, 19, 11, 1, '#7e918b');
  // Slanted windscreen, destination display, wipers and mirrors.
  px(83, 5, 7, 22, '#142933'); px(82, 8, 2, 16, '#3d5e68'); px(85, 7, 2, 17, '#6d8990');
  px(88, 11, 2, 10, '#101d24'); px(89, 12, 1, 8, lit ? '#ddbf6c' : '#2a3e45');
  px(91, 5, 3, 22, '#cbd1c6'); px(93, 6, 2, 4, lit ? '#fff0ba' : '#bac5bd'); px(93, 22, 2, 4, lit ? '#fff0ba' : '#bac5bd');
  px(85, 1, 2, 3, '#223b42'); px(85, 28, 2, 3, '#223b42');
  px(2, 7, 2, 4, '#a45343'); px(2, 21, 2, 4, '#a45343'); px(2, 13, 2, 7, '#738982');
  let out = h;
  if (vertical) {
    const [v, gv] = canvas(32, 96);
    gv.translate(32, 0); gv.rotate(Math.PI / 2); gv.drawImage(h, 0, 0);
    out = v;
  }
  cache.set(key, out);
  return out;
}

/** A soft round canopy for trees, drawn on the static layer. */
export function tree(g: CanvasRenderingContext2D, x: number, y: number, seed: number) {
  const cx = x * TILE + 8, cy = y * TILE + 7;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(cx + 2, cy + 6, 9, 5, 0, 0, Math.PI * 2); g.fill();
  const greens = ['#2f5232', '#365d38', '#2b4a2e'];
  g.fillStyle = greens[seed % 3]; g.beginPath(); g.arc(cx, cy, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#41703f'; g.beginPath(); g.arc(cx - 3, cy - 3, 5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#4c7d47'; g.beginPath(); g.arc(cx - 4, cy - 4, 2, 0, Math.PI * 2); g.fill();
}
