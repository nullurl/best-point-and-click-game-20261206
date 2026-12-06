// Mothlight — world data and puzzle logic: scenes, hotspots, items and
// what happens when the player clicks them. The story is solved from the
// dialogue, not by combining everything with everything.
import { addItem, hasItem, removeItem, say, toast, winGame } from './state.js';

export const ITEMS = {
  matches: { name: 'Matches', blurb: 'A box of storm matches. Still dry.' },
  watch: { name: 'Pocket watch', blurb: 'The keeper’s watch. The ship is due at dusk.' },
  key: { name: 'Brass key', blurb: 'Small, brass, warm from the rug.' },
  oil: { name: 'Oil can', blurb: 'Lamp oil. Enough for one long night.' },
};

// Hotspots are rects in the 1280x800 scene space, with a label the cursor
// shows and a hint of what they answer to.
export const SCENES = {
  cottage: {
    title: 'The Keeper’s Cottage — dusk',
    hotspots: [
      { id: 'cat', label: 'Miso the cat', rect: [628, 452, 168, 92] },
      { id: 'drawer', label: 'The stuck drawer', rect: [296, 372, 168, 176] },
      { id: 'rug', label: 'The braided rug', rect: [520, 486, 300, 66] },
      { id: 'bookshelf', label: 'Logbook shelf', rect: [64, 96, 176, 244] },
      { id: 'door', label: 'Tower door', rect: [1072, 176, 148, 372] },
      { id: 'window', label: 'Storm window', rect: [872, 92, 344, 238] },
      { id: 'tablelamp', label: 'Table lamp', rect: [560, 330, 120, 130] },
    ],
  },
  lampRoom: {
    title: 'The Lamp Room — high above the sea',
    hotspots: [
      { id: 'greatlamp', label: 'The great lamp', rect: [500, 150, 280, 330] },
      { id: 'crank', label: 'The turning crank', rect: [912, 396, 150, 130] },
      { id: 'lens', label: 'The great lens', rect: [820, 150, 130, 330] },
      { id: 'stairs', label: 'Stairs down', rect: [64, 320, 168, 232] },
      { id: 'lampwindow', label: 'Sea window', rect: [960, 92, 256, 210] },
    ],
  },
};

function catLine(state) {
  if (state.flags.hasKey && !state.flags.talkedAfterKey) {
    state.flags.talkedAfterKey = true;
    return 'Miso winds around your ankle. “You found it,” her purr seems to say. “The drawer sticks when it rains — oil the runners, or just pull hard.”';
  }
  if (state.flags.drawerOpened) {
    return 'Miso watches the oil can with great respect. Cats know what keeps the dark away.';
  }
  if (state.flags.metCat) {
    return 'Miso blinks slowly. “The drawer sticks when it rains,” she seems to say. “And the keeper always hid things where feet get warm.”';
  }
  state.flags.metCat = true;
  return 'Miso the cat opens one amber eye. “The drawer sticks when it rains,” she seems to say. “And the keeper always hid things where feet get warm.”';
}

function drawerLine(state) {
  if (state.flags.drawerOpened) return 'The drawer stands open. It smells of oil and old paper.';
  if (hasItem(state, 'key')) {
    state.flags.drawerOpened = true;
    addItem(state, 'oil');
    return 'The brass key turns! Inside: a full can of lamp oil, wrapped in a rag. You take it.';
  }
  return 'Locked. The key is not in the lock — the keeper hid it somewhere warm, Miso would know.';
}

function rugLine(state) {
  if (state.flags.rugMoved) return 'The rug lies folded back. Dust, and the shape of a key that is no longer there.';
  if (state.flags.readLogbook || state.flags.metCat) {
    state.flags.rugMoved = true;
    state.flags.hasKey = true;
    addItem(state, 'key');
    return 'You lift the rug’s corner — there! A small brass key, warm from the hearth. Miso purrs with satisfaction.';
  }
  return 'A braided rug, worn thin by keeper’s boots. Something small bumps under the weave… but you need a reason to look.';
}

function shelfLine(state) {
  if (state.flags.readLogbook) {
    return 'The logbook lies open at the last entry: “Key under the rug. Oil in the drawer. Light the lamp before the ship rounds the point.”';
  }
  state.flags.readLogbook = true;
  return 'The keeper’s logbook, last entry in a hurried hand: “Key under the rug. Oil in the drawer. Light the lamp before the ship rounds the point.”';
}

function doorLine(state) {
  if (!hasItem(state, 'oil')) {
    return 'The tower door. The lamp room waits above — but the lamp drinks a full can of oil, and you carry none yet.';
  }
  state.flags.doorUnlocked = true;
  state.scene = 'lampRoom';
  return 'You climb the iron stair, oil can banging at your hip. The great lamp stands dark above the storm.';
}

function windowLine(state) {
  const mins = Math.max(0, Math.ceil(state.timeLeft / 60));
  return `Through the glass the sea heaves grey-green. A ship’s light bobs out there — ${mins} minute${mins === 1 ? '' : 's'} from the rocks, by the watch.`;
}

function tableLampLine() {
  return 'A small kitchen lamp. It burns table-light, not sea-light — it will never reach the ship.';
}

function greatLampLine(state) {
  if (state.phase === 'won') return 'The great lamp burns gold. Its beam turns slow and sure across the water.';
  if (state.flags.lampOiled) {
    return 'The lamp is oiled and ready. One match, and the night gets a lighthouse again.';
  }
  return 'The great lamp stands dark, its wick dry as bone. It needs oil — then fire.';
}

function crankLine(state) {
  if (state.phase === 'won') return 'You give the crank a turn. The beam sweeps the sea like a slow, sure hand.';
  return 'The turning crank. It means nothing while the lamp is dark.';
}

function lensLine() {
  return 'The great lens, cut glass the size of a door. It waits to throw one small flame across ten miles of sea.';
}

function stairsLine(state) {
  state.scene = 'cottage';
  return 'Back down the iron stair, into the warm cottage. The tower waits above.';
}

function lampWindowLine(state) {
  const mins = Math.max(0, Math.ceil(state.timeLeft / 60));
  return `From up here the whole grey sea shows — and the ship’s light, closer now, ${mins} minute${mins === 1 ? '' : 's'} out.`;
}

// Click a hotspot with no item selected.
export function activateHotspot(state, hotspotId, nowMs) {
  switch (hotspotId) {
    case 'cat': say(state, 'Miso', catLine(state)); return 'talk';
    case 'drawer': say(state, 'Wren', drawerLine(state)); return 'talk';
    case 'rug': say(state, 'Wren', rugLine(state)); return 'talk';
    case 'bookshelf': say(state, 'Wren', shelfLine(state)); return 'talk';
    case 'door': say(state, 'Wren', doorLine(state)); return 'talk';
    case 'window': say(state, 'Wren', windowLine(state)); return 'talk';
    case 'tablelamp': say(state, 'Wren', tableLampLine()); return 'talk';
    case 'greatlamp': say(state, 'Wren', greatLampLine(state)); return 'talk';
    case 'crank': say(state, 'Wren', crankLine(state)); return 'talk';
    case 'lens': say(state, 'Wren', lensLine()); return 'talk';
    case 'stairs': say(state, 'Wren', stairsLine(state)); return 'talk';
    case 'lampwindow': say(state, 'Wren', lampWindowLine(state)); return 'talk';
    default: return 'none';
  }
}

// Use a selected inventory item on a hotspot. Returns true when used.
export function useItemOn(state, itemId, hotspotId, nowMs) {
  if (itemId === 'key' && hotspotId === 'drawer' && !state.flags.drawerOpened) {
    state.flags.drawerOpened = true;
    addItem(state, 'oil');
    say(state, 'Wren', 'The brass key turns! Inside: a full can of lamp oil, wrapped in a rag. You take it.');
    return true;
  }
  if (itemId === 'oil' && hotspotId === 'greatlamp' && !state.flags.lampOiled) {
    state.flags.lampOiled = true;
    removeItem(state, 'oil');
    say(state, 'Wren', 'You pour the oil in, slow and careful. The wick drinks it dark. Now — fire.');
    return true;
  }
  if (itemId === 'matches' && hotspotId === 'greatlamp' && state.flags.lampOiled) {
    winGame(state);
    return true;
  }
  if (itemId === 'matches' && hotspotId === 'greatlamp') {
    say(state, 'Wren', 'A match alone will not light a dry wick. The lamp needs oil first.');
    return true;
  }
  if (itemId === 'watch' && hotspotId === 'window') {
    say(state, 'Wren', windowLine(state));
    return true;
  }
  toast(state, `That does nothing here.`, nowMs);
  return false;
}
