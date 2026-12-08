// The shared interface every stage implements. main.ts picks the stage that owns the current screen.
import type { Action, Event, Screen, State } from '../state';

export interface Sidebar {
  /** The section heading above the steps. */
  title: string;
  steps: string[];
  current: number;
  progress: { label: string; done: number; total: number } | null;
  /** The feed's heading. */
  feedTitle: string;
}

/** What a stage needs from the page: the current state, dispatch, and a live-region announcement. */
export interface Context {
  state(): State;
  /** Dispatch an action. `redraw` re-renders the whole page; otherwise only the sidebar feed and notice update. */
  send(action: Action, redraw?: boolean): void;
  announce(text: string): void;
  now(): number;
  /** Start any sting strikethroughs under `root` that have not played. */
  strikes(root?: ParentNode): void;
}

export interface Stage {
  screens: readonly Screen[];
  /** The main column for one of this stage's screens. */
  page(s: State, now: number): string;
  /** Feed lines for an event this stage owns, or null if it is not this stage's. */
  activity(e: Event, s: State): string[] | null;
  sidebar(s: State): Sidebar;
  /** Handle a `data-action` click. Returns true if handled. */
  click?(action: string, el: HTMLElement, ctx: Context): boolean;
  /** Wire up timers and observers after the page is rendered. */
  afterRender?(ctx: Context): void;
}
