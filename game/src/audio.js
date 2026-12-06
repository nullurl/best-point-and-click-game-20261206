// Mothlight — sound: tiny synthesized chimes through WebAudio, no files.
// One job: turn a named cue into a short tone, and stay silent until the
// player has interacted (browsers block audio before a gesture).
import { SOUND } from './config.js';

let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, startAt, dur) {
  const ctx = ensureCtx();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(0.12, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + dur + 0.05);
}

export function playCue(name) {
  const ctx = ensureCtx();
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  if (name === 'win') {
    SOUND.win.forEach((f, i) => tone(f, now + i * 0.14, 0.5));
  } else if (name === 'lose') {
    SOUND.lose.forEach((f, i) => tone(f, now + i * 0.18, 0.5));
  } else if (name === 'pickup') {
    tone(SOUND.pickup, now, 0.18);
    tone(SOUND.pickup * 1.5, now + 0.08, 0.22);
  } else if (name === 'talk') {
    tone(SOUND.click * 0.75, now, 0.12);
  } else {
    tone(SOUND.click, now, 0.1);
  }
}
