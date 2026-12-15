// Tiny WebAudio synth: every sound is generated, no audio files.
// A soft pentatonic chime ladder rewards finds; misses thud gently.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.16, delay = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function sfxFind(combo = 0) {
  const base = LADDER[Math.min(combo, LADDER.length - 1)];
  tone(base, { type: 'triangle', dur: 0.32, gain: 0.2 });
  tone(base * 2, { type: 'sine', dur: 0.22, gain: 0.07, delay: 0.03 });
  tone(base * 1.5, { type: 'sine', dur: 0.4, gain: 0.06, delay: 0.07 });
}

export function sfxMiss() {
  tone(196, { type: 'sine', dur: 0.22, gain: 0.12, slide: -70 });
  tone(147, { type: 'triangle', dur: 0.26, gain: 0.08, delay: 0.02 });
}

export function sfxHint() {
  tone(1567.98, { type: 'sine', dur: 0.5, gain: 0.08 });
  tone(2093.0, { type: 'sine', dur: 0.6, gain: 0.05, delay: 0.09 });
}

export function sfxClick() { tone(740, { type: 'triangle', dur: 0.09, gain: 0.07 }); }

export function sfxClear() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, { type: 'triangle', dur: 0.55, gain: 0.16, delay: i * 0.11 }));
  tone(261.63, { type: 'sine', dur: 1.1, gain: 0.1, delay: 0.05 });
}

export function sfxOver() {
  [392, 349.23, 311.13, 261.63].forEach((f, i) =>
    tone(f, { type: 'triangle', dur: 0.5, gain: 0.13, delay: i * 0.16 }));
}

export function sfxTick() { tone(1174.66, { type: 'square', dur: 0.05, gain: 0.025 }); }
