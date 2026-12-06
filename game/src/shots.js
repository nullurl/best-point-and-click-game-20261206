// Mothlight — screenshot presets: `?shot=start|play|lamp|end&seed=1` puts
// the game into a fixed, readable state for the entry's screenshots, with
// the animation clock frozen so every capture is deterministic.
// One job: translate a shot name into a game state, nothing else.
import { newGame, addItem, say, winGame } from './state.js';

// A fixed animation clock (ms) for screenshots, so pulses and flames never
// vary between captures.
export const SHOT_TIME_MS = 1200;

export function applyShot(query) {
  const params = new URLSearchParams(query);
  const shot = params.get('shot') || 'start';
  const state = newGame();
  state.timeLeft = 138;

  if (shot === 'play') {
    state.flags.metCat = true;
    state.flags.readLogbook = true;
    state.flags.rugMoved = true;
    state.flags.hasKey = true;
    state.flags.drawerOpened = true;
    state.flags.hasOil = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    state.selected = 'key';
    say(
      state,
      'Miso',
      '“You found it,” her purr seems to say. “The drawer sticks when it rains — pull hard, and mind the oil.”',
    );
    state.hover = 'drawer';
  } else if (shot === 'lamp') {
    state.scene = 'lampRoom';
    state.flags.metCat = true;
    state.flags.drawerOpened = true;
    state.flags.hasKey = true;
    state.flags.hasOil = true;
    state.flags.lampOiled = true;
    addItem(state, 'key');
    state.selected = 'matches';
    say(
      state,
      'Wren',
      'The lamp is oiled and ready. One match, and the night gets a lighthouse again.',
    );
    state.hover = 'greatlamp';
  } else if (shot === 'end') {
    state.scene = 'lampRoom';
    state.flags.metCat = true;
    state.flags.drawerOpened = true;
    state.flags.hasKey = true;
    state.flags.hasOil = true;
    state.flags.lampOiled = true;
    addItem(state, 'key');
    state.flame = 1;
    state.flameTarget = 1;
    winGame(state);
  }
  // 'start' keeps the fresh game: Wren's opening line, two items in the
  // inventory strip, the whole cottage scene on show.
  return { state, shot, fixedTimeMs: SHOT_TIME_MS };
}
