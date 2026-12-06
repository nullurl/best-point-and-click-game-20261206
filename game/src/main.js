// Mothlight — boot and game loop: create the state, wire input, paint
// every frame. One job: run the game; the scenes live in world.js and the
// painting in render.js.
import { VIEW_W, VIEW_H } from './config.js';
import { newGame, tickTimer } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { playCue, setMuted } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const isShot = params.has('shot');

let state;
let fixedTimeMs = null;
if (isShot) {
  const preset = applyShot(window.location.search);
  state = preset.state;
  fixedTimeMs = preset.fixedTimeMs;
  // Screenshot mode: no sound, no timer, no input — a still frame.
  setMuted(true);
  // The help caption would sit on the inventory strip in a capture.
  const help = document.getElementById('help');
  if (help) help.style.display = 'none';
} else {
  state = newGame();
}

let lastNow = performance.now();
let lastPhase = state.phase;

function frame(nowMs) {
  const t = fixedTimeMs !== null ? fixedTimeMs : nowMs;
  if (fixedTimeMs === null) {
    const dt = Math.min(0.1, (nowMs - lastNow) / 1000);
    lastNow = nowMs;
    // ease the lamp flame toward its target
    state.flame += (state.flameTarget - state.flame) * Math.min(1, dt * 3);
    if (tickTimer(state, dt) === 'lost' && lastPhase === 'playing') {
      playCue('lose');
    }
    lastPhase = state.phase;
  } else {
    state.flame = state.flameTarget;
  }
  render(ctx, state, t, nowMs);
  requestAnimationFrame(frame);
}

if (!isShot) {
  attachInput(canvas, {
    getState: () => state,
    setState: (next) => {
      state = next;
      lastPhase = state.phase;
      lastNow = performance.now();
    },
    play: (name) => playCue(name),
  });
  // M toggles mute; the game stays playable without sound either way.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') setMuted(!setMuted());
  });
}

// Keep the canvas at its 1280x800 design size; CSS scales it to the window.
canvas.width = VIEW_W;
canvas.height = VIEW_H;
requestAnimationFrame(frame);
