// The approval tracker: Submitted → Under review → Approved. It waits for the player, who is the reviewer:
// their own number and name, beside a Sign here tag that fills with their signature when they approve.
import { ui } from '../content';
import { signatureSvg, type Signature } from '../signature';
import { hhmm } from '../ui';

export function tracker(submittedAt: number, approved: boolean, reviewer: string, signature: Signature | null, action: string | null = null) {
  const step = approved ? 2 : 1;
  const li = (label: string, i: number) => {
    const state = i < step || approved ? 'done' : i === step ? 'current' : 'todo';
    return `<li class="${state}" ${i === step ? 'aria-current="step"' : ''}><span class="tracker-dot" aria-hidden="true"></span><span>${label}${i === 0 ? ` · ${hhmm(submittedAt)}` : ''}</span>
    <span class="visually-hidden">${state === 'done' ? ` (${ui.tracker.done})` : state === 'current' ? ` (${ui.tracker.current})` : ''}</span></li>`;
  };
  return `<section class="tracker" id="tracker" aria-labelledby="tracker-title"><h2 id="tracker-title">${ui.tracker.title}</h2>
  <ol class="tracker-steps">${ui.tracker.steps.map(li).join('')}</ol>
  <p class="reviewer"><span class="reviewer-label">${ui.tracker.reviewer}:</span> <strong>${reviewer}</strong>${!approved && action ? signButton(action) : signTag(signature, approved)}</p></section>`;
}

/** Phase 6: where the player is the one to sign, the tag is the button that does it. */
const signButton = (action: string) => `<button type="button" class="sign-button" data-action="${action}" aria-label="${ui.signToApprove}">${signTag(null, false)}</button>`;

/** A DocuSign-style tag: "Sign here" where a signature is required, or "Signed" with the signature in it. */
export const signTag = (signature: Signature | null, filled: boolean) => filled
  ? `<span class="sign-tag filled"><span class="sign-tag-label">${ui.signed}</span>${signature ? signatureSvg(signature, 'signature small') : ''}</span>`
  : `<span class="sign-tag"><span class="sign-tag-label">${ui.signHere}</span></span>`;

