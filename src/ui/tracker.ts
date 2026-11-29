// The approval tracker: Submitted → Under review → Approved, advancing on its own. Used wherever something is approved
// without the player approving it. The reviewer is the player's own number, with their signature in a filled tag.
import { ui } from '../content';
import { signatureSvg, type Signature } from '../signature';
import { hhmm } from '../ui';

export function tracker(submittedAt: number, step: 0 | 1 | 2, signature: Signature | null) {
  const li = (label: string, i: number) => {
    const state = i < step || step === 2 ? 'done' : i === step ? 'current' : 'todo';
    return `<li class="${state}" ${i === step ? 'aria-current="step"' : ''}><span class="tracker-dot" aria-hidden="true"></span><span>${label}${i === 0 ? ` · ${hhmm(submittedAt)}` : ''}</span>
    <span class="visually-hidden">${state === 'done' ? ` (${ui.tracker.done})` : state === 'current' ? ` (${ui.tracker.current})` : ''}</span></li>`;
  };
  return `<section class="tracker" id="tracker" aria-labelledby="tracker-title"><h2 id="tracker-title">${ui.tracker.title}</h2>
  <ol class="tracker-steps">${ui.tracker.steps.map(li).join('')}</ol>
  <p class="reviewer"><span class="reviewer-label">${ui.tracker.reviewer}:</span> ${step === 2 ? `<strong>${ui.tracker.auto}</strong>${signTag(signature, true)}` : `<span class="muted">${ui.tracker.assigning}</span>`}</p></section>`;
}

/** A DocuSign-style tag: "Sign here" where a signature is required, or "Signed" with the signature in it. */
export const signTag = (signature: Signature | null, filled: boolean) => filled
  ? `<span class="sign-tag filled"><span class="sign-tag-label">${ui.signed}</span>${signature ? signatureSvg(signature, 'signature small') : ''}</span>`
  : `<span class="sign-tag"><span class="sign-tag-label">${ui.signHere}</span></span>`;

/** Placeholder rows while content loads. Hidden from screen readers, which hear `text`. */
export const skeleton = (rows: number, text: string) => `<div class="skeleton" role="status"><span class="visually-hidden">${text}</span>${Array.from({ length: rows }, () => '<span class="skeleton-row" aria-hidden="true"></span>').join('')}</div>`;
