// audio.js — every sound in the atelier is synthesised live with
// WebAudio: a soft chime for a find, a low thud for a wrong tap, a
// little arpeggio when a scene is complete. No audio files, so the
// game folder stays small and loads with no network at all.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { at = 0, dur = 0.22, type = 'sine', gain = 0.16 } = {}) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A find rings brighter as the streak grows: pentatonic steps upward.
export function playFind(streak) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
  const note = scale[Math.min(streak, scale.length - 1)];
  tone(note, { dur: 0.34, gain: 0.18 });
  tone(note * 2, { at: 0.02, dur: 0.2, gain: 0.05 });
  tone(note / 2, { dur: 0.28, type: 'triangle', gain: 0.07 });
}

export function playMiss() {
  tone(164.8, { dur: 0.2, type: 'triangle', gain: 0.14 });
  tone(123.5, { at: 0.05, dur: 0.26, type: 'triangle', gain: 0.12 });
}

export function playHint() {
  tone(1568, { dur: 0.16, gain: 0.08 });
  tone(2093, { at: 0.09, dur: 0.24, gain: 0.08 });
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    tone(f, { at: i * 0.11, dur: 0.42, gain: 0.16 });
    tone(f / 2, { at: i * 0.11, dur: 0.42, type: 'triangle', gain: 0.06 });
  });
}

export function playLose() {
  [392, 349.2, 311.1, 261.6].forEach((f, i) => {
    tone(f, { at: i * 0.16, dur: 0.34, type: 'triangle', gain: 0.13 });
  });
}

export function setSoundEnabled(on) {
  enabled = on;
  if (on) ensureContext();
  return enabled;
}

export function soundEnabled() {
  return enabled;
}
