// Tracked changes: the old value struck through beside the new, a fading highlight, "Updated just now",
// the banner on the player's own records, and version history.
import { ui } from '../content';
import { hhmm } from '../ui';

export const freshMs = 3000;
/** "Updated just now", or "Updated 22:14" after a minute. */
export const updated = (at: number, now: number) => `<span class="updated">${ui.updated(now - at < 60_000 ? null : hhmm(at))}</span>`;
/** The old value struck through, the new one highlighted while fresh. */
export const tracked = (before: string, after: string, at: number, now: number) =>
  `<span class="tracked${now - at < freshMs ? ' fresh' : ''}"><del>${before}<span class="visually-hidden">${ui.removed}</span></del> <ins>${after}</ins></span>`;

export interface Version { who: string; what: string; at: number }
/** "3 versions · You · 0347 · auto", opening the list (newest first). `short` names each version's author briefly. */
export function versionHistory(versions: Version[], short: string[]) {
  return `<details class="versions"><summary>${ui.versions(versions.length, short)}</summary><ol reversed>${[...versions].map((v, i) => ({ v, n: i + 1 })).reverse()
    .map(({ v, n }) => `<li>${ui.version(n, v.who, v.what, hhmm(v.at))}</li>`).join('')}</ol></details>`;
}
/** "This record was updated by {who}. View changes" */
export const banner = (who: string) => `<div class="banner" role="note"><span class="banner-icon" aria-hidden="true">i</span><p>${ui.banner(who)} <button type="button" class="link" data-action="view-changes">${ui.viewChanges}</button></p></div>`;
