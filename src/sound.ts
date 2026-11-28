// Procedural sound: a quiet office hum, a printer burst when a response is applied, and a tick for other feed entries.
// No audio files. Nothing in the game depends on sound. The player's choice is remembered in localStorage.

const prefKey = 'aptitude-pending:sound';
type Ctor = typeof AudioContext;
const AudioCtor: Ctor | undefined = typeof window !== 'undefined'
  ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext) : undefined;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let hum: AudioNode[] = [];
let on = false;

export function preference(): 'on' | 'off' | null {
  try { const v = localStorage.getItem(prefKey); return v === 'on' || v === 'off' ? v : null; } catch { return null; }
}
export const isOn = () => on;

function context(): AudioContext | null {
  if (!AudioCtor) return null;
  try {
    if (!ctx) { ctx = new AudioCtor(); master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination); }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

function noiseBuffer(c: AudioContext, seconds: number): AudioBuffer {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function startHum() {
  const c = context(); if (!c || !master || hum.length) return;
  const gain = c.createGain(); gain.gain.value = 0.018; gain.connect(master);
  const oscs = [50, 100, 150].map((f, i) => { const o = c.createOscillator(); o.frequency.value = f; const g = c.createGain(); g.gain.value = [1, 0.45, 0.15][i]; o.connect(g).connect(gain); o.start(); return [o, g]; }).flat();
  const air = c.createBufferSource(); air.buffer = noiseBuffer(c, 2); air.loop = true;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
  const airGain = c.createGain(); airGain.gain.value = 0.35;
  air.connect(lp).connect(airGain).connect(gain); air.start();
  hum = [gain, ...oscs, air, lp, airGain];
}
function stopHum() {
  for (const n of hum) { try { (n as AudioScheduledSourceNode).stop?.(); } catch { /* already stopped */ } n.disconnect(); }
  hum = [];
}

/** Turn sound on or off and remember the choice. */
export function setSound(value: boolean, remember = true) {
  on = value && !!AudioCtor;
  if (remember) { try { localStorage.setItem(prefKey, value ? 'on' : 'off'); } catch { /* storage unavailable */ } }
  if (on) startHum(); else stopHum();
}

/** A dot-matrix printer burst. */
export function printer() {
  if (!on) return;
  const c = context(); if (!c || !master) return;
  const buf = noiseBuffer(c, 0.05);
  for (let i = 0; i < 9; i++) {
    const t = c.currentTime + i * 0.065;
    const src = c.createBufferSource(); src.buffer = buf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200 + (i % 3) * 400; bp.Q.value = 4;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    src.connect(bp).connect(g).connect(master); src.start(t); src.stop(t + 0.05);
  }
}

/** A soft notification tick. */
export function tick() {
  if (!on) return;
  const c = context(); if (!c || !master) return;
  const t = c.currentTime;
  const o = c.createOscillator(); o.frequency.value = 1320;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(g).connect(master); o.start(t); o.stop(t + 0.1);
}
