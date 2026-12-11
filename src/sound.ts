// Sound: the recorded sound pack in public/sound/ (see docs/sound.md). On by default; it starts at the player's first
// click (Start application) and nothing is fetched before that, or while sound is off. An "off" choice is remembered
// and always respected. Nothing in the game depends on sound: every cue has an on-screen equivalent.

const prefKey = 'aptitude-pending:sound';
type Ctor = typeof AudioContext;
const AudioCtor: Ctor | undefined = typeof window !== 'undefined'
  ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext) : undefined;

export type Cue = 'print' | 'tick' | 'stamp' | 'notice' | 'joined' | 'flap' | 'buzz';
type Loop = 'hum' | 'typing' | 'coach';
const loopNames: Loop[] = ['hum', 'typing', 'coach'];
/** Phase 6b: the operator's message, fetched only when the call is made. */
type Name = Cue | Loop | 'operator';
const files: Record<Name, string> = {
  hum: 'hum-loop', typing: 'typing-loop', coach: 'coach-idle-loop', print: 'print', tick: 'tick', stamp: 'stamp', notice: 'notice', joined: 'joined', flap: 'flap', buzz: 'phone-buzz', operator: 'operator-not-connected',
};
/** Playback levels. The hum sits well below every one-off sound. */
const levels: Record<Name, number> = { hum: 0.14, typing: 0.2, coach: 0.05, print: 0.42, tick: 0.3, stamp: 0.55, notice: 0.42, joined: 0.36, flap: 0.45, buzz: 0.45, operator: 0.6 };
export const soundUrl = (name: string) => `${import.meta.env.BASE_URL}sound/${name}.mp3`;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const buffers = new Map<Name, Promise<AudioBuffer | null>>();
const loaded = new Map<Name, AudioBuffer>();
const running = new Map<Loop, { src: AudioBufferSourceNode; gain: GainNode }>();
const wanted: Record<Loop, boolean> = { hum: false, typing: false, coach: false };
/** Files fetched as soon as sound may play. The coach waits until the final stage asks for it. */
const preload = () => (Object.keys(files) as Name[]).filter(n => n !== 'coach' && n !== 'operator');
let unlocked = false;
let hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';

/** The player's remembered choice: null until they (or the first start) set one. */
export function preference(): 'on' | 'off' | null {
  try { const v = localStorage.getItem(prefKey); return v === 'on' || v === 'off' ? v : null; } catch { return null; }
}
function remember(v: 'on' | 'off') { try { localStorage.setItem(prefKey, v); } catch { /* storage unavailable */ } }
/** Sound is on unless the player turned it off. */
export const isOn = () => preference() !== 'off' && (offThisPage === null ? true : !offThisPage);
/** Without storage the choice still holds for this page. */
let offThisPage: boolean | null = null;
/** Sound is actually playing: on, allowed by a click, and supported. */
const playing = () => unlocked && isOn() && !!AudioCtor;

function context(): AudioContext | null {
  if (!AudioCtor) return null;
  try {
    if (!ctx) { ctx = new AudioCtor(); master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination); }
    if (ctx.state === 'suspended' && !hidden) void ctx.resume();
    return ctx;
  } catch { return null; }
}
/** Fetch and decode a file once, only while sound is playing. */
function load(name: Name): Promise<AudioBuffer | null> {
  let p = buffers.get(name);
  if (!p) {
    const c = context();
    if (!c) return Promise.resolve(null);
    p = fetch(soundUrl(files[name])).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))
      .then(b => c.decodeAudioData(b)).then(buf => { loaded.set(name, buf); return buf; })
      .catch(() => { buffers.delete(name); return null; });
    buffers.set(name, p);
  }
  return p;
}
/** The one-off sounds played so far on this page, in order (for tests). */
const played: string[] = [];
function source(name: Name, buf: AudioBuffer, loop: boolean, when = 0, fadeIn = 0, offset = 0) {
  if (!loop) played.push(name);
  const c = ctx!, g = c.createGain();
  g.gain.value = fadeIn ? 0 : levels[name]; g.connect(master!);
  if (fadeIn) g.gain.linearRampToValueAtTime(levels[name], c.currentTime + fadeIn);
  const s = c.createBufferSource(); s.buffer = buf; s.loop = loop; s.connect(g);
  s.onended = () => { s.disconnect(); g.disconnect(); };
  s.start(when ? c.currentTime + when / 1000 : 0, offset);
  return { src: s, gain: g };
}

/** Start or stop the loops to match what the page wants. A loop stops at once, without a fade. */
function syncLoops() {
  for (const name of loopNames) {
    const on = playing() && wanted[name];
    const s = running.get(name);
    if (!on && s) { try { s.src.stop(); } catch { /* already stopped */ } running.delete(name); }
    if (on && !s) {
      void load(name).then(buf => {
        if (!buf || running.has(name) || !playing() || !wanted[name]) return;
        // The coach fades in under the hum; the other loops start at their level.
        running.set(name, source(name, buf, true, 0, name === 'coach' ? 3 : 0));
      });
    }
  }
}

/** The player's first click (or, for a returning player, first gesture): sound may now start. */
export function unlock() {
  if (unlocked) return;
  unlocked = true;
  if (!playing()) return;
  context();
  for (const n of preload()) void load(n);
  syncLoops();
}
export const isUnlocked = () => unlocked;

/** Turn sound on or off and remember the choice. Off stops everything at once and fetches nothing more. */
export function setSound(value: boolean) {
  remember(value ? 'on' : 'off');
  offThisPage = !value;
  if (value && unlocked) { context(); for (const n of preload()) void load(n); }
  if (!value && ctx && ctx.state === 'running') void ctx.suspend();
  if (!value) stopSong();
  syncLoops();
}
/** Record "on" as the remembered choice without changing anything else (the first start). */
export const rememberOn = () => remember('on');

/** Change a loop's level gently (the coach rises with the player's steps). */
export function setLevel(name: Loop, value: number) {
  levels[name] = value;
  const r = running.get(name);
  if (r && ctx) r.gain.gain.setTargetAtTime(value, ctx.currentTime, 0.6);
}
/** Which loops the page wants: the hum, and the typing while a typing indicator is on screen. */
export function setLoops(want: Partial<Record<Loop, boolean>>) {
  Object.assign(wanted, want);
  syncLoops();
}

/** Play a one-off sound, optionally after a delay. Dropped if it is not ready within a second. */
export function cue(name: Cue, delayMs = 0) {
  if (!playing() || hidden) return;
  const c = context(); if (!c || !master) return;
  const buf = loaded.get(name);
  if (buf) { source(name, buf, false, delayMs); return; }
  const asked = performance.now();
  void load(name).then(b => { if (b && playing() && performance.now() - asked < 1000 + delayMs) source(name, b, false, Math.max(0, delayMs - (performance.now() - asked))); });
}

/** Everything pauses while the tab is hidden and resumes on return. */
export function setHidden(value: boolean) {
  hidden = value;
  if (!ctx) return;
  if (value) { if (ctx.state === 'running') void ctx.suspend(); }
  else if (playing() && ctx.state === 'suspended') void ctx.resume();
}
document.addEventListener?.('visibilitychange', () => {
  if (!song || songState !== 'playing') return;
  if (document.visibilityState === 'hidden') song.pause(); else if (isOn()) void song.play().catch(() => undefined);
});

// ---- Phase 6b: the call and the credits song (docs/sound.md#phase-6b-the-ending) ------------------------------------------
/** Start fetching the operator's recording (on the next morning, before the call). A missing file plays nothing. */
export function prefetchOperator() { if (playing()) void load('operator'); }
/** The operator's recording is ready to play now. */
export const operatorReady = () => playing() && !hidden && loaded.has('operator');
/** Play the operator's recording from `fromMs` in, if it is ready. Returns how long is left to play, in ms, or null
 * (missing, still loading, too short, or sound off). The delivered file holds the two ring tones, then the words. */
export function playOperator(fromMs = 0): number | null {
  if (!playing() || hidden) return null;
  const c = context(), buf = loaded.get('operator');
  if (!c || !master || !buf || buf.duration * 1000 <= fromMs) return null;
  source('operator', buf, false, 0, 0, fromMs / 1000);
  return Math.round(buf.duration * 1000 - fromMs);
}
/** Two ring tones, made in the browser (no file): 400 and 450 Hz, on 0.4 s, off 0.2 s, on 0.4 s, off 0.5 s. */
export function ring(count = 2) {
  if (!playing() || hidden) return;
  const c = context(); if (!c || !master) return;
  played.push('ring');
  const g = c.createGain(); g.gain.value = 0; g.connect(master);
  const t0 = c.currentTime + 0.05;
  for (let i = 0; i < count; i++) for (const on of [0, 0.6]) {
    const t = t0 + i * 1.5 + on;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.02);
    g.gain.setValueAtTime(0.06, t + 0.38); g.gain.linearRampToValueAtTime(0, t + 0.4);
  }
  const end = t0 + count * 1.5;
  for (const f of [400, 450]) { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t0); o.stop(end); o.onended = () => o.disconnect(); }
  window.setTimeout(() => g.disconnect(), (end - c.currentTime + 0.5) * 1000);
}

/** The song streams from a media element (2.5 MB; never decoded whole). It is fetched only once the player presses Call
 * (or Play credits) with sound on, and that press is what lets it start. */
let song: HTMLAudioElement | null = null;
let songState: 'none' | 'primed' | 'playing' | 'paused' | 'blocked' | 'stopped' = 'none';
let fadeTimer = 0;
const songLevel = 0.6;
/** Called during the player's press: fetch the song and let this element play later. It follows only the player's sound
 * choice: the song is a media element started by a press, not the Web Audio context the other sounds wait for. */
export function primeSong() {
  if (!isOn()) return;
  if (!song) {
    song = new Audio(soundUrl('credits-song'));
    song.preload = 'auto';
    song.muted = true;
    // Playing (muted) during the press is what lets the same element play later, outside it, on every browser.
    const s = song;
    void s.play().then(() => { if (songState !== 'playing') s.pause(); }).catch(() => undefined);
  }
  if (songState === 'none' || songState === 'stopped') songState = 'primed';
}
/** Start the song from the top (the roll has begun). Nothing plays with sound off or without a primed song. Resolves
 * false if the browser refused to start it (the roll then offers Play the song). */
export function startSong(fromTop = true): Promise<boolean> {
  if (!song || !isOn()) return Promise.resolve(false);
  clearInterval(fadeTimer);
  songState = 'playing';
  if (fromTop) { songTarget = songLevel; try { song.currentTime = 0; } catch { /* not seekable yet */ } }
  song.muted = false; setVolume(song, songTarget);
  if (hidden) return Promise.resolve(true);
  const s = song;
  return s.play().then(() => true, (e: unknown) => {
    if (songState === 'playing' && s === song) songState = 'blocked';
    console.warn('The credits song could not start:', (e as Error)?.name ?? e);
    return false;
  });
}
/** Fade the song out over `ms`, then stop it. With no fade, it stops at once. */
export function stopSong(ms = 0) {
  clearInterval(fadeTimer);
  if (song && songState === 'paused') { song.pause(); setVolume(song, songLevel); songTarget = songLevel; songState = 'stopped'; return; }
  if (!song || songState !== 'playing') { if (songState === 'primed' || songState === 'blocked') songState = 'stopped'; return; }
  const s = song;
  const end = () => { clearInterval(fadeTimer); s.pause(); setVolume(s, songLevel); songTarget = songLevel; songState = 'stopped'; };
  if (!ms) { end(); return; }
  ramp(s, 0, ms, end);
}
/** Phase 6f: the level the song plays at now (0 to 1 of the device volume), for tests and for Resume. */
let songTarget = songLevel;
function setVolume(s: HTMLAudioElement, v: number) { try { s.volume = Math.max(0, Math.min(1, v)); } catch { /* volume is fixed (iOS) */ } }
/** Move the song's volume to `to` over `ms` in steps of 100 ms, then call `done`. */
function ramp(s: HTMLAudioElement, to: number, ms: number, done?: () => void) {
  clearInterval(fadeTimer);
  const from = s.volume, steps = Math.max(1, Math.round(ms / 100));
  let i = 0;
  if (!ms) { setVolume(s, to); done?.(); return; }
  fadeTimer = window.setInterval(() => { i++; setVolume(s, from + (to - from) * (i / steps)); if (i >= steps) { clearInterval(fadeTimer); done?.(); } }, 100);
}
/** Phase 6f: an alert breaks in. The song cuts out for the tone (0), then comes back at `level` of its full volume, over
 * `ms`. With the song not playing, only the level it will resume at changes. */
export function setSongLevel(level: number, ms = 0) {
  songTarget = songLevel * level;
  if (!song || songState !== 'playing') return;
  ramp(song, songTarget, ms);
}
/** The song's level now, as a share of its full volume (tests). */
export const songLevelNow = () => song && songState === 'playing' ? Math.round((song.volume / songLevel) * 100) / 100 : Math.round((songTarget / songLevel) * 100) / 100;

/** Phase 6f: Northgate's alert tone, made in the browser like the call's rings (no file). Deliberately harsh: a square
 * wave stepping between two pitches, three bursts. Northgate's own sound, not a copy of a real alert system. Returns how
 * long it lasts, in ms, or 0 when nothing plays (sound off, not yet allowed, or the tab hidden). */
export const alertToneMs = 2700;
export function alertTone(): number {
  if (!playing() || hidden) return 0;
  const c = context(); if (!c || !master) return 0;
  played.push('alert');
  const g = c.createGain(); g.gain.value = 0; g.connect(master);
  const o = c.createOscillator(); o.type = 'square'; o.connect(g);
  const t0 = c.currentTime + 0.05;
  for (let i = 0; i < 3; i++) {
    const t = t0 + i * 0.9;
    o.frequency.setValueAtTime(1180, t); o.frequency.setValueAtTime(880, t + 0.3);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02);
    g.gain.setValueAtTime(0.09, t + 0.58); g.gain.linearRampToValueAtTime(0, t + 0.6);
  }
  const end = t0 + 2.7;
  o.start(t0); o.stop(end); o.onended = () => { o.disconnect(); g.disconnect(); if (tone === o) tone = null; };
  tone = o;
  return alertToneMs;
}
let tone: OscillatorNode | null = null;
/** Stop an alert tone that is still sounding (Pause, or the bulletin closing). */
export function stopAlertTone() { if (tone) { try { tone.stop(); } catch { /* already stopped */ } tone = null; } }
/** Phase 6e: the bulletin's Pause stops the song where it is; Resume carries on from there. */
export function pauseSong() {
  clearInterval(fadeTimer);
  if (!song || songState !== 'playing') return;
  song.pause(); songState = 'paused';
}
export function resumeSong(): Promise<boolean> {
  if (songState !== 'paused') return Promise.resolve(false);
  return startSong(false);
}
/** For tests: what is playing now. */
export const soundState = () => ({ unlocked, on: isOn(), playing: playing(), loops: [...running.keys()], context: ctx?.state ?? 'none', played: [...played], coach: levels.coach, song: songState, songLevel: songLevelNow() });
/** The credits song is playing (the roll shows "Now playing" and the lyrics only then). */
export const songPlaying = () => songState === 'playing';
/** The song is wanted for the roll: primed or playing (sound is on and the press fetched it). */
export const songWanted = () => songState === 'primed' || songState === 'playing';
