// All art is painted procedurally on canvas: no image, font or sound
// files are loaded, so the game plays fully offline.
import { W, H, GROUND_Y, ITEMS, PALETTE, SCENES } from './config.js';
import { createRandom, speckles } from './random.js';

const rand = createRandom(20261207);
const texture = {
  cottage: speckles(rand, 0, 0, W, 600, 260),
  cliff: speckles(rand, 0, 0, W, 600, 200),
  base: speckles(rand, 0, 0, W, 600, 200),
  lamp: speckles(rand, 0, 0, W, 600, 160),
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, top, bottom, stars) {
  const g = ctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 600);
  if (stars) {
    ctx.fillStyle = '#e8ecff';
    for (let i = 0; i < 70; i += 1) {
      const x = (i * 173) % W;
      const y = (i * 97) % 260;
      ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 16;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function ground(ctx, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, GROUND_Y, W, 600 - GROUND_Y);
}

function speckleLayer(ctx, list, color) {
  ctx.fillStyle = color;
  for (const s of list) {
    ctx.globalAlpha = s.a;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function windowGlow(ctx, x, y, w, h, lit) {
  ctx.fillStyle = '#2a2118';
  rr(ctx, x - 6, y - 6, w + 12, h + 12, 8);
  ctx.fill();
  ctx.fillStyle = lit ? '#ffd97a' : '#33415e';
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

// Mara, the lighthouse keeper: a small hooded figure with a lantern.
function drawMara(ctx, x, y, facing, t) {
  const bob = Math.sin(t * 2) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // Lantern glow behind her hand.
  const glow = ctx.createRadialGradient(28, -34, 4, 28, -34, 46);
  glow.addColorStop(0, 'rgba(255, 217, 122, 0.55)');
  glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(28, -34, 46, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -44, -8, -52);
  ctx.lineTo(8, -52);
  ctx.quadraticCurveTo(20, -44, 16, 0);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.arc(0, -58, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(4, -57, 8, 0, Math.PI * 2);
  ctx.fill();
  // Lantern.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, -40);
  ctx.lineTo(28, -46);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  rr(ctx, 22, -46, 12, 16, 3);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  rr(ctx, 25, -43, 6, 10, 2);
  ctx.fill();
  ctx.restore();
}

function drawIcon(ctx, id, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2a2118';
  ctx.fillStyle = '#d9a441';
  switch (id) {
    case 'key':
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.2, 0);
      ctx.lineTo(s * 0.55, 0);
      ctx.moveTo(s * 0.42, 0);
      ctx.lineTo(s * 0.42, s * 0.18);
      ctx.moveTo(s * 0.55, 0);
      ctx.lineTo(s * 0.55, s * 0.18);
      ctx.stroke();
      break;
    case 'oil':
      ctx.beginPath();
      rr(ctx, -s * 0.3, -s * 0.2, s * 0.6, s * 0.5, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.3, -s * 0.1);
      ctx.lineTo(s * 0.55, -s * 0.35);
      ctx.stroke();
      ctx.fillStyle = '#8a6a4b';
      ctx.fillRect(-s * 0.08, -s * 0.38, s * 0.16, s * 0.2);
      break;
    case 'matches':
      ctx.strokeStyle = '#c96f3b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, s * 0.3);
      ctx.lineTo(s * 0.1, -s * 0.3);
      ctx.moveTo(0, s * 0.3);
      ctx.lineTo(s * 0.4, -s * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#e23b2e';
      ctx.beginPath();
      ctx.arc(s * 0.12, -s * 0.34, s * 0.09, 0, Math.PI * 2);
      ctx.arc(s * 0.42, -s * 0.34, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'rope':
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, s * (0.42 - i * 0.1), 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    case 'fuse':
      ctx.fillStyle = '#c9c9c9';
      rr(ctx, -s * 0.4, -s * 0.18, s * 0.8, s * 0.36, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(-s * 0.52, -s * 0.12, s * 0.14, s * 0.24);
      ctx.fillRect(s * 0.38, -s * 0.12, s * 0.14, s * 0.24);
      break;
    case 'crank':
      ctx.strokeStyle = '#8a8f98';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-s * 0.35, -s * 0.3);
      ctx.lineTo(-s * 0.35, s * 0.3);
      ctx.lineTo(s * 0.4, s * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#5d6470';
      ctx.beginPath();
      ctx.arc(-s * 0.35, -s * 0.3, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
      break;
    default:
      break;
  }
  ctx.restore();
}

function hotspotMarker(ctx, h, t, active) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2;
  const pulse = 0.55 + 0.35 * Math.sin(t * 2.4 + h.x);
  ctx.save();
  ctx.globalAlpha = active ? 0.95 : pulse * 0.75;
  ctx.strokeStyle = active ? '#ffe9a8' : '#ffd97a';
  ctx.lineWidth = active ? 3 : 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 12 + (active ? 3 : 0), 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 5);
  ctx.lineTo(cx + 4, cy);
  ctx.lineTo(cx, cy + 5);
  ctx.lineTo(cx - 4, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function label(ctx, text, x, y) {
  ctx.font = '600 15px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(20, 16, 10, 0.88)';
  rr(ctx, x - w / 2, y - 14, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// ---- scenes ----

function paintCottage(ctx, state, t) {
  sky(ctx, '#2c2118', '#4a3423', false);
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(0, 0, W, 600);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 3, 600);
  ground(ctx, PALETTE.cottageFloor);
  speckleLayer(ctx, texture.cottage, '#000');
  // Fireplace glow, left.
  const fire = ctx.createRadialGradient(120, 470, 10, 120, 470, 150);
  fire.addColorStop(0, 'rgba(255, 150, 60, 0.5)');
  fire.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = fire;
  ctx.fillRect(0, 320, 280, 280);
  ctx.fillStyle = '#3a2a1c';
  rr(ctx, 60, 420, 130, 140, 8);
  ctx.fill();
  ctx.fillStyle = '#e07a3b';
  ctx.beginPath();
  ctx.moveTo(100, 540);
  ctx.quadraticCurveTo(90, 500, 110, 480);
  ctx.quadraticCurveTo(125, 505, 135, 480);
  ctx.quadraticCurveTo(150, 510, 140, 540);
  ctx.closePath();
  ctx.fill();
  // Desk with drawer (hotspot desk).
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 180, 380, 190, 130, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodLight;
  rr(ctx, 195, 395, 160, 45, 4);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(275, 417, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.keyTaken) {
    ctx.fillStyle = '#2a2118';
    rr(ctx, 210, 452, 130, 40, 4);
    ctx.fill();
  }
  // Shelf with oil can.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(430, 420, 120, 10);
  if (!state.flags.oilTaken) drawIcon(ctx, 'oil', 490, 385, 64);
  // Table with matches.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 600, 460, 160, 18, 4);
  ctx.fill();
  ctx.fillRect(615, 478, 12, 82);
  ctx.fillRect(733, 478, 12, 82);
  if (!state.flags.matchesTaken) drawIcon(ctx, 'matches', 680, 440, 56);
  // Note on the wall.
  ctx.fillStyle = '#f2e6c9';
  ctx.save();
  ctx.translate(895, 265);
  ctx.rotate(-0.03);
  ctx.fillRect(-55, -45, 110, 90);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-55, -45, 110, 90);
  ctx.fillStyle = '#3a2a1c';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Ship due at dawn.', -45, -18);
  ctx.fillText('Keep the light', -45, 2);
  ctx.fillText('burning.', -45, 22);
  ctx.restore();
  // Bed.
  ctx.fillStyle = '#5d3a2e';
  rr(ctx, 1010, 470, 190, 90, 10);
  ctx.fill();
  ctx.fillStyle = '#e8ddc9';
  rr(ctx, 1010, 440, 190, 45, 10);
  ctx.fill();
  ctx.fillStyle = '#7a4a3a';
  rr(ctx, 1010, 430, 60, 40, 8);
  ctx.fill();
  // Door.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 1150, 300, 90, 260, 6);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(1222, 430, 6, 0, Math.PI * 2);
  ctx.fill();
  windowGlow(ctx, 60, 150, 110, 130, false);
  windowGlow(ctx, 1080, 120, 90, 110, false);
}

function paintCliff(ctx, state, t) {
  sky(ctx, PALETTE.nightSkyTop, PALETTE.nightSkyBottom, true);
  // Moon.
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath();
  ctx.arc(1120, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9cee8';
  ctx.beginPath();
  ctx.arc(1108, 82, 8, 0, Math.PI * 2);
  ctx.arc(1132, 100, 6, 0, Math.PI * 2);
  ctx.fill();
  // Sea and lighthouse silhouette.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 430, W, 170);
  ctx.strokeStyle = 'rgba(232, 236, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const y = 450 + i * 16;
    ctx.beginPath();
    ctx.moveTo(((i * 211) % 900) + 40, y);
    ctx.quadraticCurveTo(((i * 211) % 900) + 90, y + 5, ((i * 211) % 900) + 140, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#1a2233';
  ctx.beginPath();
  ctx.moveTo(760, 430);
  ctx.lineTo(790, 120);
  ctx.lineTo(850, 120);
  ctx.lineTo(880, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a2233';
  rr(ctx, 782, 90, 76, 34, 6);
  ctx.fill();
  ground(ctx, '#2e3a2e');
  speckleLayer(ctx, texture.cliff, '#000');
  // Path.
  ctx.fillStyle = '#4a4438';
  ctx.beginPath();
  ctx.moveTo(40, 600);
  ctx.lineTo(700, 600);
  ctx.lineTo(760, 520);
  ctx.lineTo(120, 520);
  ctx.closePath();
  ctx.fill();
  // Iron gate.
  ctx.strokeStyle = '#15181d';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(560, 530);
  ctx.lineTo(560, 280);
  ctx.moveTo(720, 530);
  ctx.lineTo(720, 280);
  ctx.moveTo(560, 280);
  ctx.lineTo(720, 280);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let x = 580; x <= 700; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 280);
    ctx.lineTo(x, 530);
    ctx.stroke();
  }
  if (state.flags.gateUnlocked) {
    ctx.save();
    ctx.translate(560, 280);
    ctx.rotate(0.5);
    ctx.strokeStyle = '#15181d';
    ctx.lineWidth = 8;
    ctx.strokeRect(0, 0, 160, 250);
    ctx.restore();
  }
  // Rope coil.
  if (!state.flags.ropeTaken) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(245, 505, 26 - i * 7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Lantern post with stuck box.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(935, 300, 14, 230);
  ctx.fillStyle = '#d9a441';
  rr(ctx, 920, 260, 44, 44, 6);
  ctx.fill();
  if (!state.flags.fuseTaken) {
    ctx.fillStyle = '#8a6a4b';
    rr(ctx, 880, 180, 130, 120, 8);
    ctx.fill();
    ctx.strokeStyle = '#5d4630';
    ctx.lineWidth = 3;
    ctx.strokeRect(880, 180, 130, 120);
    ctx.fillStyle = '#3a2a18';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText('SUPPLIES', 905, 245);
  }
  // Seagull.
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath();
  ctx.ellipse(1070, 330, 34, 18, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1100, 312, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07a3b';
  ctx.beginPath();
  ctx.moveTo(1110, 310);
  ctx.lineTo(1124, 314);
  ctx.lineTo(1110, 318);
  ctx.closePath();
  ctx.fill();
}

function paintBase(ctx, state, t) {
  sky(ctx, '#241d18', '#3a2f24', false);
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(0, 0, W, 600);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let y = 0; y < 600; y += 70) ctx.fillRect(0, y, W, 4);
  for (let x = 0; x < W; x += 130) ctx.fillRect(x, 0, 4, 600);
  ground(ctx, PALETTE.stoneDark);
  speckleLayer(ctx, texture.base, '#000');
  // Cupboard.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 180, 300, 170, 220, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.strokeRect(195, 315, 140, 190);
  ctx.beginPath();
  ctx.moveTo(265, 315);
  ctx.lineTo(265, 505);
  ctx.stroke();
  // Fuse box.
  ctx.fillStyle = '#2a2f38';
  rr(ctx, 480, 260, 150, 140, 8);
  ctx.fill();
  ctx.fillStyle = state.flags.fuseInserted ? '#ffd97a' : '#3a4048';
  rr(ctx, 520, 290, 70, 60, 6);
  ctx.fill();
  ctx.fillStyle = '#1a1d22';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('FUSE BOX', 505, 385);
  // Stairs.
  ctx.fillStyle = '#2e3440';
  for (let i = 0; i < 8; i += 1) {
    const y = 520 - i * 34;
    const w = 170 - i * 8;
    ctx.fillRect(780 + (170 - w) / 2, y, w, 30);
  }
  ctx.fillStyle = state.flags.fuseInserted ? '#ffd97a' : '#4a4f5a';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(800 + i * 44, 200 - i * 6, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 1060, 300, 90, 260, 6);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(1132, 430, 6, 0, Math.PI * 2);
  ctx.fill();
  windowGlow(ctx, 60, 140, 100, 120, state.flags.fuseInserted);
}

function paintLamp(ctx, state, t) {
  const lit = state.flags.lit;
  sky(ctx, lit ? PALETTE.dawnSkyTop : '#141c2e', lit ? PALETTE.dawnSkyBottom : '#26324e', !lit);
  ground(ctx, '#3a3230');
  speckleLayer(ctx, texture.lamp, '#000');
  // Rotating light beam when lit.
  if (lit) {
    const angle = Math.sin(t * 0.6) * 0.5;
    ctx.save();
    ctx.translate(640, 260);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.75)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Window to the sea.
  ctx.fillStyle = '#1c2739';
  rr(ctx, 80, 150, 150, 200, 8);
  ctx.fill();
  ctx.fillStyle = lit ? '#f7b267' : '#22384f';
  rr(ctx, 90, 160, 130, 180, 4);
  ctx.fill();
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath();
  ctx.arc(140, 200, 10, 0, Math.PI * 2);
  ctx.fill();
  // The great lens.
  ctx.fillStyle = 'rgba(200, 220, 255, 0.25)';
  ctx.beginPath();
  ctx.ellipse(375, 270, 75, 90, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 235, 255, 0.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(375, 270, 60 - i * 16, 76 - i * 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The great lamp.
  ctx.fillStyle = '#2a2f38';
  rr(ctx, 520, 340, 240, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#1c2739';
  ctx.beginPath();
  ctx.moveTo(560, 340);
  ctx.lineTo(600, 180);
  ctx.lineTo(680, 180);
  ctx.lineTo(720, 340);
  ctx.closePath();
  ctx.fill();
  // Moonlight rim on the lamp glass so the lamp reads even unlit.
  ctx.strokeStyle = 'rgba(220, 235, 255, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(600, 180);
  ctx.lineTo(640, 150);
  ctx.lineTo(680, 180);
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffd97a' : '#5d7194';
  ctx.beginPath();
  ctx.moveTo(600, 180);
  ctx.lineTo(640, 150);
  ctx.lineTo(680, 180);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(640, 260, 10, 640, 260, 190);
    glow.addColorStop(0, 'rgba(255, 217, 122, 0.8)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(640, 260, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d9a441';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(state.flags.lampOiled ? 'OIL: FULL' : 'OIL: EMPTY', 560, 320);
  // Crank and wind wheel.
  ctx.strokeStyle = '#8a8f98';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(885, 395, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(885, 395);
  ctx.lineTo(885 + 34 * Math.cos(state.flags.crankWound ? t : 0.6), 395 + 34 * Math.sin(state.flags.crankWound ? t : 0.6));
  ctx.stroke();
  if (state.flags.crankInstalled) {
    ctx.strokeStyle = '#5d6470';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(885, 395);
    ctx.lineTo(930, 360);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9a441';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('WIND', 960, 260);
  // Stairs down.
  ctx.fillStyle = '#2e3440';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(1120 + i * 4, 520 - i * 30, 110 - i * 8, 26);
}

// ---- chrome: top bar, dialogue, inventory, overlays ----

function drawTopBar(ctx, state) {
  const scene = SCENES[state.scene];
  ctx.fillStyle = 'rgba(16, 12, 8, 0.72)';
  ctx.fillRect(0, 0, W, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`The Lighthouse Keeper's Last Night  —  ${scene.name}`, 18, 29);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#cfd6e4';
  ctx.fillText(scene.objective, 560, 29);
  // Restart button.
  ctx.fillStyle = 'rgba(255, 233, 168, 0.16)';
  rr(ctx, 1160, 8, 104, 28, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 1.5;
  rr(ctx, 1160, 8, 104, 28, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('↺ Restart', 1178, 28);
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = 'rgba(16, 12, 8, 0.85)';
  ctx.fillRect(0, 600, W, 60);
  ctx.fillStyle = '#ffd97a';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(`${state.speaker}:`, 24, 626);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '17px system-ui, sans-serif';
  wrapText(ctx, state.dialogue, 150, 626, W - 180, 22);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#241d16';
  ctx.fillRect(0, 660, W, 60);
  ctx.fillStyle = '#ffd97a';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('INVENTORY', 24, 695);
  state.inventory.forEach((id, i) => {
    const x = 150 + i * 96;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255, 217, 122, 0.35)' : 'rgba(255, 255, 255, 0.07)';
    rr(ctx, x, 668, 84, 46, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd97a' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 2.5 : 1;
    rr(ctx, x, 668, 84, 46, 8);
    ctx.stroke();
    drawIcon(ctx, id, x + 24, 691, 34);
    ctx.fillStyle = '#f2ead8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(ITEMS[id], x + 46, 696);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#8a8272';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Empty — click things in the scene to pick them up.', 150, 695);
  }
  ctx.fillStyle = '#8a8272';
  ctx.font = '13px system-ui, sans-serif';
  const hint = state.selected
    ? `Using ${ITEMS[state.selected]} — click something. (Esc to cancel)`
    : 'Click an item to use it, then click something.';
  ctx.fillText(hint, 740, 695);
  ctx.fillStyle = '#8a8272';
  ctx.fillText(`Puzzles solved: ${state.solved} / 11`, 1120, 695);
}

function overlay(ctx, title, lines, button, dim = 0.78) {
  ctx.fillStyle = `rgba(10, 8, 6, ${dim})`;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, W / 2, 300);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '20px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 350 + i * 32));
  ctx.fillStyle = '#d9a441';
  rr(ctx, W / 2 - 130, 450, 260, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#241d16';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText(button, W / 2, 486);
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen, hover, focusHotspot) {
      const t = state.time;
      ctx.clearRect(0, 0, W, H);
      if (state.flags.lit && screen === 'win') {
        // The win screen shows the lit lamp room behind the overlay, so
        // the beam and the lamp stay visible through it.
        paintLamp(ctx, state, t);
      } else if (screen === 'title') {
        paintCottage(ctx, state, t);
      } else if (state.scene === 'cottage') paintCottage(ctx, state, t);
      else if (state.scene === 'cliff') paintCliff(ctx, state, t);
      else if (state.scene === 'base') paintBase(ctx, state, t);
      else paintLamp(ctx, state, t);

      if (screen === 'play') {
        drawMara(ctx, state.mara.x, GROUND_Y - 6, state.mara.facing, t);
        // Hotspot sparkles so the usable spots are easy to see.
        const list = state.hotspots();
        list.forEach((h) => {
          const active = (hover && hover.id === h.id) || (focusHotspot && focusHotspot.id === h.id);
          hotspotMarker(ctx, h, t, active);
        });
        if (hover) label(ctx, hover.label, Math.max(90, Math.min(W - 90, hover.x + hover.w / 2)), Math.max(60, hover.y - 12));
        else if (focusHotspot) label(ctx, focusHotspot.label, Math.max(90, Math.min(W - 90, focusHotspot.x + focusHotspot.w / 2)), Math.max(60, focusHotspot.y - 12));
      }

      drawTopBar(ctx, state);
      if (screen !== 'title') drawDialogue(ctx, state);
      if (screen === 'play') drawInventory(ctx, state);

      if (screen === 'title') {
        ctx.fillStyle = 'rgba(10, 8, 6, 0.62)';
        ctx.fillRect(0, 0, W, H);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe9a8';
        ctx.font = '700 52px system-ui, sans-serif';
        ctx.fillText("The Lighthouse Keeper's", W / 2, 260);
        ctx.fillText('Last Night', W / 2, 320);
        ctx.fillStyle = '#f2ead8';
        ctx.font = '21px system-ui, sans-serif';
        ctx.fillText('A point-and-click adventure. The lamp is dark, a ship is coming at dawn,', W / 2, 380);
        ctx.fillText('and only you can light the way home.', W / 2, 412);
        ctx.fillStyle = '#d9a441';
        rr(ctx, W / 2 - 150, 460, 300, 58, 29);
        ctx.fill();
        ctx.fillStyle = '#241d16';
        ctx.font = '700 23px system-ui, sans-serif';
        ctx.fillText('Click to begin', W / 2, 497);
        ctx.fillStyle = '#cfd6e4';
        ctx.font = '15px system-ui, sans-serif';
        ctx.fillText('Click things to inspect them. Click an item, then click something to use it on.', W / 2, 560);
        ctx.textAlign = 'left';
      } else if (screen === 'win') {
        overlay(ctx, 'The light is back!', [
          'The beam sweeps out over the sea, and the ship turns toward home.',
          `You solved ${state.solved} puzzles in ${state.moves} clicks.`,
          'Thank you, Keeper.',
        ], 'Play again', 0.62);
      } else if (screen === 'fail') {
        overlay(ctx, 'Out of matches…', [
          'The last match hisses out on the dry wick, and the dark keeps the lamp.',
          'The night is not over yet, Keeper. Try again.',
        ], 'Try again');
      }
    },
  };
}
