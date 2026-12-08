// Tracked changes: the old value struck through beside the new, a fading highlight, "Updated just now",
// and version history.
import { ui } from '../content';
import { hhmm } from '../ui';

export const freshMs = 3000;
/** "Updated just now", or "Updated 22:14" after a minute. */
export const updated = (at: number, now: number) => `<span class="updated">${ui.updated(now - at < 60_000 ? null : hhmm(at))}</span>`;
/** The old value struck through, the new one highlighted while fresh. */
export const tracked = (before: string, after: string, at: number, now: number) =>
  `<span class="tracked${now - at < freshMs ? ' fresh' : ''}"><del>${before}<span class="visually-hidden">${ui.removed}</span></del> <ins>${after}</ins></span>`;

export interface Version { label: string; value: string; at: number }
/** "Version history: 2 versions", opening the list (newest first): what each version is, and its value. */
export function versionHistory(versions: Version[]) {
  return `<details class="versions"><summary>${ui.versions(versions.length)}</summary><ol reversed>${[...versions].map((v, i) => ({ v, n: i + 1 })).reverse()
    .map(({ v, n }) => `<li>${ui.version(n, v.label, v.value, hhmm(v.at))}</li>`).join('')}</ol></details>`;
}
