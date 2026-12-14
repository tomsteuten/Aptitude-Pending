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
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(3, 5, 92, 26);
  px(2, 3, 92, 26, '#e7e4db');
  px(2, 3, 92, 2, '#f6f4ee'); px(2, 27, 92, 2, '#b9b5aa');
  // side windows, seen from above as dark strips along both long sides
  for (let i = 0; i < 9; i++) { px(8 + i * 9, 5, 7, 2, lit ? '#f2d58a' : '#2a3440'); px(8 + i * 9, 25, 7, 2, lit ? '#f2d58a' : '#2a3440'); }
  // roof: vents and a stripe
  px(10, 13, 70, 6, '#d6d2c6'); px(20, 14, 8, 4, '#bdb8ab'); px(50, 14, 8, 4, '#bdb8ab');
  px(2, 15, 92, 1, '#9aa3ad');
  // front (east): windscreen, lights
  px(86, 5, 6, 22, '#24303c'); px(92, 6, 2, 4, lit ? '#fff3c4' : '#c9c3b0'); px(92, 22, 2, 4, lit ? '#fff3c4' : '#c9c3b0');
  // rear
  px(2, 7, 2, 3, '#8a1f1f'); px(2, 22, 2, 3, '#8a1f1f');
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
