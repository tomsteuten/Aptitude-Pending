// The runner: plays the script (script.ts) against the player's inputs.
// Every input is logged and saved; on reload the script is replayed instantly from the log, so the page comes back
// exactly where it was. Delays (the contact typing) are only presentational: they are skipped while replaying.

export type PageId = 'posting' | 'about' | 'verify1' | 'item1' | 'declaration' | 'item2' | 'verify2' | 'offer' | 'list' | 'result' | 'record';
export type Input =
  | { k: 'portal'; page: PageId; data: Record<string, string>; at: number }
  | { k: 'sign'; at: number }
  | { k: 'choice'; i: number; at: number }
  | { k: 'text'; v: string; at: number };
export type Portal = Extract<Input, { k: 'portal' }>;

export interface Bubble { from: 'c' | 'me'; text: string; quote?: string; status?: string }
export type Pending = { kind: 'choice'; labels: string[] } | { kind: 'text'; placeholder: string } | null;
export interface PageOpts { banner?: string; [key: string]: unknown }

/** What the runner asks of the page. */
export interface View {
  page(id: PageId, opts: PageOpts): void;
  bubble(b: Bubble, live: boolean): void;
  typing(on: boolean): void;
  pending(p: Pending): void;
  header(h: 'close' | 'coach', live: boolean): void;
  sound(name: 'stamp', live: boolean): void;
  focusChat(live: boolean): void;
}

export interface Save { v: 1; inputs: Input[]; seen: number }
export const storageKey = 'dont-sign:v1';

const pages: PageId[] = ['posting', 'about', 'verify1', 'item1', 'declaration', 'item2', 'verify2', 'offer', 'list', 'result', 'record'];
const str = (x: unknown) => typeof x === 'string';
const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
function validInput(x: unknown): x is Input {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  if (!num(o.at)) return false;
  switch (o.k) {
    case 'portal': return pages.includes(o.page as PageId) && !!o.data && typeof o.data === 'object'
      && Object.values(o.data as object).every(str);
    case 'sign': return true;
    case 'choice': return Number.isInteger(o.i) && (o.i as number) >= 0 && (o.i as number) < 10;
    case 'text': return str(o.v) && (o.v as string).length <= 2000;
    default: return false;
  }
}
/** A saved game, or null if there is none or it doesn't check out (then a fresh game starts). */
export function restore(raw: string | null): Save | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    if (s?.v !== 1 || !Array.isArray(s.inputs) || !s.inputs.every(validInput) || !Number.isInteger(s.seen) || s.seen < 0) return null;
    return s as Save;
  } catch { return null; }
}

export interface Options { fast: boolean; autoUntil: string | null; now: () => number; store: (s: Save) => void }

export class Runner {
  readonly inputs: Input[];
  private pos = 0;
  private readonly savedCount: number;
  private seen: number;
  private bubbles = 0;
  private auto: boolean;
  private wake: (() => void) | null = null;
  readonly done: Partial<Record<PageId, Portal>> = {};
  signed = false;
  pendingNow: Pending = null;

  constructor(save: Save | null, private view: View, private opts: Options) {
    this.inputs = save ? [...save.inputs] : [];
    this.savedCount = this.inputs.length;
    this.seen = save?.seen ?? 0;
    this.auto = !!opts.autoUntil;
  }

  /** True while catching up (replaying a save, or skipping ahead with a playtest switch): nothing waits. */
  get instant() { return this.opts.fast || this.auto || this.pos < this.savedCount || this.bubbles < this.seen; }
  get live() { return !this.auto && this.pos >= this.savedCount && this.bubbles >= this.seen; }

  /** The page sends the player's input. */
  submit(i: Input) {
    this.inputs.push(i);
    this.save();
    const w = this.wake; this.wake = null; w?.();
  }
  private save() { this.opts.store({ v: 1, inputs: this.inputs, seen: Math.max(this.seen, this.bubbles) }); }

  private async next(def: () => Input): Promise<Input> {
    if (this.pos >= this.inputs.length && this.auto) this.submit({ ...def(), at: this.opts.now() } as Input);
    while (this.pos >= this.inputs.length) await new Promise<void>(r => { this.wake = r; });
    const i = this.inputs[this.pos++];
    if (i.k === 'portal') this.done[i.page] ??= i;
    if (i.k === 'sign') this.signed = true;
    return i;
  }

  /** Catching up never waits; `?fast` skips the contact's typing, but not `always` pauses (time to read a result). */
  private sleep(ms: number, always = false) {
    const skip = always ? this.auto || this.pos < this.savedCount || this.bubbles < this.seen : this.instant;
    return skip ? Promise.resolve() : new Promise<void>(r => setTimeout(r, ms));
  }

  /** A playtest switch skips to here. */
  mark(name: string) { if (this.auto && this.opts.autoUntil === name) { this.auto = false; this.seen = this.bubbles; this.save(); } }

  page(id: PageId, opts: PageOpts = {}) { this.view.page(id, opts); }
  header(h: 'close' | 'coach') { this.view.header(h, this.live); }
  stamp() { this.view.sound('stamp', this.live); }
  focusChat() { this.view.focusChat(this.live); }

  async awaitPortal(id: PageId, def: Record<string, string>): Promise<Portal> {
    while (!this.done[id]) await this.next(() => ({ k: 'portal', page: id, data: def, at: 0 }));
    return this.done[id]!;
  }
  /** Waits until the player presses Sign here on the declaration (or has already signed it). */
  async awaitSign() {
    while (!this.signed && !this.done.declaration) await this.next(() => ({ k: 'sign', at: 0 }));
  }

  /** The contact types, then sends a message. */
  async say(text: string, quote?: string) {
    if (!this.instant) {
      this.view.typing(true);
      await this.sleep(Math.min(2600, 650 + text.length * 28));
      this.view.typing(false);
    }
    const live = this.live;
    this.bubbles++;
    this.view.bubble({ from: 'c', text, quote }, live);
    if (live) this.save();
  }
  /** Typing that stops without a message. */
  async typing(ms: number) {
    if (this.instant) return;
    this.view.typing(true); await this.sleep(ms); this.view.typing(false); await this.sleep(500);
  }
  async pause(ms: number, always = false) { await this.sleep(ms, always); }
  /** The player's own message, sent by the game (after a choice or typed reply). */
  private mine(text: string, status?: string) { this.view.bubble({ from: 'me', text, status }, this.live); }

  /**
   * Reply choices. Returns the index chosen, or -1 if the player carried on with the form instead: submitting the
   * portal page `silence` while the choices were showing (or before they appeared).
   */
  async choose(labels: string[], silence?: PageId, status?: string): Promise<number> {
    if (silence && this.done[silence]) return -1;
    this.setPending({ kind: 'choice', labels });
    for (;;) {
      const i = await this.next(() => ({ k: 'choice', i: 0, at: 0 }));
      if (i.k === 'choice' && i.i < labels.length) { this.setPending(null); this.mine(labels[i.i], status); return i.i; }
      if (silence && this.done[silence]) { this.setPending(null); return -1; }
    }
  }
  /** A free-typed reply. */
  async type(placeholder: string, def: string): Promise<string> {
    this.setPending({ kind: 'text', placeholder });
    for (;;) {
      const i = await this.next(() => ({ k: 'text', v: def, at: 0 }));
      if (i.k === 'text') { this.setPending(null); this.mine(i.v); return i.v; }
    }
  }
  private setPending(p: Pending) { this.pendingNow = p; this.view.pending(p); }
}
