// One native modal dialog for the page (attachments, "View changes"). It lives outside #app so a re-render never removes it.
// showModal() keeps focus inside and makes the page behind it inert; Esc closes it; focus returns to the control that opened it.
import { ui } from '../content';

let opener: HTMLElement | null = null;
function host(): HTMLDialogElement {
  let d = document.querySelector<HTMLDialogElement>('#dialog');
  if (d) return d;
  d = document.createElement('dialog');
  d.id = 'dialog';
  d.className = 'dialog';
  d.setAttribute('aria-labelledby', 'dialog-title');
  d.addEventListener('click', e => {
    if ((e.target as HTMLElement).closest('[data-close]') || e.target === d) d!.close();
  });
  // Keep Tab inside the dialog, cycling through its controls.
  d.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const items = [...d!.querySelectorAll<HTMLElement>('button, summary, a[href], input, [tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
  });
  d.addEventListener('close', () => { if (opener?.isConnected) opener.focus(); opener = null; });
  document.body.append(d);
  return d;
}

/** Open the dialog with a title and body (body is trusted, already-escaped markup). */
export function openDialog(title: string, body: string, from: HTMLElement | null) {
  const d = host();
  opener = from;
  d.innerHTML = `<div class="dialog-head"><h2 id="dialog-title" tabindex="-1">${title}</h2><button type="button" class="secondary" data-close>${ui.close}</button></div><div class="dialog-body">${body}</div>`;
  if (!d.open) d.showModal();
  d.querySelector<HTMLElement>('[data-close]')?.focus();
}
