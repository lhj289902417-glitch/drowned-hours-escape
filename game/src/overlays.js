// Zoom views and screens: keypad, symbol dials, drawer, safe, vent, bookshelf,
// door mechanism, journal, title and the dawn escape. Each registers its buttons.

import { PALETTE as P, circle, formatClock, glow, line, panel, poly, rect, text, wrapText } from './draw-helpers.js';
import { ITEMS, computeScore, endingKind, starRating } from './state.js';
import { DIAL_SYMBOLS } from './puzzles.js';
import { drawClockFace, drawItemIcon, drawPaintingArt, drawSymbol } from './room-art.js';
import { addButton, drawButton } from './hud.js';

function dim(ctx) {
  rect(ctx, 0, 56, 1280, 636, 'rgba(4,12,14,0.72)');
}

function sheet(ctx, x, y, w, h, title) {
  panel(ctx, x, y, w, h, '#14292d', P.brass, 12);
  panel(ctx, x + 8, y + 8, w - 16, h - 16, 'rgba(0,0,0,0.18)', 'rgba(201,164,92,0.35)', 9);
  if (title) text(ctx, title, x + w / 2, y + 34, 26, P.parchment, 'center', '700');
}

function closeButton(ctx, state, x, y) {
  addButton(state, 'close-overlay', x, y, 40, 40, '✕', { size: 18 });
  drawButton(ctx, state, state.buttons[state.buttons.length - 1]);
}

function actionButton(ctx, state, id, x, y, w, h, label, opts = {}) {
  addButton(state, id, x, y, w, h, label, opts);
  drawButton(ctx, state, state.buttons[state.buttons.length - 1]);
}

export function drawTitleScreen(ctx, state, t) {
  dim(ctx);
  sheet(ctx, 290, 96, 700, 540, '');
  drawSymbol(ctx, 'moon', 640, 168, 30, P.amber);
  text(ctx, 'THE DROWNED HOURS', 640, 228, 52, P.parchment, 'center', '700');
  text(ctx, 'a clockmaker’s escape room', 640, 268, 20, P.parchmentDim, 'center', '400');
  wrapText(ctx,
    'The tide has sealed you in Elias Vane’s study. Three locks stand between you and the dawn: a keypad safe, a trunk of symbol dials, and a door that wants oil, iron and a silver key. Every clue is already in the room — in plain sight, where he left it.',
    640, 312, 580, 18, P.parchment, 25, 'center');
  actionButton(ctx, state, 'start:casual', 400, 420, 220, 56, 'Casual', { accent: true, size: 21 });
  actionButton(ctx, state, 'start:keeper', 660, 420, 220, 56, 'Keeper', { size: 21 });
  text(ctx, 'sparkles · hint after 0:45 stalled', 510, 496, 14, P.parchmentDim, 'center');
  text(ctx, 'no sparkles · hint after 2:00 stalled', 770, 496, 14, P.parchmentDim, 'center');
  text(ctx, 'Click to inspect · select an item, then click where to use it · J journal · H hint · Tab + Enter keyboard',
    640, 544, 15, P.parchmentDim, 'center');
  if (state.bestTime) text(ctx, `Best escape: ${formatClock(state.bestTime)}`, 640, 580, 16, P.amber, 'center', '700');
  void t;
}

function drawInspect(ctx, state, t) {
  const ov = state.overlay;
  dim(ctx);
  sheet(ctx, 340, 92, 600, 560, ov.title);
  closeButton(ctx, state, 888, 104);
  if (ov.art === 'painting') {
    panel(ctx, 430, 140, 420, 300, '#3a2a1a', P.brass, 4);
    drawPaintingArt(ctx, 444, 154, 392, 272, t);
  } else if (ov.art === 'clock') {
    panel(ctx, 560, 136, 160, 310, '#2c2118', P.brassDark, 8);
    drawClockFace(ctx, 640, 226, 62, 7, 42);
    text(ctx, '7:42', 640, 322, 34, P.amber, 'center', '700');
    line(ctx, 640, 352, 676, 424, P.brass, 4);
    circle(ctx, 680, 438, 22, P.brass, P.brassDark, 2);
  } else if (ov.art === 'window') {
    circle(ctx, 640, 292, 138, '#22383e', P.brass, 8);
    ctx.save();
    ctx.beginPath();
    ctx.arc(640, 292, 130, 0, Math.PI * 2);
    ctx.clip();
    rect(ctx, 510, 162, 260, 260, '#31555a');
    ctx.fillStyle = P.sea;
    ctx.beginPath();
    ctx.moveTo(510, 330);
    for (let x = 0; x <= 260; x += 10) ctx.lineTo(510 + x, 330 + Math.sin(x * 0.06 + t * 1.6) * 8);
    ctx.lineTo(770, 422);
    ctx.lineTo(510, 422);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 30; i++) {
      const rx = 525 + ((i * 53) % 230);
      const ry = 175 + ((i * 37 + t * 90) % 230);
      line(ctx, rx, ry, rx - 4, ry + 18, 'rgba(207,232,226,0.5)', 2);
    }
    ctx.restore();
  } else if (ov.art === 'chart') {
    panel(ctx, 440, 140, 400, 300, P.parchment, P.parchmentDim, 4);
    text(ctx, 'TONIGHT’S TIDE', 640, 182, 26, '#4a3a22', 'center', '700');
    ctx.strokeStyle = '#2e7d86';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = 480 + (i / 40) * 320;
      const py = 340 - Math.sin((i / 40) * Math.PI) * 110;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    line(ctx, 480, 356, 800, 356, '#8a7a55', 2);
    text(ctx, 'peak at midnight', 640, 392, 19, '#7a2e35', 'center', '700');
    drawSymbol(ctx, 'moon', 756, 206, 22, '#4a3a22');
  } else {
    // Handwritten note on parchment
    ctx.save();
    ctx.translate(640, 292);
    ctx.rotate(-0.015);
    panel(ctx, -210, -140, 420, 280, P.parchment, P.parchmentDim, 4);
    for (let i = 0; i < 7; i++) line(ctx, -180, -96 + i * 34, 180 - (i % 3) * 40, -96 + i * 34, 'rgba(122,100,64,0.35)', 2);
    drawSymbol(ctx, 'key', 150, 96, 26, '#8a6d33');
    ctx.restore();
  }
  wrapText(ctx, ov.body, 640, 486, 520, 18, P.parchment, 25, 'center');
}

function drawKeypad(ctx, state) {
  dim(ctx);
  sheet(ctx, 420, 92, 440, 560, 'The safe — keypad lock');
  closeButton(ctx, state, 808, 104);
  panel(ctx, 500, 140, 280, 380, '#33565c', '#16282b', 10);
  const shakeX = performance.now() < state.shakeUntil ? Math.sin(performance.now() * 0.09) * 5 : 0;
  panel(ctx, 536 + shakeX, 164, 208, 56, '#0d1f1a', P.brass, 6);
  text(ctx, state.keypadEntry.padEnd(4, '·').split('').join(' '), 640 + shakeX, 194, 34, '#9fe8b0', 'center', '700', 'Courier New, monospace');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((k, i) => {
    const x = 536 + (i % 3) * 72;
    const y = 240 + Math.floor(i / 3) * 66;
    const id = k === 'C' || k === '⌫' ? 'keypad:clear' : `keypad:${k}`;
    actionButton(ctx, state, id, x, y, 64, 56, k, { size: 24 });
  });
  wrapText(ctx, 'Four digits. The desk note says: the hour the sea stopped, and the year she left. Both are on the walls of this room.',
    640, 556, 380, 17, P.parchmentDim, 23, 'center');
  text(ctx, 'Keyboard digits work too', 640, 622, 14, P.parchmentDim, 'center');
}

function drawDials(ctx, state) {
  const f = state.flags;
  dim(ctx);
  sheet(ctx, 300, 92, 680, 560, 'The trunk — three symbol dials');
  closeButton(ctx, state, 928, 104);
  panel(ctx, 380, 300, 520, 210, '#4a3620', '#17100a', 10);
  for (const bx of [452, 640, 828]) rect(ctx, bx - 13, 292, 26, 218, '#2c2118');
  for (let i = 0; i < 4; i++) line(ctx, 392, 348 + i * 40, 888, 348 + i * 40, 'rgba(0,0,0,0.28)', 2);
  panel(ctx, 612, 300, 56, 44, '#241a12', P.brass, 5);
  circle(ctx, 640, 322, 9, '#0d1c1f', P.brass, 2);
  ctx.beginPath();
  ctx.ellipse(640, 306, 260, 52, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#54402a';
  ctx.fill();
  ctx.strokeStyle = '#17100a';
  ctx.stroke();
  if (f.trunkOpen) {
    glow(ctx, 640, 360, 130, 'rgba(255,214,140,0.8)', 0.4);
    if (!f.silverKeyTaken) {
      drawItemIcon(ctx, 'silverKey', 640, 356, 110);
      actionButton(ctx, state, 'take:silverKey', 540, 404, 200, 48, 'Take silver key', { accent: true, size: 18 });
    } else {
      text(ctx, 'Empty, except for cedar shavings and a smell of storms.', 640, 380, 18, P.parchment, 'center');
    }
  }
  for (let i = 0; i < 3; i++) {
    const cx = 452 + i * 188;
    const cy = 196;
    circle(ctx, cx, cy, 52, '#16282b', P.brass, 4);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
      circle(ctx, cx + Math.cos(a) * 42, cy + Math.sin(a) * 42, 3, 'rgba(201,164,92,0.65)');
    }
    drawSymbol(ctx, DIAL_SYMBOLS[state.dials[i]], cx, cy, 30, f.trunkOpen ? '#9fe8b0' : P.amber);
    text(ctx, DIAL_SYMBOLS[state.dials[i]].toUpperCase(), cx, cy + 72, 16, P.parchment, 'center', '700');
    if (!f.trunkOpen) {
      actionButton(ctx, state, `dial:${i}`, cx - 92, cy - 30, 36, 60, '▲', { size: 18 });
      actionButton(ctx, state, `dialDown:${i}`, cx + 56, cy - 30, 36, 60, '▼', { size: 18 });
    }
  }
  wrapText(ctx, f.trunkOpen
    ? 'Moon, wave, bolt. The trunk remembered what he could not say aloud.'
    : 'Click a dial’s arrows to turn it. Somewhere in this room, the order of three was written down and hidden.',
  640, 548, 560, 17, P.parchmentDim, 23, 'center');
}

function contentsSheet(ctx, state, title, slots, emptyText) {
  dim(ctx);
  sheet(ctx, 340, 92, 600, 560, title);
  closeButton(ctx, state, 888, 104);
  panel(ctx, 420, 170, 440, 280, '#0d1c1f', 'rgba(201,164,92,0.5)', 10);
  const visible = slots.filter((s) => s.show);
  if (!visible.length) {
    text(ctx, emptyText, 640, 310, 19, P.parchmentDim, 'center');
    return;
  }
  visible.forEach((slot, i) => {
    const cx = visible.length === 1 ? 640 : 540 + i * 200;
    glow(ctx, cx, 290, 84, 'rgba(255,214,140,0.75)', 0.32);
    if (slot.item) drawItemIcon(ctx, slot.item, cx, 282, 104);
    if (slot.note) {
      ctx.save();
      ctx.translate(cx, 282);
      ctx.rotate(0.08);
      panel(ctx, -42, -58, 84, 116, P.parchment, P.parchmentDim, 3);
      for (let r = 0; r < 4; r++) line(ctx, -28, -32 + r * 22, 28 - r * 8, -32 + r * 22, '#8a7a55', 2.5);
      ctx.restore();
    }
    text(ctx, slot.caption, cx, 376, 17, P.parchment, 'center', '700');
    actionButton(ctx, state, slot.action, cx - 84, 402, 168, 46, slot.button, { accent: true, size: 16 });
  });
  wrapText(ctx, slots[0].footer || '', 640, 510, 500, 17, P.parchmentDim, 23, 'center');
}

function drawBookshelfZoom(ctx, state) {
  const f = state.flags;
  dim(ctx);
  sheet(ctx, 300, 92, 680, 560, 'The bookshelf');
  closeButton(ctx, state, 928, 104);
  const titles = [
    ['Gear Trains', '#274156'], ['Harbour Law', '#3d5a44'], ['Tides of 1929', '#8c2f39'],
    ['Escapements', '#6b4a2a'], ['Storm Almanac', '#43304f'], ['Letters, Unsent', '#71563a'],
  ];
  titles.forEach(([title, color], i) => {
    const x = 380 + i * 88;
    const isRed = title === 'Tides of 1929';
    const pulled = isRed && f.bookPulled;
    panel(ctx, x, 170 + (pulled ? 26 : 0), 72, 250, color, '#17100a', 4);
    rect(ctx, x + 8, 196 + (pulled ? 26 : 0), 56, 4, 'rgba(201,164,92,0.8)');
    rect(ctx, x + 8, 382 + (pulled ? 26 : 0), 56, 4, 'rgba(201,164,92,0.55)');
    ctx.save();
    ctx.translate(x + 40, 300 + (pulled ? 26 : 0));
    ctx.rotate(Math.PI / 2);
    text(ctx, title, 0, 0, 17, P.parchment, 'center', '700');
    ctx.restore();
    if (isRed && !f.bookPulled) {
      addButton(state, 'pull-book', x, 170, 72, 250, '', { invisible: true });
    }
  });
  if (f.bookPulled && !f.watchTaken) {
    glow(ctx, 640, 478, 70, 'rgba(255,214,140,0.85)', 0.4);
    drawItemIcon(ctx, 'pocketWatch', 560, 478, 72);
    text(ctx, 'Behind the red book: a pocket watch, still ticking.', 690, 462, 17, P.parchment, 'center');
    actionButton(ctx, state, 'take:pocketWatch', 606, 486, 196, 46, 'Take pocket watch', { accent: true, size: 16 });
  } else {
    wrapText(ctx, f.bookPulled
      ? 'The hollow behind “Tides of 1929” is empty now. The other books keep their counsel.'
      : 'Clockmaking, harbour law, storm almanacs — and one red spine, “Tides of 1929”, sitting a finger’s width proud of the rest. Click it.',
    640, 486, 560, 17, P.parchmentDim, 23, 'center');
  }
}

function drawDoorZoom(ctx, state) {
  const f = state.flags;
  dim(ctx);
  sheet(ctx, 280, 92, 720, 560, 'The door — oil, iron, silver');
  closeButton(ctx, state, 948, 104);
  // Door slab on the left, mechanism checklist on the right
  panel(ctx, 330, 150, 220, 420, '#2e4a4e', P.brassDark, 6);
  circle(ctx, 440, 226, 42, '#173a40', P.brass, 5);
  ctx.save();
  ctx.beginPath();
  ctx.arc(440, 226, 38, 0, Math.PI * 2);
  ctx.clip();
  rect(ctx, 402, 230, 76, 36, P.sea);
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const by = 320 + i * 74;
    panel(ctx, 342, by, f.crankTurns > i ? 26 : 58, 20, f.crankTurns > i ? '#5a6a5e' : '#8a9296', '#333d3f', 4);
    text(ctx, f.crankTurns > i ? 'bolt drawn' : 'bolt set', 386, by + 11, 14, P.parchmentDim, 'left');
  }
  circle(ctx, 486, 430, 30, '#16282b', f.doorOiled ? P.brass : '#7a4a2e', 4);
  if (f.crankFitted) {
    ctx.save();
    ctx.translate(486, 430);
    ctx.rotate(f.crankTurns * 1.9);
    line(ctx, 0, 0, 46, 0, '#6b7276', 11);
    line(ctx, 46, 0, 46, 34, '#3c2a1c', 13);
    ctx.restore();
    circle(ctx, 486, 430, 10, P.brass);
  } else {
    rect(ctx, 476, 420, 20, 20, '#060d0e');
  }
  circle(ctx, 486, 512, 18, '#16282b', P.brass, 3);
  if (f.crankTurns >= 3) {
    circle(ctx, 486, 507, 6, '#000');
    poly(ctx, [[481, 510], [491, 510], [489, 524], [483, 524]], '#000');
  }
  const steps = [
    { id: 'door:oil', label: f.doorOiled ? '✓ Mechanism oiled' : '1 · Oil the rusted mechanism', done: f.doorOiled },
    { id: 'door:fitCrank', label: f.crankFitted ? '✓ Crank fitted' : '2 · Fit the iron crank', done: f.crankFitted },
    { id: 'door:turnCrank', label: `3 · Turn the crank (${f.crankTurns}/3)`, done: f.crankTurns >= 3 },
    { id: 'door:key', label: '4 · Turn the silver key', done: f.keyTurned },
  ];
  steps.forEach((step, i) => {
    actionButton(ctx, state, step.id, 596, 168 + i * 84, 356, 64, step.label,
      { accent: !step.done && (i === 0 || steps[i - 1].done), disabled: step.done, size: 19 });
  });
  wrapText(ctx, '“Crank first, key last — never force the iron.” Select each item in your inventory below, then press its step.',
    774, 530, 350, 16, P.parchmentDim, 22, 'center');
}

function drawJournal(ctx, state) {
  dim(ctx);
  sheet(ctx, 300, 92, 680, 560, 'Journal — what the room has told you');
  closeButton(ctx, state, 928, 104);
  if (!state.journal.length) {
    wrapText(ctx, 'Nothing yet. Inspect the painting, the clock, the notes — the room is talkative once you look closely.',
      640, 300, 520, 18, P.parchmentDim, 25, 'center');
    return;
  }
  state.journal.slice(-7).forEach((entry, i) => {
    const y = 158 + i * 68;
    drawSymbol(ctx, 'star', 356, y + 10, 9, P.amber);
    text(ctx, entry.title, 380, y, 18, '#ffe9b0', 'left', '700');
    wrapText(ctx, entry.body, 380, y + 26, 560, 15, P.parchment, 19, 'left');
  });
}

export function drawWinScreen(ctx, state, t) {
  dim(ctx);
  sheet(ctx, 300, 92, 680, 560, '');
  const dawn = ctx.createLinearGradient(0, 120, 0, 420);
  dawn.addColorStop(0, '#d9e6d2');
  dawn.addColorStop(0.6, '#e8d9a8');
  dawn.addColorStop(1, '#7fa8a0');
  panel(ctx, 470, 124, 340, 210, dawn, P.brass, 8);
  circle(ctx, 640, 300, 34, '#fff3cf');
  poly(ctx, [[470, 334], [810, 334], [810, 290], [700, 306], [580, 284], [470, 300]], '#4a7d7a');
  drawSymbol(ctx, 'moon', 520, 176, 18, 'rgba(74,58,34,0.7)');
  text(ctx, 'YOU ESCAPED THE DROWNED HOURS', 640, 376, 30, P.parchment, 'center', '700');
  const stars = starRating(state);
  for (let i = 0; i < 3; i++) {
    drawSymbol(ctx, 'star', 584 + i * 56, 424, 24, i < stars ? P.amber : 'rgba(184,166,124,0.3)');
  }
  text(ctx, `Time ${formatClock(state.elapsed)}   ·   Score ${computeScore(state)}   ·   Hints ${state.hintsUsed}   ·   ${state.difficulty === 'keeper' ? 'Keeper' : 'Casual'}`,
    640, 466, 19, P.parchment, 'center', '700');
  if (state.bestTime) text(ctx, `Best escape: ${formatClock(state.bestTime)}`, 640, 494, 16, P.amber, 'center');
  wrapText(ctx, endingKind(state) === 'kept'
    ? 'Ending — What the tide could not take: you carried out her photograph and his ticking watch. Some hours, it turns out, can be kept.'
    : 'Ending — Grey dawn: the door sighs shut behind you on 7:42, forever. The room keeps what you left in it.',
  640, 532, 560, 17, P.parchmentDim, 23, 'center');
  actionButton(ctx, state, 'play-again', 470, 578, 160, 50, 'Play again', { accent: true, size: 18 });
  actionButton(ctx, state, 'change-difficulty', 650, 578, 190, 50, 'Title screen', { size: 18 });
  void t;
}

export function drawOverlay(ctx, state, t) {
  const ov = state.overlay;
  if (!ov) return;
  const f = state.flags;
  switch (ov.kind) {
    case 'inspect': drawInspect(ctx, state, t); break;
    case 'keypad': drawKeypad(ctx, state); break;
    case 'dials': drawDials(ctx, state); break;
    case 'bookshelf': drawBookshelfZoom(ctx, state); break;
    case 'doorZoom': drawDoorZoom(ctx, state); break;
    case 'journal': drawJournal(ctx, state); break;
    case 'drawer':
      contentsSheet(ctx, state, 'The desk drawer', [
        { item: 'oilCan', show: !f.oilTaken, caption: ITEMS.oilCan.name, button: 'Take oil can', action: 'take:oilCan',
          footer: 'Clock oil, a photograph, and the smell of cedar. He packed this drawer like a lifeboat.' },
        { item: 'photograph', show: !f.photoTaken, caption: ITEMS.photograph.name, button: 'Take photograph', action: 'take:photograph' },
      ], 'Empty, except for cedar shavings.');
      break;
    case 'safeInside':
      contentsSheet(ctx, state, 'Inside the safe', [
        { item: 'crank', show: !f.crankTaken, caption: ITEMS.crank.name, button: 'Take iron crank', action: 'take:crank',
          footer: 'The safe guarded the door’s missing piece. 7429: the hour, and the year.' },
      ], 'Empty. The crank is yours now.');
      break;
    case 'ventInside':
      contentsSheet(ctx, state, 'Behind the vent', [
        { item: 'brassKey', show: !f.brassKeyTaken, caption: ITEMS.brassKey.name, button: 'Take brass key', action: 'take:brassKey',
          footer: 'Taped inside the vent: a key, and a folded note in the clockmaker’s hand.' },
        { note: true, show: !f.ventNoteRead, caption: 'Folded note', button: 'Read the note', action: 'read-vent-note' },
      ], 'Nothing left but dust and screw holes.');
      break;
    default: break;
  }
}
