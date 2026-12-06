// Mothlight — game state: one plain object, mutated only through the
// functions below, so the puzzle logic and the renderer always agree.
import { SHIP_TIMER_SECONDS } from './config.js';

export function newGame() {
  return {
    // 'cottage' | 'lampRoom'
    scene: 'cottage',
    // 'playing' | 'won' | 'lost'
    phase: 'playing',
    // seconds left before the ship reaches the rocks
    timeLeft: SHIP_TIMER_SECONDS,
    // inventory holds item ids in strip order
    inventory: ['matches', 'watch'],
    // the selected inventory item, or null
    selected: null,
    // dialogue bar: { speaker, text } or null
    dialogue: {
      speaker: 'Wren',
      text: 'The lamp is dark, and the ship comes at dusk. I have to light it — before the rocks light it for me.',
    },
    // puzzle flags; the cat remembers what you did
    flags: {
      metCat: false,
      drawerOpened: false,
      rugMoved: false,
      hasKey: false,
      hasOil: false,
      lampOiled: false,
      doorUnlocked: false,
      readLogbook: false,
      talkedAfterKey: false,
    },
    // transient UI: hotspot currently hovered, toast line, win/lose banner
    hover: null,
    toast: null,
    toastUntil: 0,
    // storm-light position outside the window (0..1 across the sea)
    shipX: 0.08,
    // lamp-room lamp flame 0..1 (animates toward target)
    flame: 0,
    flameTarget: 0,
  };
}

// Add an item once; returns true when it was new.
export function addItem(state, id) {
  if (state.inventory.includes(id)) return false;
  state.inventory.push(id);
  return true;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function removeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i === -1) return false;
  state.inventory.splice(i, 1);
  if (state.selected === id) state.selected = null;
  return true;
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function toast(state, text, nowMs) {
  state.toast = text;
  state.toastUntil = nowMs + 2600;
}

// Advance the countdown; returns 'lost' when the ship arrives.
export function tickTimer(state, dtSeconds) {
  if (state.phase !== 'playing') return state.phase;
  state.timeLeft -= dtSeconds;
  state.shipX = Math.min(0.92, state.shipX + dtSeconds * 0.004);
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.phase = 'lost';
    state.dialogue = {
      speaker: 'The sea',
      text: 'Too late. The ship struck the rocks in the dark. The lamp was never lit.',
    };
    return 'lost';
  }
  return 'playing';
}

export function winGame(state) {
  state.phase = 'won';
  state.flameTarget = 1;
  state.dialogue = {
    speaker: 'Wren',
    text: 'The light is lit! The ship turns — safe. Mothlight burns again tonight.',
  };
}
