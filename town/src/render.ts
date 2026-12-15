// Drawing the town: a static layer (terrain, roofs, props) made once, then people, the coach, light and labels per frame.
import { W, H, TILE, T, tile, buildings, props, roads, type Building, type Prop } from './map';
import { person, coach, tree, type Look } from './sprites';

export interface Sprite { x: number; y: number; dir: number; frame: number; look: Look; alpha: number; outline?: boolean; name?: string; label?: string; highlight?: boolean }
export interface CoachView { x: number; y: number; vertical: boolean; lit: boolean; idle: boolean }
export type Light = 'dusk' | 'night' | 'late' | 'predawn' | 'morning';
export interface Scene {
  player: Sprite;
  people: Sprite[];
  coach: CoachView | null;
  light: Light;
  /** Buildings whose windows are lit (someone is home). */
  lit: Set<string>;
  /** Lamps switched off (by prop id). */
  lampsOff: Set<string>;
  gateOpen: boolean;
  chalk: boolean;
  /** Tap target marker, in tiles. */
  target: [number, number] | null;
  /** 0–1 strength of the one glitch (Unapplied). */
  glitch: number;
  time: number;
  /** Tile of the current interaction, to ring. */
  focus: [number, number] | null;
  /** The phone box is ringing. */
  ringing: boolean;
  motion: boolean;
}

const hash = (x: number, y: number) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return (h ^ (h >> 16)) >>> 0; };

// ---- The static layer -------------------------------------------------------------------------------------------
function terrain(g: CanvasRenderingContext2D) {
  const colours: Record<number, string> = {
    [T.Grass]: '#4a6a3f', [T.Road]: '#3b3e44', [T.Pave]: '#8e9296', [T.Plaza]: '#a29c8f', [T.Water]: '#2c4c5f',
    [T.Soil]: '#5e4532', [T.Park]: '#52753f', [T.Hedge]: '#2a4128', [T.Tree]: '#4a6a3f', [T.Fence]: '#5e4532',
    [T.Gravel]: '#a59d89', [T.Kerb]: '#46494f',
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = tile(x, y), px = x * TILE, py = y * TILE, h = hash(x, y);
    g.fillStyle = colours[t]; g.fillRect(px, py, TILE, TILE);
    switch (t) {
      case T.Grass: case T.Park: case T.Tree:
        g.fillStyle = t === T.Park ? '#5b8046' : '#557848';
        for (let i = 0; i < 5; i++) { const v = hash(x + i * 7, y + i * 13); g.fillRect(px + (v % 15), py + ((v >> 4) % 15), 1, 2); }
        if (h % 11 === 0) { g.fillStyle = '#c9c27a'; g.fillRect(px + (h % 13), py + ((h >> 5) % 13), 1, 1); }
        break;
      case T.Pave:
        g.fillStyle = '#7f8387'; g.fillRect(px, py + 15, TILE, 1); g.fillRect(px + (y % 2 ? 7 : 15), py, 1, TILE);
        g.fillStyle = '#9a9ea2'; g.fillRect(px, py, TILE, 1);
        break;
      case T.Plaza:
        g.fillStyle = '#958f82'; g.fillRect(px, py, 8, 8); g.fillRect(px + 8, py + 8, 8, 8);
        break;
      case T.Road:
        if (h % 9 === 0) { g.fillStyle = '#46545a'; g.fillRect(px + 2, py + 5, 11, 3); g.fillStyle = '#617074'; g.fillRect(px + 4, py + 5, 6, 1); }
        if (h % 7 === 0) { g.fillStyle = '#35383d'; g.fillRect(px + (h % 12), py + ((h >> 3) % 12), 3, 2); }
        break;
      case T.Kerb:
        g.fillStyle = '#41444a'; if (h % 5 === 0) g.fillRect(px + (h % 12), py + 4, 3, 2);
        break;
      case T.Water:
        g.fillStyle = '#3a6075'; g.fillRect(px + (h % 10), py + 4 + (h % 3) * 3, 5, 1);
        g.fillStyle = '#24404f'; g.fillRect(px, py, 1, TILE);
        break;
      case T.Soil:
        g.fillStyle = '#4f3a2a'; for (let r = 2; r < 16; r += 4) g.fillRect(px, py + r, TILE, 1);
        g.fillStyle = '#5f8a3c'; if (h % 3 === 0) { g.fillRect(px + 3, py + 4, 2, 2); g.fillRect(px + 10, py + 9, 2, 2); }
        break;
      case T.Gravel:
        g.fillStyle = '#b4ac98'; for (let i = 0; i < 6; i++) { const v = hash(x * 3 + i, y * 5 + i); g.fillRect(px + (v % 15), py + ((v >> 4) % 15), 1, 1); }
        break;
      case T.Hedge:
        g.fillStyle = '#334f30'; g.beginPath(); g.arc(px + 8, py + 8, 8, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#3c5c37'; g.fillRect(px + 3, py + 3, 3, 3);
        break;
      case T.Fence:
        g.fillStyle = '#4a6a3f'; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = '#7a5a3a';
        const horiz = tile(x - 1, y) === T.Fence || tile(x + 1, y) === T.Fence;
        if (horiz) { g.fillRect(px, py + 7, TILE, 2); g.fillRect(px + 2, py + 4, 2, 8); g.fillRect(px + 10, py + 4, 2, 8); }
        else { g.fillRect(px + 7, py, 2, TILE); g.fillRect(px + 4, py + 2, 8, 2); g.fillRect(px + 4, py + 10, 8, 2); }
        break;
    }
  }
  // Road markings: a dashed centre line, and zebra crossings where roads meet.
  for (const r of roads) {
    g.fillStyle = '#c9b45a';
    if (r.w > r.h) for (let x = r.x * TILE; x < (r.x + r.w) * TILE; x += 12) g.fillRect(x, (r.y + 1) * TILE - 1, 6, 2);
    else for (let y = r.y * TILE; y < (r.y + r.h) * TILE; y += 12) g.fillRect((r.x + 1) * TILE - 1, y, 2, 6);
  }
  g.fillStyle = '#d8d8d2';
  for (let i = 0; i < 6; i++) { g.fillRect(36 * TILE + i * 5, 18 * TILE + 1, 3, 30); g.fillRect(44 * TILE + 2, 9 * TILE + i * 5 + 1, 26, 0); }
  for (let i = 0; i < 6; i++) g.fillRect(43 * TILE + 2 + i * 5, 18 * TILE + 1, 3, 30);
  // Car park bays
  g.fillStyle = '#c9c9c0';
  for (let x = 43; x < 58; x += 2) { g.fillRect(x * TILE, 28 * TILE + 2, 1, 26); g.fillRect(x * TILE, 38 * TILE + 2, 1, 26); }
  g.fillStyle = '#d6c35a'; // the coach bay
  g.fillRect(45 * TILE, 35 * TILE + 8, 8 * TILE, 2); g.fillRect(45 * TILE, 38 * TILE + 6, 8 * TILE, 2);
  g.font = 'bold 7px Arial, sans-serif'; g.fillStyle = 'rgba(214,195,90,.8)'; g.fillText('COACHES ONLY', 46 * TILE + 4, 38 * TILE + 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (tile(x, y) === T.Tree) tree(g, x, y, hash(x, y));
}

function roof(g: CanvasRenderingContext2D, b: Building) {
  const px = b.x * TILE, py = b.y * TILE, pw = b.w * TILE, ph = b.h * TILE;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px + 3, py + 4, pw, ph);
  g.fillStyle = b.roof; g.fillRect(px, py, pw, ph);
  // tiles: darker courses
  g.fillStyle = 'rgba(0,0,0,.14)';
  for (let y = py + 3; y < py + ph; y += 4) g.fillRect(px, y, pw, 1);
  for (let y = py; y < py + ph; y += 4) for (let x = px + ((y / 4) % 2 ? 0 : 3); x < px + pw; x += 6) g.fillRect(x, y, 1, 3);
  // ridge along the long side, lit side above it
  g.fillStyle = 'rgba(255,255,255,.12)';
  if (pw >= ph) { g.fillRect(px, py, pw, Math.floor(ph / 2)); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px, py + Math.floor(ph / 2), pw, 2); }
  else { g.fillRect(px, py, Math.floor(pw / 2), ph); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px + Math.floor(pw / 2), py, 2, ph); }
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
  // Guttering, worn roof patches and skylights make each address a readable silhouette.
  g.fillStyle = '#293b3d'; g.fillRect(px + 1, py + ph - 2, pw - 2, 2);
  g.fillStyle = '#b3afa0'; g.fillRect(px + 2, py + 1, pw - 4, 1);
  if (b.w <= 6) {
    const sx = px + 12 + (hash(b.x, b.y) % 14), sy = py + Math.floor(ph / 2) - 12;
    g.fillStyle = '#25363e'; g.fillRect(sx, sy, 12, 9);
    g.fillStyle = '#779091'; g.fillRect(sx + 2, sy + 1, 8, 6);
    g.fillStyle = '#bfd0c3'; g.fillRect(sx + 3, sy + 1, 6, 1);
    g.fillStyle = '#34454a'; g.fillRect(sx + 6, sy + 1, 1, 6);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(sx + 2, sy + 9, 12, 3);
  }
  // chimney
  if (b.w <= 6) { g.fillStyle = '#5a3a30'; g.fillRect(px + pw - 12, py + 3, 5, 5); g.fillStyle = '#2b1d18'; g.fillRect(px + pw - 11, py + 4, 3, 2); }
  if (b.id === 'centre') { // the old library's lantern and flat roof plant
    g.fillStyle = '#7d8a80'; g.fillRect(px + 52, py + 30, 40, 22); g.fillStyle = '#9fb0a3'; g.fillRect(px + 56, py + 34, 32, 14);
    g.fillStyle = '#4b544e'; g.fillRect(px + 12, py + 10, 14, 10);
  }
  if (b.id === 'services') { g.fillStyle = '#9aa1a8'; g.fillRect(px + 8, py + 8, 20, 10); g.fillStyle = '#555c63'; g.fillRect(px + 60, py + 50, 18, 18); }
  if (b.id === 'colesworths') { g.fillStyle = '#d8c9a0'; g.fillRect(px + 10, py + 10, 30, 8); g.fillRect(px + 110, py + 10, 30, 8); }
}

/** The facade line on the door's edge: windows (lit or dark) and the door. Drawn per frame so windows can change. */
function facade(g: CanvasRenderingContext2D, b: Building, lit: boolean, dark: boolean) {
  const top = b.door.y === b.y, side = b.door.x === b.x + b.w - 1 && !top && b.door.y !== b.y + b.h - 1;
  const px = b.x * TILE, py = b.y * TILE, pw = b.w * TILE, ph = b.h * TILE;
  const shop = ['launderette', 'pharmacy', 'colesworths', 'bank', 'centre', 'services'].includes(b.id);
  const wall = shop ? '#827e6d' : '#8c6953', shade = shop ? '#555e57' : '#654e43';
  const win = lit ? '#e9bb70' : dark ? '#17272d' : '#3b535b';
  if (side) {
    g.fillStyle = wall; g.fillRect(px + pw - 8, py + 1, 8, ph - 2);
    for (let y = py + 8; y < py + ph - 6; y += 14) {
      g.fillStyle = '#293e43'; g.fillRect(px + pw - 7, y, 6, 8);
      g.fillStyle = win; g.fillRect(px + pw - 5, y + 1, 3, 6);
    }
    g.fillStyle = '#263e3b'; g.fillRect(b.door.x * TILE + 10, b.door.y * TILE + 2, 6, 12);
    g.fillStyle = '#dfc289'; g.fillRect(b.door.x * TILE + 14, b.door.y * TILE + 8, 1, 1);
    return;
  }
  const fy = top ? py : py + ph - 10;
  g.fillStyle = wall; g.fillRect(px + 1, fy, pw - 2, 10);
  g.fillStyle = shade;
  for (let y = fy + 3; y < fy + 10; y += 3) {
    g.fillRect(px + 1, y, pw - 2, 1);
    for (let x = px + (y % 2 ? 5 : 1); x < px + pw - 2; x += 9) g.fillRect(x, y - 2, 1, 2);
  }
  const dx = b.door.x * TILE;
  for (let x = px + 5; x < px + pw - 9; x += shop ? 17 : 15) {
    if (Math.abs(x - dx - 6) < 11) continue;
    const ww = shop ? 11 : 7;
    g.fillStyle = '#293b3c'; g.fillRect(x, fy + 1, ww + 2, 7);
    g.fillStyle = win; g.fillRect(x + 1, fy + 2, ww, 5);
    g.fillStyle = lit ? '#f4d794' : '#648086'; g.fillRect(x + 1, fy + 2, ww, 1);
    g.fillStyle = '#5a6660'; g.fillRect(x + Math.floor(ww / 2), fy + 2, 1, 5);
    g.fillStyle = '#b7b2a0'; g.fillRect(x, fy + 8, ww + 2, 1);
  }
  g.fillStyle = '#2b423f'; g.fillRect(dx + 3, fy + 1, 10, 9);
  g.fillStyle = '#47635a'; g.fillRect(dx + 5, fy + 2, 6, 7);
  g.fillStyle = lit ? '#e2bf79' : '#6a8988'; g.fillRect(dx + 6, fy + 2, 4, 3);
  g.fillStyle = '#e0bd78'; g.fillRect(dx + 10, fy + 6, 1, 1);
  g.fillStyle = '#c1bca8'; g.fillRect(dx + 2, top ? fy - 1 : fy + 10, 12, 2);
  // Shop canopies are contained within the collision footprint.
  if (shop) {
    g.fillStyle = b.id === 'pharmacy' ? '#426b5a' : b.id === 'launderette' ? '#647f87' : '#4d6157';
    g.fillRect(px + 2, top ? fy + 9 : fy - 2, pw - 4, 3);
    g.fillStyle = '#b0b9a3';
    for (let x = px + 4; x < px + pw - 4; x += 8) g.fillRect(x, top ? fy + 9 : fy - 2, 3, 2);
  }

}

function prop(g: CanvasRenderingContext2D, p: Prop) {
  const px = p.x * TILE, py = p.y * TILE;
  switch (p.kind) {
    case 'lamp':
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(px + 8, py + 10, 4, 2);
      g.fillStyle = '#2c3036'; g.fillRect(px + 7, py + 2, 2, 10); g.fillStyle = '#4a5058'; g.fillRect(px + 5, py + 1, 6, 3);
      break;
    case 'hive':
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px + 3, py + 4, 12, 12);
      g.fillStyle = '#d9cfae'; g.fillRect(px + 2, py + 2, 12, 12);
      g.fillStyle = '#b9ad8a'; g.fillRect(px + 2, py + 6, 12, 1); g.fillRect(px + 2, py + 10, 12, 1);
      g.fillStyle = '#6d6250'; g.fillRect(px + 1, py + 1, 14, 2);
      g.fillStyle = '#2a2418'; g.fillRect(px + 6, py + 13, 4, 1);
      break;
    case 'shed':
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px + 3, py + 4, 32, 30);
      g.fillStyle = '#5b4a36'; g.fillRect(px, py, 32, 30);
      g.fillStyle = '#4a3c2c'; for (let x = 0; x < 32; x += 4) g.fillRect(px + x, py, 1, 30);
      g.fillStyle = '#3a4a3c'; g.fillRect(px, py, 32, 4);
      break;
    case 'phonebox':
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px + 4, py + 4, 12, 12);
      g.fillStyle = '#a3241f'; g.fillRect(px + 2, py + 1, 12, 13);
      g.fillStyle = '#c8302a'; g.fillRect(px + 3, py + 2, 10, 2);
      g.fillStyle = '#e8d9a0'; g.fillRect(px + 4, py + 5, 8, 7);
      g.fillStyle = '#a3241f'; g.fillRect(px + 7, py + 5, 2, 7); g.fillRect(px + 4, py + 8, 8, 1);
      break;
    case 'shelter':
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(px + 2, py + 4, 32, 10);
      g.fillStyle = '#6f7d86'; g.fillRect(px, py + 1, 32, 9); g.fillStyle = '#a7c4d0'; g.fillRect(px + 2, py + 3, 28, 5);
      g.fillStyle = '#e1e1d6'; g.fillRect(px + 22, py + 3, 6, 5);
      break;
    case 'board':
      g.fillStyle = '#2d3a46'; g.fillRect(px + 2, py + 2, 28, 10); g.fillStyle = '#f0ece0'; g.fillRect(px + 4, py + 4, 24, 6);
      g.fillStyle = '#7a7a7a'; for (let i = 0; i < 4; i++) g.fillRect(px + 6, py + 5 + i, 18 - i * 3, 0.6);
      g.fillStyle = '#2d3a46'; g.fillRect(px + 4, py + 12, 2, 4); g.fillRect(px + 26, py + 12, 2, 4);
      break;
    case 'sign':
      g.fillStyle = '#2c3036'; g.fillRect(px + 7, py + 6, 2, 10);
      g.fillStyle = '#1f5243'; g.fillRect(px + 1, py, 14, 8); g.fillStyle = '#fff'; g.fillRect(px + 3, py + 3, 10, 1); g.fillRect(px + 3, py + 5, 6, 1);
      break;
    case 'letterbox':
      g.fillStyle = '#2c3036'; g.fillRect(px + 7, py + 8, 2, 7); g.fillStyle = '#3a5a8a'; g.fillRect(px + 4, py + 3, 8, 6); g.fillStyle = '#20324d'; g.fillRect(px + 5, py + 5, 6, 1);
      break;
    case 'bench':
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(px + 2, py + 6, 30, 6);
      g.fillStyle = '#6b4c32'; g.fillRect(px + 1, py + 4, 30, 6); g.fillStyle = '#7f5c3e'; g.fillRect(px + 1, py + 4, 30, 2);
      break;
    case 'car': {
      const w = (p.w ?? 1) * TILE, h = (p.h ?? 1) * TILE;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px + 4, py + 4, w - 4, h - 2);
      g.fillStyle = p.color ?? '#555'; g.fillRect(px + 2, py + 2, w - 4, h - 4);
      g.fillStyle = '#20262e'; g.fillRect(px + 3, py + 7, w - 6, 5); g.fillRect(px + 3, py + h - 12, w - 6, 4);
      g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(px + 3, py + 13, w - 6, h - 26);
      break;
    }
    case 'bin':
      g.fillStyle = '#2f3a33'; g.fillRect(px + 5, py + 5, 7, 9); g.fillStyle = '#3f4c43'; g.fillRect(px + 4, py + 4, 9, 2);
      break;
    case 'gate': case 'chalk':
      break; // drawn per frame
  }
}

let staticLayer: HTMLCanvasElement | null = null;
function buildStatic(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = W * TILE; c.height = H * TILE;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  terrain(g);
  for (const p of props) if (p.kind !== 'lamp') prop(g, p);
  for (const b of buildings) roof(g, b);
  for (const p of props) if (p.kind === 'lamp') prop(g, p);
  return c;
}

// ---- Light ---------------------------------------------------------------------------------------------------------
const darkness: Record<Light, [string, number]> = {
  dusk: ['rgb(46,32,64)', 0.42], night: ['rgb(8,12,30)', 0.74], late: ['rgb(4,6,18)', 0.82], predawn: ['rgb(26,36,62)', 0.6], morning: ['rgb(0,0,0)', 0],
};

export class Renderer {
  readonly canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private facadeLayer = document.createElement('canvas');
  private facadeKey = '';
  private light = document.createElement('canvas');
  private lg = this.light.getContext('2d')!;
  zoom = 3;
  camX = 0; camY = 0;
  /** CSS px on the left covered by the objectives panel: the camera may pan this far past the map's west edge. */
  insetLeft = 0;
  insetTop = 0;
  private dpr = 1;
  cssW = 0; cssH = 0;
  occlusions: { x: number; y: number; w: number; h: number }[] = [];
  private labelLayout = new Map<string, { lines: string[]; w: number; h: number }>();
  labelBoxes: { x: number; y: number; w: number; h: number; text: string }[] = [];
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d', { alpha: false })!;
    document.fonts.addEventListener('loadingdone', () => this.labelLayout.clear());
  }
  resize(w: number, h: number) {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cssW = w; this.cssH = h;
    this.canvas.width = Math.round(w * this.dpr); this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = `${w}px`; this.canvas.style.height = `${h}px`;
    // About 26 tiles across on a desktop, 12 on a phone.
    this.zoom = w < 700 ? 2 : w < 1100 ? 2.5 : 3;
    this.light.width = Math.ceil(w / this.zoom); this.light.height = Math.ceil(h / this.zoom);
  }
  get viewW() { return this.cssW / this.zoom; }
  get viewH() { return this.cssH / this.zoom; }
  /** Centre the camera on a point in world pixels, clamped to the map. */
  follow(wx: number, wy: number, ease: number) {
    const tx = Math.max(-this.insetLeft / this.zoom, Math.min(W * TILE - this.viewW, wx - this.viewW / 2));
    const ty = Math.max(-this.insetTop / this.zoom, Math.min(H * TILE - this.viewH, wy - this.viewH / 2));
    this.camX += (tx - this.camX) * ease; this.camY += (ty - this.camY) * ease;
    if (Math.abs(tx - this.camX) < 0.05) this.camX = tx;
    if (Math.abs(ty - this.camY) < 0.05) this.camY = ty;
  }
  /** A point on the canvas (CSS px) as a tile. */
  toTile(cx: number, cy: number): [number, number] {
    return [Math.floor((cx / this.zoom + this.camX) / TILE), Math.floor((cy / this.zoom + this.camY) / TILE)];
  }

  draw(s: Scene) {
    if (!staticLayer) staticLayer = buildStatic();
    const g = this.g, k = this.zoom * this.dpr;
    const cx = Math.round(this.camX * k) / k, cy = Math.round(this.camY * k) / k;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#26361f'; g.fillRect(0, 0, this.canvas.width, this.canvas.height); // fields beyond the town's edge
    g.imageSmoothingEnabled = false;
    g.setTransform(k, 0, 0, k, -cx * k, -cy * k);
    g.drawImage(staticLayer, 0, 0);
    const night = s.light !== 'morning';

    // Per-frame details: facades and windows, the gate, the chalk, the tap marker
    const facadeKey = `${night}:${[...s.lit].sort().join(',')}`;
    if (facadeKey !== this.facadeKey) {
      this.facadeKey = facadeKey;
      this.facadeLayer.width = W * TILE; this.facadeLayer.height = H * TILE;
      const fg = this.facadeLayer.getContext('2d')!;
      for (const b of buildings) facade(fg, b, night && s.lit.has(b.id), !night && !s.lit.has(b.id) && !!b.resident);
    }
    g.drawImage(this.facadeLayer, 0, 0);
    const gate = props.find(p => p.kind === 'gate')!;
    g.fillStyle = '#7a5a3a';
    if (s.gateOpen) { g.fillRect(gate.x * TILE + 1, gate.y * TILE - 6, 2, 14); }
    else { g.fillRect(gate.x * TILE + 7, gate.y * TILE, 2, TILE); g.fillRect(gate.x * TILE + 4, gate.y * TILE + 3, 8, 2); g.fillRect(gate.x * TILE + 4, gate.y * TILE + 11, 8, 2); }
    if (s.chalk) {
      g.strokeStyle = 'rgba(240,240,230,.75)'; g.lineWidth = 1;
      for (let i = 0; i < 4; i++) g.strokeRect(16 * TILE + 2 + i * 7, 8 * TILE + 3, 6, 10);
    }
    if (s.target) {
      const [tx, ty] = s.target, r = 4 + Math.sin(s.time / 150) * 1.2;
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1;
      g.beginPath(); g.ellipse(tx * TILE + 8, ty * TILE + 12, r + 2, r / 1.6, 0, 0, Math.PI * 2); g.stroke();
    }
    if (s.focus) {
      const [fx, fy] = s.focus, a = 0.55 + Math.sin(s.time / 220) * 0.25;
      g.strokeStyle = `rgba(255,214,120,${a})`; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(fx * TILE + 8, fy * TILE + 13, 8, 4, 0, 0, Math.PI * 2); g.stroke();
    }

    // People and the coach, back to front
    const sprites = [...s.people.filter(p => p.alpha > 0), s.player].sort((a, b) => a.y - b.y);
    if (s.coach) {
      const img = coach(s.coach.vertical, night && s.coach.lit);
      const shake = s.coach.idle ? Math.sin(s.time / 45) * 0.35 : 0;
      const cxp = Math.round(s.coach.x * TILE), cyp = Math.round(s.coach.y * TILE + shake);
      if (s.coach.vertical) g.drawImage(img, cxp, cyp);
      else { g.save(); g.translate(cxp + 96, cyp); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore(); } // faces west, towards Station Road
      if (s.coach.idle) { // exhaust
        for (let i = 0; i < 4; i++) {
          const t = ((s.time / 900) + i / 4) % 1;
          g.fillStyle = `rgba(200,200,205,${0.35 * (1 - t)})`;
          g.beginPath(); g.arc(s.coach.x * TILE + 98 + t * 14, s.coach.y * TILE + 24 + Math.sin(t * 6 + i) * 2, 2 + t * 5, 0, Math.PI * 2); g.fill();
        }
      }
    }
    for (const p of sprites) {
      g.globalAlpha = p.alpha;
      g.drawImage(person(p.look, p.dir, p.frame, p.outline), Math.round(p.x * TILE), Math.round(p.y * TILE - 6));
      g.globalAlpha = 1;
    }
    if (s.ringing) {
      const t = (s.time / 400) % 1;
      g.strokeStyle = `rgba(255,230,160,${1 - t})`; g.lineWidth = 1;
      g.beginPath(); g.arc(28 * TILE + 8, 20 * TILE + 6, 6 + t * 12, 0, Math.PI * 2); g.stroke();
    }

    // Light: darkness with holes cut for lamps, windows, the coach and the player
    const [col, alpha] = darkness[s.light];
    if (alpha > 0) {
      const lg = this.lg, lw = this.light.width, lh = this.light.height;
      lg.globalCompositeOperation = 'source-over';
      lg.clearRect(0, 0, lw, lh);
      lg.globalAlpha = alpha; lg.fillStyle = col; lg.fillRect(0, 0, lw, lh); lg.globalAlpha = 1;
      lg.globalCompositeOperation = 'destination-out';
      const hole = (wx: number, wy: number, r: number, strength = 1) => {
        const x = wx - cx, y = wy - cy;
        if (x < -r || y < -r || x > lw + r || y > lh + r) return;
        const gr = lg.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(0,0,0,${strength})`); gr.addColorStop(0.6, `rgba(0,0,0,${strength * 0.5})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        lg.fillStyle = gr; lg.fillRect(x - r, y - r, r * 2, r * 2);
      };
      const lamps: [number, number][] = [];
      for (const p of props) if (p.kind === 'lamp' && !(p.id && s.lampsOff.has(p.id))) { lamps.push([p.x * TILE + 8, p.y * TILE + 3]); hole(p.x * TILE + 8, p.y * TILE + 8, 52, 0.95); }
      for (const b of buildings) if (s.lit.has(b.id)) {
        const fx = (b.door.x + 0.5) * TILE, fy = (b.door.y === b.y ? b.y - 0.3 : b.door.y === b.y + b.h - 1 ? b.y + b.h + 0.3 : b.door.y + 0.5) * TILE;
        hole(b.door.x === b.x + b.w - 1 && b.door.y !== b.y && b.door.y !== b.y + b.h - 1 ? (b.x + b.w + 0.4) * TILE : fx, fy, 34, 0.8);
      }
      if (s.coach && s.coach.lit) {
        const c2 = s.coach;
        if (!c2.vertical) { hole(c2.x * TILE - 8, c2.y * TILE + 16, 40, 0.9); hole(c2.x * TILE + 48, c2.y * TILE + 16, 46, 0.55); }
        else { hole(c2.x * TILE + 16, c2.y * TILE + 104, 40, 0.9); }
      }
      hole(s.player.x * TILE + 8, s.player.y * TILE + 6, 30, 0.6);
      if (s.ringing) hole(28 * TILE + 8, 20 * TILE + 8, 26, 0.7);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = true;
      g.drawImage(this.light, 0, 0, lw, lh, 0, 0, lw * k, lh * k);
      // warm glow on top
      g.setTransform(k, 0, 0, k, -cx * k, -cy * k);
      g.globalCompositeOperation = 'lighter';
      for (const [lx, ly] of lamps) {
        if (lx < cx - 40 || ly < cy - 40 || lx > cx + lw + 40 || ly > cy + lh + 40) continue;
        const gr = g.createRadialGradient(lx, ly, 0, lx, ly, 30);
        gr.addColorStop(0, 'rgba(255,190,90,.32)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
        g.fillStyle = gr; g.fillRect(lx - 30, ly - 30, 60, 60);
        g.fillStyle = 'rgba(255,230,170,.9)'; g.fillRect(lx - 2, ly - 1, 4, 2);
      }
      g.globalCompositeOperation = 'source-over';
      g.imageSmoothingEnabled = false;
    } else {
      // Morning: a flat grey sky over everything
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = 'rgba(170,176,186,.16)'; g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (s.light === 'dusk') { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(255,140,60,.08)'; g.fillRect(0, 0, this.canvas.width, this.canvas.height); }

    // Sparse drizzle, never a story glitch. Pixel streaks are omitted with reduced motion.
    if (s.motion && s.light !== 'morning') {
      g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      g.fillStyle = 'rgba(177,204,210,.22)';
      for (let i = 0; i < 48; i++) {
        const x = (i * 137.7 + s.time * 0.025) % this.cssW;
        const y = (i * 89.1 + s.time * 0.21) % this.cssH;
        g.fillRect(Math.floor(x), Math.floor(y), 1, 5);
      }
    }

    // Labels, in screen space at full resolution
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const toScreen = (wx: number, wy: number): [number, number] => [(wx - cx) * this.zoom, (wy - cy) * this.zoom];
    const px = s.player.x, py = s.player.y;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    type Box = { x: number; y: number; w: number; h: number };
    const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const silhouettes: Box[] = sprites.filter(p => p.alpha > 0.3).map(p => {
      const [x, y] = toScreen(p.x * TILE + 2, p.y * TILE - 7);
      return { x, y, w: 13 * this.zoom, h: 23 * this.zoom };
    });
    const occupied = [...silhouettes, ...this.occlusions];
    this.labelBoxes = [];
    const put = (text: string, x: number, y: number, alpha: number, bg: string) => {
      g.font = '600 12px "Inter Variable", Inter, system-ui, sans-serif';
      const max = Math.min(320, this.cssW - 24);
      const key = `${max}:${text}`;
      let layout = this.labelLayout.get(key);
      if (!layout) {
        const lines: string[] = []; let line = '';
        for (const word of text.split(' ')) {
          if (line && g.measureText(line + ' ' + word).width > max - 16) { lines.push(line); line = word; }
          else line += (line ? ' ' : '') + word;
        }
        if (line) lines.push(line);
        // A single long name is fitted to the bubble without overflowing.
        layout = { lines, w: Math.min(max, Math.max(...lines.map(l => g.measureText(l).width)) + 16), h: lines.length * 14 + 6 };
        if (this.labelLayout.size > 200) this.labelLayout.clear();
        this.labelLayout.set(key, layout);
      }
      const { lines, w, h } = layout;
      const bx = Math.max(8, Math.min(this.cssW - w - 8, x - w / 2));
      for (const offset of [0, -22, -44, 58, 80]) {
        const r = { x: bx, y: y + offset - h, w, h };
        if (r.y < 60 || r.y + h > this.cssH - 80 || occupied.some(t => overlaps(r, t))) continue;
        occupied.push(r); this.labelBoxes.push({ ...r, text });
        g.globalAlpha = alpha; g.fillStyle = bg;
        g.beginPath(); g.roundRect(r.x, r.y, w, h, 5); g.fill();
        g.fillStyle = '#f4f2ea';
        lines.forEach((l, i) => g.fillText(l, r.x + w / 2, r.y + 10 + i * 14, w - 12));
        g.globalAlpha = 1;
        return;
      }
    };
    const ppl = [...s.people].filter(p => p.name && p.alpha >= 0.3).sort((a, b) => Number(!!b.highlight) - Number(!!a.highlight) || Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
    for (const p of ppl) {
      const d = Math.hypot(p.x - px, p.y - py), a = p.highlight ? 1 : Math.max(0, Math.min(1, 1 - (d - 4) / 3));
      if (a <= 0) continue;
      const [sx, sy] = toScreen(p.x * TILE + 8, p.y * TILE - 9);
      put(p.highlight || p.name === 'Coordinator 0347' ? (p.label ?? p.name!) : p.name!, sx, sy, a * p.alpha, p.outline ? '#3c4250' : '#12161e');
    }
    for (const b of buildings) {
      const d = Math.hypot(b.door.x - px, b.door.y - py), a = Math.max(0, Math.min(1, 1 - (d - 7) / 4));
      if (a <= 0) continue;
      const top = b.door.y === b.y;
      const [sx, sy] = toScreen((b.x + b.w / 2) * TILE, top ? (b.y + 0.9) * TILE : (b.y + b.h - 1.1) * TILE);
      put(b.sign, sx, sy, a, b.id === 'centre' || b.id === 'services' ? '#1f5243' : '#12161e');
    }

    if (s.glitch > 0) this.glitch(s.glitch, s.time);
  }

  /** The one glitch (Unapplied): slices of the picture shifted, colour split. */
  private glitch(strength: number, time: number) {
    const g = this.g, c = this.canvas, h = c.height, w = c.width;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const slices = 9;
    for (let i = 0; i < slices; i++) {
      const sy = Math.floor(((Math.sin(time * 0.013 + i * 7.1) + 1) / 2) * h), sh = Math.max(2, Math.floor(h / 30 * (1 + (i % 3))));
      const off = Math.round(Math.sin(time * 0.05 + i) * 40 * strength);
      g.drawImage(c, 0, sy, w, sh, off, sy, w, sh);
    }
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.25 * strength;
    g.drawImage(c, 6 * strength, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
}
