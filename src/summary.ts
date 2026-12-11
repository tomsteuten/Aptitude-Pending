// v2 phase 5: the playtest run summary for "Send this to Tom" (docs/stage-4.md#phase-5-send-this-to-tom).
// Plain text built from the event log and the screen visits. Never anything the player typed: no name, no contact's name,
// no signature, no typed response, no time zone.
import { items, details, emergency, applicants, ellery, senderNames, messagePage, summaryScreens, prototypeLabel } from './content';
import {
  applied, ending, finalChoice, offerOutcome, startedAt, stayer, elleryConfirmed, ownConfirmed, recordedAllocation, elleryBed, releasedOnReview,
  withdrewBeforeOffer, onStage4, truthSeen, recordCount, called, creditsShown, type Event, type State,
} from './state';
import { hhmm, pad } from './ui';

/** Minutes and seconds: "4:07"; past an hour, "1:04:07". */
export const mss = (ms: number) => {
  const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, sec = t % 60;
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
};
const yes = (b: boolean) => b ? 'yes' : 'no';
const times = (n: number) => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
const screenName = (screen: string) => { const it = items.find(i => i.id === screen); return it ? `Item ${it.number} ${it.title}` : summaryScreens[screen] ?? screen; };

/** Time on each screen, in the order first seen, less time away from the tab. */
export function screenTimes(s: State, now: number): [string, number][] {
  const away = s.events.filter((e): e is Extract<Event, { type: 'away' }> => e.type === 'away');
  const totals = new Map<string, number>();
  s.visits.forEach(([screen, from], i) => {
    const to = i + 1 < s.visits.length ? s.visits[i + 1][1] : Math.max(now, from);
    // An absence belongs to the visit it ended in.
    const gone = away.filter(e => e.at > from && e.at <= to).reduce((n, e) => n + e.duration, 0);
    totals.set(screen, (totals.get(screen) ?? 0) + Math.max(0, to - from - gone));
  });
  return [...totals].map(([screen, ms]) => [screenName(screen), ms]);
}

function endingLine(s: State): string {
  const k = ending(s);
  if (k === 'withdraw') return withdrewBeforeOffer(s) ? 'Withdrew during the application' : onStage4(s) ? 'Withdrew at Departure' : 'Withdrew during the assessment';
  if (k === 'coordinator') return releasedOnReview(s) ? 'Coordinator, place released on review' : 'Coordinator, seat kept';
  if (k === 'exchange') return 'Exchange (gave their place)';
  if (k === 'unapplied') return 'Unapplied';
  return 'None yet';
}

function choices(s: State): string[] {
  const out: string[] = [];
  const about = s.events.find((e): e is Extract<Event, { type: 'about' }> => e.type === 'about');
  if (about) {
    const opt = (id: string) => { const q = details.find(d => d.id === id)!; return q.options[s.about[id]] ?? '?'; };
    out.push(`About you: relocate ${opt('relocate')} · dependants ${opt('dependants')} · health ${opt('health')} · contact is a ${emergency.relationship.options[about.relationship].toLowerCase()}`);
  }
  for (const item of items) {
    const a = applied(s, item.id);
    if (!a) continue;
    const note = item.id === 'choice' && a.value !== a.selected ? ` (recorded: ${item.options[a.value]})` : item.id === 'm2' ? ' (recorded: one figure fewer)' : '';
    out.push(`Item ${item.number} ${item.title}: ${item.options[a.selected]}${note}`);
  }
  if (about) {
    const changed = [...new Set(s.events.flatMap(e => e.type === 'changed' ? [items.find(i => i.id === e.item)!.number] : []))];
    out.push(`Changed answers: ${changed.length ? `Items ${changed.join(', ')}` : 'none'}`);
    const o = offerOutcome(s);
    out.push(`Offer: ${o === null ? 'not reached' : o ? 'accepted' : 'declined'}`);
    const w = s.events.filter(e => e.type === 'withdrawn').length, r = s.events.filter(e => e.type === 'resumed').length;
    if (w) out.push(`Withdrew: ${times(w)} · resumed ${times(r)}`);
  }
  const stages = (n: number) => s.events.filter(e => e.type === 'stage' && e.stage === n).length;
  if (stages(2)) {
    const replies = s.events.filter((e): e is Extract<Event, { type: 'replied' }> => e.type === 'replied');
    const reply = replies.length ? `"${replies[replies.length - 1].chose ? messagePage.chose : messagePage.didNot}"` : 'none';
    const allocation = recordedAllocation(s);
    out.push([`Assignment 2: played ${times(stages(2))}`, `reply to ${senderNames[stayer(s)]}: ${reply}`,
      `${ellery}'s record viewed: ${yes(s.events.some(e => e.type === 'viewed'))}`, `${ellery} put in a bed: ${yes(s.events.some(e => e.type === 'placed'))}`,
      `moved back by 0347: ${yes(s.events.some(e => e.type === 'moved'))}`,
      `approved: ${allocation === null ? 'not yet' : elleryBed(s) !== null ? `${ellery} in a bed` : `${ellery} not in a bed`}`].join(' · '));
  }
  if (stages(3)) {
    const opened = new Set(s.events.flatMap(e => e.type === 'audited' ? [e.record] : [])).size;
    const checked = (self: boolean) => s.events.some(e => e.type === 'checked' && e.self === self);
    out.push([`Assignment 3: played ${times(stages(3))}`, `records opened ${opened} of ${recordCount}`,
      ...(checked(false) ? [`${ellery}'s record confirmed: ${yes(elleryConfirmed(s))}`] : []),
      ...(checked(true) ? [`own record confirmed: ${yes(ownConfirmed(s))}`] : []),
      `voicemail played: ${yes(s.events.some(e => e.type === 'listened'))}`].join(' · '));
  }
  const f = finalChoice(s);
  if (f) out.push(`Departure: ${f.ending === 'coordinator' ? 'confirmed the final allocation'
    : f.ending === 'exchange' ? `gave bed C-30 to ${applicants[f.to!]}` : f.response?.kind === 'typed' ? 'typed a response' : 'drew a response'}`);
  if (about) out.push(`The truth: ${truthSeen(s) ? 'opened' : 'not opened'}`);
  if (s.events.some(e => e.type === 'epilogue')) out.push(`The call: ${called(s) ? 'made' : 'not made'} · Morning news: ${creditsShown(s) ? 'shown' : 'not shown'}`);
  return out;
}

/** The whole summary, as sent. `build`: the version and commit, such as "0.36.0 · abc1234". */
export function runSummary(s: State, now: number, build: string): string {
  const start = startedAt(s);
  const away = s.events.filter((e): e is Extract<Event, { type: 'away' }> => e.type === 'away');
  const awayMs = away.reduce((n, e) => n + e.duration, 0);
  const total = start === null ? 0 : Math.max(0, now - start);
  const lines = [
    `Aptitude Pending · ${prototypeLabel} ${build}`,
    `Ending: ${endingLine(s)}`,
    [start === null ? 'Not started' : `Started ${hhmm(start)}`, `${mss(total)} in all`, away.length ? `away ${times(away.length)} (${mss(awayMs)})` : 'never away'].join(' · '),
    '',
    'Time on each screen',
    ...screenTimes(s, now).map(([name, ms]) => `${name} ${mss(ms)}`),
  ];
  const c = choices(s);
  if (c.length) lines.push('', 'Choices', ...c);
  return lines.join('\n');
}
