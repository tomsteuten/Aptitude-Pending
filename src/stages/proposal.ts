import { additionalInfo, applicantName, applicants, bedName, elleryIndex } from '../content';
import { portrait } from '../portrait';
import { intake14Placed, latestExchange, moved, notPlaced, type State } from '../state';
import { button } from '../ui';

function note(s: State, who: number) {
  if (who === elleryIndex) return 'Two beehives on the allotment. A sister on the Intake 13 list.';
  return additionalInfo(applicants[who], intake14Placed(s)) ?? '';
}

export function proposal(s: State, person?: number, target?: number) {
  const left = notPlaced(s.board);
  const incoming = person !== undefined && left.includes(person) ? person : left[0];
  const empty = s.board.indexOf(null);
  const bed = target !== undefined && target >= 0 && target < s.board.length ? target : empty >= 0 ? empty : s.board.length - 1;
  const outgoing = s.board[bed];
  const last = latestExchange(s);
  const intervention = moved(s);
  const result = last ? `<p class="notice" tabindex="-1" id="review-result">${applicantName(last.incoming)} assigned to ${bedName(last.bed)}.${last.outgoing === null ? '' : ' ' + applicantName(last.outgoing) + ' lost that place.'}</p>` : '';
  const amendment = intervention && !s.board.includes(elleryIndex) ? `<p class="observed"><strong>Amendment by 0347.</strong> Ellery was removed from ${bedName(intervention.bed)}. You can put them back before signing.</p>` : '';
  const opt = (value: number, current: number, label: string) => `<option value="${value}"${value === current ? ' selected' : ''}>${label}</option>`;
  return `${result}${amendment}${last ? button('Undo my last exchange', 'undo-exchange') : ''}
    <label for="review-person" class="field-label">Without a place (${left.length})</label>
    <select id="review-person" class="text">${left.map(i => opt(i, incoming, applicantName(i))).join('')}</select>
    <p class="person-row">${portrait(applicants[incoming], { out: true, size: 'md' })}<span>${note(s, incoming)}</span></p>
    <label for="review-bed" class="field-label">Offer a bed</label>
    <select id="review-bed" class="text">${s.board.map((i, b) => opt(b, bed, bedName(b) + ' · ' + (i === null ? 'Empty' : applicantName(i)))).join('')}</select>
    <div class="exchange-preview" aria-live="polite"><strong>${applicantName(incoming)} would take ${bedName(bed)}.</strong>
    <p>${outgoing === null ? 'This bed is empty.' : applicantName(outgoing) + ' would lose this place.'}</p>
    ${outgoing !== null && note(s, outgoing) ? `<p class="additional">${note(s, outgoing)}</p>` : ''}</div>
    ${button('Apply this change', 'review-exchange', false, false, `data-incoming="${incoming}" data-bed-index="${bed}" data-outgoing="${outgoing ?? ''}"`)}`;
}

export function updateProposal(s: State, focus?: string) {
  const region = document.querySelector<HTMLElement>('#proposal');
  if (!region) return;
  const person = Number(region.querySelector<HTMLSelectElement>('#review-person')?.value);
  const bed = Number(region.querySelector<HTMLSelectElement>('#review-bed')?.value);
  const active = region.contains(document.activeElement) ? (document.activeElement as HTMLElement).id : '';
  region.innerHTML = proposal(s, person, bed);
  const target = focus || active;
  if (target) document.getElementById(target)?.focus({ preventScroll: true });
}
