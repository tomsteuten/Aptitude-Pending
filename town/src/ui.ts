// Shared interface pieces: escaping, toasts, live announcements, the conversation panel.
export const BASE = import.meta.env.BASE_URL;
export const esc = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = <E extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<E>(sel);

export function slug(name: string) { return name.toLowerCase().replace(/\./g, '').replace(/\s+/g, '-'); }
/** An applicant's portrait (the original game's), outlined when they have no place. */
export function portrait(name: string, outlined = false, size = 72): string {
  return `<img class="portrait${outlined ? ' out' : ''}" src="${BASE}applicants/${slug(name)}${outlined ? '-out' : ''}.webp" width="${size}" height="${size}" alt="${esc(outlined ? `${name}, outlined` : name)}"/>`;
}
const portraitNames = new Set(['M. Haddad', 'J. Okonkwo', 'R. Ellery', 'F. Kaur', 'Y. Tanaka', 'Z. Ibrahim', 'K. Mbeki', 'O. Reyes', 'B. Mensah', 'A. Moreau']);
export const hasPortrait = (name: string) => portraitNames.has(name) || /^[A-Z]\. [A-Z][a-z]+$/.test(name);

// ---- Announcements (screen readers) and toasts ------------------------------------------------------------------
export function announce(text: string) {
  const live = $('#announce');
  if (!live) return;
  live.textContent = '';
  window.setTimeout(() => { live.textContent = text; }, 30);
}
export function toast(title: string, line = '', action?: { label: string; run: () => void }) {
  const box = $('#toasts');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'toast';
  t.dataset.at = String(Date.now());
  if (action && /phone/i.test(action.label)) t.dataset.phone = '1';
  t.innerHTML = `<strong>${title}</strong>${line ? `<span>${line}</span>` : ''}`;
  if (action) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn small'; b.textContent = action.label;
    b.addEventListener('click', () => { t.remove(); action.run(); });
    t.append(b);
  }
  const x = document.createElement('button');
  x.type = 'button'; x.className = 'toast-x'; x.setAttribute('aria-label', 'Dismiss'); x.textContent = '×';
  x.addEventListener('click', () => t.remove());
  t.append(x);
  box.prepend(t);
  while (box.children.length > 3) box.lastElementChild!.remove();
  window.setTimeout(() => t.classList.add('fade'), 9000);
  window.setTimeout(() => t.remove(), 10000);
}

/** A new act: toasts from the last one are stale (those made in the last moment belong to the new act). */
export function clearOldToasts() { const now = Date.now(); document.querySelectorAll<HTMLElement>('#toasts .toast').forEach(t => { if (now - Number(t.dataset.at) > 1500) t.remove(); }); }
/** Remove the toasts that say a given thing (when it stops being true). */
export function dismissToast(text: string) { document.querySelectorAll('#toasts .toast').forEach(t => { if (t.textContent?.includes(text)) t.remove(); }); }

/** Opening the phone answers every toast that asks you to open it. */
export function clearPhoneToasts() { document.querySelectorAll('#toasts [data-phone]').forEach(t => t.remove()); }

// ---- Conversations -----------------------------------------------------------------------------------------------
export interface Line { who: string; text: string; portrait?: string | null; outlined?: boolean; note?: string }
export interface Talk { lines: Line[]; choices?: string[]; title?: string }

let closeTalk: ((choice: number) => void) | null = null;
export const talking = () => closeTalk !== null;

/** Show a conversation one line at a time; resolves with the chosen option (or -1). Lines are already escaped HTML. */
export function talk(t: Talk): Promise<number> {
  const box = $('#talk')!;
  if (closeTalk) closeTalk(-1);
  const opener = document.activeElement as HTMLElement | null;
  return new Promise(resolve => {
    let i = 0;
    const finish = (choice: number) => {
      closeTalk = null;
      box.hidden = true; box.innerHTML = '';
      document.body.classList.remove('is-talking');
      if (opener && document.contains(opener) && opener !== document.body) opener.focus({ preventScroll: true });
      else ($('#town') as HTMLElement | null)?.focus({ preventScroll: true });
      resolve(choice);
    };
    closeTalk = finish;
    const show = () => {
      const l = t.lines[i], last = i === t.lines.length - 1;
      const face = l.portrait ? portrait(l.portrait, l.outlined, 64) : `<span class="portrait none" aria-hidden="true">${esc(l.who.replace(/[^A-Z0-9]/g, '').slice(0, 2) || '…')}</span>`;
      const choices = last && t.choices?.length
        ? `<div class="talk-choices">${t.choices.map((c, k) => `<button type="button" class="btn${k ? ' secondary' : ''}" data-choice="${k}">${c}</button>`).join('')}</div>`
        : `<div class="talk-choices"><button type="button" class="btn" data-next>${last ? 'Close' : 'Continue'}</button></div>`;
      box.innerHTML = `<div class="talk-inner">${face}<div class="talk-body">
        ${t.title && i === 0 ? `<p class="talk-title">${t.title}</p>` : ''}
        <p class="talk-who" id="talk-who">${l.who}</p><p class="talk-text" id="talk-text">${l.text}</p>${l.note ? `<p class="talk-note">${l.note}</p>` : ''}
        ${choices}<p class="talk-count" aria-hidden="true">${t.lines.length > 1 ? `${i + 1} / ${t.lines.length}` : ''}</p></div></div>`;
      box.hidden = false;
      document.body.classList.add('is-talking');
      const first = box.querySelector<HTMLButtonElement>('button');
      first?.focus({ preventScroll: true });
    };
    box.onclick = e => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      if (b.hasAttribute('data-next')) { if (i < t.lines.length - 1) { i++; show(); } else finish(-1); }
      else if (b.dataset.choice) finish(Number(b.dataset.choice));
    };
    box.onkeydown = e => { if (e.key === 'Escape' && !t.choices?.length) { e.preventDefault(); finish(-1); } };
    show();
  });
}
export function endTalk() { if (closeTalk) closeTalk(-1); }
