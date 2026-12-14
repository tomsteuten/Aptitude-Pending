// People who move: the player and the town's residents. Grid movement with smooth steps; A* paths for taps and walks.
import { findPath, walkable, nearestWalkable } from './map';
import type { Look } from './sprites';

export interface Actor {
  id: string;
  name: string;
  label?: string;
  look: Look;
  /** Position in tiles; fractional while stepping. */
  x: number; y: number;
  /** The tile the actor occupies (the destination of the current step). */
  tx: number; ty: number;
  dir: number;
  path: [number, number][];
  speed: number; // tiles per second
  walkTime: number;
  alpha: number;
  fade: number; // per second; negative fades out
  outline?: boolean;
  solid: boolean;
  /** Called once when a path ends. */
  arrive?: () => void;
}

export function makeActor(id: string, name: string, look: Look, x: number, y: number, dir = 0): Actor {
  return { id, name, look, x, y, tx: x, ty: y, dir, path: [], speed: 3.2, walkTime: 0, alpha: 1, fade: 0, solid: true };
}

const dirOf = (dx: number, dy: number) => dy > 0 ? 0 : dx < 0 ? 1 : dx > 0 ? 2 : 3;
export const facing = (dir: number): [number, number] => [[0, 1], [-1, 0], [1, 0], [0, -1]][dir] as [number, number];

export function moving(a: Actor) { return a.x !== a.tx || a.y !== a.ty || a.path.length > 0; }
export function frameOf(a: Actor) { return moving(a) ? Math.floor(a.walkTime * a.speed * 2) % 4 : 0; }

/** Walk a path to (x, y). Returns false when there is no way there. */
export function walkTo(a: Actor, x: number, y: number, blockers?: (x: number, y: number) => boolean, arrive?: () => void): boolean {
  const target = walkable(x, y) ? [x, y] as [number, number] : nearestWalkable(x, y);
  if (!target) return false;
  const p = findPath(a.tx, a.ty, target[0], target[1], blockers);
  if (!p) return false;
  a.path = p;
  a.arrive = arrive;
  if (!p.length && arrive) { a.arrive = undefined; arrive(); }
  return true;
}
/** Jump straight to a tile (reduced motion, restore, scripted placement). */
export function place(a: Actor, x: number, y: number, dir?: number) {
  a.x = a.tx = x; a.y = a.ty = y; a.path = [];
  if (dir !== undefined) a.dir = dir;
}

/** Advance an actor by dt seconds. `blocked` says whether a tile is taken by someone else. */
export function update(a: Actor, dt: number, blocked: (x: number, y: number, self: Actor) => boolean) {
  if (a.fade) { a.alpha = Math.max(0, Math.min(1, a.alpha + a.fade * dt)); if (a.alpha === 0 || a.alpha === 1) a.fade = 0; }
  let budget = a.speed * dt;
  while (budget > 0) {
    if (a.x === a.tx && a.y === a.ty) {
      const next = a.path[0];
      if (!next) {
        if (a.arrive) { const f = a.arrive; a.arrive = undefined; f(); }
        break;
      }
      const [nx, ny] = next;
      a.dir = dirOf(nx - a.tx, ny - a.ty);
      if (blocked(nx, ny, a)) {
        // Someone is in the way: wait a moment, and give up the path if it stays blocked.
        a.walkTime += dt;
        if (a.walkTime > 1.2) { a.path = []; a.walkTime = 0; }
        break;
      }
      a.path.shift();
      a.tx = nx; a.ty = ny;
    }
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.abs(dx) + Math.abs(dy);
    const s = Math.min(d, budget);
    a.x += Math.sign(dx) * Math.min(Math.abs(dx), s);
    a.y += Math.sign(dy) * Math.min(Math.abs(dy), s);
    if (Math.abs(a.tx - a.x) < 1e-4) a.x = a.tx;
    if (Math.abs(a.ty - a.y) < 1e-4) a.y = a.ty;
    budget -= s;
  }
  if (moving(a)) a.walkTime += dt; else a.walkTime = 0;
}

/** One keyboard step for the player. Returns true if they moved (or turned). */
export function stepPlayer(a: Actor, dir: number, blocked: (x: number, y: number, self: Actor) => boolean): boolean {
  if (a.x !== a.tx || a.y !== a.ty) return false;
  a.path = []; a.arrive = undefined;
  a.dir = dir;
  const [dx, dy] = facing(dir);
  const nx = a.tx + dx, ny = a.ty + dy;
  if (!walkable(nx, ny) || blocked(nx, ny, a)) return false;
  a.tx = nx; a.ty = ny;
  return true;
}
