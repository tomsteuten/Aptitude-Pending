// Every screen that is not the town: the phone (the Service's portal), the Centre's terminal and noticeboards,
// the final allocation at the coach, the truth, and the morning news. Wording: docs/town.md and the original's content.
import * as C from './content';
import { addLog, clock, held, notPlaced, type State } from './state';
import { esc, portrait, announce, toast, talk, BASE, reducedMotion } from './ui';
import * as story from './story';
import { matrixFigure, tileOptions, tileSvg, describe } from '../../src/matrix';
import { signatureSvg, validSignature } from '../../src/signature';
import { attachPad, padSvg, type Pad } from './pad';
import * as sound from './sound';

export interface PanelHost extends story.GameApi {
  walkToPlace(x: number, y: number, name: string): void;
  restart(): void;
  closedPanel(): void;
  morning(): void;
  toggleSound(): void;
}

type Mode = 'phone' | 'sheet' | 'truth' | 'news';
const btn = (label: string, act: string, arg = '', cls = '', disabled = false) => `<button type="button" class="btn ${cls}" ${disabled ? 'disabled' : ''} data-act="${act}"${arg ? ` data-arg="${esc(arg)}"` : ''}>${label}</button>`;
const rows = (r: [string, string][]) => `<dl class="fields">${r.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const timeTag = (t: number) => `<time datetime="${new Date(t).toISOString()}">${clock(t)}</time>`;
const walkBtn = (x: number, y: number, name: string) => btn(C.hud.walk, 'walk', `${x},${y},${name}`, 'secondary small');

export class Panels {
  readonly el: HTMLElement;
  mode: Mode | null = null;
  view = 'main';
  tab: 'main' | 'messages' | 'log' = 'main';
  private pad: Pad | null = null;
  private typed = false;
  private boardPick: number | null = null;
  private watcherTimer = 0;
  private revealTimer = 0;
  private song: HTMLAudioElement | null = null;
  private opener: HTMLElement | null = null;
  constructor(private g: PanelHost) {
    this.el = document.querySelector<HTMLElement>('#panel')!;
    this.el.addEventListener('click', e => this.click(e));
    this.el.addEventListener('keydown', e => { if (e.key === 'Escape' && this.mode !== 'truth') { e.preventDefault(); this.close(); } });
  }
  get s(): State { return this.g.s; }
  get isOpen() { return this.mode !== null; }

  open(mode: Mode, view = 'main') {
    if (!this.mode) this.opener = document.activeElement as HTMLElement | null;
    this.mode = mode; this.view = view; this.tab = 'main';
    // The news and the truth fill the screen: nothing from before them should sit on top.
    if (mode === 'news' || mode === 'truth') document.querySelectorAll('#toasts .toast').forEach(t => t.remove());
    this.boardPick = null;
    this.render(true);
  }
  close() {
    if (!this.mode) return;
    if (this.mode === 'truth' && !this.s.flags.truthDone) return; // the truth ends with Sleep
    this.stopSong();
    this.pad?.destroy(); this.pad = null;
    window.clearTimeout(this.revealTimer);
    this.mode = null;
    this.el.hidden = true; this.el.innerHTML = '';
    document.body.classList.remove('panel-open');
    const back = this.opener && document.contains(this.opener) && this.opener !== document.body ? this.opener : document.querySelector<HTMLElement>('#town');
    back?.focus({ preventScroll: true });
    this.g.closedPanel();
  }
  /** Re-render if open (state changed elsewhere). */
  refresh() { if (this.mode && this.mode !== 'news' && !this.el.contains(document.activeElement) || this.mode === 'phone' && this.tab !== 'main') this.render(false); }

  render(focus: boolean) {
    if (!this.mode) return;
    this.pad?.destroy(); this.pad = null;
    const m = this.mode;
    this.el.className = `panel mode-${m}`;
    this.el.hidden = false;
    document.body.classList.add('panel-open');
    let body = '';
    if (m === 'phone') body = this.phone();
    else if (m === 'sheet') body = this.sheet();
    else if (m === 'truth') body = this.truth();
    else body = this.news();
    this.el.innerHTML = body;
    this.after();
    if (focus) (this.el.querySelector<HTMLElement>('h2[tabindex]') ?? this.el.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
  }

  // ---- The phone ----------------------------------------------------------------------------------------------------------
  unread(): number { return this.messages().filter(m => !this.s.flags[`read:${m.id}`]).length; }
  private phone(): string {
    const n = this.unread();
    const tabs = (['main', 'messages', 'log'] as const).map(t => `<button type="button" role="tab" class="tab" aria-selected="${this.tab === t}" data-act="tab" data-arg="${t}">${t === 'main' ? (this.s.act === 1 ? 'Application' : this.s.act >= 5 ? 'Home' : 'Assignment') : t === 'messages' ? `Messages${n ? ` <span class="badge" aria-label="${n} unread">${n}</span>` : ''}` : C.coordinatorLog}</button>`).join('');
    const content = this.tab === 'log' ? this.logView() : this.tab === 'messages' ? this.messagesView() : this.mainView();
    return `<div class="panel-frame" role="dialog" aria-modal="true" aria-labelledby="panel-title">
      <div class="panel-bar"><span class="panel-brand"><span class="brand-mark" aria-hidden="true">N<span>S</span></span> Northgate Services</span>${btn(C.hud.close, 'close', '', 'ghost small')}</div>
      <div class="tabs" role="tablist" aria-label="Phone">${tabs}</div>
      <div class="panel-body">${content}</div></div>`;
  }
  private mainView(): string {
    const v = this.view;
    if (v.startsWith('record:')) return this.recordView(v.slice(7));
    if (v === 'records') return this.recordsView();
    if (v === 'check:0291') return this.checkEllery();
    if (v === 'check:0418') return this.checkOwn();
    if (v === 'voicemail') return this.voicemailView();
    if (v === 'thread') return this.threadView();
    if (v === 'example') return this.exampleView(true);
    if (v === 'notice') return this.noticeView();
    if (v === 'voicemail-contact') return this.contactVoicemail();
    if (v === 'ellery') return this.elleryMessage();
    if (v === 'watcher') return this.watcherView();
    switch (this.s.act) {
      case 1: return this.act1();
      case 2: return this.act2();
      case 3: return this.act3();
      case 4: return this.act4();
      case 5: return this.act5();
      default: return this.act6();
    }
  }
  private withdrawBlock(): string {
    const s = this.s;
    if (s.ending || ['posting', 'about'].includes(s.step) && s.act === 1) return '';
    return `<details class="withdraw"><summary>Withdraw application</summary><p>Withdrawing ends your application now. ${s.act === 1 && s.accepted === null ? 'You have not answered the offer.' : 'Your place goes to the next applicant.'}</p>${btn(C.departure.withdraw.button, 'withdraw', '', 'danger')}</details>`;
  }

  // ---- Act 1 -----------------------------------------------------------------------------------------------------------
  private act1(): string {
    const s = this.s;
    if (s.flags.showReceipt03) return this.receipt03();
    if (s.flags.showReceipt08) return this.receipt08();
    switch (s.step) {
      case 'posting': return this.posting();
      case 'about': return this.about();
      case 'example': return this.exampleView(false);
      case 'item': return this.itemView() + this.withdrawBlock();
      case 'result': return this.result() + this.withdrawBlock();
      case 'offer': return this.offerView() + this.withdrawBlock();
      default: return this.act2();
    }
  }
  private posting(): string {
    const p = C.posting;
    return `<p class="eyebrow">Job posting · Northgate Services</p><h2 id="panel-title" tabindex="-1">${p.title}</h2>
      <ul class="hook">${p.hook.map(h => `<li>${h}</li>`).join('')}</ul><p>${p.text}</p>
      ${rows(C.postingDetails)}<div class="actions">${btn('Start application', 'startApp')}</div>`;
  }
  private about(): string {
    const s = this.s;
    const radios = (q: C.Question, idx: number, cur: number) => `<fieldset class="q"><legend>${q.prompt}</legend><div class="options">${q.options.map((o, i) =>
      `<label class="option"><input type="radio" name="${q.id}" value="${i}" ${cur === i ? 'checked' : ''} data-q="${idx}"/><span>${o}</span></label>`).join('')}</div></fieldset>`;
    return `<p class="eyebrow">Application · Candidate ${C.candidateId}</p><h2 id="panel-title" tabindex="-1">About you</h2>
      <form id="about" novalidate>
        <div class="error-summary" id="about-errors" role="alert" tabindex="-1" hidden></div>
        <label class="field"><span>Your first name</span><input id="f-name" autocomplete="given-name" maxlength="30" value="${esc(s.name)}"/></label>
        ${C.details.map((q, i) => radios(q, i, s.details[i])).join('')}
        <fieldset class="q"><legend>${C.emergency.legend}</legend><p class="hint" id="contact-hint">${C.emergency.hint}</p>
          <label class="field"><span>${C.emergency.name}</span><input id="f-contact" maxlength="${C.contactMax}" aria-describedby="contact-hint" value="${esc(s.contact)}" autocomplete="off"/></label>
          ${radios(C.emergency.relationship, 3, s.relationship)}</fieldset>
        <fieldset class="q declaration"><legend>${C.declaration.legend}</legend><p>${C.declaration.text}</p>
          <div id="sig-draw" ${this.typed ? 'hidden' : ''}>${padSvg(C.declaration.padLabel, 'sig-pad')}<p class="pad-label" aria-hidden="true">${C.declaration.pad}</p>
          <div class="row">${btn(C.declaration.clear, 'sigClear', '', 'secondary small')}${btn(C.declaration.typeInstead, 'sigType', '', 'secondary small')}</div></div>
          <div id="sig-type" ${this.typed ? '' : 'hidden'}><label class="field"><span>${C.declaration.typedLabel}</span><input id="f-sig" maxlength="40" autocomplete="off"/></label>
          ${btn(C.declaration.drawInstead, 'sigDraw', '', 'secondary small')}</div></fieldset>
        <div class="actions"><button type="submit" class="btn">Submit About you</button></div></form>`;
  }
  private exampleView(review: boolean): string {
    const e = C.example, s = this.s;
    const changed = review && !!s.flags.exampleChanged;
    return `<p class="eyebrow">${e.title}</p><h2 id="panel-title" tabindex="-1">${e.prompt}</h2><p class="hint">${e.intro}</p>
      <ul class="plain-options">${e.options.map(o => `<li>${o}</li>`).join('')}</ul>
      <section class="comment"><p class="comment-who">${portrait(C.ellery, false, 40)}<span><strong>${e.previous.who}</strong><br/><span class="muted">Selected: ${e.previous.selected}</span></span></p>
      <p class="comment-text" id="ellery-comment">${changed ? `“${C.changedComment}” <span class="muted">(edited)</span>` : `“${e.previous.comment}”`}</p></section>
      <div class="actions">${review ? btn('Back', 'back', '', 'secondary') : btn('Continue to Item 01', 'exampleDone')}</div>`;
  }
  private itemView(): string {
    const s = this.s, it = C.items[s.item];
    const sel = s.answers[it.id];
    let figure = '', options = '';
    if (it.id === 'm1') { figure = matrixFigure(C.rotationItem.grid); options = tileOptions(C.rotationItem.options, sel); }
    else if (it.id === 'm2') { figure = matrixFigure(C.countItem.grid, C.elleryAnnotation); options = tileOptions(C.countItem.options, sel); }
    else options = `<div class="options">${it.options.map((o, i) => `<label class="option"><input type="radio" name="answer" value="${i}" ${sel === i ? 'checked' : ''}/><span>${o}</span></label>`).join('')}</div>`;
    const extra = it.id === 'choice' ? `<div class="item-note"><p>${C.item03Lines.item03Note}</p><div class="row">${walkBtn(19, 8, 'M. Haddad')}<span class="muted">M. Haddad, Wren Street</span></div>
      <div class="row">${walkBtn(18, 20, 'J. Okonkwo')}<span class="muted">J. Okonkwo, the launderette</span></div></div>` : '';
    return `<p class="eyebrow">Item ${it.number} of 08 · ${it.module}</p><h2 id="panel-title" tabindex="-1">${it.title}</h2>
      <form id="item" novalidate><fieldset class="q"><legend>${it.prompt}</legend>${extra}${figure}${options}</fieldset>
      <p class="error" id="item-error" role="alert" hidden>Choose an answer.</p>
      <div class="actions"><button type="submit" class="btn">Submit answer</button>${s.flags.exampleChanged ? btn('Example item', 'example', '', 'ghost small') : ''}</div></form>`;
  }
  private receipt03(): string {
    const s = this.s, sel = s.answers.choice, at = s.answeredAt.choice ?? Date.now();
    const selected = C.items[2].options[sel], recorded = story.goneName(s);
    return `<p class="eyebrow">Item 03 · Choice of applicant</p><h2 id="panel-title" tabindex="-1">${C.ui.notes.r03.title}</h2>
      <p class="presence" role="status"><span class="presence-dot" aria-hidden="true"></span>${C.ui.viewing('record')}</p>
      <section class="receipt"><p class="receipt-head">${C.ui.versions(2)}</p>
        <p class="version current"><span class="v-label">${C.ui.recordedVersion}</span><strong>${recorded}</strong> · ${timeTag(at)}</p>
        <p class="version old"><span class="v-label">${C.ui.selectedVersion}</span><s>${selected}</s> · ${timeTag(at)}</p></section>
      <p>${C.ui.notes.r03.line} ${recorded} notified: place offered. ${story.stayerName(s)} notified: no place.</p>
      <p class="muted">${C.recordedAsApplied}</p>
      <div class="actions">${btn('Continue to Item 04', 'receipt03')}</div>`;
  }
  private receipt08(): string {
    const s = this.s, sel = s.answers.m2;
    const tile = C.recordedCountTile(sel);
    return `<p class="eyebrow">Item 08 · Pattern completion</p><h2 id="panel-title" tabindex="-1">${C.ui.notes.r08.title}</h2>
      <section class="receipt tiles-receipt"><div><p class="v-label">${C.ui.selectedVersion}</p><div class="tile-box">${tileSvg(C.countItem.options[sel])}</div><p class="muted">${describe(C.countItem.options[sel])}</p></div>
      <div><p class="v-label">${C.ui.recordedVersion}</p><div class="tile-box recorded">${tileSvg(tile)}</div><p class="muted">${describe(tile)}</p></div></section>
      <p>${C.countApplied[0]}<br/><strong>${C.countApplied[1]}</strong></p>
      <div class="actions">${btn('Continue to Item 09', 'receipt08')}</div>`.replace('Continue to Item 09', 'See your result');
  }
  private result(): string {
    return `<p class="eyebrow">Assessment status</p><h2 id="panel-title" tabindex="-1">Your position: 31 of 31</h2>
      <p class="rank"><span class="rank-n">31</span><span>of 31 applicants</span></p><p>${C.rankReason}</p>
      <div class="actions">${btn('Continue', 'resultDone')}</div>`;
  }
  private offerView(): string {
    const o = C.offer;
    return `<p class="eyebrow">Candidate ${C.candidateId}</p><h2 id="panel-title" tabindex="-1">${o.title}</h2><p>${o.text}</p>
      <div class="actions">${btn('Accept the offer', 'offer', 'yes')}${btn('Decline', 'offer', 'no', 'secondary')}</div><p class="muted small">${o.note}</p>`;
  }

  // ---- Act 2 -----------------------------------------------------------------------------------------------------------
  private act2(): string {
    const s = this.s, b = C.briefing;
    const top = !s.flags.reported ? `<section class="card next"><p class="eyebrow">${C.nextStage.title}</p><p><strong>Report to the Allocation Centre, Market Square.</strong></p>${walkBtn(53, 8, 'the Allocation Centre')}</section>` : '';
    return `${top}<p class="eyebrow">Assignment 2 · ${b.title}</p><h2 id="panel-title" tabindex="-1">${b.title}</h2>
      <p>${declinedOr(s, b.accepted, b.declined)}</p>${rows([['Places', b.places(!story.declined(s))], ['Intake 15', `Coach departs ${clock(s.dep)}${held(s) ? `, ${C.deadline.held}` : ''}`]])}
      ${this.objectiveList()}${s.flags.msgEllery1 ? this.elleryCard() : ''}${this.withdrawBlock()}`;
  }
  private elleryCard(): string {
    return `<section class="card message"><p class="eyebrow">${C.cliffhanger.from}</p><p class="quote">“${C.cliffhanger.ellery}”</p></section>`;
  }
  private elleryMessage(): string {
    this.s.flags['read:ellery1'] = true;
    return `<h2 id="panel-title" tabindex="-1">${C.cliffhanger.from}</h2><p class="quote">“${C.cliffhanger.ellery}”</p><div class="actions">${btn('Back', 'back', '', 'secondary')}</div>`;
  }
  private objectiveList(): string {
    const list = story.objectives(this.s);
    return `<section class="card"><h3>${C.hud.objectives[this.s.act - 1]}</h3><ul class="objectives">${list.map(o =>
      `<li class="${o.done ? 'done' : ''}"><span class="tick" aria-hidden="true">${o.done ? '✓' : o.optional ? '·' : '○'}</span><span>${o.text}${o.optional ? ` <span class="muted">(${C.hud.optional.toLowerCase()})</span>` : ''}${o.done ? `<span class="visually-hidden"> (${C.hud.done.toLowerCase()})</span>` : ''}</span>
      ${!o.done && o.place ? walkBtn(o.place[0], o.place[1], o.text) : !o.done && o.phone && o.phone !== 'main' ? btn('Open', 'view', o.phone, 'secondary small') : ''}</li>`).join('')}</ul></section>`;
  }
  private threadView(): string {
    const s = this.s, m = C.messagePage;
    s.flags.threadSeen = true; s.flags['read:thread'] = true;
    const at = s.times.intake14 ?? s.log.find(l => l.text === C.intake14.departed)?.at ?? Date.now();
    const retries = Object.keys(s.times).filter(k => k.startsWith('retry')).map(k => s.times[k]).sort();
    return `<p class="eyebrow">${m.title} · ${story.goneName(s)} · ${m.goneIntake}</p><h2 id="panel-title" tabindex="-1">${m.notDelivered}</h2>
      <ol class="delivery"><li>${timeTag(at)} ${m.sentRow}</li><li>${timeTag(at)} ${m.retriedRow} ${m.notConnected}</li>
      ${retries.map(t => `<li>${m.retried(clock(t))}</li>`).join('')}</ol>
      <div class="actions">${btn(m.tryAgain, 'retry')}${btn('Back', 'back', '', 'secondary')}</div>`;
  }

  // ---- Act 3 -----------------------------------------------------------------------------------------------------------
  private act3(): string {
    const s = this.s, n = C.nightShift;
    if (s.checks.own) return this.ownResult();
    return `<p class="eyebrow">Assignment 3</p><h2 id="panel-title" tabindex="-1">${n.title}</h2><p>${declinedOr(s, n.accepted, n.declined)}</p>
      ${rows(n.fields)}<ul class="signs">${n.recapSigns.map(x => `<li>${x}</li>`).join('')}</ul>
      ${this.objectiveList()}<div class="actions">${btn(C.recordsPage.title, 'view', 'records', 'secondary')}</div>${this.withdrawBlock()}`;
  }
  private recordsView(): string {
    const s = this.s, p = C.recordsPage;
    const cards = C.coordinatorRecords.map(r => {
      const seen = r.id === '0291' ? s.flags.rec0291 : r.id === '0402' ? s.flags.rec0402 : true;
      const face = r.name ? portrait(r.name, r.out, 48) : `<span class="portrait none${r.out ? ' out' : ''}" aria-hidden="true">${r.id}</span>`;
      const where = r.id === '0291' ? walkBtn(6, 28, 'the allotments') : r.id === '0402' ? walkBtn(16, 33, '17 Allotment Lane') : '';
      return `<li class="record-row">${face}<span><strong>Candidate ${r.id}${r.name ? ` · ${r.name}` : ''}</strong><br/><span class="muted">${r.summary}</span></span>
        ${seen ? btn(p.open, 'view', `record:${r.id}`, 'secondary small') : `<span class="muted small">${r.id === '0291' ? 'In person: the allotments' : 'In person: 17 Allotment Lane'}</span>${where}`}</li>`;
    }).join('');
    return `<h2 id="panel-title" tabindex="-1">${p.title}</h2><p>${p.intro}</p><ul class="records">${cards}</ul>
      ${s.flags.rec0291 && s.flags.rec0402 && s.flags.rec0347 && !s.checks.ellery ? `<div class="actions">${btn(C.recordCheck.title('0291'), 'view', 'check:0291')}</div>` : ''}
      <div class="actions">${btn('Back', 'back', '', 'secondary')}</div>`;
  }
  private recordView(id: string): string {
    const s = this.s, p = C.recordsPage;
    let body = '';
    if (id === '0291') body = `${portrait(C.ellery, !story.elleryPlaced(s), 64)}${rows(p.ellery)}<p class="quote">“${p.elleryReason}”</p>${rows([['Status', p.elleryStatus(story.elleryPlaced(s) ? C.bedName(s.seats.indexOf(C.elleryIndex)) : null)]])}`;
    if (id === '0347') { if (!s.flags.rec0347) { s.flags.rec0347 = true; this.g.save(); this.g.refresh(); } body = rows(p.watcher); }
    if (id === '0402') body = `${rows(p.released)}<figure class="drawn"><svg viewBox="0 0 100 100" role="img" aria-label="${p.drawing}"><path d="M20 70 L45 25 L60 60 M30 50 L70 48 M55 30 Q80 40 72 75 M25 80 L78 82 M40 60 L48 72" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
      <figcaption>${p.lastResponse}<br/>${p.drawing}<br/><strong>${p.notApplied}</strong></figcaption></figure>${rows([['Status', p.releasedStatus]])}<p class="muted">${p.end}</p>`;
    return `<p class="eyebrow">${p.title}</p><h2 id="panel-title" tabindex="-1">Candidate ${id}</h2>${body}<div class="actions">${btn(p.close, 'view', 'records', 'secondary')}</div>`;
  }
  private checkEllery(): string {
    const s = this.s, r = C.recordCheck;
    if (!(s.flags.rec0291 && s.flags.rec0402 && s.flags.rec0347)) return `<h2 id="panel-title" tabindex="-1">${r.title('0291')}</h2><p>Review the three coordinator records first.</p><div class="actions">${btn(C.recordsPage.title, 'view', 'records')}</div>`;
    const status = C.recordsPage.elleryStatus(story.elleryPlaced(s) ? C.bedName(s.seats.indexOf(C.elleryIndex)) : null);
    const answered = s.checks.ellery;
    return `<p class="eyebrow">${r.eyebrow}</p><h2 id="panel-title" tabindex="-1">${r.title('0291')}</h2><p class="muted">${r.assigned}</p><p>${r.intro}</p>
      ${portrait(C.ellery, !story.elleryPlaced(s), 56)}${rows([...r.ellery(status), r.elleryDependants])}
      <h3>${r.elleryContact}</h3><ul>${r.elleryLines.map(l => `<li>${l}</li>`).join('')}</ul><p class="muted">${r.basisNote}</p>
      ${answered ? `<p class="notice">${answered === 'confirmed' ? r.confirmed(clock(s.times.ellery)) : r.notConfirmed(clock(s.times.ellery))}</p>`
        : `<div class="actions">${btn(r.confirm, 'checkEllery', 'yes')}${btn(r.decline, 'checkEllery', 'no', 'secondary')}</div>`}`;
  }
  private voicemailView(): string {
    const s = this.s, v = C.voicemail, at = s.times.voicemail ?? Date.now();
    s.flags['read:voicemail'] = true;
    return `<p class="eyebrow">${v.eyebrow}</p><h2 id="panel-title" tabindex="-1">${v.missed}</h2><p class="muted">${v.leftReceived(clock(at - 4 * 60_000), clock(at))} · ${C.phoneBox.missed.split(' · ').pop()}</p>
      <p class="vm-label">${v.length}</p><audio controls preload="metadata" src="${BASE}sound/voicemail-mix.mp3" aria-label="${v.player}" data-listen="ellery"></audio>
      <section class="transcript"><h3>${v.transcript}</h3>${v.lines.map(([w, t]) => `<p><span class="from">${w}</span> ${t}</p>`).join('')}</section>
      <div class="actions">${s.checks.own ? '' : btn(C.recordCheck.title(C.candidateId), 'view', 'check:0418')}</div>`;
  }
  private checkOwn(): string {
    const s = this.s, r = C.recordCheck;
    if (!s.flags.voicemail) return `<h2 id="panel-title" tabindex="-1">${r.title(C.candidateId)}</h2><p>Not yet.</p>`;
    if (s.checks.own) return this.ownResult();
    const res = r.reservation[story.declined(s) ? 'declined' : 'accepted'];
    const sl = r.selfLines;
    const lines = [sl.comment, sl.annotation, ...(s.flags.metEllery ? [sl.record] : []), ...(story.elleryPlaced(s) ? [sl.allocated(C.bedName(s.seats.indexOf(C.elleryIndex)))] : []), sl.released, sl.voicemail(clock(s.times.voicemail), !!s.flags.listened)];
    return `<p class="eyebrow">${r.reviewEyebrow}</p><h2 id="panel-title" tabindex="-1">${r.title(C.candidateId)}</h2><p class="muted">${r.assigned}</p><p>${r.intro}</p>
      ${rows([['Candidate', esc(r.candidate(s.name))], [res[0], `<s class="strike">${res[1]}</s> <strong class="amber">${r.underReview}</strong>`]])}
      <h3>${r.selfContact}</h3><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul>
      ${s.checks.ellery === 'confirmed' ? `<p class="muted">${r.basis}: ${r.basisConfirmed(clock(s.times.ellery))}</p>` : ''}<p class="muted">${r.basisNote}</p>
      <div class="actions">${btn(r.confirm, 'checkOwn', 'yes')}${btn(r.decline, 'checkOwn', 'no', 'secondary')}</div>`;
  }
  private ownResult(): string {
    const s = this.s, r = C.recordCheck;
    const line = s.checks.own === 'confirmed' ? r.selfConfirmed(clock(s.times.own)) : r.notConfirmed(clock(s.times.own));
    return `<p class="eyebrow">${r.reviewEyebrow}</p><h2 id="panel-title" tabindex="-1">${r.title(C.candidateId)}</h2><p class="notice">${line}</p>
      ${this.watcherCard()}<section class="card next"><p class="eyebrow">${C.stage3End.final}</p><p>${C.stage3End.held(clock(s.dep))}</p>
      ${s.act === 3 ? btn('Go to the departure point →', 'beginAct4') : walkBtn(45, 34, 'the departure point')}</section>`;
  }
  private watcherCard(): string {
    const s = this.s, w = C.watcherMessage;
    s.flags['read:watcher'] = true;
    return `<section class="card message"><p class="eyebrow">${w.from}</p><p class="quote">“${w.text}”</p><p class="muted small">${w.meta(clock(s.times.watcherMessage ?? Date.now()))}</p></section>`;
  }
  private watcherView(): string { return `<h2 id="panel-title" tabindex="-1">${C.watcherMessage.from}</h2>${this.watcherCard()}<div class="actions">${btn('Back', 'back', '', 'secondary')}</div>`; }

  // ---- Acts 4 to 6 on the phone ------------------------------------------------------------------------------------------
  private act4(): string {
    const s = this.s;
    return `<p class="eyebrow">Departure</p><h2 id="panel-title" tabindex="-1">${C.stage3End.final}</h2><p>${C.stage3End.held(clock(s.dep))}</p>
      <p>${C.departure.lead}</p><div class="actions">${walkBtn(45, 34, 'the departure point')}</div>${this.withdrawBlock()}`;
  }
  private act5(): string {
    return `<p class="eyebrow">${C.hud.act(5)}</p><h2 id="panel-title" tabindex="-1">${C.truthTown.goHome}</h2><div class="actions">${walkBtn(9, 7, 'your flat')}</div>
      ${this.s.flags.truthRang && !this.s.flags.truthOpened ? btn('Open', 'truth') : ''}`;
  }
  private act6(): string {
    return `<p class="eyebrow">${C.hud.act(6)}</p><h2 id="panel-title" tabindex="-1">${C.epilogue.title}</h2><p class="banner">${C.finale.banner}</p>${this.objectiveList()}`;
  }
  private noticeView(): string {
    const s = this.s, n = C.finale.notice;
    if (!s.flags.noticeRead) { s.flags.noticeRead = true; s.flags['read:notice'] = true; this.g.save(); window.setTimeout(() => this.g.refresh(), 0); }
    const date = new Date(s.ending?.at ?? Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    return `<p class="eyebrow">${n.from} · ${n.time}</p><h2 id="panel-title" tabindex="-1">${n.title}</h2><p>${n.opening(date)}</p><p>${n.listTitle}</p>
      <ul><li>${esc(n.name(s.name))}</li><li>${esc(n.contact(s.contact ? { name: s.contact, relationship: C.emergency.relationship.options[s.relationship] ?? 'Other' } : null))}</li>
      <li>${n.household}</li>${s.sig ? `<li>${n.signature(s.ending?.kind === 'unapplied')}</li>` : ''}<li>${n.responses}</li></ul>
      <p>${n.misuse}</p><p class="notice">${n.advice}</p><p class="muted small">${n.reference}</p><div class="actions">${btn('Back', 'back', '', 'secondary')}</div>`;
  }
  private contactVoicemail(): string {
    const s = this.s, v = C.finale.voicemail, c = s.contact ? esc(s.contact) : null;
    s.flags['read:vmc'] = true;
    if (!s.flags.morningVoicemail) { s.flags.morningVoicemail = true; this.g.save(); window.setTimeout(() => this.g.refresh(), 0); }
    const call = s.flags.called ? `<p class="notice" role="status">${C.finale.call.operator}</p>${s.flags.newsReady ? btn(C.finale.roll.play, 'news') : ''}`
      : `<div class="actions">${btn(C.finale.call.button(c), 'call')}</div>`;
    return `<p class="eyebrow">${v.time}</p><h2 id="panel-title" tabindex="-1">${v.missed(c)}</h2><p class="vm-label">${v.label} · ${v.transcribed}</p>
      <audio controls preload="metadata" src="${BASE}sound/voicemail-contact.mp3" aria-label="${v.player(c)}"></audio>
      <section class="transcript"><h3>${v.transcript}</h3><p>${v.words}</p></section><div id="call">${call}</div>`;
  }

  // ---- Messages and log -----------------------------------------------------------------------------------------------------
  private messages(): { id: string; from: string; line: string; view: string }[] {
    const s = this.s, f = s.flags, out: { id: string; from: string; line: string; view: string }[] = [];
    if (f.msgEllery1) out.push({ id: 'ellery1', from: C.cliffhanger.from, line: C.cliffhanger.ellery, view: 'ellery' });
    if (s.act >= 2 && s.answers.choice !== undefined) out.push({ id: 'thread', from: `${story.goneName(s)} · ${C.messagePage.goneIntake}`, line: C.messagePage.notDelivered, view: 'thread' });
    if (f.voicemail) out.push({ id: 'voicemail', from: C.voicemail.missed, line: C.voicemail.length, view: 'voicemail' });
    if (s.checks.own) out.push({ id: 'watcher', from: C.watcherMessage.from, line: C.watcherMessage.text, view: 'watcher' });
    if (s.act === 6) {
      out.push({ id: 'notice', from: C.finale.notice.from, line: C.finale.notice.title, view: 'notice' });
      out.push({ id: 'vmc', from: C.finale.voicemail.missed(s.contact ? esc(s.contact) : null), line: C.finale.voicemail.label, view: 'voicemail-contact' });
    }
    return out.reverse();
  }
  private messagesView(): string {
    const list = this.messages();
    return `<h2 id="panel-title" tabindex="-1">Messages</h2>${list.length ? `<ul class="inbox">${list.map(m => `<li class="${this.s.flags[`read:${m.id}`] ? '' : 'unread'}">
      <button type="button" data-act="view" data-arg="${m.view}"><strong>${m.from}</strong><span>${m.line}</span>${this.s.flags[`read:${m.id}`] ? '' : `<span class="visually-hidden">${C.ui.unread}</span>`}</button></li>`).join('')}</ul>` : '<p class="muted">No messages yet.</p>'}`;
  }
  private logView(): string {
    const s = this.s;
    return `<h2 id="panel-title" tabindex="-1">${C.coordinatorLog}</h2><ol class="log" reversed>${[...s.log].reverse().map(l => `<li class="${l.key ? 'key' : ''}">${timeTag(l.at)} ${esc(l.text)}</li>`).join('')}</ol>`;
  }

  // ---- Sheets: the Centre, the board, the timetable, the final allocation ----------------------------------------------------
  private sheet(): string {
    let inner = '';
    switch (this.view) {
      case 'controls': inner = `<h2 id="panel-title" tabindex="-1">${C.controls.title}</h2><dl class="controls-list">${C.controls.lines.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`; break;
      case 'centre': inner = this.centre(); break;
      case 'board': inner = this.board(); break;
      case 'timetable': inner = this.timetable(); break;
      case 'final': inner = this.final(); break;
      case 'sting': inner = this.sting(); break;
    }
    return `<div class="panel-frame" role="dialog" aria-modal="true" aria-labelledby="panel-title"><div class="panel-bar"><span class="panel-brand"><span class="brand-mark" aria-hidden="true">N<span>S</span></span> Northgate Services</span>${btn(C.hud.close, 'close', '', 'ghost small')}</div><div class="panel-body">${inner}</div></div>`;
  }
  private attachment(key: 'hall' | 'coach' | 'corridor'): string {
    const p = C.locations[key];
    return `<details class="attachment"><summary>${C.ui.openAttachment}: ${p.label}</summary><figure><img src="${BASE}${p.src}" alt="${esc(p.alt)}" loading="lazy"/><figcaption>${p.caption}</figcaption></figure></details>`;
  }
  private centre(): string {
    const s = this.s;
    const terminal = s.act === 2 ? (s.flags.approved ? `<p class="notice">${C.ui.notes.approved}</p>${btn(C.nextStage3.begin, 'beginAct3')}` : btn(`Use the ${C.centre.terminal.toLowerCase()}`, 'board'))
      : s.act === 3 ? btn(C.recordsPage.title, 'records') : `<p>${C.departure.lead}</p>`;
    return `<p class="eyebrow">${C.notices.library}</p><h2 id="panel-title" tabindex="-1">${C.centre.title} · ${C.centre.hall}</h2>
      ${this.attachment('hall')}${s.act === 2 ? `<p>${declinedOr(s, C.briefing.accepted, C.briefing.declined)}</p>` : ''}<div class="actions">${terminal}</div>`;
  }
  private board(): string {
    const s = this.s, b = C.board2, n = notPlaced(s), pick = this.boardPick;
    const crit = C.criterionNames[story.criterion(s)];
    const seat = (i: number) => {
      const who = C.applicants[s.seats[i]];
      const label = pick !== null ? b.give(C.bedName(i), C.applicants[n]) : `${C.bedName(i)}: ${who}`;
      return `<li><button type="button" class="seat${pick !== null ? ' target' : ''}" ${s.flags.watcherViewing ? 'disabled' : ''} data-act="${pick !== null ? 'swap' : 'record'}" data-arg="${i}" aria-label="${esc(label)}">
        <span class="seat-n">${C.bedName(i)}</span>${portrait(who, false, 28).replace('alt="', 'aria-hidden="true" alt="')}<span class="seat-who">${who}</span></button></li>`;
    };
    const moved = s.flags.watcherMoved && n === C.elleryIndex;
    const left = `<div class="not-placed"><h3>${b.notPlaced} (1)</h3><button type="button" class="person${pick !== null ? ' picked' : ''}" ${s.flags.watcherViewing ? 'disabled' : ''} data-act="pick" aria-pressed="${pick !== null}">${portrait(C.applicants[n], false, 48).replace('alt="', 'aria-hidden="true" alt="')}<span><strong>${C.applicantName(n)}</strong><br/><span class="muted small">${pick !== null ? b.selected(C.applicants[n]) : b.select(C.applicants[n])}</span>${moved ? `<br/><span class="tag amber">${C.ui.movedBy}</span>` : ''}</span></button></div>`;
    const rec = (i: number) => {
      const info = C.additionalInfo(C.applicants[i]);
      return `<section class="record" aria-label="Record"><h3>${C.applicantName(i)}</h3>${rows([['Position', `${i + 1} of 30`], ['Dependants listed', String(C.dependantsListed[i])], [C.householdData.label, C.householdData.value]])}${info ? `<p class="quote">“${esc(info)}”</p>` : ''}</section>`;
    };
    const watching = s.flags.watcherViewing ? `<p class="presence" role="status"><span class="presence-dot" aria-hidden="true"></span>${b.watching}</p>` : '';
    return `<p class="eyebrow">${C.centre.terminal}</p><h2 id="panel-title" tabindex="-1">${b.title}</h2><p>${b.intro(crit)}</p>${watching}
      <div class="board">${left}<div><h3>${b.seats}</h3><ol class="seats">${Array.from({ length: 29 }, (_, i) => seat(i)).join('')}</ol>
      <p class="muted small">${C.board.reserved(s.name ? esc(s.name) : 'you').replace('Reserved', story.declined(s) ? 'C-30 · Held' : 'C-30 · Reserved')}</p></div></div>
      <div id="board-record">${pick !== null ? rec(n) : this.boardRecord !== null ? rec(this.boardRecord) : `<p class="muted">${C.board.noRecord}</p>`}</div>
      <section class="card approve"><p>${C.submittedPage.approvingNote}</p>${btn(C.ui.signToApprove, 'approve', '', 'amber', !!s.flags.watcherViewing)}<p class="muted small">${C.submittedPage.approveNote}</p></section>`;
  }
  private boardRecord: number | null = null;
  private sting(): string {
    const s = this.s, n = notPlaced(s), who = C.applicants[n];
    return `<p class="eyebrow">${C.submittedPage.title}</p><h2 id="panel-title" tabindex="-1">${C.submittedPage.approved(clock(s.times.approved))}</h2>
      <section class="sting"><div class="sting-face">${portrait(who, false, 120)}${portrait(who, true, 120)}</div>
      <p><strong>${C.applicantName(n)}</strong><br/>${C.submittedPage.notified(clock(s.times.approved))}</p></section>
      <p>${C.submittedPage.approveNote}</p><div class="sig-line"><span class="muted small">${C.declaration.approvedBy}</span>${signatureSvg(s.sig && validSignature(s.sig) ? s.sig : null)}<span class="muted small">${C.submittedPage.reviewer(s.name ? esc(s.name) : '')}</span></div>
      <section class="card next"><p class="eyebrow">${C.nextStage3.title}</p><p>${C.nextStage3.what}</p>${btn(C.nextStage3.begin, 'beginAct3')}</section>`;
  }
  private timetable(): string {
    const s = this.s, t = C.timetable;
    const r: [string, string][] = [['Intake 13', 'Departed'], ['Intake 14', s.act >= 2 ? `Departed · ${t.today}` : `${t.today} · boarding`], ['Intake 15', `${t.today} · ${t.hall} · coach departs ${clock(s.dep)}${held(s) ? `, ${C.deadline.held}` : ''}`], ['Intake 16', t.tbc]];
    return `<p class="eyebrow">${t.caption}</p><h2 id="panel-title" tabindex="-1">${t.title}</h2><p>${t.intro}</p>${rows(r)}<p class="notice">${t.boards}</p><p class="muted">${t.note}</p>
      ${this.attachment('coach')}${this.attachment('corridor')}<div class="actions">${btn(C.hud.close, 'close', '', 'secondary')}</div>`;
  }
  private final(): string {
    const s = this.s, d = C.departure;
    if (s.ending) return this.outcome();
    const n = notPlaced(s), dec = story.declined(s);
    const rel = story.releasedTo(s);
    const passed = n === C.elleryIndex && s.checks.ellery === 'confirmed';
    const ellC = s.checks.ellery === 'confirmed', ownC = s.checks.own === 'confirmed';
    return `<p class="eyebrow">${C.stage3End.held(clock(s.dep))}</p><h2 id="panel-title" tabindex="-1">${d.title}</h2><p>${d.lead}${dec ? ` ${d.declined}` : ''}</p>
      <section class="card"><h3>${d.board}</h3><p class="muted small">${d.boardNote}</p><ol class="seats compact">${s.seats.map((a, i) => `<li><span class="seat-n">${C.bedName(i)}</span> ${C.applicantName(a)}</li>`).join('')}</ol>
      <p><strong>${d.notPlaced(1)}:</strong> ${C.applicantName(n)}</p><p class="your-place"><strong>${d.yourPlace}:</strong> C-30 · ${esc(d.you(s.name || 'you'))} · ${dec ? d.held : d.reserved}</p></section>
      <section class="card"><h3>${d.recordsTitle}</h3><p>${d.records(ellC, ownC)}</p>
        <p><strong>${d.elleryRecord}.</strong> ${s.checks.ellery === 'confirmed' ? d.confirmed(clock(s.times.ellery)) : d.notConfirmed(clock(s.times.ellery ?? Date.now()))} ${ellC ? d.elleryMeans.confirmed(passed) : d.elleryMeans.not}</p>
        <p><strong>${d.ownRecord}.</strong> ${ownC ? d.confirmed(clock(s.times.own)) : d.notConfirmed(clock(s.times.own ?? Date.now()))} ${ownC ? d.ownMeans.confirmed : d.ownMeans.not}</p></section>
      <section class="card service"><h3>${d.serviceTitle}</h3><p>${d.service}</p><p>${d.serviceSeat}</p><p><strong>${d.serviceKey}</strong></p></section>
      <h3>${d.decisionTitle}</h3><p class="muted">${d.decisionNote}</p>
      <section class="choice"><h4>${d.confirm.title}</h4><p>${ownC ? `${d.confirm.released} ${d.release(rel === null ? null : C.applicantName(rel), passed)}` : d.confirm.kept}</p>${btn(d.confirm.button, 'confirmFinal')}</section>
      <section class="choice"><h4>${d.give.title}</h4><p>${d.give.text}</p>${btn(`Give seat C-30 to ${C.applicantName(n)} and confirm`, 'give', '', 'secondary')}</section>
      <section class="choice"><h4>${d.draw.title}</h4><p>${d.draw.text}</p>
        <div id="resp-draw" ${this.typed ? 'hidden' : ''}>${padSvg(d.draw.padLabel, 'resp-pad')}<p class="pad-label" aria-hidden="true">${d.draw.pad}</p><div class="row">${btn(d.draw.clear, 'respClear', '', 'secondary small')}${btn(d.draw.typeInstead, 'respType', '', 'secondary small')}</div></div>
        <div id="resp-type" ${this.typed ? '' : 'hidden'}><label class="field"><span>${d.draw.typedLabel}</span><input id="f-resp" maxlength="120" autocomplete="off"/></label>${btn(d.draw.drawInstead, 'respDraw', '', 'secondary small')}</div>
        <p class="error" id="resp-error" role="alert" hidden>Draw or type a response first.</p>${btn(d.draw.button, 'drawSubmit', '', 'secondary')}</section>
      <section class="choice"><h4>${d.withdraw.title}</h4>${btn(d.withdraw.button, 'withdraw', '', 'danger')}</section>`;
  }
  private outcome(): string {
    const s = this.s, e = s.ending!, o = C.departure.outcome, at = clock(e.at);
    const lines: string[] = [];
    switch (e.kind) {
      case 'kept': lines.push(o.confirmed(at), o.kept(esc(C.departure.you(s.name || 'you')))); break;
      case 'released': lines.push(o.confirmed(at), o.released(clock(s.times.own)), e.taker === null ? o.noOne : C.departure.withdrawnTo(C.applicantName(e.taker)), notPlaced(s) === C.elleryIndex ? (s.checks.ellery === 'confirmed' ? o.passedOver : o.notPassedOver) : ''); break;
      case 'exchange': lines.push(o.confirmed(at), C.departure.withdrawnTo(C.applicantName(e.taker!)), o.given); break;
      case 'unapplied': lines.push(esc(s.response ?? ''), `<strong>${o.notApplied}</strong>`, o.unprocessed); break;
      default: lines.push('Application withdrawn.', e.taker === null ? o.noOne : C.departure.withdrawnTo(C.applicantName(e.taker)));
    }
    const kept: string[] = [];
    if (s.checks.ellery === 'confirmed') kept.push(o.elleryFile);
    if (s.checks.own === 'confirmed') kept.push(o.ownFile);
    if (e.kind === 'unapplied' && kept.length) lines.push(o.keptOnFile(kept));
    const head = e.kind === 'unapplied' ? o.notApplied : e.kind === 'withdraw' || e.kind === 'early' ? 'Application withdrawn' : o.confirmed(at);
    // The heading is said once: a line that only repeats it is left out.
    const plain = (t: string) => t.replace(/<[^>]+>/g, '').trim().replace(/\.$/, '');
    return `<p class="eyebrow">${C.departure.title}</p><h2 id="panel-title" tabindex="-1">${head}</h2>
      ${lines.filter(l => l && plain(l) !== plain(head)).map(l => `<p>${l}</p>`).join('')}<p>${C.departure.records(s.checks.ellery === 'confirmed', s.checks.own === 'confirmed')}</p>
      <section class="card next"><p><strong>${C.truthTown.goHome}</strong></p>${walkBtn(9, 7, 'your flat')}</section>`;
  }

  // ---- The truth -----------------------------------------------------------------------------------------------------------------
  truthParagraphs(): string[] {
    const s = this.s, t = C.truth, c = story.contact(s), m = s.answers.news ?? 0;
    const sel = s.answers.choice;
    const item03 = sel === 0 || sel === 1 ? t.changed(story.stayerName(s), story.goneName(s)) : sel === undefined ? null : t.neither;
    const closing = t.closing[s.relationship >= 0 ? s.relationship : 5](s.name ? `, ${esc(s.name)}` : '');
    const first = m === 3 ? t.firstRelayed(c) : t.first(c);
    const e = s.ending!;
    const name = (i: number | null) => i === null ? { first: null as string | null, again: '', ellery: false } : i === C.elleryIndex ? { first: C.ellery, again: 'Ellery', ellery: true } : { first: C.applicants[i], again: C.applicants[i], ellery: false };
    if (e.kind === 'early') return [first, t.posting, t.coach, t.safeguard, ...(item03 ? [item03] : []), ...(s.answers.m2 !== undefined ? [t.scored] : []), t.endings.application, closing];
    let words = '';
    const w = name(e.taker);
    switch (e.kind) {
      case 'unapplied': words = t.endings.unapplied; break;
      case 'exchange': words = t.endings.exchange(w.first!, w.again, w.ellery); break;
      case 'withdraw': words = ((s.times.withdrawAct ?? 4) === 4 ? t.endings.withdraw : t.endings.withdrawEarly)(w.first, w.again, w.ellery); break;
      case 'kept': words = t.endings.kept(story.boarded(s), t.rules[story.criterion(s)]); break;
      case 'released': words = t.endings.released(w.first, w.ellery, story.boarded(s)); break;
    }
    return [first, t.posting, t.coach, `${t.safeguard} ${t.credential}`, ...(item03 ? [item03] : []), t.scored,
      `${t.reserved}${s.flags.watcherMoved ? ` ${t.moved}` : ''}`, ...(story.declined(s) ? [t.declined] : []), words, closing];
  }
  private truth(): string {
    const s = this.s, t = C.truth, c = story.contact(s), m = s.answers.news ?? 0;
    const paras = this.truthParagraphs().map(p => `<p data-step>${p}</p>`).join('');
    const frame = m === 2 ? `<div class="thread">${t.outside.map(l => `<p class="bubble"><span class="from">${c}</span> ${l}</p>`).join('')}</div><p class="says">${t.says(c)}</p><div class="speech" id="truth-words">${paras}</div>`
      : `<div class="${m === 0 ? 'letter' : 'transcript'}" id="truth-words">${paras}</div>`;
    const k = s.ending?.kind;
    const status = k === 'unapplied' ? C.contactRecord.statuses.unapplied : k === 'kept' ? C.contactRecord.statuses.kept : C.contactRecord.statuses.other;
    const rec = C.contactRecord.recorded(s.answers.choice !== undefined, s.answers.m2 !== undefined);
    return `<div class="panel-frame" role="dialog" aria-modal="true" aria-labelledby="panel-title"><div class="panel-body">
      <p class="eyebrow">${t.eyebrow(c)}</p><h2 id="panel-title" tabindex="-1">${t.titles[m](c)}</h2>${frame}
      <div id="truth-after"><section class="card record-card"><h3>${C.contactRecord.title}</h3>${rows([...C.contactRecord.rows(c, rec), [C.contactRecord.status, status]])}</section>
      <div class="actions">${btn(C.truthTown.sleep, 'sleep')}</div></div></div></div>`;
  }

  // ---- The morning news ---------------------------------------------------------------------------------------------------------
  private news(): string {
    const s = this.s, r = C.finale.roll, mo = r.morning, n = story.boarded(s), e = s.ending!;
    const h = ([small, text, more]: C.Headline) => `<article class="headline"><p class="small">${small}</p><h3>${esc(text)}</h3>${more ? `<p>${esc(more)}</p>` : ''}</article>`;
    const alert = (a: { head: string; title: string; text: string }) => `<article class="alert" role="note"><p class="small">${esc(a.head)}</p><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></article>`;
    const date = new Date(e.at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    const overnight: string[] = [];
    overnight.push(h(e.kind === 'unapplied' ? r.news.notDeparted : r.news.departed(n)));
    if (e.kind === 'kept') overnight.push(h(r.news.seatKept));
    if ((e.kind === 'exchange' || e.kind === 'released' || e.kind === 'withdraw') && e.taker !== null) overnight.push(h(r.news.seatTaken(C.applicants[e.taker])));
    if (e.kind !== 'early') overnight.push(h(r.news.approvedBy(s.name)));
    if (story.stayer(s) === 0) overnight.push(h(r.news.haddad));
    const items = [mo.incident, mo.emergencyCalls, mo.colesworths, mo.bankSafe, mo.hospital, mo.signals, mo.fuel, mo.contact(s.contact || null), mo.radio, mo.attacks];
    const later = [mo.cash, mo.water, mo.deaths, mo.bankCorrection, mo.noOwner, mo.pharmacy, mo.patient, mo.register, mo.applications(e.kind !== 'unapplied'), mo.voices, mo.intake13];
    const end = [mo.everywhere, mo.saved, mo.offAir];
    const ell = !story.elleryGoneMorning(s) ? [h(mo.ellery)] : [];
    const roll = `<div class="news-roll${reducedMotion() ? ' still' : ''}" id="roll">
      <header class="news-head"><p class="news-brand">${r.label}</p><p class="small">${r.dateline(date)} · ${r.updating}</p></header>
      <article class="top"><p class="small">${r.top.label}</p><h2 id="panel-title" tabindex="-1">${r.top.title}</h2><p>${r.top.text}</p></article>
      <h3 class="section">${r.morningTitle}</h3>${items.map(h).join('')}${alert(r.alerts.travel)}${later.map(h).join('')}${ell.join('')}
      ${s.sig ? alert(r.alerts.signature(s.name, e.kind === 'unapplied')) : ''}${end.map(h).join('')}
      <h3 class="section">${r.overnightTitle}</h3>${overnight.join('')}<p class="small">${r.passengers(e.kind === 'unapplied' ? null : n)}</p>
      <article class="advert"><p class="small">${r.advert.label} · ${r.advert.updated}</p><h3>${r.advert.title}</h3><p>${r.advert.text}</p><p><strong>${r.advert.open}</strong></p></article>
      <footer class="made-by">${r.madeBy.map(x => `<p>${x}</p>`).join('')}<p>Northgate (the town edition): the town, its people's sprites and its sounds of night air and bees were made for this edition.</p>
      <p class="last">${C.finale.last}</p>${btn(C.title.restart, 'restart')}</footer></div>`;
    return `<div class="panel-frame" role="dialog" aria-modal="true" aria-labelledby="panel-title"><div class="news-bar"><span>${r.label}</span><span class="small" id="now-playing">${sound.soundPlaying() ? r.nowPlaying : ''}</span><button type="button" class="btn ghost small" data-act="sound" aria-pressed="${sound.isOn()}">${sound.isOn() ? C.ui.soundOn : C.ui.soundOff}</button>${btn(r.close, 'close', '', 'ghost small')}</div>${roll}</div>`;
  }
  private stopSong() { if (this.song) { this.song.pause(); this.song = null; } }

  // ---- After render: pads, reveals, timers --------------------------------------------------------------------------------------
  private after() {
    const sigPad = this.el.querySelector<SVGSVGElement>('#sig-pad');
    if (sigPad) this.pad = attachPad(sigPad, () => {});
    const respPad = this.el.querySelector<SVGSVGElement>('#resp-pad');
    if (respPad) this.pad = attachPad(respPad, () => {});
    const form = this.el.querySelector<HTMLFormElement>('form#about');
    form?.addEventListener('submit', e => { e.preventDefault(); this.submitAbout(form); });
    const item = this.el.querySelector<HTMLFormElement>('form#item');
    item?.addEventListener('submit', e => { e.preventDefault(); this.submitItem(item); });
    const vm = this.el.querySelector<HTMLAudioElement>('audio[data-listen="ellery"]');
    vm?.addEventListener('play', () => { if (!this.s.flags.listened) { this.s.flags.listened = true; addLog(this.s, C.stage3Log.listened); this.g.save(); } });
    if (this.mode === 'truth') this.reveal();
    if (this.mode === 'news') this.roll();
  }
  private reveal() {
    const steps = [...this.el.querySelectorAll<HTMLElement>('[data-step]')];
    const after = this.el.querySelector<HTMLElement>('#truth-after')!;
    if (reducedMotion() || this.s.flags.truthDone) return;
    steps.forEach((p, i) => { if (i) p.hidden = true; });
    after.hidden = true;
    let i = 1;
    const next = () => {
      if (this.mode !== 'truth') return;
      if (i < steps.length) { steps[i].hidden = false; announce(steps[i].textContent ?? ''); i++; this.revealTimer = window.setTimeout(next, 1600); }
      else { after.hidden = false; this.s.flags.truthDone = true; this.g.save(); }
    };
    this.revealTimer = window.setTimeout(next, 1600);
  }
  private roll() {
    const roll = this.el.querySelector<HTMLElement>('#roll')!;
    this.song = sound.song();
    void this.song?.play().catch(() => { this.song = null; });
    if (reducedMotion()) return;
    // Rolls like film credits: holds still for 3 seconds, then scrolls the bulletin up over about two minutes.
    roll.style.setProperty('--roll-distance', `${Math.max(0, roll.scrollHeight - roll.clientHeight)}px`);
    roll.classList.add('rolling');
    roll.addEventListener('animationend', () => roll.classList.add('done'));
    // Tabbing into the bulletin hands it to the reader: the roll ends where it stands and the page scrolls normally,
    // so focus never lands on something rolled off screen.
    roll.addEventListener('focusin', () => {
      if (roll.classList.contains('done')) return;
      const inner = roll.firstElementChild as HTMLElement | null;
      const y = inner ? -new DOMMatrixReadOnly(getComputedStyle(inner).transform).m42 : 0;
      roll.classList.add('done');
      roll.scrollTop = y;
      (document.activeElement as HTMLElement | null)?.scrollIntoView({ block: 'nearest' });
    });
  }

  // ---- Forms ---------------------------------------------------------------------------------------------------------------------
  private submitAbout(form: HTMLFormElement) {
    const s = this.s, errors: string[] = [];
    const val = (sel: string) => (form.querySelector<HTMLInputElement>(sel)?.value ?? '').trim();
    const name = val('#f-name').slice(0, 30), contact = val('#f-contact').slice(0, C.contactMax);
    const radio = (n: string) => { const r = form.querySelector<HTMLInputElement>(`input[name="${n}"]:checked`); return r ? Number(r.value) : -1; };
    const details = C.details.map(q => radio(q.id));
    const rel = radio('relationship');
    details.forEach((d, i) => { if (d < 0) errors.push(`Answer: ${C.details[i].prompt}`); });
    if (!contact) errors.push(C.emergency.empty);
    if (rel < 0) errors.push(`Choose: ${C.emergency.relationship.prompt}`);
    let sig: State['sig'] = null;
    if (this.typed) { const t = val('#f-sig').slice(0, 40); if (t) sig = { kind: 'typed', text: t }; }
    else if (this.pad && this.pad.strokes.length) sig = { kind: 'drawn', strokes: this.pad.strokes.map(st => [...st]) };
    if (!sig || !validSignature(sig)) errors.push('Sign the declaration: draw your signature, or type your name.');
    const box = form.querySelector<HTMLElement>('#about-errors')!;
    if (errors.length) {
      box.innerHTML = `<p><strong>Check your answers</strong></p><ul>${errors.map(e => `<li>${e}</li>`).join('')}</ul>`;
      box.hidden = false; box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
      return;
    }
    s.name = name; s.contact = contact; s.details = details; s.relationship = rel; s.sig = sig;
    s.step = 'example';
    addLog(s, 'About you submitted.');
    addLog(s, C.emergency.logged(contact));
    this.g.save(); this.g.sound('print');
    this.typed = false;
    this.render(true); this.g.refresh();
  }
  private submitItem(form: HTMLFormElement) {
    const s = this.s, it = C.items[s.item];
    const r = form.querySelector<HTMLInputElement>('input[name="answer"]:checked');
    if (!r) { const e = form.querySelector<HTMLElement>('#item-error')!; e.hidden = false; return; }
    s.answers[it.id] = Number(r.value);
    s.answeredAt[it.id] = Date.now();
    this.g.sound('tick');
    if (it.ordinary) addLog(s, C.recordedLine(it.number));
    if (it.id === 'choice') { story.item03Recorded(this.g); s.flags.showReceipt03 = true; this.g.sound('notice'); }
    if (it.id === 'm2') { addLog(s, C.countApplied[0]); addLog(s, C.countApplied[1], true); s.flags.showReceipt08 = true; this.g.sound('notice'); }
    if (s.item < C.items.length - 2) s.item++;
    else s.step = 'result';
    if (it.id === 'choice' && !s.flags.exampleChanged) {
      s.flags.exampleChanged = true;
      window.setTimeout(() => toast('R. Ellery edited a comment on the example item.', '', { label: 'View', run: () => this.g.openPhone('example') }), 2500);
    }
    this.g.save();
    this.render(true); this.g.refresh();
  }

  // ---- Clicks ---------------------------------------------------------------------------------------------------------------------
  private click(e: MouseEvent) {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!b || !this.el.contains(b)) return;
    const act = b.dataset.act!, arg = b.dataset.arg ?? '';
    const s = this.s, g = this.g;
    switch (act) {
      case 'sound': {
        g.toggleSound(); b.textContent = sound.isOn() ? C.ui.soundOn : C.ui.soundOff;
        b.setAttribute('aria-pressed', String(sound.isOn()));
        const caption = this.el.querySelector('#now-playing');
        if (caption) caption.textContent = sound.isOn() ? C.finale.roll.nowPlaying : '';
        if (sound.isOn() && !this.song) { this.song = sound.song(); void this.song?.play().catch(() => { this.song = null; }); }
        break;
      }
      case 'close': this.close(); break;
      case 'tab': this.tab = arg as typeof this.tab; this.view = 'main'; this.render(true); break;
      case 'view': this.tab = 'main'; this.view = arg; if (arg === 'records' && this.mode !== 'phone') this.mode = 'phone'; this.render(true); g.refresh(); break;
      case 'back': this.view = 'main'; this.render(true); break;
      case 'walk': { const [x, y, ...name] = arg.split(','); this.close(); g.walkToPlace(Number(x), Number(y), name.join(',')); break; }
      case 'startApp': s.step = 'about'; addLog(s, 'Application started.'); g.save(); this.render(true); g.refresh(); break;
      case 'sigClear': this.pad?.clear(); break;
      case 'sigType': case 'respType': this.typed = true; this.toggleTyped(act === 'sigType' ? 'sig' : 'resp'); break;
      case 'sigDraw': case 'respDraw': this.typed = false; this.toggleTyped(act === 'sigDraw' ? 'sig' : 'resp'); break;
      case 'respClear': this.pad?.clear(); break;
      case 'example': this.view = 'example'; this.render(true); break;
      case 'exampleDone': s.step = 'item'; s.item = 0; g.save(); this.render(true); g.refresh(); break;
      case 'receipt03': s.flags.showReceipt03 = false; story.startIntake14Walk(g); g.save(); this.render(true); g.refresh(); break;
      case 'receipt08': s.flags.showReceipt08 = false; g.save(); this.render(true); g.refresh(); break;
      case 'resultDone': s.step = 'offer'; g.save(); this.render(true); break;
      case 'offer': story.answerOffer(g, arg === 'yes'); this.render(true); break;
      case 'retry': s.times[`retry${Date.now()}`] = Date.now(); g.sound('tick'); g.save(); this.render(false); this.el.querySelector<HTMLElement>('[data-act="retry"]')?.focus(); announce(C.messagePage.retried(clock(Date.now()))); break;
      case 'board': this.mode = 'sheet'; this.view = 'board'; this.boardRecord = null; this.render(true); break;
      case 'records': this.mode = 'phone'; this.view = 'records'; this.render(true); break;
      case 'record': this.boardRecord = s.seats[Number(arg)]; this.render(false); this.el.querySelector<HTMLElement>(`[data-arg="${arg}"]`)?.focus(); break;
      case 'pick': if (s.flags.watcherViewing) break; this.boardPick = this.boardPick === null ? notPlaced(s) : null; this.render(false); this.el.querySelector<HTMLElement>(this.boardPick === null ? '[data-act="pick"]' : '.seat')?.focus(); if (this.boardPick !== null) announce(C.board2.selected(C.applicants[notPlaced(s)])); break;
      case 'swap': if (!s.flags.watcherViewing) this.swap(Number(arg)); break;
      case 'approve': if (!s.flags.approved && !s.flags.watcherViewing) { story.approve(g); this.view = 'sting'; this.render(true); announce(`${C.applicants[notPlaced(s)]} ${C.submittedPage.notified(clock(s.times.approved))}`); } break;
      case 'beginAct3': story.beginAct3(g); this.close(); break;
      case 'checkEllery': story.checkEllery(g, arg === 'yes'); this.render(true); break;
      case 'checkOwn': story.checkOwn(g, arg === 'yes'); g.sound('notice'); this.render(true); break;
      case 'beginAct4': story.beginAct4(g); this.close(); g.walkToPlace(45, 34, 'the departure point'); break;
      case 'confirmFinal': story.end(g, s.checks.own === 'confirmed' ? 'released' : 'kept', s.checks.own === 'confirmed' ? story.releasedTo(s) : null); g.sound('stamp'); this.render(true); break;
      case 'give': story.end(g, 'exchange', notPlaced(s)); g.sound('stamp'); this.render(true); break;
      case 'drawSubmit': void this.drawSubmit(); break;
      case 'withdraw': void this.withdraw(); break;
      case 'truth': this.open('truth'); break;
      case 'sleep': g.morning(); break;
      case 'call': void this.call(); break;
      case 'news': this.open('news'); s.flags.newsRead = true; g.save(); g.refresh(); break;
      case 'restart': g.restart(); break;
    }
  }
  private toggleTyped(which: 'sig' | 'resp') {
    const d = this.el.querySelector<HTMLElement>(`#${which}-draw`), t = this.el.querySelector<HTMLElement>(`#${which}-type`);
    if (d) d.hidden = this.typed; if (t) t.hidden = !this.typed;
    (this.typed ? t?.querySelector('input') : d?.querySelector('button'))?.focus();
  }
  private swap(seat: number) {
    const s = this.s, n = notPlaced(s);
    const out = s.seats[seat];
    s.seats[seat] = n;
    this.boardPick = null;
    this.g.sound('tick');
    announce(C.board2.swapped(C.applicants[n], C.bedName(seat), C.applicants[out]));
    this.g.save();
    this.render(false);
    this.el.querySelector<HTMLElement>(`[data-arg="${seat}"]`)?.focus();
    // Coordinator 0347 moves Ellery back, once.
    if (n === C.elleryIndex && !s.flags.watcherMoved) {
      s.flags.watcherViewing = true; this.g.save(); this.render(false);
      this.el.querySelector<HTMLElement>(`[data-arg="${seat}"]`)?.focus();
      window.clearTimeout(this.watcherTimer);
      this.el.querySelector<HTMLElement>('[data-act="close"]')?.focus();
      this.watcherTimer = window.setTimeout(() => {
        s.flags.watcherViewing = false;
        const changed = story.watcherMoves(this.g, seat, out);
        this.g.save();
        if (changed) {
          this.g.sound('notice');
          announce(C.ui.movedLog);
          toast(C.ui.movedLog);
          if (this.view === 'board') { this.render(false); this.el.querySelector<HTMLElement>('[data-act="pick"]')?.focus(); }
        }
      }, 1800);
    }
  }
  private async drawSubmit() {
    const s = this.s, d = C.departure.outcome;
    let resp = '';
    if (this.typed) { const t = (this.el.querySelector<HTMLInputElement>('#f-resp')?.value ?? '').trim(); if (t) resp = d.written(t.slice(0, 120)); }
    else if (this.pad && this.pad.strokes.length) resp = d.drawn(this.pad.strokes.length);
    if (!resp) { const e = this.el.querySelector<HTMLElement>('#resp-error'); if (e) e.hidden = false; return; }
    s.response = resp.slice(0, 200); // kept as typed; escaped wherever it is shown
    this.g.save();
    this.close();
    await this.g.glitch();
    story.end(this.g, 'unapplied', null);
    this.open('sheet', 'final');
  }
  private async withdraw() {
    const s = this.s;
    const c = await talk({ lines: [{ who: 'Withdraw application', text: 'Withdraw your application now? This cannot be undone.', portrait: null }], choices: ['Withdraw', 'Keep my application'] });
    if (c !== 0) return;
    const early = s.act === 1 && s.accepted === null;
    story.end(this.g, early ? 'early' : 'withdraw', early ? null : story.releasedTo(s));
    this.open('sheet', 'final');
  }
  private async call() {
    const s = this.s, c = s.contact ? esc(s.contact) : null;
    const box = this.el.querySelector<HTMLElement>('#call');
    if (box) box.innerHTML = `<p role="status">${C.finale.call.calling(c)}</p>`;
    this.g.sound('operator');
    await new Promise(r => window.setTimeout(r, reducedMotion() ? 300 : 2500));
    s.flags.called = true; s.flags.newsReady = true;
    addLog(s, C.finale.call.log(s.contact || null), true);
    this.g.save();
    if (this.mode === 'phone' && this.view === 'voicemail-contact') { this.render(false); this.el.querySelector<HTMLElement>('[data-act="news"]')?.focus(); }
    announce(C.finale.call.operator);
    toast(C.finale.roll.breaking.title, C.finale.roll.breaking.line, { label: C.finale.roll.play, run: () => { this.open('news'); s.flags.newsRead = true; this.g.save(); this.g.refresh(); } });
    this.g.refresh();
  }
}
function declinedOr(s: State, accepted: string, declined: string) { return s.accepted === false ? declined : accepted; }
