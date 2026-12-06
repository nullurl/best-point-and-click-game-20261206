// Mothlight — renderer: every pixel of the game is painted here with the
// canvas 2D API. No image files, no network: the art is code.
import { VIEW_W, VIEW_H, LAYOUT, PALETTE, HOTSPOT } from './config.js';
import { SCENES, ITEMS } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// --- the character -------------------------------------------------------
function drawWren(ctx, x, y, t, flip) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  // cloak
  const sway = Math.sin(t / 900) * 2;
  ctx.fillStyle = '#5a3d6e';
  ctx.beginPath();
  ctx.moveTo(-34 + sway, 0);
  ctx.quadraticCurveTo(-40, -90, -16, -128);
  ctx.lineTo(16, -128);
  ctx.quadraticCurveTo(40, -90, 34 + sway, 0);
  ctx.closePath();
  ctx.fill();
  // cloak hem trim
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-32 + sway, -8);
  ctx.quadraticCurveTo(0, 2, 32 + sway, -8);
  ctx.stroke();
  // hood + face
  ctx.fillStyle = '#4a3160';
  ctx.beginPath();
  ctx.arc(0, -142, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4d7b0';
  ctx.beginPath();
  ctx.arc(4, -140, 17, 0, Math.PI * 2);
  ctx.fill();
  // hair
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(2, -150, 18, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  // eye
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(11, -141, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // hand lantern glow
  const glow = ctx.createRadialGradient(44, -58, 2, 44, -58, 46);
  glow.addColorStop(0, 'rgba(255, 207, 110, 0.85)');
  glow.addColorStop(1, 'rgba(255, 207, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(44, -58, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(38, -72, 12, 26);
  ctx.fillStyle = '#ffcf6e';
  ctx.fillRect(40, -68, 8, 18);
  ctx.restore();
}

// --- cottage scene --------------------------------------------------------
function drawCottage(ctx, state, t) {
  const P = PALETTE;
  // sky through the window is painted in the window itself; walls first
  ctx.fillStyle = P.wall;
  ctx.fillRect(0, 0, VIEW_W, 566);
  ctx.fillStyle = P.wallDark;
  ctx.fillRect(0, 0, VIEW_W, 14);
  ctx.fillRect(0, 470, VIEW_W, 96);
  // floorboards
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, 470, VIEW_W, 96);
  ctx.strokeStyle = P.floorDark;
  ctx.lineWidth = 2;
  for (let y = 490; y < 566; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // window: storm sea + the ship
  const wx = 872, wy = 92, ww = 344, wh = 238;
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, P.duskSky);
  sky.addColorStop(1, P.duskSkyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = P.seaDark;
  ctx.fillRect(wx, wy + 150, ww, wh - 150);
  // waves
  ctx.strokeStyle = 'rgba(244, 230, 200, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const yy = wy + 168 + i * 18 + Math.sin(t / 700 + i * 2) * 3;
    ctx.beginPath();
    for (let x = wx + 6; x < wx + ww - 6; x += 14) {
      ctx.lineTo(x, yy + Math.sin(x / 26 + i) * 4);
    }
    ctx.stroke();
  }
  // the ship, sailing toward the rocks as the timer runs
  const shipX = wx + 20 + state.shipX * (ww - 90);
  ctx.fillStyle = '#1a1410';
  ctx.beginPath();
  ctx.moveTo(shipX, wy + 178);
  ctx.lineTo(shipX + 58, wy + 178);
  ctx.lineTo(shipX + 48, wy + 196);
  ctx.lineTo(shipX + 10, wy + 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX + 26, wy + 150, 4, 30);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(shipX + 28, wy + 146, 5, 0, Math.PI * 2);
  ctx.fill();
  // window frame + mullions
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
  // bookshelf + logbook
  ctx.fillStyle = P.wood;
  ctx.fillRect(64, 96, 176, 244);
  ctx.fillStyle = P.woodDark;
  for (let s = 0; s < 3; s++) ctx.fillRect(72, 150 + s * 62, 160, 8);
  const bookCols = ['#7a3b2e', '#2e5a4a', '#4a3b6e', '#6e5a2e', '#33506e'];
  for (let s = 0; s < 3; s++) {
    for (let b = 0; b < 6; b++) {
      ctx.fillStyle = bookCols[(s * 6 + b) % 5];
      ctx.fillRect(78 + b * 26, 108 + s * 62, 20, 42);
    }
  }
  // the logbook, glowing faintly when unread
  ctx.fillStyle = '#e8d9a0';
  ctx.fillRect(96, 300, 52, 30);
  ctx.strokeStyle = '#8a6136';
  ctx.lineWidth = 2;
  ctx.strokeRect(96, 300, 52, 30);
  // fireplace
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(60, 300, 200, 260);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(88, 380, 144, 180);
  const flick = 0.7 + Math.sin(t / 130) * 0.15 + Math.sin(t / 47) * 0.1;
  const fire = ctx.createRadialGradient(160, 480, 4, 160, 480, 90 * flick);
  fire.addColorStop(0, 'rgba(255, 190, 80, 0.95)');
  fire.addColorStop(0.6, 'rgba(220, 90, 30, 0.55)');
  fire.addColorStop(1, 'rgba(220, 90, 30, 0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(160, 480, 90 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(100, 520, 120, 14);
  // dresser + drawer
  ctx.fillStyle = P.wood;
  ctx.fillRect(296, 372, 168, 188);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(296, 372, 168, 10);
  ctx.fillStyle = state.flags.drawerOpened ? '#2e2016' : P.woodDark;
  rr(ctx, 308, 396, 144, 70, 6);
  ctx.fill();
  if (state.flags.drawerOpened) {
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(380, 430, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = P.brassLight;
  ctx.beginPath();
  ctx.arc(380, 430, 5, 0, Math.PI * 2);
  ctx.fill();
  // table + small lamp
  ctx.fillStyle = P.wood;
  ctx.fillRect(520, 420, 280, 16);
  ctx.fillRect(540, 436, 14, 124);
  ctx.fillRect(766, 436, 14, 124);
  ctx.fillStyle = '#c9b48a';
  ctx.beginPath();
  ctx.ellipse(660, 420, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const tg = ctx.createRadialGradient(660, 396, 2, 660, 396, 40);
  tg.addColorStop(0, 'rgba(255, 207, 110, 0.9)');
  tg.addColorStop(1, 'rgba(255, 207, 110, 0)');
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.arc(660, 396, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(652, 380, 16, 34);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(660, 376, 7, 0, Math.PI * 2);
  ctx.fill();
  // rug (folded back once moved)
  ctx.fillStyle = state.flags.rugMoved ? '#6e4a3a' : '#8a4a3a';
  rr(ctx, 520, 486, 300, 66, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  rr(ctx, 534, 496, 272, 46, 8);
  ctx.stroke();
  if (state.flags.rugMoved) {
    ctx.fillStyle = '#d9c9a0';
    ctx.beginPath();
    ctx.moveTo(560, 500);
    ctx.lineTo(820, 500);
    ctx.lineTo(790, 540);
    ctx.lineTo(590, 540);
    ctx.closePath();
    ctx.fill();
  }
  // the cat, asleep on the rug
  const catX = 712, catY = 500;
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(catX, catY + 22, 52, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(catX - 48, catY + 8, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(catX - 62, catY - 6);
  ctx.lineTo(catX - 56, catY - 22);
  ctx.lineTo(catX - 48, catY - 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(catX - 40, catY - 8);
  ctx.lineTo(catX - 34, catY - 24);
  ctx.lineTo(catX - 28, catY - 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9b8a0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(catX - 48, catY + 8, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // tower door
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(1072, 176, 148, 384);
  ctx.fillStyle = '#2e2016';
  rr(ctx, 1088, 196, 116, 344, 8);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 3;
  rr(ctx, 1104, 214, 84, 130, 6);
  ctx.stroke();
  rr(ctx, 1104, 360, 84, 130, 6);
  ctx.stroke();
  ctx.fillStyle = P.brassLight;
  ctx.beginPath();
  ctx.arc(1180, 380, 7, 0, Math.PI * 2);
  ctx.fill();
  // Wren, standing by the table
  drawWren(ctx, 440, 560, t, false);
  // moths drifting in the lamplight
  ctx.fillStyle = 'rgba(232, 217, 160, 0.9)';
  for (let i = 0; i < 5; i++) {
    const mx = 620 + Math.sin(t / 1100 + i * 1.7) * 46;
    const my = 330 + Math.cos(t / 900 + i * 2.3) * 26;
    ctx.beginPath();
    ctx.ellipse(mx, my, 4, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- lamp room scene -------------------------------------------------------
function drawLampRoom(ctx, state, t) {
  const P = PALETTE;
  ctx.fillStyle = P.lampRoomWall;
  ctx.fillRect(0, 0, VIEW_W, 566);
  ctx.fillStyle = '#232138';
  ctx.fillRect(0, 470, VIEW_W, 96);
  // arched sea window
  const wx = 960, wy = 92, ww = 256, wh = 210;
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, '#1d2f4a');
  sky.addColorStop(1, '#7a5a72');
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = P.seaDark;
  ctx.fillRect(wx, wy + 140, ww, wh - 140);
  const shipX = wx + 16 + state.shipX * (ww - 70);
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.moveTo(shipX, wy + 168);
  ctx.lineTo(shipX + 44, wy + 168);
  ctx.lineTo(shipX + 36, wy + 184);
  ctx.lineTo(shipX + 8, wy + 184);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(shipX + 22, wy + 164, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 8;
  ctx.strokeRect(wx, wy, ww, wh);
  // the great lens (left of the lamp)
  ctx.fillStyle = 'rgba(180, 210, 235, 0.25)';
  ctx.beginPath();
  ctx.ellipse(885, 315, 62, 165, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a93a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(885, 315, 62, 165, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(885, 315, 34, 120, 0, 0, Math.PI * 2);
  ctx.stroke();
  // lamp housing
  ctx.fillStyle = '#2c2a40';
  ctx.fillRect(500, 480, 280, 86);
  ctx.fillStyle = P.brass;
  ctx.fillRect(520, 150, 240, 18);
  ctx.fillRect(520, 462, 240, 18);
  ctx.fillStyle = '#1a1826';
  ctx.fillRect(540, 168, 200, 294);
  // flame / glow
  const flame = state.flame;
  if (flame > 0.02) {
    const g = ctx.createRadialGradient(640, 330, 4, 640, 330, 260 * flame);
    g.addColorStop(0, `rgba(255, 214, 120, ${0.95 * flame})`);
    g.addColorStop(0.5, `rgba(255, 170, 60, ${0.45 * flame})`);
    g.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(340, 60, 600, 500);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(640, 330, 26 * flame + 6, 62 * flame + 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.ellipse(640, 345, 14 * flame + 3, 34 * flame + 6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a3648';
    ctx.beginPath();
    ctx.ellipse(640, 330, 26, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#57506e';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('dark', 640, 340);
  }
  // beam when lit
  if (state.phase === 'won') {
    const beam = ctx.createLinearGradient(640, 330, 1280, 260);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(640, 300);
    ctx.lineTo(1280, 180);
    ctx.lineTo(1280, 380);
    ctx.lineTo(640, 360);
    ctx.closePath();
    ctx.fill();
  }
  // crank
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(987, 460, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2a40';
  ctx.beginPath();
  ctx.arc(987, 460, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(987, 460);
  ctx.lineTo(987 + Math.cos(t / 900) * 52, 460 + Math.sin(t / 900) * 52);
  ctx.stroke();
  // stairs down
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(64, 320, 168, 240);
  ctx.fillStyle = P.wood;
  for (let s = 0; s < 6; s++) ctx.fillRect(76, 340 + s * 36, 144, 12);
  // Wren in the lamp room
  drawWren(ctx, 360, 560, t, true);
}

// --- hotspot glow, HUD, dialogue, inventory --------------------------------
function drawHotspots(ctx, state, t) {
  const scene = SCENES[state.scene];
  const pulse = HOTSPOT.pulseMin +
    (HOTSPOT.pulseMax - HOTSPOT.pulseMin) *
    (0.5 + 0.5 * Math.sin((t / HOTSPOT.pulsePeriodMs) * Math.PI * 2));
  for (const hs of scene.hotspots) {
    const [x, y, w, h] = hs.rect;
    const isHover = state.hover === hs.id;
    ctx.save();
    ctx.strokeStyle = isHover
      ? `rgba(255, 207, 110, 0.95)`
      : `rgba(255, 207, 110, ${pulse})`;
    ctx.lineWidth = isHover ? HOTSPOT.ringWidth + 1 : HOTSPOT.ringWidth;
    ctx.setLineDash(isHover ? [] : [10, 8]);
    rr(ctx, x, y, w, h, 14);
    ctx.stroke();
    ctx.restore();
    if (isHover) {
      ctx.font = 'bold 17px Georgia, serif';
      const label = hs.label;
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(VIEW_W - tw - 28, x + w / 2 - tw / 2));
      const ly = y - 32;
      ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
      rr(ctx, lx - 10, ly - 4, tw + 20, 28, 8);
      ctx.fill();
      ctx.fillStyle = '#ffcf6e';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(label, lx, ly + 17);
    }
  }
}

function drawHud(ctx, state) {
  const P = PALETTE;
  // title plaque
  ctx.fillStyle = 'rgba(20, 14, 8, 0.78)';
  rr(ctx, LAYOUT.title.x, LAYOUT.title.y, LAYOUT.title.w, LAYOUT.title.h, 10);
  ctx.fill();
  ctx.fillStyle = '#f4e6c8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('✦  MOTHLIGHT', LAYOUT.title.x + 16, LAYOUT.title.y + 29);
  // ship timer
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  const low = state.timeLeft <= 30 && state.phase === 'playing';
  ctx.fillStyle = low ? 'rgba(122, 30, 20, 0.9)' : 'rgba(20, 14, 8, 0.78)';
  rr(ctx, LAYOUT.timer.x, LAYOUT.timer.y, LAYOUT.timer.w, LAYOUT.timer.h, 10);
  ctx.fill();
  ctx.fillStyle = low ? '#ffd9d0' : '#ffcf6e';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `SHIP  ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    LAYOUT.timer.x + LAYOUT.timer.w / 2,
    LAYOUT.timer.y + 29,
  );
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, state) {
  const d = LAYOUT.dialogue;
  ctx.fillStyle = 'rgba(18, 12, 8, 0.88)';
  rr(ctx, d.x, d.y, d.w, d.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.6)';
  ctx.lineWidth = 2;
  rr(ctx, d.x, d.y, d.w, d.h, 12);
  ctx.stroke();
  if (!state.dialogue) return;
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(state.dialogue.speaker, d.x + 20, d.y + 28);
  ctx.fillStyle = '#f4e6c8';
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, d.w - 40);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, d.x + 20, d.y + 56 + i * 24);
  });
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'matches') {
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(0, 0, size * 0.62, size * 0.8);
    ctx.fillStyle = '#f4e6c8';
    ctx.fillRect(size * 0.08, size * 0.08, size * 0.46, size * 0.2);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(size * 0.16 + i * size * 0.16, size * 0.4);
      ctx.lineTo(size * 0.16 + i * size * 0.16, size * 0.72);
      ctx.stroke();
    }
    ctx.fillStyle = '#c0392b';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(size * 0.16 + i * size * 0.16, size * 0.38, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'watch') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4e6c8';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.33, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(size / 2, size / 2);
    ctx.lineTo(size / 2, size * 0.22);
    ctx.moveTo(size / 2, size / 2);
    ctx.lineTo(size * 0.68, size * 0.58);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(size * 0.3, size * 0.32, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.44, size * 0.44);
    ctx.lineTo(size * 0.86, size * 0.86);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.7, size * 0.7);
    ctx.lineTo(size * 0.86, size * 0.56);
    ctx.moveTo(size * 0.8, size * 0.8);
    ctx.lineTo(size * 0.92, size * 0.68);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a93a8';
    rr(ctx, size * 0.14, size * 0.3, size * 0.6, size * 0.55, 8);
    ctx.fill();
    ctx.fillStyle = '#5d6678';
    ctx.fillRect(size * 0.6, size * 0.12, size * 0.2, size * 0.22);
    ctx.beginPath();
    ctx.moveTo(size * 0.74, size * 0.3);
    ctx.lineTo(size * 0.95, size * 0.14);
    ctx.lineTo(size * 0.95, size * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.font = `bold ${Math.round(size * 0.24)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', size * 0.44, size * 0.68);
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  const inv = LAYOUT.inventory;
  ctx.fillStyle = 'rgba(18, 12, 8, 0.88)';
  rr(ctx, inv.x, inv.y, inv.w, inv.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.6)';
  ctx.lineWidth = 2;
  rr(ctx, inv.x, inv.y, inv.w, inv.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('INVENTORY', inv.x + 16, inv.y + 26);
  ctx.fillStyle = 'rgba(244, 230, 200, 0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click an item, then click where to use it.', inv.x + 150, inv.y + 26);
  state.inventory.forEach((id, i) => {
    const sx = inv.x + 16 + i * (inv.slot + inv.gap);
    const sy = inv.y + 36;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255, 207, 110, 0.35)' : 'rgba(244, 230, 200, 0.12)';
    rr(ctx, sx, sy, inv.slot, 64, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffcf6e' : 'rgba(244, 230, 200, 0.4)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, sy, inv.slot, 64, 10);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + 14, sy + 8, 48);
    ctx.fillStyle = '#f4e6c8';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, sx + inv.slot / 2, sy + 58);
    ctx.textAlign = 'left';
  });
  // empty slots, so the strip always reads as a strip
  for (let i = state.inventory.length; i < 5; i++) {
    const sx = inv.x + 16 + i * (inv.slot + inv.gap);
    const sy = inv.y + 36;
    ctx.strokeStyle = 'rgba(244, 230, 200, 0.18)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.5;
    rr(ctx, sx, sy, inv.slot, 64, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawBanner(ctx, state) {
  if (state.phase === 'playing') return;
  const won = state.phase === 'won';
  ctx.fillStyle = won ? 'rgba(30, 22, 8, 0.55)' : 'rgba(10, 6, 6, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, 566);
  ctx.fillStyle = won ? 'rgba(255, 207, 110, 0.96)' : 'rgba(40, 16, 12, 0.96)';
  rr(ctx, 340, 200, 600, 170, 16);
  ctx.fill();
  ctx.fillStyle = won ? '#241a12' : '#ffd9d0';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'THE LIGHT IS LIT' : 'THE SHIP IS LOST', 640, 268);
  ctx.font = '21px Georgia, serif';
  ctx.fillText(
    won ? 'The ship turns safe. Mothlight burns again.' : 'The rocks took her in the dark. Try again.',
    640, 312,
  );
  ctx.font = '17px Georgia, serif';
  ctx.fillText(won ? 'Click to play again' : 'Click to try again', 640, 344);
  ctx.textAlign = 'left';
}

function drawToast(ctx, state, nowMs) {
  if (!state.toast || nowMs > state.toastUntil) return;
  ctx.font = 'bold 17px Georgia, serif';
  const tw = ctx.measureText(state.toast).width;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
  rr(ctx, VIEW_W / 2 - tw / 2 - 14, 540 - 34, tw + 28, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, VIEW_W / 2, 540 - 11);
  ctx.textAlign = 'left';
}

export function render(ctx, state, t, nowMs) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.scene === 'cottage') drawCottage(ctx, state, t);
  else drawLampRoom(ctx, state, t);
  drawHotspots(ctx, state, t);
  drawHud(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawToast(ctx, state, nowMs);
  drawBanner(ctx, state);
}
