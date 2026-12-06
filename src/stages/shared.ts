// Phrases every stage uses that depend on the player's own answers. Everything the player typed is escaped here.
import { methods, preference, relationships, stage2, people, threshold, departureReasons, header, ui, type PersonId } from '../content';
import { methodIndex, countAt, refusals, type State } from '../state';
import { escape, num, sig, personRow, receipt, clock } from '../ui';

/** The player's person (their emergency contact's first name), escaped. */
export const contact = (s: State) => escape(s.contactName);
/** "Sam, brother or sister" (Other: the name alone). */
export const contactLabel = (s: State) => s.rel < 0 || s.rel === relationships.length - 1 ? contact(s) : `${contact(s)}, ${relationships[s.rel].toLowerCase()}`;
/** Item 02's answer, as it reads on the page: "in writing (your preference, Item 02)". */
export const method = (s: State) => `${methods[methodIndex(s)]} ${preference}`;
export const methodShort = (s: State) => methods[methodIndex(s)];
export const noPlace = (s: State) => `${stage2.receipt.noPlace} · ${method(s)}`;
export const nameOf = (id: PersonId) => people[id].name;

/** The receipt for an applied response in Stage 2: what was decided, the signature, the count, and who is out. */
export function appliedReceipt(s: State, at: number, decided: [string, string][], out: PersonId, extra = '') {
  const n = countAt(s, at);
  return `${receipt([...decided, [stage2.receipt.approvedBy, sig(s.signature)], [stage2.receipt.basis, `${stage2.receipt.basisLine(`<span class="count">${num(n)}</span>`)}${n >= threshold ? `<br><strong>${stage2.receipt.standing}</strong>` : ''}`]])}
  ${personRow(out, { out: true, tag: noPlace(s) })}${extra}<p class="as-applied">Responses are recorded as applied.</p>`;
}

/** The alert card for a response that cannot be applied, with its cost. */
export function refusedCard(s: State, at: number, reason: string, pending: string, extra = '') {
  const n = refusals(s).indexOf(at) + 1;
  return `<div class="alert-card" role="group" aria-label="${stage2.unapplied}"><p>${reason}</p><p><strong>${stage2.unapplied}</strong></p>${extra}<p>${pending}</p>
  <p class="cost">${n === 1 ? stage2.firstCost(contact(s)) : `<strong>${stage2.secondCost(contact(s))}</strong>`}</p></div>`;
}

/** A departure move made at `at`, in the click path: "Intake 15 departure brought forward · {why}: ~~21:35~~ → 21:32". */
export function moveNotice(s: State, at: number, extra = '') {
  const e = s.events.find(x => x.type === 'departure' && x.at === at);
  if (!e || e.type !== 'departure') return extra ? `<p class="notice">${extra}</p>` : '';
  const why = departureReasons[e.reason];
  const change = e.from === null ? `<strong>${clock(e.to, e.at)}</strong>` : `<del>${clock(e.from, e.at)}</del><span class="visually-hidden"> (was)</span> → <strong>${clock(e.to, e.at)}</strong>`;
  return `<p class="notice dep-notice"><strong>${e.from === null ? header.departs : `${ui.notes.departure}${why ? ` · ${why}` : ''}:`}</strong> ${change}${extra ? `<br>${extra}` : ''}</p>`;
}
/** Log lines for a response that could not be applied (the `n`th). */
export const refusalLog = (s: State, n: number) => [`<strong>${stage2.log.unapplied}</strong>`, stage2.log.standing(n), ...(n === 2 ? [`<strong>${stage2.log.released(contact(s))}</strong>`] : [])];
