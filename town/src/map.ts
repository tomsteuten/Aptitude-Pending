// Northgate: the town as data. Terrain from rectangles, buildings with doors, props. No drawing here (render.ts).

export const W = 60, H = 42, TILE = 16;

export const enum T { Grass, Road, Pave, Plaza, Water, Soil, Park, Hedge, Tree, Fence, Gravel, Kerb }
const SOLID = new Set<T>([T.Water, T.Hedge, T.Tree, T.Fence]);

export interface Rect { x: number; y: number; w: number; h: number }
export interface Building extends Rect {
  id: string;
  /** Where the door is, on the building's edge, and the walkable tile in front of it. */
  door: { x: number; y: number };
  front: { x: number; y: number };
  roof: string;
  sign: string;
  /** Short name for Places and descriptions. */
  name: string;
  /** Who lives here (an applicant's name), for windows at night and the morning. */
  resident?: string;
}
export type PropKind = 'lamp' | 'hive' | 'phonebox' | 'shelter' | 'board' | 'bench' | 'car' | 'letterbox' | 'shed' | 'gate' | 'chalk' | 'sign' | 'bin';
export interface Prop { kind: PropKind; x: number; y: number; w?: number; h?: number; solid?: boolean; id?: string; color?: string }

const tiles: T[] = new Array(W * H).fill(T.Grass);
const at = (x: number, y: number) => y * W + x;
export function tile(x: number, y: number): T { return x < 0 || y < 0 || x >= W || y >= H ? T.Hedge : tiles[at(x, y)]; }
function fill(r: Rect, t: T, only?: T) {
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++)
    if (x >= 0 && y >= 0 && x < W && y < H && (only === undefined || tiles[at(x, y)] === only)) tiles[at(x, y)] = t;
}
const R = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

// ---- Terrain -------------------------------------------------------------------------------------------
fill(R(0, 0, W, 1), T.Hedge); fill(R(0, H - 1, W, 1), T.Hedge); fill(R(W - 1, 0, 1, H), T.Hedge); fill(R(0, 0, 1, H), T.Hedge);
fill(R(1, 1, 2, H - 2), T.Water); // the canal
export const roads: Rect[] = [
  R(3, 18, 56, 2),   // High Street
  R(13, 9, 28, 2),   // Wren Street
  R(11, 2, 2, 32),   // Canal Row
  R(40, 1, 2, 41),   // Station Road (runs off the map at the bottom)
  R(13, 31, 27, 2),  // Allotment Lane
];
for (const r of roads) fill(R(r.x - 1, r.y - 1, r.w + 2, r.h + 2), T.Pave, T.Grass);
for (const r of roads) fill(r, T.Road);
fill(R(40, H - 1, 2, 1), T.Road); // the gap in the hedge where coaches leave
fill(R(42, 8, 17, 1), T.Pave);
fill(R(42, 9, 17, 8), T.Plaza);  // Market Square
fill(R(43, 28, 15, 12), T.Kerb); // Northgate Services car park
fill(R(42, 29, 1, 4), T.Pave);
// The allotments: fenced, soil beds, a gravel path, a gate on Canal Row.
fill(R(3, 22, 7, 18), T.Fence);
fill(R(4, 23, 5, 16), T.Soil);
fill(R(6, 23, 1, 16), T.Gravel); fill(R(4, 30, 5, 1), T.Gravel);
fill(R(9, 30, 1, 1), T.Gravel); // the gate
// The green between High Street and Allotment Lane.
fill(R(27, 22, 12, 7), T.Park);
fill(R(27, 25, 12, 1), T.Gravel); fill(R(32, 21, 1, 9), T.Gravel);
// Paths to doors set back from the pavement.
fill(R(9, 6, 1, 1), T.Gravel);

// ---- Buildings -------------------------------------------------------------------------------------------
const brick = '#7a4636', slate = '#4b5563', tile_ = '#8c4a3c', green = '#3f5f4f', stone = '#8a8478', blue = '#3c5470', ochre = '#8f6a3a';
const north = (x: number, id: string, no: number, name: string, roof: string, resident?: string): Building =>
  ({ id, x, y: 3, w: 5, h: 5, door: { x: x + 2, y: 7 }, front: { x: x + 2, y: 8 }, roof, sign: `${no} Wren Street${resident ? ` · ${resident.split(' ').pop()}` : ''}`, name, resident });
const south = (x: number, id: string, no: number, name: string, roof: string, resident?: string): Building =>
  ({ id, x, y: 12, w: 5, h: 5, door: { x: x + 2, y: 12 }, front: { x: x + 2, y: 11 }, roof, sign: `${no} Wren Street${resident ? ` · ${resident.split(' ').pop()}` : ''}`, name, resident });
const lane = (x: number, id: string, no: number, name: string, roof: string, resident?: string): Building =>
  ({ id, x, y: 34, w: 5, h: 5, door: { x: x + 2, y: 34 }, front: { x: x + 2, y: 33 }, roof, sign: `${no} Allotment Lane`, name, resident });

export const buildings: Building[] = [
  { id: 'home', x: 4, y: 4, w: 5, h: 5, door: { x: 8, y: 6 }, front: { x: 9, y: 6 }, roof: slate, sign: '3 Canal Row', name: 'Your flat' },
  { id: 'canal5', x: 4, y: 11, w: 5, h: 4, door: { x: 8, y: 13 }, front: { x: 9, y: 13 }, roof: tile_, sign: '5 Canal Row', name: '5 Canal Row', resident: 'V. Holm' },
  north(14, 'haddad', 12, "M. Haddad's house", tile_, 'M. Haddad'),
  north(20, 'kaur', 14, '14 Wren Street', slate, 'F. Kaur'),
  north(26, 'w16', 16, '16 Wren Street', brick, 'S. Varga'),
  north(32, 'mbeki', 18, '18 Wren Street', tile_, 'K. Mbeki'),
  south(14, 'moreau', 13, '13 Wren Street', slate, 'A. Moreau'),
  south(20, 'w15', 15, '15 Wren Street', tile_, 'E. Fitzroy'),
  south(26, 'tanaka', 17, '17 Wren Street', brick, 'Y. Tanaka'),
  south(32, 'w19', 19, '19 Wren Street', slate, 'L. Brennan'),
  { id: 'bank', x: 43, y: 2, w: 5, h: 6, door: { x: 45, y: 7 }, front: { x: 45, y: 8 }, roof: stone, sign: 'Harbour Bank', name: 'Harbour Bank' },
  { id: 'centre', x: 49, y: 1, w: 9, h: 7, door: { x: 53, y: 7 }, front: { x: 53, y: 8 }, roof: '#5d6b62', sign: 'Northgate Services · Allocation Centre (Old Library)', name: 'Allocation Centre' },
  { id: 'launderette', x: 14, y: 21, w: 6, h: 5, door: { x: 16, y: 21 }, front: { x: 16, y: 20 }, roof: blue, sign: 'Launderette · flat above: J. Okonkwo', name: "J. Okonkwo's flat (launderette)", resident: 'J. Okonkwo' },
  { id: 'pharmacy', x: 21, y: 21, w: 5, h: 5, door: { x: 23, y: 21 }, front: { x: 23, y: 20 }, roof: green, sign: 'Northgate Pharmacy', name: 'Northgate Pharmacy' },
  { id: 'colesworths', x: 44, y: 21, w: 10, h: 5, door: { x: 48, y: 21 }, front: { x: 48, y: 20 }, roof: ochre, sign: 'Colesworths · open till late', name: 'Colesworths' },
  lane(14, 'h0402', 17, '17 Allotment Lane', slate),
  lane(20, 'ibrahim', 19, '19 Allotment Lane', tile_, 'Z. Ibrahim'),
  lane(26, 'l21', 21, '21 Allotment Lane', brick, 'D. Nakamura'),
  lane(32, 'reyes', 23, '23 Allotment Lane', slate, 'O. Reyes'),
  { id: 'services', x: 52, y: 35, w: 6, h: 5, door: { x: 54, y: 35 }, front: { x: 54, y: 34 }, roof: '#6b7280', sign: 'Northgate Services · Departure point', name: 'Northgate Services' },
];

// ---- Trees and hedges ------------------------------------------------------------------------------------
const trees: [number, number][] = [
  [28, 23], [30, 27], [36, 23], [37, 28], [29, 28], [35, 27],
  [4, 2], [7, 2], [4, 18], [7, 16], [9, 2], [3, 11], [3, 16],
  [57, 21], [57, 26], 
  [21, 36], [27, 37], [33, 36], [38, 35], [38, 38], [13, 38], [24, 39],
  [38, 3], [38, 6], [38, 13], [38, 15], [14, 20 + 6], [20, 27],
];
for (const [x, y] of trees) if ((tile(x, y) === T.Grass || tile(x, y) === T.Park) && !buildings.some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)) tiles[at(x, y)] = T.Tree;

// ---- Props -----------------------------------------------------------------------------------------------
export const props: Prop[] = [
  // Streetlamps along the pavements. Lamps on Allotment Lane go out in Act 3 (id lane).
  ...[14, 20, 26, 32, 38].map(x => ({ kind: 'lamp' as const, x, y: 8 })),
  ...[5, 17, 29, 37, 47, 55].map(x => ({ kind: 'lamp' as const, x, y: 17 })),
  ...[10, 22, 34, 44, 52].map(x => ({ kind: 'lamp' as const, x, y: 20 })),
  ...[13, 4, 26].map(y => ({ kind: 'lamp' as const, x: 13, y })),
  ...[19, 25, 31, 37].map(x => ({ kind: 'lamp' as const, x, y: 30, id: 'lane' })),
  ...[44, 50, 56].map(x => ({ kind: 'lamp' as const, x, y: 9 })),
  { kind: 'lamp', x: 39, y: 34 }, { kind: 'lamp', x: 39, y: 24 },
  { kind: 'lamp', x: 45, y: 29 }, { kind: 'lamp', x: 53, y: 29 }, { kind: 'lamp', x: 57, y: 33 },
  { kind: 'hive', x: 5, y: 26, solid: true, id: 'hive1' }, { kind: 'hive', x: 7, y: 26, solid: true, id: 'hive2' },
  { kind: 'shed', x: 4, y: 35, w: 2, h: 2, solid: true },
  { kind: 'gate', x: 9, y: 30, id: 'gate' },
  { kind: 'phonebox', x: 28, y: 20, solid: true, id: 'phonebox' },
  { kind: 'shelter', x: 35, y: 20, w: 2, h: 1, solid: true, id: 'shelter' },
  { kind: 'board', x: 46, y: 33, w: 2, h: 1, solid: true, id: 'timetable' },
  { kind: 'sign', x: 44, y: 33, solid: true, id: 'depsign' },
  { kind: 'letterbox', x: 9, y: 5, solid: true, id: 'letterbox' },
  { kind: 'bench', x: 47, y: 13, w: 2, h: 1, solid: true }, { kind: 'bench', x: 53, y: 13, w: 2, h: 1, solid: true },
  { kind: 'bench', x: 29, y: 24, w: 2, h: 1, solid: true },
  { kind: 'car', x: 49, y: 29, w: 1, h: 2, solid: true, color: '#7d2e2e' }, { kind: 'car', x: 51, y: 29, w: 1, h: 2, solid: true, color: '#2e4a7d' },
  { kind: 'car', x: 56, y: 29, w: 1, h: 2, solid: true, color: '#b8b8b0' }, { kind: 'car', x: 44, y: 38, w: 1, h: 2, solid: true, color: '#4a4a4a' },
  { kind: 'bin', x: 19, y: 20 }, { kind: 'bin', x: 42, y: 12 },
  { kind: 'chalk', x: 16, y: 8, w: 2, h: 1, id: 'hopscotch' },
];
const lampSolid = false; // lamps are thin; walking past them should never snag.
void lampSolid;

/** The coach bay at the departure point (the coach is 6 × 2 tiles, facing east). */
export const coachBay = { x: 46, y: 36, w: 6, h: 2 };

// ---- Collision -----------------------------------------------------------------------------------------------
const blocked = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) blocked[i] = SOLID.has(tiles[i]) ? 1 : 0;
for (const b of buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) blocked[at(x, y)] = 1;
for (const p of props) if (p.solid) for (let y = p.y; y < p.y + (p.h ?? 1); y++) for (let x = p.x; x < p.x + (p.w ?? 1); x++) blocked[at(x, y)] = 1;
blocked[at(9, 30)] = 0; // the gate opens

/** Dynamic blockers (the coach, people) are passed in by the caller. */
export function walkable(x: number, y: number, extra?: (x: number, y: number) => boolean): boolean {
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  if (blocked[at(x, y)]) return false;
  return !(extra && extra(x, y));
}
export const buildingAt = (x: number, y: number) => buildings.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
export const byId = (id: string) => buildings.find(b => b.id === id)!;
export const propById = (id: string) => props.find(p => p.id === id)!;

// ---- Areas, for "Where am I?" --------------------------------------------------------------------------------
const areas: [Rect, string][] = [
  [R(42, 9, 17, 8), 'in Market Square'], [R(43, 28, 16, 13), 'at the departure point, Northgate Services'],
  [R(3, 22, 7, 18), 'at the allotments'], [R(27, 21, 12, 8), 'on the green'],
  [R(13, 8, 28, 4), 'on Wren Street'], [R(2, 17, 40, 4), 'on High Street'], [R(42, 17, 17, 5), 'on High Street, by Colesworths'],
  [R(10, 2, 4, 32), 'on Canal Row'], [R(13, 30, 28, 4), 'on Allotment Lane'], [R(39, 0, 4, 42), 'on Station Road'],
  [R(3, 2, 7, 9), 'outside your flat on Canal Row'],
];
/** Where a tile is, as a phrase that follows "You are" ("on Wren Street", "at the allotments"). */
export function areaName(x: number, y: number): string {
  for (const [r, n] of areas) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return n;
  return 'in a quiet corner of Northgate';
}
export function direction(dx: number, dy: number): string {
  const ns = dy < -2 ? 'north' : dy > 2 ? 'south' : '';
  const ew = dx < -2 ? 'west' : dx > 2 ? 'east' : '';
  return ns + (ns && ew ? '-' : '') + ew || 'here';
}

// ---- Pathfinding (A* on 4-neighbour tiles) -----------------------------------------------------------------------
export function findPath(sx: number, sy: number, tx: number, ty: number, extra?: (x: number, y: number) => boolean, limit = 6000): [number, number][] | null {
  if (sx === tx && sy === ty) return [];
  const key = (x: number, y: number) => y * W + x;
  const open: number[] = [key(sx, sy)];
  const g = new Map<number, number>([[key(sx, sy), 0]]);
  const f = new Map<number, number>([[key(sx, sy), Math.abs(tx - sx) + Math.abs(ty - sy)]]);
  const from = new Map<number, number>();
  const goal = key(tx, ty);
  let n = 0;
  while (open.length && n++ < limit) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (f.get(open[i])! < f.get(open[bi])!) bi = i;
    const cur = open.splice(bi, 1)[0];
    if (cur === goal) {
      const path: [number, number][] = [];
      let c = cur;
      while (c !== key(sx, sy)) { path.unshift([c % W, Math.floor(c / W)]); c = from.get(c)!; }
      return path;
    }
    const cx = cur % W, cy = Math.floor(cur / W);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, nk = key(nx, ny);
      if (nk !== goal && !walkable(nx, ny, extra)) continue;
      if (nk === goal && !walkable(nx, ny)) continue;
      // Prefer pavements and roads a little over grass, so walks look like walks.
      const t = tile(nx, ny);
      const cost = t === T.Grass || t === T.Park ? 1.4 : 1;
      const ng = g.get(cur)! + cost;
      if (ng < (g.get(nk) ?? Infinity)) {
        from.set(nk, cur); g.set(nk, ng); f.set(nk, ng + Math.abs(tx - nx) + Math.abs(ty - ny));
        if (!open.includes(nk)) open.push(nk);
      }
    }
  }
  return null;
}
/** The nearest walkable tile to (x, y), for taps on walls and roofs. */
export function nearestWalkable(x: number, y: number, extra?: (x: number, y: number) => boolean): [number, number] | null {
  for (let r = 0; r < 8; r++) {
    let best: [number, number] | null = null, bd = Infinity;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const nx = x + dx, ny = y + dy;
      if (walkable(nx, ny, extra)) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [nx, ny]; } }
    }
    if (best) return best;
  }
  return null;
}
