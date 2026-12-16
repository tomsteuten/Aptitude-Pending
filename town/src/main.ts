// Aptitude Pending: Northgate. The game shell: the town on a canvas, input, the HUD, people and the coach, saving.
import '@fontsource-variable/inter';
import './style.css';
import * as C from './content';
import { W, H, TILE, buildings, byId, areaName, direction, walkable, findPath, nearestWalkable, coachBay, tile, T } from './map';
import { Renderer, type Light, type Sprite } from './render';
import { makeActor, update, stepPlayer, walkTo, place, frameOf, moving, facing, type Actor } from './world';
import { fresh, load, save, clear, clock, held, addLog, moveDeparture, notPlaced, type State, type EndingKind } from './state';
import * as story from './story';
import { Panels, type PanelHost } from './panels';
import { esc, announce, toast, talk, talking, endTalk, clearPhoneToasts, clearOldToasts, reducedMotion, $ } from './ui';
import * as sound from './sound';

const lights: Record<number, Light> = { 1: 'dusk', 2: 'night', 3: 'late', 4: 'predawn', 5: 'predawn', 6: 'morning' };

interface Coach { x: number; y: number; vertical: boolean; lit: boolean; idle: boolean; leaving: boolean; stage: number; intake: 14 | 15 }

class Game implements PanelHost {
  s: State;
  r!: Renderer;
  panels!: Panels;
  player: Actor;
  actors = new Map<string, Actor>();
  coach: Coach | null = null;
  started = false;
  private held: number[] = [];
  /** A quick tap made mid-step: taken as the next step, so no press is lost. */
  private queued: number | null = null;
  private target: [number, number] | null = null;
  private last = 0;
  private glitchUntil = 0;
  private focusId = '';
  private lastTile = '';
  private storageOk = true;
  private pending: (() => void) | null = null;
  private frameTimes: number[] = [];

  constructor() {
    this.s = load() ?? fresh();
    this.player = makeActor('player', 'You', C.looks.player, this.s.x, this.s.y, this.s.dir);
    this.player.speed = 6;
    // A reload finishes the saved intervention; no timer survives a navigation.
    if (this.s.flags.watcherViewing) {
      const seat = this.s.seats.indexOf(C.elleryIndex);
      if (seat >= 0) story.watcherMoves(this, seat, notPlaced(this.s));
      this.s.flags.watcherViewing = false;
      this.save();
    }
  }

  // ---- Setup ---------------------------------------------------------------------------------------------------------
  mount() {
    const app = $('#app')!;
    app.innerHTML = `
      <canvas id="town" tabindex="0" role="application" aria-roledescription="town" aria-label="Northgate. Use the arrow keys to walk, E to talk or use."></canvas>
      <header class="hud-top">
        <div class="hud-brand"><span class="brand-mark" aria-hidden="true">A<span>P</span></span><span><strong>Aptitude Pending</strong><span class="hud-act" id="hud-act"></span></span></div>
        <p class="dep" id="dep" role="status"></p>
        <button type="button" class="pill controls-button" id="btn-controls" aria-label="Controls" title="Controls (?)">?</button>
        <button type="button" class="pill" id="sound" aria-pressed="true"></button>
      </header>
      <aside class="hud-objectives" id="hud-main" tabindex="-1" aria-labelledby="obj-title"></aside>
      <div class="hud-bottom">
        <div class="prompt" id="prompt" aria-live="polite"></div>
        <nav class="hud-buttons" aria-label="Game">
          <button type="button" class="hud-btn" id="btn-phone"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.5 18.5h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="lbl">Phone</span><span class="badge" id="phone-badge" hidden></span></button>
          <button type="button" class="hud-btn" id="btn-places"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg><span class="lbl">${C.hud.places}</span></button>
          <button type="button" class="hud-btn" id="btn-where"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/></svg><span class="lbl">${C.hud.where}</span></button>
        </nav>
      </div>
      <div class="dep-card" id="dep-card" hidden role="status"></div>
      <div class="toasts" id="toasts" aria-live="polite"></div>
      <section class="talk" id="talk" hidden aria-live="polite" aria-labelledby="talk-who"></section>
      <section class="panel" id="panel" hidden></section>
      <section class="places" id="places" hidden role="dialog" aria-modal="true" aria-labelledby="places-title"></section>
      <div class="visually-hidden" id="announce" aria-live="assertive"></div>
      <section class="title-screen" id="title" aria-labelledby="title-h"></section>`;
    this.r = new Renderer($('#town') as HTMLCanvasElement);
    this.panels = new Panels(this);
    const resize = () => { this.r.resize(window.innerWidth, window.innerHeight); this.inset(); };
    window.addEventListener('resize', resize); resize();
    this.r.follow((this.player.x + 0.5) * TILE, (this.player.y + 0.5) * TILE, 1);
    this.bind();
    this.soundButton();
    this.titleScreen();
    this.syncActors();
    this.hud();
    requestAnimationFrame(t => this.frame(t));
  }

  private titleScreen() {
    const el = $('#title')!, has = !!load() && (this.s.step !== 'posting' || this.s.act > 1);
    el.hidden = false;
    el.innerHTML = `<div class="title-card"><p class="eyebrow">${C.title.place}</p><h1 id="title-h">${C.title.name}</h1><p class="tagline">${C.title.tagline}</p>
      <p>${C.title.about}</p><div class="actions">${has ? `<button type="button" class="btn" id="t-resume">${C.title.resume}</button><button type="button" class="btn secondary" id="t-new">${C.title.restart}</button>` : `<button type="button" class="btn" id="t-start">${C.title.start}</button>`}</div>
      <p class="muted small">${C.title.controls}</p><p class="small"><a href="${import.meta.env.BASE_URL}">${C.title.original}</a></p></div>`;
    const go = () => {
      el.hidden = true; el.innerHTML = '';
      this.started = true;
      sound.unlock();
      this.soundButton();
      ($('#town') as HTMLElement).focus({ preventScroll: true });
      if (this.s.act === 1 && this.s.step === 'posting' && !this.s.flags.buzzed) {
        this.s.flags.buzzed = true; this.save();
        window.setTimeout(() => { sound.play('buzz'); toast('Northgate Services · A job near you', 'Allocation coordinator (temporary). Referred by Coordinator 0347.', { label: 'Open phone', run: () => this.openPhone() }); announce('Your phone buzzed: a job near you. Press P to open your phone.'); }, 700);
      }
      this.hud();
    };
    $('#t-start', el)?.addEventListener('click', go);
    $('#t-resume', el)?.addEventListener('click', go);
    $('#t-new', el)?.addEventListener('click', () => { void this.confirmRestart().then(ok => { if (ok) go(); }); });
    ($('#t-start', el) ?? $('#t-resume', el))?.focus();
  }

  // ---- Saving and the API the story uses -----------------------------------------------------------------------------
  save() {
    this.s.x = this.player.tx; this.s.y = this.player.ty; this.s.dir = this.player.dir as State['dir'];
    const ok = save(this.s);
    if (!ok && this.storageOk) { this.storageOk = false; toast(C.hud.storage); }
  }
  refresh() { this.syncActors(); this.hud(); this.panels.refresh(); }
  sound(name: string) {
    if (name === 'bees') return;
    sound.play(name === 'ring' ? 'buzz' : name);
  }
  openPhone(view = 'main') { this.stopWalking(); endTalk(); this.closePlaces(); clearPhoneToasts(); this.panels.open('phone', view); this.hud(); }
  openPanel(view: string) {
    this.stopWalking(); endTalk(); this.closePlaces();
    if (view === 'truth') {
      if (!this.s.flags.truthOpened) { this.s.flags.truthOpened = true; addLog(this.s, C.truth.log(this.s.contact || 'Your contact'), true); this.save(); this.syncActors(); }
      this.panels.open('truth');
    } else this.panels.open('sheet', view);
    this.hud();
  }
  closedPanel() { this.hud(); }
  departureCard(from: number, to: number) {
    const el = $('#dep-card')!;
    el.innerHTML = `<p class="eyebrow">${C.deadline.movedTitle}</p><p class="dep-move"><s>${clock(from)}</s> <span aria-hidden="true">→</span> <strong>${clock(to)}</strong>${held(this.s) ? ` <span class="amber">${C.deadline.held}</span>` : ''}</p>`;
    el.hidden = false;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    announce(`${C.deadline.movedTitle} ${C.deadline.change(clock(from), clock(to))}${held(this.s) ? `, ${C.deadline.held}` : ''}.`);
    window.clearTimeout((el as unknown as { t: number }).t);
    (el as unknown as { t: number }).t = window.setTimeout(() => { el.hidden = true; }, 7000);
    this.hud();
  }
  coachLeaves() {
    const c = this.coach;
    if (!c || c.leaving) return;
    c.leaving = true; c.idle = false; c.stage = 0;
    if (reducedMotion()) this.coach = null;
  }
  glitch(): Promise<void> {
    sound.play('notice');
    if (reducedMotion()) return Promise.resolve();
    this.glitchUntil = performance.now() + 1400;
    return new Promise(r => window.setTimeout(r, 1450));
  }
  walkActor(id: string, x: number, y: number, then?: () => void) { const a = this.actors.get(id); if (a) walkTo(a, x, y, this.blockerFor(a), then); }
  fadeActor(id: string) { const a = this.actors.get(id); if (a) a.fade = -2; }
  playerTile(): [number, number] { return [this.player.tx, this.player.ty]; }
  walkToPlace(x: number, y: number, name: string) {
    this.closePlaces();
    if (reducedMotion()) {
      const t = walkable(x, y, (a, b) => this.occupied(a, b, this.player)) ? [x, y] : nearestWalkable(x, y, (a, b) => this.occupied(a, b, this.player));
      if (t) { place(this.player, t[0], t[1]); this.r.follow((t[0] + 0.5) * TILE, (t[1] + 0.5) * TILE, 1); this.save(); announce(C.hud.arrived(name)); this.arrived(); }
      ($('#town') as HTMLElement).focus({ preventScroll: true });
      return;
    }
    if (walkTo(this.player, x, y, this.blockerFor(this.player), () => { announce(C.hud.arrived(name)); })) { this.target = [x, y]; announce(C.hud.walking(name)); }
    else announce(C.hud.noWay);
    ($('#town') as HTMLElement).focus({ preventScroll: true });
  }
  restart() { void this.confirmRestart().then(ok => { if (ok) location.reload(); }); }
  private async confirmRestart(): Promise<boolean> {
    const c = await talk({ lines: [{ who: C.title.restart, text: esc(C.restart.confirm), portrait: null }], choices: [C.title.restart, 'Cancel'] });
    if (c !== 0) return false;
    clear();
    this.s = fresh();
    place(this.player, this.s.x, this.s.y, 0);
    this.coach = null;
    for (const a of [...this.actors.keys()]) this.actors.delete(a);
    this.panels.close();
    this.save();
    this.refresh();
    return true;
  }
  morning() {
    const s = this.s;
    s.flags.truthDone = true;
    s.act = 6;
    addLog(s, ...[(s.ending?.kind === 'unapplied' ? C.epilogue.logNotDeparted[0] : C.epilogue.log(story.boarded(s))[0])] as [string]);
    addLog(s, C.epilogue.next);
    place(this.player, 9, 7, 0);
    this.panels.mode = 'phone'; this.panels.close();
    this.save();
    this.r.follow((9.5) * TILE, 7.5 * TILE, 1);
    this.refresh();
    sound.play('notice');
    window.setTimeout(() => toast(C.finale.notice.title, C.finale.notice.noteLine, { label: 'Read it', run: () => this.openPhone('notice') }), 600);
    window.setTimeout(() => { sound.play('buzz'); toast(C.finale.voicemail.missed(s.contact ? esc(s.contact) : null), C.finale.voicemail.label, { label: 'Listen', run: () => this.openPhone('voicemail-contact') }); }, 2200);
    announce(`${C.epilogue.title}. ${C.finale.notice.title}.`);
  }

  // ---- People --------------------------------------------------------------------------------------------------------
  private syncActors() {
    const s = this.s, want = story.npcs(s), ids = new Set(want.map(n => n.id));
    for (const n of want) {
      let a = this.actors.get(n.id);
      if (!a) {
        a = makeActor(n.id, n.name, n.look, n.x, n.y, n.dir);
        this.actors.set(n.id, a);
      }
      if (!moving(a) && a.fade === 0 && (a.tx !== n.x || a.ty !== n.y) && !a.id.startsWith('walk')) place(a, n.x, n.y, n.dir);
      a.name = n.name; a.label = n.label; a.outline = n.outline; a.look = n.look;
    }
    // The Intake 14 walk: the recorded person and others with places, carrying bags, to the coach.
    const walking = s.act === 1 && s.flags.goneWalking && !s.flags.intake14Gone;
    if (walking && !s.flags.goneBoarded && !this.actors.has('walk-gone')) {
      const gi = story.gone(s), p = C.item03People[gi];
      const a = makeActor('walk-gone', p.name, { ...(gi === 0 ? C.looks.haddad : C.looks.okonkwo), bag: '#5a4a3a' }, gi === 0 ? 18 : 17, gi === 0 ? 8 : 20, 0);
      a.label = `${p.name} · Intake 14`; a.speed = 2.2;
      this.actors.set(a.id, a);
      walkTo(a, 45, 35, this.blockerFor(a), () => { a.fade = -1.5; s.flags.goneBoarded = true; this.save(); });
      if (!s.flags.passengers) {
        s.flags.passengers = true;
        const starts: [number, number, string][] = [[41, 2, 'passenger'], [12, 3, 'passenger2'], [57, 17, 'passenger3']];
        starts.forEach(([x, y, look], i) => {
          const q = makeActor(`walk-p${i}`, C.intake14.passenger, C.looks[look], x, y, 0);
          q.speed = 2.4 + i * 0.3;
          this.actors.set(q.id, q);
          walkTo(q, 47 + i, 35, this.blockerFor(q), () => { q.fade = -1.5; });
        });
      }
    }
    for (const [id, a] of this.actors) {
      if (id.startsWith('walk')) { if (!walking || a.alpha === 0) this.actors.delete(id); continue; }
      if (!ids.has(id)) this.actors.delete(id);
    }
    // The coach: Intake 14 waits during the application, Intake 15 at Departure (and stays, dark, if nothing left).
    const bay = coachBay;
    const wantCoach = s.act === 1 && s.flags.coach14 && !s.flags.intake14Gone ? 14 : s.act === 4 ? 15 : (s.act >= 5 && s.ending?.kind === 'unapplied') ? 15 : 0;
    if (wantCoach && (!this.coach || this.coach.intake !== wantCoach && !this.coach.leaving)) {
      this.coach = { x: bay.x, y: bay.y, vertical: false, lit: true, idle: true, leaving: false, stage: 0, intake: wantCoach as 14 | 15 };
    }
    if (this.coach && !this.coach.leaving) {
      const unapplied = s.ending?.kind === 'unapplied';
      this.coach.idle = !unapplied; this.coach.lit = !unapplied;
      if (!wantCoach) this.coach = null;
    }
  }
  /** Tiles taken by people (not the mover) or the parked coach. */
  private occupied(x: number, y: number, self: Actor): boolean {
    if (this.coach && !this.coach.leaving && x >= coachBay.x && x < coachBay.x + coachBay.w && y >= coachBay.y && y < coachBay.y + coachBay.h) return true;
    for (const a of this.actors.values()) if (a !== self && a.alpha > 0.5 && a.solid && !a.id.startsWith('walk') && (a.tx === x && a.ty === y)) return true;
    if (self !== this.player && this.player.tx === x && this.player.ty === y) return true;
    return false;
  }
  private blockerFor(a: Actor) { return (x: number, y: number) => this.occupied(x, y, a); }

  // ---- Interactions ----------------------------------------------------------------------------------------------------
  private interactables(): story.Interactable[] {
    const list = story.interactables(this);
    for (const it of list) {
      if (it.id.startsWith('npc:')) {
        const a = this.actors.get(it.id.slice(4));
        it.tiles = a && a.alpha > 0.5 && !a.id.startsWith('walk') ? [[a.tx, a.ty]] : [];
      }
      if (this.s.act === 4 && (it.id === 'coach' || it.id === 'prop:depsign')) it.first = true;
      if (it.id === 'coach' && this.coach && !this.coach.leaving) {
        for (let y = coachBay.y; y < coachBay.y + coachBay.h; y++) for (let x = coachBay.x; x < coachBay.x + coachBay.w; x++) it.tiles.push([x, y]);
      }
    }
    // The Intake 14 passengers can be spoken to on their way.
    for (const a of this.actors.values()) if (a.id.startsWith('walk') && a.alpha > 0.5) {
      const line = a.id === 'walk-gone' ? C.item03Lines.leaving : C.intake14.passengerLine;
      list.push({ id: `npc:${a.id}`, name: a.name, label: C.prompt.talk(a.name), tiles: [[a.tx, a.ty]], run: () => void talk({ lines: [{ who: esc(a.name), text: esc(line), portrait: a.id === 'walk-gone' ? a.name : null }] }) });
    }
    return list.filter(i => i.tiles.length);
  }
  /** What the player can use from where they stand: what they face first, otherwise the nearest. */
  private reachable(): story.Interactable | null {
    const px = this.player.tx, py = this.player.ty, [fx, fy] = facing(this.player.dir);
    let best: story.Interactable | null = null, bd = Infinity;
    for (const it of this.interactables()) for (const [x, y] of it.tiles) {
      const dx = x - px, dy = y - py;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 1 || (dx === 0 && dy === 0)) continue;
      const d = (dx === fx && dy === fy ? 0 : 1) + Math.abs(dx) + Math.abs(dy) * 0.9 - (it.id.startsWith('npc:') ? 1 : 0) - (it.first ? 4 : 0);
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  }
  private interact() {
    if (this.busy()) return;
    const it = this.reachable();
    if (!it) return;
    const [tx, ty] = it.tiles[0];
    if (tx !== this.player.tx || ty !== this.player.ty) {
      const dx = Math.sign(tx - this.player.tx), dy = Math.sign(ty - this.player.ty);
      this.player.dir = dy > 0 ? 0 : dy < 0 ? 3 : dx < 0 ? 1 : 2;
      const a = this.actors.get(it.id.slice(4));
      if (a && !moving(a)) a.dir = dy > 0 ? 3 : dy < 0 ? 0 : dx < 0 ? 2 : 1;
    }
    this.stopWalking();
    if (!it.id.startsWith('npc:')) sound.play('door');
    it.run();
    this.save();
  }
  /** Walk next to something, then use it. */
  private approach(it: story.Interactable) {
    const [tx, ty] = it.tiles[0];
    const opts: [number, number][] = [];
    for (const [x, y] of it.tiles) for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) opts.push([x + dx, y + dy]);
    const block = this.blockerFor(this.player);
    let best: [number, number][] | null = null;
    for (const [x, y] of opts) {
      if (!walkable(x, y, block) && !(x === this.player.tx && y === this.player.ty)) continue;
      const p = findPath(this.player.tx, this.player.ty, x, y, block);
      if (p && (!best || p.length < best.length)) best = p;
    }
    if (!best) { announce(C.hud.noWay); return; }
    this.player.path = best;
    this.target = best.length ? best[best.length - 1] : null;
    this.pending = () => { if (this.reachable()?.id === it.id) this.interact(); else { this.player.dir = ty > this.player.ty ? 0 : ty < this.player.ty ? 3 : tx < this.player.tx ? 1 : 2; this.interact(); } };
    if (!best.length) { const f = this.pending; this.pending = null; f(); }
  }
  private stopWalking() {
    place(this.player, this.player.tx, this.player.ty);
    this.held = []; this.queued = null; this.target = null; this.pending = null;
    this.save();
  }
  busy() { return !this.started || this.panels.isOpen || talking() || !$('#places')!.hidden; }

  // ---- Input -----------------------------------------------------------------------------------------------------------
  private bind() {
    const keys: Record<string, number> = { ArrowDown: 0, s: 0, S: 0, ArrowLeft: 1, a: 1, A: 1, ArrowRight: 2, d: 2, D: 2, ArrowUp: 3, w: 3, W: 3 };
    const inField = (e: Event) => { const t = e.target as HTMLElement; return t.closest('input, textarea, select, [contenteditable]') !== null; };
    // Dialogs hold focus: Tab wraps inside the open one, and Escape reaches it even if focus had wandered out.
    window.addEventListener('keydown', e => {
      if (!e.isTrusted || (e.key !== 'Tab' && e.key !== 'Escape')) return; // our own re-sent Escape passes through
      const modal = [$('#talk'), $('#places'), $('#panel')].find(m => m && !m.hidden) as HTMLElement | undefined;
      if (!modal) return;
      const inside = modal.contains(document.activeElement);
      if (e.key === 'Escape') {
        if (!inside) { e.preventDefault(); modal.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); }
        return;
      }
      const items = [...modal.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"]), audio[controls]')].filter(el => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (!inside || !items.includes(document.activeElement as HTMLElement) || (e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    }, true);
    window.addEventListener('keydown', e => {
      if (inField(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && !$('#places')!.hidden) { this.closePlaces(); return; }
      if (this.busy()) return;
      const onTown = e.target === document.body || (e.target as HTMLElement).id === 'town';
      if (e.key in keys) {
        e.preventDefault();
        const d = keys[e.key];
        this.held = [d, ...this.held.filter(x => x !== d)];
        this.player.path = []; this.target = null; this.pending = null;
        // A quick tap still takes one step, even if the key is up before the next frame.
        if (!e.repeat) {
          if (this.player.x === this.player.tx && this.player.y === this.player.ty) stepPlayer(this.player, d, (x, y) => this.occupied(x, y, this.player));
          else this.queued = d;
        }
        return;
      }
      if ((e.key === 'e' || e.key === 'E' || (onTown && (e.key === 'Enter' || e.key === ' ')))) { e.preventDefault(); this.interact(); return; }
      if (e.key === 'p' || e.key === 'P') { e.preventDefault(); this.openPhone(); return; }
      if (e.key === '?') { e.preventDefault(); this.openPanel('controls'); return; }
      if (e.key === 'm' || e.key === 'M') { e.preventDefault(); this.openPlaces(); }
    });
    window.addEventListener('keyup', e => { if (e.key in keys) this.held = this.held.filter(x => x !== keys[e.key]); });
    window.addEventListener('blur', () => { this.held = []; this.queued = null; });
    const canvas = $('#town') as HTMLCanvasElement;
    canvas.addEventListener('pointerdown', e => {
      if (this.busy()) return;
      canvas.focus({ preventScroll: true });
      const r = canvas.getBoundingClientRect();
      const [tx, ty] = this.r.toTile(e.clientX - r.left, e.clientY - r.top);
      const hit = this.interactables().find(it => it.tiles.some(([x, y]) => x === tx && y === ty) || (it.id.startsWith('npc:') && it.tiles.some(([x, y]) => x === tx && y === ty + 1)));
      if (hit) { this.approach(hit); return; }
      const t = walkable(tx, ty) ? [tx, ty] as [number, number] : nearestWalkable(tx, ty);
      if (!t) return;
      this.pending = null;
      if (walkTo(this.player, t[0], t[1], this.blockerFor(this.player))) this.target = t;
    });
    $('#btn-controls')!.addEventListener('click', () => this.openPanel('controls'));
    $('#btn-phone')!.addEventListener('click', () => this.openPhone());
    $('#btn-places')!.addEventListener('click', () => this.openPlaces());
    $('#btn-where')!.addEventListener('click', () => this.whereAmI());
    $('#sound')!.addEventListener('click', () => this.toggleSound());
    $('#prompt')!.addEventListener('click', e => { if ((e.target as HTMLElement).closest('button')) this.interact(); });
    $('#hud-main')!.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button');
      if (!b) return;
      if (b.dataset.dismissHelp !== undefined) { this.s.flags.navigationHelp = true; this.save(); this.hud(); return; }
      if (b.dataset.walk) { const [x, y] = b.dataset.walk.split(',').map(Number); this.walkToPlace(x, y, b.dataset.name ?? ''); }
      if (b.dataset.phone) this.openPhone(b.dataset.phone);
      if (b.dataset.toggle !== undefined) { $('#hud-main')!.classList.toggle('open'); b.setAttribute('aria-expanded', String($('#hud-main')!.classList.contains('open'))); }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.save(); });
  }
  private openPlaces() {
    if (!this.started) return;
    this.stopWalking(); endTalk();
    const el = $('#places')!;
    el.innerHTML = `<div class="places-card"><h2 id="places-title" tabindex="-1">${C.hud.placesTitle}</h2><p class="muted">${C.hud.placesIntro}</p>
      <ul>${C.places.map(p => `<li><button type="button" class="place-btn" data-x="${p.x}" data-y="${p.y}">${p.name}</button></li>`).join('')}</ul>
      <button type="button" class="btn secondary" id="places-close">${C.hud.close}</button></div>`;
    el.hidden = false;
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button');
      if (!b) { if (e.target === el) this.closePlaces(); return; }
      if (b.id === 'places-close') { this.closePlaces(); return; }
      this.walkToPlace(Number(b.dataset.x), Number(b.dataset.y), b.textContent ?? '');
    };
    el.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); this.closePlaces(); } };
    el.querySelector<HTMLElement>('.place-btn')?.focus();
  }
  private closePlaces() {
    const el = $('#places')!;
    if (el.hidden) return;
    el.hidden = true; el.innerHTML = '';
    ($('#btn-places') as HTMLElement).focus({ preventScroll: true });
  }
  private whereAmI() {
    const px = this.player.tx, py = this.player.ty;
    const near = this.interactables().map(it => {
      const [x, y] = it.tiles[0];
      return { it, d: Math.hypot(x - px, y - py), dir: direction(x - px, y - py) };
    }).filter(n => n.d < 9 && !n.it.id.startsWith('prop:hive2')).sort((a, b) => a.d - b.d).slice(0, 4);
    const here = this.reachable();
    const text = `You are ${areaName(px, py)}.${here ? ` In reach: ${here.name} (press E).` : ''}${near.length ? ` Nearby: ${near.map(n => `${n.it.name}, ${n.dir === 'here' ? 'right here' : n.dir}`).join('; ')}.` : ''}`;
    announce(text);
    toast(esc(C.hud.where), esc(text));
  }
  toggleSound() { sound.setOn(!sound.isOn()); this.s.sound = sound.isOn(); this.save(); this.soundButton(); }
  private soundButton() {
    const b = $('#sound')!, on = sound.isOn();
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? C.ui.soundOn : C.ui.soundOff;
  }

  // ---- The HUD ----------------------------------------------------------------------------------------------------------
  hud() {
    const s = this.s;
    if (s.act >= 5) $('#dep-card')!.hidden = true;
    $('#hud-act')!.textContent = ` · ${C.hud.act(s.act)}`;
    // The departure pill: the posting's closing time until Item 03, then the coach, in words.
    const dep = $('#dep')!;
    const last = s.moves[s.moves.length - 1];
    if (s.act >= 5) {
      const done = s.ending?.kind === 'unapplied' ? 'Intake 15 did not depart' : s.ending?.kind === 'early' && s.act === 5 ? 'Intake 15 is being prepared' : C.deadline.departed;
      const short = s.ending?.kind === 'unapplied' ? 'Did not depart' : s.ending?.kind === 'early' && s.act === 5 ? 'Being prepared' : 'Departed';
      dep.innerHTML = `<span class="dep-full">${done}</span><span class="dep-short">${short}</span>`;
      dep.setAttribute('aria-label', `${done}.`);
    } else if (!s.named) {
      dep.innerHTML = `<span class="dep-full">${C.deadline.closing.open} <strong>${clock(s.dep)}</strong> ${C.deadline.closing.yourTime}</span><span class="dep-short">${C.deadline.closing.openShort} <strong>${clock(s.dep)}</strong></span>`;
      dep.setAttribute('aria-label', C.deadline.closing.spoken(clock(s.dep), false));
    } else {
      const isHeld = held(s);
      const from = last ? `<s class="dep-from">${clock(last.from)}</s> ` : '';
      dep.innerHTML = `<span class="dep-full">${C.deadline.departs} ${from}<strong>${clock(s.dep)}</strong>${isHeld ? ` · <span class="amber">${C.deadline.held}</span>` : ''}</span><span class="dep-short">${C.deadline.departsShort} ${from}<strong>${clock(s.dep)}</strong>${isHeld ? ` · <span class="amber">${C.deadline.heldShort}</span>` : ''}</span>`;
      dep.setAttribute('aria-label', C.deadline.spoken(clock(s.dep), last ? clock(last.from) : null, isHeld));
    }
    dep.classList.toggle('moved', !!last && s.named);
    // Objectives
    const list = story.objectives(s);
    const nextOne = list.find(o => !o.done && !o.optional) ?? list.find(o => !o.done);
    const item = (o: story.Objective) => `<li class="${o.done ? 'done' : ''}${o === nextOne ? ' next' : ''}${o.optional ? ' optional' : ''}"><span class="tick" aria-hidden="true">${o.done ? '✓' : o.optional ? '·' : '○'}</span>
      <span class="obj-text">${esc(o.text)}${o.optional ? ` <span class="muted">(${C.hud.optional.toLowerCase()})</span>` : ''}${o.done ? `<span class="visually-hidden"> (${C.hud.done.toLowerCase()})</span>` : ''}</span>
      ${!o.done && o.place ? `<button type="button" class="mini" data-walk="${o.place[0]},${o.place[1]}" data-name="${esc(o.text)}" aria-label="${C.hud.walk}: ${esc(o.text)}">${C.hud.walk}</button>` : !o.done && o.phone && o === nextOne ? `<button type="button" class="mini" data-phone="${o.phone}" aria-label="Open phone: ${esc(o.text)}">${C.hud.phone}</button>` : ''}</li>`;
    const open = $('#hud-main')!.classList.contains('open');
    $('#hud-main')!.innerHTML = `<div class="obj-head"><h2 id="obj-title">${C.hud.objectives[s.act - 1]}</h2><button type="button" class="obj-toggle" data-toggle aria-expanded="${open}" aria-controls="obj-list">${open ? 'Less' : 'All'}</button></div>
      <ol class="obj-list" id="obj-list">${list.map(item).join('')}</ol>${s.act === 1 && !s.flags.navigationHelp ? `<div class="navigation-help"><p>${C.controls.hint}</p><button class="mini" type="button" data-dismiss-help>Got it</button></div>` : ''}`;
    const n = this.panels?.unread() ?? 0;
    const badge = $('#phone-badge')!;
    // The badge's number is part of the button's name (no aria-label, so the visible words and the name agree).
    badge.hidden = n === 0; badge.innerHTML = `<span class="visually-hidden">, </span>${n}<span class="visually-hidden"> unread</span>`;
    if (document.body.dataset.act && document.body.dataset.act !== String(s.act)) clearOldToasts();
    document.body.dataset.act = String(s.act);
    this.inset();
  }
  /** Let the camera pan past the west edge so nothing stands under the objectives panel (desktop only). */
  private inset() {
    const aside = $('#hud-main');
    $('#dep-card')!.style.top = window.innerWidth <= 700 && aside ? `${aside.getBoundingClientRect().bottom + 12}px` : '';
    this.r.occlusions = [...document.querySelectorAll<HTMLElement>('.hud-top, #hud-main, .hud-bottom')].map(el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    this.r.insetTop = window.innerWidth <= 700 && aside ? aside.getBoundingClientRect().bottom + 12 : 64;
    this.r.insetLeft = window.innerWidth > 700 && aside ? Math.max(0, aside.getBoundingClientRect().right + 12) : 0;
  }
  private prompt(it: story.Interactable | null) {
    const id = it ? it.id + it.label : '';
    if (id === this.focusId) return;
    this.focusId = id;
    $('#prompt')!.innerHTML = it ? `<button type="button" class="prompt-btn"><kbd aria-hidden="true">E</kbd> ${esc(it.label)}</button>` : '';
    this.inset();
  }

  // ---- The loop --------------------------------------------------------------------------------------------------------
  private frame(t: number) {
    const dt = Math.min(0.05, (t - (this.last || t)) / 1000);
    this.last = t;
    const t0 = performance.now();
    const s = this.s;
    const want = this.held.length ? this.held[0] : this.queued;
    if (this.started && !this.busy() && want !== null && this.player.path.length === 0 && !moving(this.player)) {
      this.queued = null;
      if (stepPlayer(this.player, want, (x, y) => this.occupied(x, y, this.player))) this.target = null;
    }
    const wasMoving = moving(this.player);
    if (!this.busy()) update(this.player, dt, (x, y) => this.occupied(x, y, this.player));
    if (wasMoving && !moving(this.player)) {
      this.target = null;
      if (this.pending) { const f = this.pending; this.pending = null; f(); }
    }
    for (const a of this.actors.values()) update(a, dt, (x, y, self) => this.occupied(x, y, self));
    this.watcher();
    this.moveCoach(dt);
    const tileKey = `${this.player.tx},${this.player.ty}`;
    if (this.player.x === this.player.tx && this.player.y === this.player.ty && tileKey !== this.lastTile) { if (this.lastTile && this.started && !this.busy()) sound.play(tile(this.player.tx, this.player.ty) === T.Grass || tile(this.player.tx, this.player.ty) === T.Park ? 'step-grass' : 'step'); this.lastTile = tileKey; this.arrived(); }
    const focus = this.started && !this.busy() ? this.reachable() : null;
    this.prompt(focus);
    const lampsOff = new Set<string>(s.act === 3 || s.act === 4 ? ['lane'] : []);
    const people: Sprite[] = [...this.actors.values()].map(a => ({ x: a.x, y: a.y, dir: !reducedMotion() && !moving(a) && focus?.id !== `npc:${a.id}` && Math.floor(t / 2200 + a.id.length) % 7 === 0 ? 2 : a.dir, frame: frameOf(a), look: a.look, alpha: a.alpha, outline: a.outline, name: a.name, label: a.label, highlight: focus?.id === `npc:${a.id}` }));
    const ease = reducedMotion() ? 1 : 1 - Math.pow(0.0015, dt);
    this.r.follow((this.player.x + 0.5) * TILE, (this.player.y + 0.5) * TILE, ease);
    const glitch = this.glitchUntil > performance.now() ? (this.glitchUntil - performance.now()) / 1400 : 0;
    this.r.draw({
      player: { x: this.player.x, y: this.player.y, dir: this.player.dir, frame: frameOf(this.player), look: this.player.look, alpha: 1 },
      people, coach: this.coach ? { x: this.coach.x, y: this.coach.y, vertical: this.coach.vertical, lit: this.coach.lit, idle: this.coach.idle } : null,
      light: lights[s.act], lit: story.litBuildings(s), lampsOff, gateOpen: s.act === 3 && !!s.flags.voicemail || s.act >= 5, chalk: s.act <= 2 || s.act === 6 && story.stayer(s) === 0,
      target: this.target, glitch, time: reducedMotion() ? 0 : t, motion: !reducedMotion() && this.started && !document.hidden, focus: focus ? focus.tiles[0] : null, ringing: !!s.flags.ringing,
    });
    // Ambience by distance
    const d = (x: number, y: number) => Math.hypot(this.player.x - x, this.player.y - y);
    const beesNear = s.act !== 6 || !story.elleryGoneMorning(s) ? Math.max(0, 1 - d(6, 26) / 7) : Math.max(0, 1 - d(6, 26) / 5);
    const coachNear = this.coach && this.coach.idle ? Math.max(0, 1 - d(this.coach.x + 3, this.coach.y + 1) / 16) : 0;
    sound.ambience(this.started ? beesNear : 0, this.started ? coachNear : 0, this.started ? (s.act === 6 ? 0.5 : 1) : 0, (6 - this.player.x) / 8, this.coach ? (this.coach.x + 3 - this.player.x) / 12 : 0);
    this.frameTimes.push(performance.now() - t0);
    if (this.frameTimes.length > 240) this.frameTimes.shift();
    requestAnimationFrame(tt => this.frame(tt));
  }
  /** Average frame cost (ms), for TEST_RESULTS.md. */
  /** The name labels drawn over people (for tests: the canvas has no text to read). */
  labels() { return [...this.actors.values()].filter(a => a.alpha > 0).map(a => a.label ?? a.name); }
  /** The player's position on screen, in CSS px (for tests). */
  onScreen() { return [((this.player.x + 0.5) * TILE - this.r.camX) * this.r.zoom, ((this.player.y + 0.5) * TILE - this.r.camY) * this.r.zoom]; }
  frameCost() { return this.frameTimes.reduce((a, b) => a + b, 0) / Math.max(1, this.frameTimes.length); }

  private arrived() {
    const s = this.s;
    if (this.player.x === this.player.tx && this.player.y === this.player.ty) { this.s.x = this.player.tx; this.s.y = this.player.ty; }
    if (s.act === 5 && Math.abs(this.player.tx - 9) + Math.abs(this.player.ty - 6) <= 3) story.arriveHome(this);
    this.save();
  }
  /** Coordinator 0347 is always across the street, and gone before you reach them. */
  private watcher() {
    const w = this.actors.get('watcher');
    if (!w || w.fade || w.alpha < 1 || !this.started) return;
    if (Math.hypot(w.x - this.player.x, w.y - this.player.y) > 5) return;
    const s = this.s, key = `watcherSeen${s.act === 1 ? 1 : s.act}`;
    s.flags[key] = true;
    this.save();
    // Away from the player, never onto a door they are using: the farthest of a few street corners.
    const exits: Record<number, [number, number][]> = { 1: [[12, 3], [12, 30]], 2: [[58, 16], [41, 2], [58, 8]], 3: [[38, 31], [12, 31], [12, 22]], 4: [[57, 40], [41, 40], [41, 28]] };
    const far = (exits[s.act] ?? exits[2]).map(([x, y]) => ({ x, y, d: Math.hypot(x - this.player.x, y - this.player.y) })).sort((a, b) => b.d - a.d);
    const { x: ex, y: ey } = far[0];
    w.speed = 4;
    walkTo(w, ex, ey, this.blockerFor(w), () => { w.fade = -2; });
    window.setTimeout(() => { if (w.alpha > 0) w.fade = -1.2; }, 1800);
    announce(C.watcherGone);
  }
  private moveCoach(dt: number) {
    const c = this.coach;
    if (!c || !c.leaving) return;
    const v = 3.2 * dt;
    if (c.stage === 0) { c.x -= v; if (c.x <= 40) { c.x = 40; c.stage = 1; c.vertical = true; c.y = c.y - 0; } }
    else { c.y += v * 1.3; if (c.y > H + 2) this.coach = null; }
  }
}

// ---- Playtest switches (CLAUDE.md: one per stage) -------------------------------------------------------------------------
function playtest(): void {
  const q = new URLSearchParams(location.search);
  if (q.has('fresh')) clear();
  const t = q.get('t');
  if (!t) return;
  const s = fresh();
  const dec = q.has('declined');
  const news = Number(q.get('news') ?? 0);
  const rel = Number(q.get('rel') ?? 4);
  Object.assign(s, { name: q.get('name') ?? 'Sam', contact: q.get('contact') ?? 'Alex', relationship: Math.max(0, Math.min(5, rel)), details: [0, 0, 0], sig: { kind: 'typed', text: 'Sam' } });
  s.answers = { avail: 0, judge: 0, choice: Number(q.get('chose') ?? 0), rota: 1, criterion: 0, m1: 2, news: Math.max(0, Math.min(3, news)), m2: 2 };
  for (const k of Object.keys(s.answers)) s.answeredAt[k] = Date.now();
  s.named = true; s.step = 'done'; s.accepted = !dec; s.item = 7;
  Object.assign(s.flags, { buzzed: true, msgEllery1: true, intake14Gone: true, goneWalking: true, goneBoarded: true, coach14: true, exampleChanged: true });
  const mv = (m: number) => moveDeparture(s, m);
  mv(19); s.act = 2; s.x = 53; s.y = 9;
  if (t === 'act2') return void save(s);
  Object.assign(s.flags, { reported: true, replied: true, timetable: true, approved: true });
  s.times.approved = Date.now();
  if (q.has('moved')) { s.flags.watcherMoved = true; }
  mv(45); s.act = 3;
  if (t === 'act3') return void save(s);
  Object.assign(s.flags, { rec0291: true, rec0402: true, rec0347: true, voicemail: true });
  s.checks = { ellery: q.get('ellery') === 'confirmed' ? 'confirmed' : 'not', own: q.get('own') === 'confirmed' ? 'confirmed' : 'not' };
  s.times.ellery = s.times.own = s.times.voicemail = s.times.watcherMessage = Date.now();
  mv(55); s.act = 4; s.x = 45; s.y = 33;
  if (t === 'act4') return void save(s);
  const kind = (q.get('ending') ?? 'kept') as EndingKind;
  const taker = kind === 'exchange' || kind === 'released' || kind === 'withdraw' ? 29 : null;
  s.ending = { kind, taker, at: Date.now() };
  s.times.withdrawAct = 4;
  if (kind === 'unapplied') s.response = 'Drawn response: 3 strokes. It follows no listed rule.';
  s.act = 5; s.x = 10; s.y = 7;
  if (t === 'truth') { s.flags.truthOpened = true; s.flags.truthAuto = true; return void save(s); }
  s.flags.truthOpened = true; s.flags.truthDone = true; s.act = 6; s.x = 9; s.y = 7;
  if (t === 'morning') return void save(s);
}

playtest();
const game = new Game();
game.mount();
if (game.s.flags.truthAuto && game.s.act === 5) { delete game.s.flags.truthAuto; window.setTimeout(() => game.openPanel('truth'), 50); }
// For tests and playtesting only: read-only views of the state and the frame cost.
(window as unknown as { __town: unknown }).__town = { state: () => game.s, player: () => [game.player.tx, game.player.ty], onScreen: () => game.onScreen(), labels: () => game.labels(), labelBoxes: () => game.r.labelBoxes, frameCost: () => game.frameCost(), buildings: () => buildings.length, W, H };
void byId;
