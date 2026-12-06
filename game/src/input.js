// Mothlight — input: mouse position, hover, clicks, keyboard shortcuts.
// One job: turn pointer events into game actions, nothing else.
import { LAYOUT, VIEW_W, VIEW_H } from './config.js';
import { SCENES } from './world.js';
import { activateHotspot, useItemOn } from './world.js';
import { newGame } from './state.js';

// Convert a client event into 1280x800 scene coordinates.
export function toSceneCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function hotspotAt(state, x, y) {
  for (const hs of SCENES[state.scene].hotspots) {
    const [hx, hy, hw, hh] = hs.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return hs;
  }
  return null;
}

function inventorySlotAt(state, x, y) {
  const inv = LAYOUT.inventory;
  if (x < inv.x || x > inv.x + inv.w || y < inv.y + 36 || y > inv.y + 100) return -1;
  const rel = x - (inv.x + 16);
  const slot = Math.floor(rel / (inv.slot + inv.gap));
  const within = rel - slot * (inv.slot + inv.gap);
  if (slot < 0 || slot >= state.inventory.length || within > inv.slot) return -1;
  return slot;
}

// Wire the canvas up. `hooks` supplies the live state, the sound player and
// a way to restart after a win or a loss.
export function attachInput(canvas, hooks) {
  function onMove(event) {
    const { x, y } = toSceneCoords(canvas, event.clientX, event.clientY);
    const state = hooks.getState();
    const hs = state.phase === 'playing' ? hotspotAt(state, x, y) : null;
    state.hover = hs ? hs.id : null;
    const overItem = inventorySlotAt(state, x, y) >= 0;
    canvas.style.cursor = hs || overItem ? 'pointer' : 'default';
  }

  function onClick(event) {
    const state = hooks.getState();
    const nowMs = performance.now();
    const { x, y } = toSceneCoords(canvas, event.clientX, event.clientY);

    // Win/lose banner: any click restarts.
    if (state.phase !== 'playing') {
      hooks.setState(newGame());
      return;
    }

    const slot = inventorySlotAt(state, x, y);
    if (slot >= 0) {
      const id = state.inventory[slot];
      state.selected = state.selected === id ? null : id;
      hooks.play('click');
      return;
    }

    const hs = hotspotAt(state, x, y);
    if (!hs) {
      state.selected = null;
      return;
    }
    hooks.play('click');
    if (state.selected) {
      const used = useItemOn(state, state.selected, hs.id, nowMs);
      if (used) {
        hooks.play(state.phase === 'won' ? 'win' : 'pickup');
        state.selected = null;
      }
    } else {
      const result = activateHotspot(state, hs.id, nowMs);
      if (result === 'talk') hooks.play('talk');
    }
  }

  function onKey(event) {
    const state = hooks.getState();
    if (event.key === 'Escape') state.selected = null;
    if ((event.key === ' ' || event.key === 'Enter') && state.phase !== 'playing') {
      hooks.setState(newGame());
    }
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  return () => {
    canvas.removeEventListener('mousemove', onMove);
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKey);
  };
}
