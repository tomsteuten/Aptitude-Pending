// Shared rendering helpers for every day: formatting, controls, and the few phrases that depend on the player.
import { items, declaration, restart, deadline, locations, ui } from './content';
import { signatureSvg } from './signature';
import type { Notice, State } from './state';

export const escape = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const pad = (n: number) => String(n).padStart(2, '0');
export const hhmm = (ms: number) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const hhmmss = (ms: number) => `${hhmm(ms)}:${pad(new Date(ms).getSeconds())}`;
const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** A local date such as "Sat 29 Nov". */
export const shortDate = (ms: number) => { const d = new Date(ms); return `${shortDays[d.getDay()]} ${d.getDate()} ${shortMonths[d.getMonth()]}`; };
/** Midnight local time on the day of `ms`, moved by `days`. */
export const localDay = (ms: number, days = 0) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + days); return d.getTime(); };
/** A clock time, with the date when it is not on the same calendar day as `now`: "23:40", "Sun 30 Nov, 00:20". */
export const clock = (ms: number, now: number) => new Date(ms).toDateString() === new Date(now).toDateString() ? hhmm(ms) : `${shortDate(ms)}, ${hhmm(ms)}`;
/** "Intake 15 departure: 23:40 → 22:55" */
export const departureChange = (from: number, to: number) => deadline.change(clock(from, from), clock(to, from));
/** Feed time: the time alone today, with the date on earlier days. */
export const feedTime = (ms: number) => { const d = new Date(ms); return d.toDateString() === new Date().toDateString() ? hhmmss(ms) : `${d.getDate()} ${shortMonths[d.getMonth()]} ${hhmm(ms)}`; };
export const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
export function duration(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return plural(s, 'second');
  if (s < 3600) return plural(Math.round(s / 60), 'minute');
  return plural(Math.round(s / 3600), 'hour');
}

export const nameOf = (s: State) => escape(s.name);
export const thanks = (s: State) => s.name ? `Thank you, ${nameOf(s)}.` : 'Thank you.';
export const you = (s: State) => s.name ? `${nameOf(s)} (you)` : 'You';
/** "Good morning", "Good afternoon" or "Good evening" by local time, with the player's name if given. */
export function greeting(s: State, now: number) {
  const h = new Date(now).getHours();
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
  return `Good ${part}${s.name ? `, ${nameOf(s)}` : ''}.`;
}
export const itemNumber = (id: string) => items.find(i => i.id === id)!.number;
/** Matrix options are named by letter; text options are quoted. */
export const optionName = (id: string, i: number) => { const item = items.find(x => x.id === id)!; return item.matrix ? `option ${String.fromCharCode(65 + i)}` : `'${item.options[i]}'`; };

export const button = (text: string, action: string, primary = false, disabled = false, extra = '') =>
  `<button type="button" data-action="${action}" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''} ${extra}>${text}</button>`;
export const radios = (name: string, options: string[], selected: number | undefined | null, letters = true) =>
  `<div class="options">${options.map((o, i) => `<label class="option"><input type="radio" name="${name}" value="${i}" ${selected === i ? 'checked' : ''}/>${letters ? `<span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span>` : ''}<span>${o}</span></label>`).join('')}</div>`;

export const approvedBy = (s: State) => s.signature ? `<div class="approved"><span class="approved-label">${declaration.approvedBy}</span>${signatureSvg(s.signature)}</div>` : '';
export const restartLink = () => `<p class="restart" data-restart>${restartButton()}</p>`;
export const restartButton = () => `<button type="button" class="link" data-action="reset">${restart.label}</button>`;
/** Start a new application, confirmed on the page, in the link's place (prototype 23, Muse playtest). Focus goes to the question. */
export const restartConfirm = () => `<span class="reset-confirm" role="group" aria-labelledby="reset-question"><span class="reset-question" id="reset-question" tabindex="-1">${restart.confirm}</span>
  <span class="actions wrap">${button(restart.clear, 'reset-confirm', true)}${button(restart.cancel, 'reset-cancel')}</span></span>`;

/** A site photograph as an attachment: a labelled thumbnail button that opens the photograph in a dialog.
 * The thumbnail is decorative (the label names it); the opened photograph carries the full alt text. */
export const attachment = (key: keyof typeof locations) => {
  const p = locations[key];
  const src = `${import.meta.env.BASE_URL}${p.src}`;
  return `<button type="button" class="attachment" data-action="attachment" data-photo="${key}" aria-haspopup="dialog"><img class="thumb" src="${src}" alt="" width="72" height="48" decoding="async"/>
  <span class="attachment-text"><span class="attachment-label">${p.label}</span><span class="caption">${p.caption}</span></span><span class="attachment-open" aria-hidden="true">${ui.openAttachment.split(' ')[0]}</span></button>`;
};
/** The opened attachment, for the dialog. */
export const attachmentView = (key: keyof typeof locations) => {
  const p = locations[key];
  return `<figure class="location"><img src="${import.meta.env.BASE_URL}${p.src}" alt="${escape(p.alt)}" width="${p.width ?? 960}" height="${p.height ?? 480}" decoding="async"/><figcaption>${p.caption}</figcaption></figure>`;
};

// ---- Noticing: one note at the top of the next screen ------------------------------------------------
export function noticeText(n: Notice | null) {
  if (!n) return '';
  if (n.kind === 'away') return n.moved ? `${deadline.away(duration(n.duration))} ${departureChange(...n.moved)}.${n.moved[1] <= Date.now() ? ` ${deadline.passed}` : ''}` : `You left this page for ${duration(n.duration)}. Your place in the queue was held.`;
  if (n.kind === 'changed') return `You changed your answer to Item ${itemNumber(n.item)}. Both responses have been kept.`;
  if (n.kind === 'considered') return `You considered ${optionName(n.item, n.option)} for ${plural(n.seconds, 'second')}.`;
  return `You took ${n.seconds} seconds on Item ${itemNumber(n.item)}. Most candidates take 9.`;
}
export const noticeSlot = (s: State) => `<p id="notice" class="observed" ${s.notice ? '' : 'hidden'}>${noticeText(s.notice)}</p>`;

/** The card in the click path at the end of a stage: the departure has been brought forward. The player continues past it.
 * When the new time had already passed as the move was made, one line says so (prototype 22). */
export const departureCard = ({ from, to, at }: { from: number; to: number; at: number }, noted: boolean) => `<section class="dep-card" id="dep-card" aria-labelledby="dep-card-title"${noted ? '' : ' tabindex="-1"'}>
  <h2 id="dep-card-title">${deadline.movedTitle}</h2>
  <p class="dep-card-change"><del>${clock(from, from)}</del><span class="visually-hidden"> (was)</span> <span aria-hidden="true">→</span><span class="visually-hidden"> now</span> <strong>${clock(to, from)}</strong></p>
  ${to <= at ? `<p class="dep-card-passed">${deadline.passed}</p>` : ''}
  ${noted ? '' : `<div class="actions">${button(deadline.continue, 'continue-departure', true)}</div>`}</section>`;
