// Sound: the recorded sound pack in public/sound/ (see docs/sound.md). On by default; it starts at the player's first
// click (Start application) and nothing is fetched before that, or while sound is off. An "off" choice is remembered
// and always respected. Nothing in the game depends on sound: every cue has an on-screen equivalent.

const prefKey = 'aptitude-pending:sound';
type Ctor = typeof AudioContext;
const AudioCtor: Ctor | undefined = typeof window !== 'undefined'
  ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext) : undefined;

export type Cue = 'print' | 'tick' | 'stamp' | 'notice' | 'joined' | 'flap' | 'buzz' | 'announce';
type Loop = 'hum' | 'typing' | 'coach';
const loopNames: Loop[] = ['hum', 'typing', 'coach'];
type Name = Cue | Loop;
const files: Record<Name, string> = {
  hum: 'hum-loop', typing: 'typing-loop', coach: 'coach-idle-loop', print: 'print', tick: 'tick', stamp: 'stamp', notice: 'notice', joined: 'joined', flap: 'flap', buzz: 'phone-buzz', announce: 'station-announcement',
};
/** Playback levels. The hum sits well below every one-off sound. */
const levels: Record<Name, number> = { hum: 0.14, typing: 0.2, coach: 0.05, print: 0.42, tick: 0.3, stamp: 0.55, notice: 0.42, joined: 0.36, flap: 0.45, buzz: 0.45, announce: 0.07 };
export const soundUrl = (name: string) => `${import.meta.env.BASE_URL}sound/${name}.mp3`;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const buffers = new Map<Name, Promise<AudioBuffer | null>>();
const loaded = new Map<Name, AudioBuffer>();
const running = new Map<Loop, { src: AudioBufferSourceNode; gain: GainNode }>();
const wanted: Record<Loop, boolean> = { hum: false, typing: false, coach: false };
/** Files fetched as soon as sound may play. The coach and the boarding announcement wait until the final stage asks for them. */
const preload = () => (Object.keys(files) as Name[]).filter(n => n !== 'coach' && n !== 'announce');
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
const played: Name[] = [];
function source(name: Name, buf: AudioBuffer, loop: boolean, when = 0, fadeIn = 0) {
  if (!loop) played.push(name);
  const c = ctx!, g = c.createGain();
  g.gain.value = fadeIn ? 0 : levels[name]; g.connect(master!);
  if (fadeIn) g.gain.linearRampToValueAtTime(levels[name], c.currentTime + fadeIn);
  const s = c.createBufferSource(); s.buffer = buf; s.loop = loop; s.connect(g);
  s.onended = () => { s.disconnect(); g.disconnect(); };
  s.start(when ? c.currentTime + when / 1000 : 0);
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

/** The missed call vibrates a phone that can (prototype 23): only while game sound is playing, and never while hidden.
 * Desktops and iPhones have no vibration; nothing happens and nothing is said. Output only. */
export const buzzPattern = [200, 120, 200];
export function vibrate() {
  if (!playing() || hidden || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try { navigator.vibrate(buzzPattern); } catch { /* not allowed */ }
}

/** Everything pauses while the tab is hidden and resumes on return. */
export function setHidden(value: boolean) {
  hidden = value;
  if (!ctx) return;
  if (value) { if (ctx.state === 'running') void ctx.suspend(); }
  else if (playing() && ctx.state === 'suspended') void ctx.resume();
}
/** For tests: what is playing now. */
export const soundState = () => ({ unlocked, on: isOn(), playing: playing(), loops: [...running.keys()], context: ctx?.state ?? 'none', played: [...played], coach: levels.coach });

/** The coach pulls away, once on a decision, never on reload. */
export function pullAway() {
  if (!playing() || hidden) return;
  const c = context(), buf = loaded.get('coach'); if (!c || !buf || !master) return;
  const g = c.createGain(), src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g); g.connect(master);
  g.gain.setValueAtTime(0.08, c.currentTime); g.gain.linearRampToValueAtTime(0.2,c.currentTime + 0.6); g.gain.linearRampToValueAtTime(0,c.currentTime + 3);
  src.onended = () => { src.disconnect(); g.disconnect(); }; src.start(); src.stop(c.currentTime + 3);
}
