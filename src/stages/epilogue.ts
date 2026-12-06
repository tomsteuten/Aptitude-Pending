// The next morning, by ending (docs/stage-3.md). The player's first name appears here once: in their person's line.
import { morning } from '../content';
import { ending, personBoards, exclusions, count, standing, departedAt, find, type State } from '../state';
import { escape, hhmm, num, sig, restartLink } from '../ui';
import { contact, nameOf } from './shared';

export function morningLines(s: State): string[] {
  const k = ending(s) ?? 'coordinator';
  const p = contact(s), t = hhmm(departedAt(s)), n = count(s), reached = standing(s);
  const ex = exclusions(s);
  const elleryOut = ex.some(x => x.id === 'ellery');
  const gift = find(s, 'final')?.to ?? null;
  const personLine = personBoards(s) ? morning.fine(p, escape(s.name)) : morning.releasedSeat(p);
  const precedents = reached ? `${morning.standingPrefix} <strong>${morning.standing}</strong>` : morning.precedents(num(n));
  switch (k) {
    case 'declined': return [morning.departed(t), morning.declinedReleased(p), morning.elleryDeclined, `<strong>${morning.readvertised}</strong> ${morning.appointees('declined')}`];
    case 'left': return [
      morning.leftDeparted(t),
      ...(personBoards(s) ? [morning.leftBoarded(p), morning.leftWhere(p)] : [morning.leftReleased(p)]),
      `${morning.precedents(num(n))}${reached ? ` <strong>${morning.standingShort}</strong>` : ''}`,
      `<strong>${morning.leftYou}</strong>`];
    case 'revoked': return [
      `<strong>${morning.didNot}</strong>`, morning.basisWithdrawn,
      ...[...new Set(ex.map(x => x.id))].map(id => morning.pending(nameOf(id))),
      morning.precedents(num(n)), morning.still(p),
      `${morning.rescheduled} <strong>${morning.notRescheduled}</strong>`, morning.elleryRevoked,
      `<strong>${morning.readvertised}</strong>`];
    case 'exchange': return [
      morning.departed(t), morning.gaveBoarded(nameOf(gift!)), `${nameOf(gift!)}: ${morning.gift[gift!]}`,
      personLine,
      ...(gift === 'ellery' ? [] : [elleryOut ? morning.elleryOut : morning.elleryBees]),
      precedents,
      `<strong>${morning.readvertised}</strong> ${morning.appointees('gave place')}`];
    default: return [
      morning.departed(t), personLine, elleryOut ? morning.elleryOut : morning.elleryBees, precedents, morning.next,
      `<span class="approved-line">${morning.approved} ${sig(s.signature, 'signature small')}</span>`,
      ...(reached ? [morning.closed] : [])];
  }
}

export function morningPage(s: State) {
  const k = ending(s) ?? 'coordinator';
  return `<div class="eyebrow">${morning.eyebrow}</div><h1 tabindex="-1">${morning.titles[k]}</h1>
  <ol class="morning">${morningLines(s).map(l => `<li>${l}</li>`).join('')}</ol>
  ${restartLink()}`;
}
