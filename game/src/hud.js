// Heads-up display: title bar, timer, hint gate, message line, inventory bar.
// Buttons register themselves into state.buttons each frame (immediate-mode UI).

import { PALETTE as P, formatClock, panel, rect, text, wrapText } from './draw-helpers.js';
import { ITEMS, hintReadyIn } from './state.js';
import { drawItemIcon } from './room-art.js';

export function addButton(state, id, x, y, w, h, label, opts = {}) {
  state.buttons.push({ id, x, y, w, h, label, ...opts });
}

export function drawButton(ctx, state, btn) {
  const hovered = state.mouse.x >= btn.x && state.mouse.x <= btn.x + btn.w
    && state.mouse.y >= btn.y && state.mouse.y <= btn.y + btn.h;
  const disabled = btn.disabled;
  panel(ctx, btn.x, btn.y, btn.w, btn.h,
    disabled ? 'rgba(30,44,46,0.85)' : hovered ? '#3d6a6e' : '#26484c',
    btn.accent ? P.amber : 'rgba(201,164,92,0.65)', 7);
  text(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, btn.size || 16,
    disabled ? '#7d8f8c' : P.parchment, 'center', '700');
  return hovered;
}

export function drawTopBar(ctx, state, t) {
  rect(ctx, 0, 0, 1280, 56, '#0d1f22');
  rect(ctx, 0, 54, 1280, 2, P.brassDark);
  text(ctx, 'THE DROWNED HOURS', 22, 29, 24, P.parchment, 'left', '700');
  text(ctx, 'a clockmaker’s escape room', 300, 31, 15, P.parchmentDim, 'left', '400');
  // Locks progress, readable at a glance
  const f = state.flags;
  const locks = [
    ['KEYPAD', f.safeOpen],
    ['DIALS', f.trunkOpen],
    ['DOOR', f.escaped],
  ];
  locks.forEach(([name, open], i) => {
    const x = 560 + i * 104;
    panel(ctx, x, 12, 94, 32, open ? 'rgba(70,120,80,0.5)' : 'rgba(30,44,46,0.9)', open ? '#9fe8b0' : 'rgba(201,164,92,0.5)', 6);
    text(ctx, `${open ? '✓' : '✦'} ${name}`, x + 47, 29, 14, open ? '#c9f2d2' : P.parchmentDim, 'center', '700');
  });
  text(ctx, `${formatClock(state.elapsed)}`, 900, 29, 21, P.amber, 'center', '700', 'Courier New, monospace');
  const readyIn = hintReadyIn(state);
  const hintLabel = state.screen !== 'playing' ? 'Hint' : readyIn > 0 ? `Hint ${formatClock(readyIn)}` : 'Hint ready';
  addButton(state, 'hint', 962, 10, 104, 36, hintLabel, { disabled: readyIn > 0 || state.screen !== 'playing', accent: readyIn <= 0 && state.screen === 'playing', size: 15 });
  addButton(state, 'journal', 1076, 10, 88, 36, `Journal ${state.journal.length ? `(${state.journal.length})` : ''}`, { size: 15 });
  addButton(state, 'sound', 1174, 10, 44, 36, state.soundOn ? '♪' : '—', { size: 18 });
  addButton(state, 'restart', 1226, 10, 44, 36, '↺', { size: 18 });
  for (const btn of state.buttons.slice(-4)) drawButton(ctx, state, btn);
  void t;
}

export function drawMessageAndInventory(ctx, state) {
  rect(ctx, 0, 692, 1280, 108, '#0d1f22');
  rect(ctx, 0, 692, 1280, 2, P.brassDark);
  // Narration line
  wrapText(ctx, state.message, 22, 714, 1236, 18, P.parchment, 22, 'left', '400');
  // Inventory slots
  const slots = 8;
  const slotW = 118;
  const startX = 22;
  const y = 736;
  text(ctx, 'INVENTORY', startX, y - 2, 12, P.parchmentDim, 'left', '700');
  for (let i = 0; i < slots; i++) {
    const x = startX + i * (slotW + 8);
    const itemId = state.inventory[i];
    const selected = itemId && state.selected === itemId;
    panel(ctx, x, y + 6, slotW, 50,
      selected ? 'rgba(255,184,92,0.22)' : 'rgba(30,44,46,0.9)',
      selected ? P.amber : 'rgba(201,164,92,0.4)', 7);
    if (itemId) {
      drawItemIcon(ctx, itemId, x + 26, y + 31, 40);
      wrapText(ctx, ITEMS[itemId].name, x + 50, y + 24, 64, 13, selected ? '#ffe9b0' : P.parchment, 15, 'left', '700');
      addButton(state, `item:${itemId}`, x, y + 6, slotW, 50, '', { invisible: true });
    } else {
      text(ctx, '·', x + slotW / 2, y + 32, 20, 'rgba(184,166,124,0.35)', 'center');
    }
  }
  const sel = state.selected ? ITEMS[state.selected] : null;
  text(ctx, sel ? `Selected: ${sel.name} — click where to use it` : 'Click objects to inspect · select an item, then click where to use it',
    1258, y - 2, 13, sel ? P.amber : P.parchmentDim, 'right', sel ? '700' : '400');
}

export function drawHoverLabel(ctx, state) {
  const spot = state.hotspots.find((s) => s.id === (state.hoverId || state.focusId));
  if (!spot || state.overlay || state.screen !== 'playing') return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,217,138,0.9)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
  ctx.restore();
  const label = spot.label;
  ctx.font = '700 16px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const lx = Math.min(1272 - w, Math.max(8, state.mouse.x + 16));
  const ly = Math.max(64, state.mouse.y - 40);
  panel(ctx, lx, ly, w, 30, 'rgba(13,31,34,0.94)', P.brass, 6);
  text(ctx, label, lx + w / 2, ly + 16, 16, '#ffe9b0', 'center', '700');
}

export function drawToast(ctx, state) {
  if (!state.toast || performance.now() > state.toast.until) return;
  ctx.font = '700 16px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 36;
  panel(ctx, 640 - w / 2, 66, w, 34, 'rgba(13,31,34,0.94)', P.amber, 8);
  text(ctx, state.toast.text, 640, 84, 16, '#ffe9b0', 'center', '700');
}
