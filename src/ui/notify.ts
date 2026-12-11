// Notifications: the bell and its list, and toasts. Derived from the event log; only stings and direct messages notify.
// Stings toast when they happen; messages that arrive while the player is looking at them are listed already read.
import { ui, messagePage, cliffhanger, epilogue, senderNames, watcherMessage, voicemail, reviewNote, applicants, notifiedLine, arrival, truth, finale } from '../content';
import { offerOutcome, notPlaced, intake14Placed, endedAt, truthAvailable, newsMethod, arrivalAt, emergencyContact, noticeAt, contactVoicemailAt, creditsShown, type State } from '../state';
import { ellerysLine, chosenName } from '../stages/epilogue';
import { hhmm, escape } from '../ui';
import { reducedMotion } from './motion';
import { cue } from '../sound';

/** `action` (phase 6g): the note does something when pressed, in its toast and in the bell (a stage click action). */
export interface Note { id: string; at: number; title: string; line: string; toast: boolean; action?: { label: string; name: string } }

export function notifications(s: State): Note[] {
  const out: Note[] = [];
  const end = endedAt(s);
  let beds: (number | null)[] = [];
  // v2 phase 6d: the undelivered Item 03 thread, listed read from when the Messages page first opens.
  const opened = s.visits.find(([screen]) => screen === 's2-messages')?.[1] ?? null;
  let undelivered = false;
  const notDelivered = () => { if (opened === null || undelivered) return; undelivered = true;
    out.push({ id: `nd-${opened}`, at: opened, title: messagePage.noteTitle, line: senderNames[intake14Placed(s)], toast: false }); };
  for (const e of s.events) {
    if (opened !== null && e.at >= opened) notDelivered();
    const note = (kind: string, n: Omit<Note, 'id' | 'at'>) => out.push({ id: `${kind}-${e.at}`, at: e.at, ...n });
    if (e.type === 'submitted') beds = e.beds;
    if (e.type === 'applied' && e.item === 'choice') note('r03', { ...ui.notes.r03, toast: true });
    else if (e.type === 'applied' && e.item === 'm2') note('r08', { ...ui.notes.r08, toast: true });
    else if (e.type === 'next-candidate' && !out.some(n => n.id.startsWith('e1-'))) note('e1', { title: cliffhanger.from, line: cliffhanger.ellery, toast: false });
    else if (e.type === 'delivered') note(`m${e.from}`, { title: ui.notes.message(senderNames[e.from]), line: ui.notes.applicant, toast: false });
    else if (e.type === 'approved') note('ok', { title: ui.notes.approved, line: notifiedLine(notPlaced(beds).map(i => applicants[i])), toast: true });
    // 0347's message is shown on the page once the Stage 3 departure card is passed (listed read).
    else if (e.type === 'departure-noted' && e.stage === 3 && !out.some(n => n.id.startsWith('c47-'))) note('c47', { title: watcherMessage.from, line: watcherMessage.text, toast: false });
    else if (e.type === 'voicemail' && !out.some(n => n.id.startsWith('vm-'))) note('vm', { title: voicemail.missed, line: voicemail.length, toast: false });
    else if (e.type === 'review') note('rv', { ...reviewNote(offerOutcome(s) === false), toast: true });
    // v2: the contact gets in touch after the ending, at 05:52 (listed already read). The bell escapes its text itself.
    else if ((e.type === 'final' || e.type === 'withdrawn') && e.at === end && truthAvailable(s)) {
      const c = emergencyContact(s)!.name, at = arrivalAt(end);
      out.push({ id: `ar-${at}`, at, title: arrival.lines[newsMethod(s)](c), line: truth.eyebrow(c), toast: false });
    }
    // Phase 6g: when the call ends, Northgate Today breaks the news; pressing it opens the news.
    else if (e.type === 'called') note('nb', { ...finale.roll.breaking, toast: true, action: { label: finale.roll.play, name: 'play-credits' } });
    else if (e.type === 'epilogue') {
      const chosen = chosenName(s);
      if (chosen) note('ch', { title: epilogue.chosenFrom(chosen), line: epilogue.chosenLine, toast: false });
      note('ep', { title: epilogue.from, line: ellerysLine(s), toast: false });
      // Phase 6b: the notice (07:40, unread, with a toast) and the voicemail "from" the contact (07:52, listed read).
      if (end !== null) {
        out.push({ id: `in-${noticeAt(end)}`, at: noticeAt(end), title: finale.notice.title, line: finale.notice.noteLine, toast: true });
        out.push({ id: `cv-${contactVoicemailAt(end)}`, at: contactVoicemailAt(end), title: finale.voicemail.missed(emergencyContact(s)?.name ?? null), line: finale.voicemail.label, toast: false });
      }
    }
  }
  notDelivered();
  return out.reverse();
}
/** A note with an action stays unread until it has done it (phase 6g: the news has been opened). */
export const isUnread = (s: State, n: Note) => n.toast && !s.read.includes(n.id) && !(n.action && creditsShown(s));
export const unreadCount = (s: State) => notifications(s).filter(n => isUnread(s, n)).length;

// ---- Bell ------------------------------------------------------------------------------------------
let open = false;
export const bellOpen = () => open;
const icon = '<svg class="bell-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a6 6 0 0 0-6 6v3.6L4.3 15.4a1 1 0 0 0 .9 1.6h13.6a1 1 0 0 0 .9-1.6L18 12.6V9a6 6 0 0 0-6-6Zm-2.4 15a2.5 2.5 0 0 0 4.8 0Z" fill="currentColor"/></svg>';

function panel(s: State) {
  const list = notifications(s);
  return `<h2 id="bell-title" class="bell-title">${ui.bellTitle}</h2>${list.length ? `<ol class="bell-list">${list.map(n => `<li class="${isUnread(s, n) ? 'unread' : ''}">
    <span class="note-title">${n.action ? `<button type="button" class="note-action" data-action="${n.action.name}">${escape(n.title)}</button>` : escape(n.title)}${isUnread(s, n) ? ` <span class="unread-tag">${ui.unread}</span>` : ''}</span><span class="note-line">${escape(n.line)}</span><time datetime="${new Date(n.at).toISOString()}">${hhmm(n.at)}</time></li>`).join('')}</ol>`
    : `<p class="empty">${ui.bellEmpty}</p>`}`;
}
export function bell(s: State) {
  const n = unreadCount(s);
  return `<div class="bell-wrap" id="bell-wrap"><button type="button" class="bell" id="bell" data-action="bell" aria-expanded="${open}" aria-controls="bell-panel" aria-label="${ui.bell(n)}">${icon}<span class="bell-count" aria-hidden="true" ${n ? '' : 'hidden'}>${n}</span></button>
  <div class="bell-panel" id="bell-panel" role="region" aria-labelledby="bell-title" ${open ? '' : 'hidden'}>${open ? panel(s) : ''}</div></div>`;
}
/** Update the count in place, so a focused bell keeps focus. */
export function refreshBell(s: State) {
  const b = document.querySelector<HTMLButtonElement>('#bell');
  if (!b) return;
  const n = unreadCount(s);
  b.setAttribute('aria-label', ui.bell(n));
  const c = b.querySelector<HTMLElement>('.bell-count')!;
  c.textContent = String(n); c.hidden = !n;
}
/** Open or close the list. Opening shows what was unread, then marks everything read. */
export function toggleBell(s: State, markRead: (ids: string[]) => void, force?: boolean) {
  open = force ?? !open;
  const p = document.querySelector<HTMLElement>('#bell-panel');
  const b = document.querySelector<HTMLElement>('#bell');
  b?.setAttribute('aria-expanded', String(open));
  if (p) { p.innerHTML = open ? panel(s) : ''; p.hidden = !open; }
  if (open) { markRead(notifications(s).filter(n => n.toast).map(n => n.id)); toasts().forEach(t => t.remove()); }
}

// ---- Toasts ----------------------------------------------------------------------------------------
export const toastMs = 6000;
const host = () => {
  let h = document.querySelector<HTMLElement>('#toasts');
  if (!h) {
    h = document.createElement('div');
    h.id = 'toasts'; h.className = 'toasts';
    h.setAttribute('aria-live', 'polite'); h.setAttribute('aria-relevant', 'additions');
    document.body.append(h);
  }
  return h;
};
const toasts = () => [...document.querySelectorAll<HTMLElement>('#toasts .toast')];
/** A toast belongs to the page it arrived on: when the page changes, any still showing go (the bell keeps them). */
export function clearToasts() { toasts().forEach(t => t.remove()); }

/** Show a toast, with the notice chime when sound is on. `onClose` runs when the player closes it (not when it times out).
 * An optional `action` adds one button that does something and closes the toast. */
export function toast(n: Note, onClose: () => void, action?: { label: string; run: () => void }) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.dataset.note = n.id;
  t.innerHTML = `<span class="toast-icon" aria-hidden="true">✓</span><p class="toast-text"><strong>${escape(n.title)}</strong> <span>${escape(n.line)}</span></p>
  ${action ? `<button type="button" class="toast-action secondary">${escape(action.label)}</button>` : ''}<button type="button" class="toast-close" aria-label="${ui.dismiss}"><span aria-hidden="true">×</span></button>`;
  let remaining = toastMs, started = Date.now(), timer = 0, hovered = false, focused = false;
  const remove = () => {
    clearTimeout(timer);
    if (t.contains(document.activeElement)) document.querySelector<HTMLElement>('#bell')?.focus();
    if (reducedMotion()) { t.remove(); return; }
    t.classList.add('leaving'); window.setTimeout(() => t.remove(), 200);
  };
  const run = () => { started = Date.now(); clearTimeout(timer); timer = window.setTimeout(remove, remaining); };
  const pause = () => { clearTimeout(timer); remaining = Math.max(0, remaining - (Date.now() - started)); };
  const resume = () => { if (!hovered && !focused) run(); };
  t.addEventListener('mouseenter', () => { hovered = true; pause(); });
  t.addEventListener('mouseleave', () => { hovered = false; resume(); });
  t.addEventListener('focusin', () => { if (!focused) { focused = true; pause(); } });
  t.addEventListener('focusout', e => { if (!t.contains(e.relatedTarget as Node)) { focused = false; resume(); } });
  t.querySelector('.toast-close')!.addEventListener('click', () => { onClose(); remove(); });
  if (action) t.querySelector('.toast-action')!.addEventListener('click', () => { action.run(); remove(); });
  const h = host();
  h.append(t);
  while (h.children.length > 3) h.firstElementChild!.remove();
  run();
  cue('notice');
}
