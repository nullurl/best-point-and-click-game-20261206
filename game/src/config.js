// Mothlight — configuration: canvas size, palette, timings, tuning knobs.
// One job: every magic number the game uses lives here, so tuning never
// touches the logic files.
export const VIEW_W = 1280;
export const VIEW_H = 800;

// The ship reaches the rocks when the countdown ends (seconds).
export const SHIP_TIMER_SECONDS = 150;

// Layout of the chrome around the painted scene.
export const LAYOUT = {
  // Inventory strip along the bottom.
  inventory: { x: 24, y: 668, w: 1232, h: 112, slot: 96, gap: 14 },
  // Dialogue bar above the inventory strip.
  dialogue: { x: 24, y: 566, w: 1232, h: 88 },
  // Ship countdown, top right.
  timer: { x: 1060, y: 18, w: 196, h: 44 },
  // Scene title, top left.
  title: { x: 24, y: 18, w: 420, h: 44 },
};

// Dusk palette for the cottage, gold for the lamp room.
export const PALETTE = {
  duskSky: '#2b3a5e',
  duskSkyLow: '#7a5a72',
  seaDark: '#1d2f4a',
  wall: '#6b4a35',
  wallDark: '#4e3524',
  floor: '#7a5c40',
  floorDark: '#5d452e',
  wood: '#8a6136',
  woodDark: '#5f4122',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  cream: '#f4e6c8',
  ink: '#241a12',
  moth: '#e8d9a0',
  lampGlow: '#ffcf6e',
  lampRoomWall: '#3d3a55',
  lampRoomFloor: '#2c2a40',
};

// Hotspot affordance: idle glow pulse (alpha range) and hover ring width.
export const HOTSPOT = {
  pulseMin: 0.10,
  pulseMax: 0.30,
  pulsePeriodMs: 1600,
  ringWidth: 3,
};

// WebAudio synth: frequencies for the tiny chimes the game plays.
export const SOUND = {
  click: 660,
  pickup: 880,
  unlock: 523,
  win: [523, 659, 784, 1046],
  lose: [392, 330, 262],
};
