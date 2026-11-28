// All sound is synthesised with the Web Audio API: no audio files, no
// network, nothing to load. Every effect is one short oscillator phrase so
// the game stays quiet until the player has pressed a key or clicked.
let context = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  context = new AudioContext();
  return context;
}

function tone(freqStart, freqEnd, seconds, type, volume, when = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

export function playJump() {
  tone(320, 640, 0.14, 'sine', 0.16);
}
export function playDoubleJump() {
  tone(480, 920, 0.12, 'sine', 0.14);
}
export function playCorn() {
  tone(880, 1320, 0.09, 'triangle', 0.18);
}
export function playFeather() {
  tone(660, 660, 0.08, 'triangle', 0.16);
  tone(990, 990, 0.1, 'triangle', 0.16, 0.08);
  tone(1320, 1320, 0.14, 'triangle', 0.16, 0.16);
}
export function playHit() {
  tone(220, 70, 0.25, 'sawtooth', 0.22);
}
export function playHide() {
  tone(500, 300, 0.18, 'sine', 0.1);
}
export function playDash() {
  tone(300, 900, 0.1, 'square', 0.07);
}
export function playCaught() {
  tone(392, 392, 0.16, 'sawtooth', 0.18);
  tone(311, 311, 0.16, 'sawtooth', 0.18, 0.16);
  tone(233, 180, 0.4, 'sawtooth', 0.2, 0.32);
}
// Tilly's gobble: three quick low clucks.
export function playGobble() {
  tone(180, 120, 0.09, 'square', 0.12);
  tone(170, 110, 0.09, 'square', 0.12, 0.11);
  tone(190, 90, 0.16, 'square', 0.14, 0.22);
}
// Escape fanfare: a rising little arpeggio.
export function playEscape() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => tone(freq, freq, 0.22, 'triangle', 0.18, i * 0.13));
}
export function playStage() {
  tone(523, 784, 0.12, 'triangle', 0.12);
  tone(784, 1047, 0.14, 'triangle', 0.12, 0.12);
}
