// Sound for the town: the original's recorded pack (public/sound/), plus synthesized night air and bees.
// On by default from the first click (Start); nothing is fetched before it or while sound is off. Every cue has an
// on-screen equivalent (docs/sound.md, docs/town.md).
import { BASE } from './ui';

const prefKey = 'aptitude-pending:town-sound';
type Ctor = typeof AudioContext;
const AudioCtor: Ctor | undefined = typeof window !== 'undefined'
  ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext) : undefined;

const files: Record<string, string> = { flap: 'flap', stamp: 'stamp', notice: 'notice', buzz: 'phone-buzz', ring: 'phone-buzz', joined: 'joined', print: 'print', tick: 'tick', operator: 'operator-not-connected', coach: 'coach-idle-loop' };
const levels: Record<string, number> = { flap: 0.45, stamp: 0.55, notice: 0.42, buzz: 0.45, ring: 0.5, joined: 0.36, print: 0.4, tick: 0.3, operator: 0.6, coach: 0.5 };

let ctx: AudioContext | null = null, master: GainNode | null = null;
const buffers = new Map<string, Promise<AudioBuffer | null>>();
let unlocked = false;
let beesPan: StereoPannerNode | null = null, coachPan: StereoPannerNode | null = null;
const media = new Set<HTMLMediaElement>();
function syncAudibility() {
  const audible = isOn() && !document.hidden;
  if (master && ctx) master.gain.setTargetAtTime(audible ? 1 : 0, ctx.currentTime, 0.02);
  for (const a of document.querySelectorAll('audio')) media.add(a);
  for (const a of media) { a.muted = !audible; if (!a.isConnected && a.ended) media.delete(a); }
  if (ctx && unlocked) { if (audible) void ctx.resume(); else void ctx.suspend(); }
}
document.addEventListener('visibilitychange', syncAudibility);
document.addEventListener('play', e => { if (e.target instanceof HTMLMediaElement) { media.add(e.target); syncAudibility(); } }, true);
let air: { gain: GainNode } | null = null, bees: { gain: GainNode } | null = null, coach: { gain: GainNode; src: AudioBufferSourceNode } | null = null;

let enabled = (() => { try { return localStorage.getItem(prefKey) !== 'off'; } catch { return true; } })();
export function isOn(): boolean { return enabled; }
export function setOn(on: boolean) {
  enabled = on; // Muting still works in this tab when storage is unavailable.
  try { localStorage.setItem(prefKey, on ? 'on' : 'off'); } catch { /* storage unavailable */ }
  if (master && ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
  if (on) unlock();
  syncAudibility();
}
const playing = () => unlocked && isOn() && !document.hidden && !!ctx;

/** The first click: sound may start (and files may be fetched). */
export function unlock() {
  unlocked = true;
  if (!isOn() || document.hidden || !AudioCtor) return;
  try {
    if (!ctx) { ctx = new AudioCtor(); master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination); }
    if (ctx.state === 'suspended') void ctx.resume();
    startAir();
  } catch { ctx = null; }
}
function load(name: string): Promise<AudioBuffer | null> {
  let p = buffers.get(name);
  if (!p) {
    const c = ctx!;
    p = fetch(`${BASE}sound/${files[name]}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))
      .then(b => c.decodeAudioData(b)).catch(() => null);
    buffers.set(name, p);
  }
  return p;
}
export function play(name: string) {
  if (!playing()) return;
  if (name === 'step' || name === 'step-grass' || name === 'door') { foley(name); return; }
  if (!files[name]) return;
  void load(name).then(buf => {
    if (!buf || !playing()) return;
    const src = ctx!.createBufferSource(), g = ctx!.createGain();
    g.gain.value = levels[name] ?? 0.4;
    src.buffer = buf; src.connect(g).connect(master!); src.start();
  });
}
function noise(c: AudioContext, seconds: number): AudioBuffer {
  const b = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  return b;
}
/** Night air: brown noise, low and quiet. Bees: a detuned hum that swells near the hives. */
function startAir() {
  if (!ctx || air) return;
  const c = ctx;
  const src = c.createBufferSource(); src.buffer = noise(c, 4); src.loop = true;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
  const g = c.createGain(); g.gain.value = 0.05;
  src.connect(lp).connect(g).connect(master!); src.start();
  air = { gain: g };
  const bg = c.createGain(); bg.gain.value = 0;
  for (const f of [196, 199.5, 392.6]) {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5 + f / 100; lg.gain.value = 3;
    lfo.connect(lg).connect(o.frequency); lfo.start();
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600; bp.Q.value = 1.2;
    const og = c.createGain(); og.gain.value = 0.05;
    o.connect(bp).connect(og).connect(bg); o.start();
  }
  beesPan = c.createStereoPanner();
  bg.connect(beesPan).connect(master!);
  bees = { gain: bg };
}
/** Levels by distance, each frame (0–1). */
export function ambience(beesNear: number, coachNear: number, airLevel: number, beesPosition = 0, coachPosition = 0) {
  if (!ctx) return;
  const t = ctx.currentTime;
  beesPan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, beesPosition)), t, 0.2);
  coachPan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, coachPosition)), t, 0.2);
  air?.gain.gain.setTargetAtTime(0.05 * airLevel, t, 0.3);
  bees?.gain.gain.setTargetAtTime(Math.max(0, beesNear) * 0.6, t, 0.2);
  if (coachNear > 0.01 && !coach && playing()) {
    coach = { gain: ctx.createGain(), src: ctx.createBufferSource() };
    const k = coach;
    coachPan = ctx.createStereoPanner();
    coachPan.pan.value = Math.max(-1, Math.min(1, coachPosition));
    k.gain.connect(coachPan).connect(master!);
    k.gain.gain.value = 0;
    void load('coach').then(buf => { if (!buf || !ctx) return; k.src.buffer = buf; k.src.loop = true; k.src.connect(k.gain); k.src.start(); });
  }
  coach?.gain.gain.setTargetAtTime(Math.max(0, coachNear) * levels.coach, t, 0.3);
}
/** The song for the morning news: an <audio> element so it streams. */
export function song(): HTMLAudioElement | null {
  if (!playing()) return null;
  const a = new Audio(`${BASE}sound/credits-song.mp3`);
  a.volume = 0.8;
  media.add(a); a.muted = !isOn() || document.hidden;
  return a;
}
export const soundPlaying = playing;


/** Original synthesized foley: filtered noise with a short envelope, no new media files. */
function foley(name: string) {
  const c = ctx!, src = c.createBufferSource(), filter = c.createBiquadFilter(), gain = c.createGain();
  const door = name === 'door', duration = door ? 0.16 : 0.07;
  src.buffer = noise(c, duration);
  filter.type = 'bandpass'; filter.frequency.value = door ? 260 : name === 'step-grass' ? 1400 : 650; filter.Q.value = door ? 2 : 0.7;
  gain.gain.setValueAtTime(door ? 0.35 : 0.25, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  src.connect(filter).connect(gain).connect(master!); src.start(); src.stop(c.currentTime + duration);
  src.onended = () => { src.disconnect(); filter.disconnect(); gain.disconnect(); };
}
