// Shared rendering helpers: formatting, controls, and the pieces every stage uses (signature, receipts, people).
import { about, restart, people, photos, ui, type PersonId } from './content';
import { signatureSvg, type Signature } from './signature';
import { portrait } from './portrait';

export const escape = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const pad = (n: number) => String(n).padStart(2, '0');
export const hhmm = (ms: number) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const hhmmss = (ms: number) => `${hhmm(ms)}:${pad(new Date(ms).getSeconds())}`;
const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** A clock time, with the date when it is not on the same calendar day as `now`: "23:40", "Sun 30 Nov, 00:20". */
export const clock = (ms: number, now: number) => {
  const d = new Date(ms);
  return d.toDateString() === new Date(now).toDateString() ? hhmm(ms) : `${shortDays[d.getDay()]} ${d.getDate()} ${shortMonths[d.getMonth()]}, ${hhmm(ms)}`;
};
export const num = (n: number) => n.toLocaleString('en-GB');

export const button = (text: string, action: string, primary = false, extra = '') =>
  `<button type="button" data-action="${action}" class="${primary ? 'primary' : 'secondary'}" ${extra}>${text}</button>`;
/** Native radios in a fieldset with a legend. */
export const radios = (name: string, legend: string, options: string[], selected: number, opts: { hint?: string; error?: string; disabled?: boolean } = {}) =>
  `<fieldset class="field${opts.error ? ' invalid' : ''}" id="${name}-field"><legend>${legend}</legend>${opts.error ? `<p class="error" id="${name}-error">${opts.error}</p>` : ''}<div class="options">${options.map((o, i) =>
    `<label class="option"><input type="radio" name="${name}" value="${i}" ${selected === i ? 'checked' : ''} ${opts.disabled ? 'disabled' : ''}/><span>${o}</span></label>`).join('')}</div></fieldset>`;

/** A DocuSign-style tag: "Sign here" where a signature is required, or "Signed". */
export const signTag = (filled: boolean) => `<span class="sign-tag${filled ? ' filled' : ''}"><span class="sign-tag-label">${filled ? about.signed : about.signHere}</span></span>`;
export const sig = (s: Signature | null, cls = 'signature') => signatureSvg(s, cls);

/** A person's portrait and name, with an optional line and tag. Outlined means out. */
export function personRow(id: PersonId, o: { out?: boolean; line?: string; tag?: string; size?: 'sm' | 'md' } = {}) {
  const p = people[id];
  return `<div class="person-row${o.out ? ' out' : ''}">${portrait(p.name, { out: o.out, size: o.size ?? 'md' })}<div class="person-text"><span class="who">${p.name} <span class="num">· Candidate ${p.num}</span>${o.out ? '<span class="visually-hidden"> (outlined)</span>' : ''}</span>${o.line ? `<span class="line">${o.line}</span>` : ''}${o.tag ? `<span class="tag">${o.tag}</span>` : ''}</div></div>`;
}

/** A receipt: label/value rows. Values are trusted markup. */
export const receipt = (rows: [string, string][], id = '', attrs = '') => `<dl class="receipt"${id ? ` id="${id}"` : ''} ${attrs}>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;

/** A photograph as an attachment: a labelled thumbnail button that opens it in a dialog. */
export const attachment = (key: keyof typeof photos, label: string, caption: string) =>
  `<button type="button" class="attachment" data-action="photo" data-photo="${key}" aria-haspopup="dialog"><img class="thumb" src="${import.meta.env.BASE_URL}${photos[key].src}" alt="" width="72" height="48" decoding="async"/>
  <span class="attachment-text"><span class="attachment-label">${label}</span><span class="caption">${caption}</span></span></button>`;
export const photoView = (key: keyof typeof photos, caption: string, cls = '') => {
  const p = photos[key];
  return `<figure class="photo${cls ? ` ${cls}` : ''}"><img src="${import.meta.env.BASE_URL}${p.src}" alt="${escape(p.alt)}" width="${p.width}" height="${p.height}" decoding="async"/><figcaption>${caption}</figcaption></figure>`;
};

/** The "Updated" badge: the Service closed a loophole. */
export const updatedBadge = (text: string) => `<span class="updated-badge">${text}</span>`;
/** Coordinator 0347's chip. */
export const viewingChip = (text = ui.viewing) => `<span class="viewing"><span class="avatar" aria-hidden="true">47</span><span>${text}</span></span>`;

export const restartLink = () => `<p class="restart" data-restart>${restartButton()}</p>`;
export const restartButton = () => `<button type="button" class="link" data-action="reset">${restart.label}</button>`;
export const restartConfirm = () => `<span class="reset-confirm" role="group" aria-labelledby="reset-question"><span class="reset-question" id="reset-question" tabindex="-1">${restart.confirm}</span>
  <span class="actions wrap">${button(restart.clear, 'reset-confirm', true)}${button(restart.cancel, 'reset-cancel')}</span></span>`;
