// The room itself, painted in Canvas 2D: one flooded clockmaker's study in a single frame.
// Deep teal walls, oxblood rug, brass locks, amber lamp — an uneasy palette, drawn in code.

import { PALETTE as P, circle, glow, line, panel, poly, rect, roundRectPath, seeded, text } from './draw-helpers.js';

export function drawSymbol(ctx, symbol, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineCap = 'round';
  if (symbol === 'sun') {
    circle(ctx, x, y, r * 0.45, null, color, Math.max(2, r * 0.16));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62,
        x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, color, Math.max(2, r * 0.14));
    }
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.8, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(x + r * 0.45, y, r * 0.62, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rr = i % 2 === 0 ? r * 0.9 : r * 0.4;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'wave') {
    for (const dy of [-0.35, 0.15]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - r + (i / 24) * r * 2;
        const py = y + dy * r + Math.sin((i / 24) * Math.PI * 2) * r * 0.22;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === 'key') {
    circle(ctx, x - r * 0.45, y, r * 0.42, null, color, Math.max(2, r * 0.16));
    line(ctx, x - r * 0.1, y, x + r * 0.9, y, color, Math.max(2, r * 0.16));
    line(ctx, x + r * 0.55, y, x + r * 0.55, y + r * 0.45, color, Math.max(2, r * 0.16));
    line(ctx, x + r * 0.9, y, x + r * 0.9, y + r * 0.55, color, Math.max(2, r * 0.16));
  } else if (symbol === 'bolt') {
    poly(ctx, [
      [x + r * 0.25, y - r], [x - r * 0.55, y + r * 0.15], [x - r * 0.02, y + r * 0.15],
      [x - r * 0.25, y + r], [x + r * 0.6, y - r * 0.2], [x + r * 0.05, y - r * 0.2],
    ], color);
  }
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  if (id === 'screwdriver') {
    ctx.rotate(-0.7);
    rect(ctx, -s * 0.12, -s * 0.5, s * 0.24, s * 0.42, '#7a2e35');
    rect(ctx, -s * 0.05, -s * 0.08, s * 0.1, s * 0.5, '#b9c4c6');
    poly(ctx, [[-s * 0.09, s * 0.42], [s * 0.09, s * 0.42], [s * 0.04, s * 0.55], [-s * 0.04, s * 0.55]], '#d7e2e4');
  } else if (id === 'brassKey' || id === 'silverKey') {
    const metal = id === 'brassKey' ? P.brass : '#cfd8da';
    ctx.rotate(0.5);
    circle(ctx, -s * 0.28, 0, s * 0.24, null, metal, s * 0.1);
    line(ctx, -s * 0.06, 0, s * 0.5, 0, metal, s * 0.1);
    line(ctx, s * 0.3, 0, s * 0.3, s * 0.24, metal, s * 0.09);
    line(ctx, s * 0.5, 0, s * 0.5, s * 0.32, metal, s * 0.09);
  } else if (id === 'oilCan') {
    poly(ctx, [[-s * 0.3, s * 0.45], [-s * 0.3, -s * 0.05], [s * 0.05, -s * 0.32], [s * 0.3, -s * 0.05], [s * 0.3, s * 0.45]], '#4d6b5e');
    line(ctx, s * 0.05, -s * 0.32, s * 0.42, -s * 0.55, P.brass, s * 0.07);
    circle(ctx, 0, s * 0.18, s * 0.13, P.amber);
  } else if (id === 'photograph') {
    ctx.rotate(-0.08);
    panel(ctx, -s * 0.34, -s * 0.44, s * 0.68, s * 0.88, '#efe6cf', '#9a8a63', 3);
    rect(ctx, -s * 0.26, -s * 0.36, s * 0.52, s * 0.52, '#7d94a0');
    circle(ctx, 0, -s * 0.14, s * 0.13, '#e8c39a');
    poly(ctx, [[-s * 0.2, s * 0.16], [0, -s * 0.02], [s * 0.2, s * 0.16]], '#5e2730');
  } else if (id === 'crank') {
    ctx.rotate(0.4);
    line(ctx, -s * 0.45, s * 0.3, s * 0.1, s * 0.3, '#6b7276', s * 0.13);
    line(ctx, s * 0.1, s * 0.3, s * 0.1, -s * 0.25, '#6b7276', s * 0.13);
    line(ctx, s * 0.1, -s * 0.25, s * 0.48, -s * 0.25, '#3c2a1c', s * 0.16);
    rect(ctx, -s * 0.58, s * 0.18, s * 0.24, s * 0.24, '#454d50');
  } else if (id === 'pocketWatch') {
    circle(ctx, 0, s * 0.08, s * 0.38, '#f2ead2', P.brass, s * 0.08);
    circle(ctx, 0, -s * 0.42, s * 0.12, null, P.brass, s * 0.06);
    line(ctx, 0, s * 0.08, 0, -s * 0.18, P.ink, s * 0.06);
    line(ctx, 0, s * 0.08, s * 0.2, s * 0.18, P.ink, s * 0.06);
  }
  ctx.restore();
}

function drawWallsAndFloor(ctx, t) {
  // Back wall with damask stripes
  rect(ctx, 210, 56, 860, 504, P.wall);
  for (let x = 226; x < 1070; x += 44) {
    rect(ctx, x, 56, 20, 504, 'rgba(255,255,255,0.035)');
    for (let y = 92; y < 540; y += 56) {
      ctx.save();
      ctx.translate(x + 10, y);
      ctx.rotate(Math.PI / 4);
      rect(ctx, -4, -4, 8, 8, 'rgba(201,164,92,0.13)');
      ctx.restore();
    }
  }
  // Side walls in perspective
  poly(ctx, [[0, 56], [210, 56], [210, 560], [0, 692]], P.wallDeep);
  poly(ctx, [[1280, 56], [1070, 56], [1070, 560], [1280, 692]], '#14303a');
  // Wainscot
  rect(ctx, 210, 470, 860, 90, '#173a3a');
  rect(ctx, 210, 464, 860, 8, P.brassDark);
  poly(ctx, [[0, 600], [210, 470], [210, 560], [0, 692]], '#122e33');
  poly(ctx, [[1280, 600], [1070, 470], [1070, 560], [1280, 692]], '#102a30');
  // Floor planks converging
  poly(ctx, [[0, 692], [210, 560], [1070, 560], [1280, 692]], '#3a2c20');
  for (let i = 0; i <= 12; i++) {
    const bx = 210 + (860 / 12) * i;
    const fx = (1280 / 12) * i;
    line(ctx, bx, 560, fx, 692, 'rgba(0,0,0,0.45)', 2);
  }
  for (const [y, a] of [[585, 0.25], [618, 0.35], [655, 0.45]]) {
    line(ctx, 0, y + 60, 1280, y + 60, `rgba(0,0,0,${a})`, 2);
  }
  // Ceiling beam + hanging bulb cord (unlit; the lamp does the work)
  rect(ctx, 0, 56, 1280, 14, '#241a12');
  line(ctx, 640, 70, 640, 108, '#0c0c0c', 3);
  circle(ctx, 640, 116, 9, 'rgba(232,217,176,0.25)', 'rgba(232,217,176,0.4)', 1);
  // Rising damp stain creeping up the back wall
  const damp = ctx.createLinearGradient(0, 560, 0, 430);
  damp.addColorStop(0, 'rgba(20,60,58,0.55)');
  damp.addColorStop(1, 'rgba(20,60,58,0)');
  ctx.fillStyle = damp;
  ctx.fillRect(210, 430, 860, 130);
  void t;
}

function drawPorthole(ctx, t) {
  const cx = 112;
  const cy = 196;
  const r = 74;
  circle(ctx, cx, cy, r + 12, '#2c2118', P.brassDark, 4);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#22383e');
  sky.addColorStop(0.62, '#31555a');
  sky.addColorStop(1, P.sea);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Churning sea, higher than it should be
  ctx.fillStyle = 'rgba(46,125,134,0.9)';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 26);
  for (let x = -r; x <= r; x += 8) {
    ctx.lineTo(cx + x, cy + 26 + Math.sin(x * 0.09 + t * 1.6) * 5);
  }
  ctx.lineTo(cx + r, cy + r);
  ctx.lineTo(cx - r, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(207,232,226,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = -r; x <= r; x += 8) {
    const y = cy + 26 + Math.sin(x * 0.09 + t * 1.6) * 5;
    if (x === -r) ctx.moveTo(cx + x, y); else ctx.lineTo(cx + x, y);
  }
  ctx.stroke();
  // Rain streaks on the glass
  const rnd = seeded(77);
  ctx.strokeStyle = 'rgba(207,232,226,0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const rx = cx - r + rnd() * r * 2;
    const speed = 40 + rnd() * 70;
    const ry = cy - r + ((rnd() * r * 2 + t * speed) % (r * 2));
    line(ctx, rx, ry, rx - 3, ry + 13, 'rgba(207,232,226,0.4)', 1.6);
  }
  ctx.restore();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    circle(ctx, cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5), 3.5, P.brass);
  }
  text(ctx, 'THE TIDE, RISING', cx, cy + r + 26, 13, P.parchmentDim, 'center', '700');
}

function drawVent(ctx, state) {
  const f = state.flags;
  poly(ctx, [[52, 330], [176, 318], [176, 428], [52, 452]], '#101d20', P.brassDark);
  if (!f.ventOpen) {
    for (let i = 0; i < 5; i++) {
      const y = 344 + i * 20;
      poly(ctx, [[64, y + 6], [164, y - 2], [164, y + 6], [64, y + 14]], '#2b4a4e');
    }
    for (const [sx, sy] of [[62, 338], [166, 328], [62, 442], [166, 420]]) {
      circle(ctx, sx, sy, 5, '#9aa5a6', '#4a5557', 1);
      line(ctx, sx - 3.5, sy, sx + 3.5, sy, '#333d3f', 1.6);
    }
    // A paper edge peeking through the slats: the clue in plain sight
    poly(ctx, [[118, 356], [146, 353], [146, 372], [118, 375]], P.parchment);
  } else {
    rect(ctx, 66, 332, 96, 92, '#12262a');
    for (let i = 0; i < 4; i++) line(ctx, 70, 348 + i * 20, 158, 340 + i * 20, 'rgba(201,164,92,0.18)', 3);
    if (!f.brassKeyTaken) drawItemIcon(ctx, 'brassKey', 96, 392, 44);
    if (!f.ventNoteRead) {
      ctx.save();
      ctx.translate(138, 386);
      ctx.rotate(0.12);
      panel(ctx, -16, -22, 32, 44, P.parchment, P.parchmentDim, 2);
      line(ctx, -10, -10, 10, -10, '#8a7a55', 2);
      line(ctx, -10, 0, 10, 0, '#8a7a55', 2);
      line(ctx, -10, 10, 4, 10, '#8a7a55', 2);
      ctx.restore();
    }
    poly(ctx, [[176, 318], [196, 330], [196, 436], [176, 428]], '#1d383c', P.brassDark);
  }
  text(ctx, 'VENT', 114, 472, 13, P.parchmentDim, 'center', '700');
}

const BOOK_COLORS = ['#5e2730', '#274156', '#3d5a44', '#6b4a2a', '#43304f', '#71563a', '#2a5a60', '#7a2e35'];

function drawBookshelf(ctx, state) {
  const x = 238;
  const y = 118;
  const w = 152;
  const h = 402;
  panel(ctx, x - 8, y - 10, w + 16, h + 18, '#2c2118', '#17100a', 4);
  rect(ctx, x, y, w, h, '#1a130d');
  const rnd = seeded(41);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + shelf * 100;
    let bx = x + 8;
    while (bx < x + w - 18) {
      const bw = 13 + rnd() * 12;
      const bh = 62 + rnd() * 22;
      const isRed = shelf === 1 && bx > x + 78 && bx < x + 96;
      const pull = isRed && state.flags.bookPulled ? 12 : 0;
      rect(ctx, bx, sy + 88 - bh + pull * 0.4, bw, bh, isRed ? '#8c2f39' : BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)]);
      rect(ctx, bx + 2, sy + 88 - bh + 8 + pull * 0.4, bw - 4, 3, 'rgba(201,164,92,0.75)');
      rect(ctx, bx + 2, sy + 76 + pull * 0.4, bw - 4, 3, 'rgba(201,164,92,0.5)');
      bx += bw + 2.5;
    }
    rect(ctx, x + 2, sy + 88, w - 4, 8, '#3a2a1a');
  }
  if (state.flags.bookPulled && !state.flags.watchTaken) {
    glow(ctx, x + 88, y + 150, 34, 'rgba(255,184,92,0.8)', 0.35);
    drawItemIcon(ctx, 'pocketWatch', x + 88, y + 150, 40);
  }
  text(ctx, 'BOOKS', x + w / 2, y + h + 26, 13, P.parchmentDim, 'center', '700');
}

export function drawPaintingArt(ctx, x, y, w, h, t) {
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#31474d');
  sky.addColorStop(0.55, '#4a6a66');
  sky.addColorStop(1, '#1e4a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Moon behind torn cloud
  circle(ctx, x + w * 0.78, y + h * 0.2, h * 0.11, '#e9e2c8');
  ctx.fillStyle = 'rgba(49,71,77,0.85)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.72, y + h * 0.22, w * 0.16, h * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  // Standing wave
  ctx.fillStyle = '#2e7d86';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.42, x + w * 0.52, y + h * 0.66);
  ctx.quadraticCurveTo(x + w * 0.72, y + h * 0.86, x + w, y + h * 0.78);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(207,232,226,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.98);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.42, x + w * 0.52, y + h * 0.66);
  ctx.stroke();
  // Lighthouse on the rock, its tower clock frozen at 7:42
  const lx = x + w * 0.6;
  const baseY = y + h * 0.86;
  poly(ctx, [[lx - w * 0.1, baseY], [lx + w * 0.1, baseY], [lx + w * 0.045, y + h * 0.3], [lx - w * 0.045, y + h * 0.3]], '#d8cfb4');
  poly(ctx, [[lx - w * 0.078, y + h * 0.62], [lx + w * 0.078, y + h * 0.62], [lx + w * 0.06, y + h * 0.47], [lx - w * 0.06, y + h * 0.47]], '#8c2f39');
  rect(ctx, lx - w * 0.055, y + h * 0.2, w * 0.11, h * 0.11, '#24343a');
  const flick = 0.75 + Math.sin(t * 7.3) * 0.12 + Math.sin(t * 13.1) * 0.08;
  glow(ctx, lx, y + h * 0.255, w * 0.3, 'rgba(255,214,140,0.9)', 0.5 * flick);
  circle(ctx, lx, y + h * 0.255, h * 0.035, '#ffe9b0');
  poly(ctx, [[lx - w * 0.07, y + h * 0.2], [lx + w * 0.07, y + h * 0.2], [lx, y + h * 0.1]], '#17100a');
  drawClockFace(ctx, lx, y + h * 0.545, h * 0.075, 7, 42);
  // Signature: the year she left, in plain sight
  text(ctx, "E. Vane, ’29", x + w - 8, y + h - 14, Math.max(13, h * 0.075), '#efe6cf', 'right', '700', 'Georgia, serif');
}

export function drawClockFace(ctx, cx, cy, r, hour, minute) {
  circle(ctx, cx, cy, r, '#f2ead2', P.brassDark, Math.max(2, r * 0.09));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 0.76 : 0.86;
    line(ctx, cx + Math.sin(a) * r * inner, cy - Math.cos(a) * r * inner,
      cx + Math.sin(a) * r * 0.94, cy - Math.cos(a) * r * 0.94, P.ink, Math.max(1.5, r * 0.05));
  }
  const ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const ma = minute / 60 * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(ha) * r * 0.52, cy - Math.cos(ha) * r * 0.52, P.ink, Math.max(2.5, r * 0.09));
  line(ctx, cx, cy, cx + Math.sin(ma) * r * 0.8, cy - Math.cos(ma) * r * 0.8, P.ink, Math.max(2, r * 0.06));
  circle(ctx, cx, cy, Math.max(2.5, r * 0.09), P.brassDark);
}

function drawPainting(ctx, t) {
  panel(ctx, 424, 104, 222, 196, '#3a2a1a', P.brass, 3);
  drawPaintingArt(ctx, 436, 116, 198, 172, t);
  text(ctx, '“THE HOUR THE SEA STOPPED”', 535, 318, 13, P.parchmentDim, 'center', '700');
}

function drawGrandfatherClock(ctx, state, t) {
  const x = 668;
  panel(ctx, x, 96, 82, 452, '#2c2118', '#17100a', 6);
  panel(ctx, x + 6, 102, 70, 96, '#3a2a1a', P.brassDark, 4);
  drawClockFace(ctx, x + 41, 150, 34, 7, 42);
  text(ctx, '7:42', x + 41, 216, 17, P.amber, 'center', '700');
  // Glass trunk, pendulum hanging mid-swing: it never falls
  panel(ctx, x + 12, 232, 58, 250, 'rgba(20,40,44,0.9)', P.brassDark, 3);
  const sway = state.frozen ? 0.32 : 0.32 + Math.sin(t * 0.5) * 0.004;
  const px = x + 41 + Math.sin(sway) * 96;
  const py = 246 + Math.cos(sway) * 96;
  line(ctx, x + 41, 246, px, py, P.brass, 3);
  circle(ctx, px, py + 16, 17, P.brass, P.brassDark, 2);
  line(ctx, x + 24, 246, x + 24, 420, 'rgba(201,164,92,0.5)', 3);
  line(ctx, x + 58, 246, x + 58, 448, 'rgba(201,164,92,0.5)', 3);
  rect(ctx, x + 18, 420, 12, 34, '#6b5a33');
  rect(ctx, x + 52, 448, 12, 34, '#6b5a33');
  panel(ctx, x + 6, 496, 70, 44, '#3a2a1a', P.brassDark, 3);
}

function drawDoor(ctx, state) {
  const f = state.flags;
  const x = 798;
  const y = 104;
  const w = 158;
  const h = 456;
  panel(ctx, x - 10, y - 10, w + 20, h + 14, '#241a12', P.brassDark, 4);
  if (f.escaped) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#cfe0d8');
    dawn.addColorStop(0.6, '#e8d9a8');
    dawn.addColorStop(1, '#7fa8a0');
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    poly(ctx, [[x, y + h], [x + w, y + h], [x + w, y + h * 0.72], [x, y + h * 0.8]], '#4a7d7a');
    poly(ctx, [[x + w, y], [x + w + 66, y + 34], [x + w + 66, y + h - 20], [x + w, y + h]], '#3d5a54', P.brassDark);
  } else {
    panel(ctx, x, y, w, h, '#2e4a4e', '#16282b', 3);
    for (let i = 0; i < 4; i++) {
      panel(ctx, x + 16, y + 22 + i * 104, w - 32, 84, 'rgba(0,0,0,0.16)', 'rgba(201,164,92,0.35)', 3);
    }
    // Porthole in the door, sea pressing at the glass
    circle(ctx, x + w / 2, y + 74, 34, '#173a40', P.brass, 5);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 74, 30, 0, Math.PI * 2);
    ctx.clip();
    rect(ctx, x + w / 2 - 30, y + 44, 60, 60, '#31555a');
    rect(ctx, x + w / 2 - 30, y + 78, 60, 26, P.sea);
    ctx.restore();
    // Three bolts down the hinge side, drawn back as the crank turns
    for (let i = 0; i < 3; i++) {
      const by = y + 170 + i * 92;
      const drawn = f.crankTurns > i;
      panel(ctx, x + 8, by, drawn ? 20 : 46, 16, drawn ? '#5a6a5e' : '#8a9296', '#333d3f', 3);
    }
    // Crank socket / fitted crank
    circle(ctx, x + w - 42, y + 300, 24, '#16282b', f.doorOiled ? P.brass : '#7a4a2e', 4);
    if (f.crankFitted) {
      ctx.save();
      ctx.translate(x + w - 42, y + 300);
      ctx.rotate(f.crankTurns * 1.9);
      line(ctx, 0, 0, 34, 0, '#6b7276', 9);
      line(ctx, 34, 0, 34, 26, '#3c2a1c', 11);
      ctx.restore();
      circle(ctx, x + w - 42, y + 300, 8, P.brass);
    } else {
      rect(ctx, x + w - 50, y + 292, 16, 16, '#060d0e');
      if (!f.doorOiled) {
        ctx.fillStyle = 'rgba(154,90,56,0.8)';
        for (let i = 0; i < 7; i++) circle(ctx, x + w - 58 + (i * 37) % 34, y + 282 + (i * 23) % 38, 3, 'rgba(154,90,56,0.8)');
      }
    }
    // Keyhole, shuttered until the bolts are drawn
    circle(ctx, x + w - 42, y + 368, 15, '#16282b', P.brass, 3);
    if (f.crankTurns >= 3) {
      circle(ctx, x + w - 42, y + 364, 5, '#000');
      poly(ctx, [[x + w - 46, y + 366], [x + w - 38, y + 366], [x + w - 40, y + 378], [x + w - 44, y + 378]], '#000');
    } else {
      line(ctx, x + w - 54, y + 356, x + w - 30, y + 380, P.brass, 3);
      line(ctx, x + w - 30, y + 356, x + w - 54, y + 380, P.brass, 3);
    }
    text(ctx, 'CRANK + KEY', x + 56, y + h - 26, 14, P.parchment, 'center', '700');
  }
  text(ctx, 'THE DOOR', x + w / 2, y + h + 24, 13, P.parchmentDim, 'center', '700');
}

function drawSafe(ctx, state) {
  const f = state.flags;
  const x = 982;
  const y = 158;
  const w = 118;
  const h = 150;
  panel(ctx, x - 6, y - 6, w + 12, h + 12, '#1c2a2c', P.brassDark, 6);
  if (f.safeOpen) {
    rect(ctx, x, y, w, h, '#0a1416');
    glow(ctx, x + w / 2, y + h / 2, 70, 'rgba(255,184,92,0.7)', 0.4);
    if (!f.crankTaken) drawItemIcon(ctx, 'crank', x + w / 2, y + h / 2 + 8, 74);
    poly(ctx, [[x + w, y], [x + w + 30, y + 14], [x + w + 30, y + h - 8], [x + w, y + h]], '#33565c', P.brassDark);
  } else {
    panel(ctx, x, y, w, h, '#33565c', '#16282b', 5);
    panel(ctx, x + 12, y + 12, w - 24, 30, '#0d1f1a', P.brassDark, 3);
    text(ctx, state.keypadEntry.padEnd(4, '·'), x + w / 2, y + 28, 20, '#9fe8b0', 'center', '700', 'Courier New, monospace');
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const bx = x + 16 + c * 32;
        const by = y + 54 + r * 23;
        panel(ctx, bx, by, 26, 18, '#22393e', 'rgba(201,164,92,0.55)', 3);
        const label = r === 3 ? ['C', '0', ''][c] : String(r * 3 + c + 1);
        if (label) text(ctx, label, bx + 13, by + 10, 12, P.parchment, 'center', '700');
      }
    }
  }
  panel(ctx, x + 4, y + h + 14, w - 8, 24, '#241a12', P.brassDark, 3);
  text(ctx, 'SAFE · KEYPAD', x + w / 2, y + h + 27, 13, P.amber, 'center', '700');
}

function drawTideChart(ctx) {
  poly(ctx, [[1132, 132], [1246, 112], [1246, 252], [1132, 282]], P.parchment, P.parchmentDim);
  ctx.save();
  ctx.translate(1189, 196);
  ctx.transform(1, -0.06, 0, 1, 0, 0);
  text(ctx, 'TIDE', 0, -58, 17, '#4a3a22', 'center', '700');
  ctx.strokeStyle = '#2e7d86';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 30; i++) {
    const px = -44 + (i / 30) * 88;
    const py = 6 - Math.sin((i / 30) * Math.PI) * 34;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  line(ctx, -44, 22, 44, 22, '#8a7a55', 2);
  text(ctx, 'midnight', 0, 40, 13, '#7a2e35', 'center', '700');
  drawSymbol(ctx, 'moon', 16, -30, 12, '#4a3a22');
  ctx.restore();
}

function drawDesk(ctx, state, t) {
  const f = state.flags;
  const x = 392;
  const y = 486;
  // Legs and body
  rect(ctx, x + 8, y + 74, 16, 74, '#241a12');
  rect(ctx, x + 286, y + 74, 16, 74, '#241a12');
  panel(ctx, x, y + 34, 310, 58, '#3a2a1a', '#17100a', 3);
  // Drawer front (right half), open drawer slides toward viewer
  if (f.drawerOpen) {
    poly(ctx, [[x + 168, y + 92], [x + 300, y + 92], [x + 322, y + 132], [x + 150, y + 132]], '#4a3620', '#17100a');
    if (!f.oilTaken) drawItemIcon(ctx, 'oilCan', x + 200, y + 104, 40);
    if (!f.photoTaken) drawItemIcon(ctx, 'photograph', x + 268, y + 106, 40);
    rect(ctx, x + 168, y + 44, 132, 40, '#2c2118');
  } else {
    panel(ctx, x + 168, y + 44, 132, 40, '#46331f', P.brassDark, 3);
    circle(ctx, x + 234, y + 64, 7, '#120c07', P.brass, 2);
  }
  panel(ctx, x + 12, y + 44, 140, 40, '#46331f', 'rgba(201,164,92,0.4)', 3);
  circle(ctx, x + 82, y + 64, 5, P.brassDark);
  // Desktop
  poly(ctx, [[x - 14, y + 34], [x + 324, y + 34], [x + 300, y + 6], [x + 10, y + 6]], '#54402a', '#241a12');
  // The note, weighted by a brass gear
  ctx.save();
  ctx.translate(x + 196, y + 16);
  ctx.rotate(-0.05);
  panel(ctx, -52, -14, 104, 30, P.parchment, P.parchmentDim, 2);
  line(ctx, -42, -6, 42, -6, '#8a7a55', 2);
  line(ctx, -42, 2, 34, 2, '#8a7a55', 2);
  line(ctx, -42, 10, 20, 10, '#8a7a55', 2);
  ctx.restore();
  // Scattered gears and a stopped pocket-watch case
  for (const [gx, gy, gr] of [[x + 118, y + 18, 13], [x + 140, y + 24, 9], [x + 96, y + 26, 8]]) {
    circle(ctx, gx, gy, gr, 'rgba(201,164,92,0.25)', P.brass, 3);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0;
      line(ctx, gx + Math.cos(a) * gr * 0.4, gy + Math.sin(a) * gr * 0.4,
        gx + Math.cos(a) * gr, gy + Math.sin(a) * gr, P.brass, 2);
    }
  }
  // Oil lamp, flickering — the room's only warm heart
  const lx = x + 48;
  const ly = y + 8;
  const flick = 0.8 + Math.sin(t * 9.1) * 0.1 + Math.sin(t * 23.7) * 0.07;
  glow(ctx, lx, ly - 34, 190, 'rgba(255,184,92,0.85)', 0.34 * flick);
  poly(ctx, [[lx - 20, ly], [lx + 20, ly], [lx + 12, ly - 16], [lx - 12, ly - 16]], P.brassDark);
  rect(ctx, lx - 4, ly - 30, 8, 16, P.brass);
  ctx.save();
  ctx.globalAlpha = 0.9;
  poly(ctx, [[lx - 13, ly - 28], [lx + 13, ly - 28], [lx + 8, ly - 62], [lx - 8, ly - 62]], 'rgba(255,226,170,0.35)');
  ctx.restore();
  ctx.save();
  ctx.translate(lx, ly - 44);
  ctx.scale(1, flick);
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 13, Math.sin(t * 11) * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd98a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 3, 3, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3cf';
  ctx.fill();
  ctx.restore();
  text(ctx, 'DESK · DRAWER', x + 234, y + 158, 13, P.parchmentDim, 'center', '700');
}

function drawTrunk(ctx, state) {
  const f = state.flags;
  const x = 916;
  const y = 520;
  const w = 216;
  const h = 104;
  if (f.trunkOpen) {
    poly(ctx, [[x, y], [x + w, y], [x + w - 14, y - 62], [x + 14, y - 62]], '#3d2c1c', '#17100a');
    rect(ctx, x, y, w, h, '#241a12');
    glow(ctx, x + w / 2, y + 30, 90, 'rgba(255,214,140,0.7)', 0.35);
    if (!f.silverKeyTaken) drawItemIcon(ctx, 'silverKey', x + w / 2, y + 34, 72);
  } else {
    panel(ctx, x, y, w, h, '#4a3620', '#17100a', 8);
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 6, w / 2, 30, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#54402a';
    ctx.fill();
    ctx.strokeStyle = '#17100a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (const bx of [x + 26, x + w - 40]) rect(ctx, bx, y - 18, 14, h + 18, '#2c2118');
  // Three symbol dials across the front — the second lock, readable at a glance
  const symbols = ['sun', 'moon', 'star', 'wave', 'key', 'bolt'];
  for (let i = 0; i < 3; i++) {
    const cx = x + 52 + i * 56;
    const cy = y + 58;
    circle(ctx, cx, cy, 24, '#16282b', P.brass, 3);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
      circle(ctx, cx + Math.cos(a) * 19, cy + Math.sin(a) * 19, 1.8, 'rgba(201,164,92,0.6)');
    }
    drawSymbol(ctx, symbols[state.dials[i]], cx, cy, 14, f.trunkOpen ? '#9fe8b0' : P.amber);
  }
  panel(ctx, x + 34, y + h + 8, w - 68, 24, '#241a12', P.brassDark, 3);
  text(ctx, 'TRUNK · 3 DIALS', x + w / 2, y + h + 21, 13, P.amber, 'center', '700');
}

function drawRugAndFloorboard(ctx, state, t) {
  const f = state.flags;
  const rugX = f.rugMoved ? 300 : 430;
  poly(ctx, [[rugX, 636], [rugX + 330, 636], [rugX + 384, 692], [rugX - 54, 692]], P.oxblood, '#3d161d');
  poly(ctx, [[rugX + 22, 646], [rugX + 310, 646], [rugX + 346, 686], [rugX - 14, 686]], 'rgba(0,0,0,0.18)', 'rgba(201,164,92,0.5)');
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(rugX + 60 + i * 56, 666);
    ctx.rotate(Math.PI / 4);
    rect(ctx, -7, -7, 14, 14, 'rgba(201,164,92,0.35)');
    ctx.restore();
  }
  if (f.rugMoved) {
    // Loose floorboard, pried up; screwdriver glinting until taken
    poly(ctx, [[716, 640], [812, 640], [826, 668], [706, 668]], '#17100a');
    poly(ctx, [[716, 640], [812, 640], [798, 622], [726, 624]], '#54402a', '#241a12');
    if (!f.screwdriverTaken) {
      const glint = 0.5 + Math.sin(t * 3.2) * 0.5;
      glow(ctx, 762, 650, 42, 'rgba(255,214,140,0.9)', 0.3 + glint * 0.3);
      drawItemIcon(ctx, 'screwdriver', 762, 650, 52);
    }
  }
  // Puddle creeping from under the door, reflecting the lamp
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(872, 668, 108, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1e4a4e';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(838, 664, 44, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,184,92,0.35)';
  ctx.fill();
  ctx.restore();
}

function drawDustAndVignette(ctx, t) {
  const rnd = seeded(9);
  ctx.fillStyle = 'rgba(232,217,176,0.5)';
  for (let i = 0; i < 42; i++) {
    const bx = 220 + rnd() * 840;
    const by = 90 + rnd() * 480;
    const drift = Math.sin(t * 0.24 + i * 1.7) * 9;
    const fall = (t * (2 + (i % 5)) + i * 37) % 60;
    ctx.globalAlpha = 0.1 + (i % 4) * 0.05;
    ctx.beginPath();
    ctx.arc(bx + drift, by + fall - 30, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(640, 380, 340, 640, 380, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,8,10,0.62)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 56, 1280, 636);
}

export function drawRoom(ctx, state, t) {
  drawWallsAndFloor(ctx, t);
  drawPorthole(ctx, t);
  drawVent(ctx, state);
  drawBookshelf(ctx, state);
  drawPainting(ctx, t);
  drawGrandfatherClock(ctx, state, t);
  drawDoor(ctx, state);
  drawSafe(ctx, state);
  drawTideChart(ctx);
  drawRugAndFloorboard(ctx, state, t);
  drawDesk(ctx, state, t);
  drawTrunk(ctx, state);
  drawDustAndVignette(ctx, t);
  // Casual-mode sparkles on the next few things worth touching
  if (state.difficulty === 'casual' && state.screen === 'playing' && !state.overlay) {
    for (const spot of state.hotspots) {
      if (!spot.sparkle) continue;
      const a = 0.35 + Math.sin(t * 2.6 + spot.x * 0.01) * 0.3;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      drawSymbol(ctx, 'star', spot.x + spot.w - 8, spot.y + 8, 8, '#ffe9b0');
      ctx.restore();
    }
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  roundRectPath(ctx, x, y, w, h, r);
}
