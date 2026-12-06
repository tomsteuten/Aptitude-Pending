// The shared interface every stage implements. main.ts picks the stage that owns the current screen.
import type { Action, Event, Screen, State } from '../state';

/** One chat message. `text` is trusted markup (already escaped). */
export interface Msg { from: string; text: string; me?: boolean; offline?: boolean }

/** What a stage needs from the page. */
export interface Context {
  state(): State;
  /** Dispatch an action and redraw; `focus` names what to focus afterwards (default: the heading if the screen changed). */
  send(action: Action, focus?: string | null): void;
  announce(text: string): void;
  now(): number;
}

export interface Stage {
  screens: readonly Screen[];
  /** The main column for one of this stage's screens. */
  page(s: State, now: number): string;
  /** Message threads on the current screen, by key (`<div data-thread="key">`). Elements marked `data-after="key"` show once it has arrived. */
  threads?(s: State): Record<string, Msg[]>;
  /** A thread has arrived (also on a reload, at once). */
  arrived?(key: string, ctx: Context): void;
  /** Log lines for an event this stage owns, or null if it is not this stage's. */
  activity(e: Event, s: State): string[] | null;
  /** The sidebar: which stage's steps, and the current step. */
  step(s: State): { stage: 1 | 2 | 3; current: number };
  /** Handle a `data-action` click. Returns true if handled. */
  click?(action: string, el: HTMLElement, ctx: Context): boolean;
}
