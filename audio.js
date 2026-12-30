// ============================================================================
//  audio.js - every sound is synthesized here, there are no audio files
// ============================================================================
//  Two building blocks:
//    tone(...)   a beep that slides from one pitch to another
//    noise(...)  a filtered hiss, for bangs and crunches
//  Each entry in SFX is just a few of those stacked together.
// ============================================================================

const VOLUME = 0.35;          // master volume, 0..1
const SAVE_KEY = 'bro-cycle-muted';

let ctx = null;               // created on the first key press (browser rule)
let master = null;
let noiseBuffer = null;
let muted = loadMuted();

function loadMuted() {
  try { return localStorage.getItem(SAVE_KEY) === '1'; } catch { return false; }
}

/** Call from a key press or click: browsers block sound before that. */
export function unlockAudio() {
  if (!ctx) createContext();
  if (ctx && ctx.state !== 'running') ctx.resume();
}

function createContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  ctx = new AudioCtx();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : VOLUME;
  // The compressor stops ten barrels at once from clipping.
  const limiter = ctx.createDynamicsCompressor();
  master.connect(limiter).connect(ctx.destination);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

export function isMuted() { return muted; }

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : VOLUME;
  try { localStorage.setItem(SAVE_KEY, muted ? '1' : '0'); } catch { /* private mode */ }
  return muted;
}

/** Volume envelope: starts at vol, fades to silence over dur seconds. */
function envelope(vol, start, dur) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  gain.connect(master);
  return gain;
}

/** type: 'square' | 'sawtooth' | 'triangle' | 'sine'. Pitches in Hz, times in seconds. */
function tone(type, from, to, dur, vol, delay = 0) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + dur);
  osc.connect(envelope(vol, start, dur));
  osc.start(start);
  osc.stop(start + dur);
}

/** filter: 'lowpass' (boom) | 'highpass' (hiss) | 'bandpass' (crunch) */
function noise(filter, from, to, dur, vol, delay = 0) {
  const start = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.setValueAtTime(from, start);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + dur);
  src.connect(f).connect(envelope(vol, start, dur));
  src.start(start, Math.random() * 0.5);
  src.stop(start + dur);
}

// --- The sounds. Tweak numbers freely. --------------------------------------
const SFX = {
  shotgun:   () => { noise('lowpass', 5000, 300, 0.22, 1.0); tone('square', 180, 40, 0.14, 0.5); },
  smg:       () => { noise('bandpass', 2600, 900, 0.06, 0.6); tone('square', 420, 110, 0.05, 0.22); },
  lob:       () => { tone('triangle', 170, 420, 0.12, 0.7); noise('lowpass', 900, 200, 0.09, 0.5); },
  slash:     () => { noise('highpass', 1800, 7000, 0.13, 0.5); tone('sawtooth', 900, 260, 0.1, 0.15); },
  reflect:   () => { tone('square', 1500, 2600, 0.09, 0.3); tone('triangle', 2200, 3200, 0.16, 0.4); },
  foeShot:   () => { tone('square', 620, 160, 0.1, 0.2); noise('bandpass', 1500, 500, 0.07, 0.3); },
  explosion: () => { noise('lowpass', 2400, 60, 0.65, 1.4); tone('sine', 130, 28, 0.5, 1.2); noise('highpass', 3000, 900, 0.1, 0.3); },
  swap:      () => { [392, 587, 784, 1175].forEach((hz, i) => tone('square', hz, hz * 1.02, 0.13, 0.28, i * 0.045)); noise('highpass', 800, 6000, 0.22, 0.25); },
  tick:      () => { tone('square', 880, 880, 0.04, 0.15); },
  jump:      () => { tone('square', 210, 480, 0.11, 0.2); },
  jet:       () => { noise('bandpass', 700, 380, 0.09, 0.28); },
  land:      () => { noise('lowpass', 480, 90, 0.08, 0.6); },
  shatter:   () => { [0, 0.03, 0.07].forEach((d) => noise('bandpass', 1900, 500, 0.07, 0.6, d)); tone('square', 240, 70, 0.08, 0.2); },
  rubble:    () => { noise('lowpass', 1300, 200, 0.12, 0.5); },
  clank:     () => { tone('square', 1300, 900, 0.04, 0.12); },
  hit:       () => { noise('bandpass', 1100, 400, 0.06, 0.5); tone('square', 300, 150, 0.05, 0.2); },
  hurt:      () => { tone('sawtooth', 420, 80, 0.25, 0.5); noise('lowpass', 1800, 200, 0.15, 0.6); },
  taunt:     () => { tone('sawtooth', 130, 260, 0.16, 0.5); tone('sawtooth', 196, 390, 0.2, 0.4, 0.1); },
  alert:     () => { tone('square', 700, 1050, 0.09, 0.2); },
  win:       () => { [523, 659, 784, 1047, 784, 1047].forEach((hz, i) => tone('square', hz, hz, 0.16, 0.3, i * 0.1)); },
};

const lastPlayed = {};

/** play('explosion'). Repeats within 30 ms are skipped so chains stay readable. */
export function play(name) {
  if (!ctx || muted || ctx.state !== 'running') return;
  if (ctx.currentTime - (lastPlayed[name] ?? -1) < 0.03) return;
  lastPlayed[name] = ctx.currentTime;
  SFX[name]();
}
