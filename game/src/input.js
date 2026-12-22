// Mouse and keyboard: hotspot clicks answer at once, inventory selection is a
// two-click use system, and the whole room is reachable with Tab + Enter.

import { ITEMS, hintReadyIn, say } from './state.js';
import { clearKeypad, cycleDial, doorAction, interact, pressKeypadDigit, pullRedBook, readVentNote, requestHint, takeFromOverlay } from './puzzles.js';
import { hotspotAt } from './hotspots.js';
import { sfx, startRainAmbience, stopRainAmbience } from './audio.js';

export function attachInput(canvas, state, hooks) {
  const toGame = (event) => {
    const r = canvas.getBoundingClientRect();
    const scale = Math.min(r.width / 1280, r.height / 800);
    const ox = (r.width - 1280 * scale) / 2;
    const oy = (r.height - 800 * scale) / 2;
    return {
      x: (event.clientX - r.left - ox) / scale,
      y: (event.clientY - r.top - oy) / scale,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event);
    state.mouse = p;
    const spot = state.screen === 'playing' && !state.overlay ? hotspotAt(state, p.x, p.y) : null;
    const overButton = state.buttons.some((b) => !b.disabled
      && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    const newHover = spot ? spot.id : null;
    if (newHover && newHover !== state.hoverId) sfx.hoverTick(state);
    state.hoverId = newHover;
    canvas.style.cursor = spot || overButton ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toGame(event);
    state.mouse = p;
    startRainAmbience(state);
    handleClick(state, p.x, p.y, hooks);
  });

  window.addEventListener('keydown', (event) => {
    handleKey(state, event, hooks);
  });
}

export function handleClick(state, x, y, hooks) {
  for (let i = state.buttons.length - 1; i >= 0; i--) {
    const b = state.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.disabled) return;
      dispatchButton(state, b.id, hooks);
      return;
    }
  }
  if (state.screen === 'playing' && !state.overlay) {
    const spot = hotspotAt(state, x, y);
    if (spot) {
      state.focusId = spot.id;
      interact(state, spot.id);
    } else if (state.selected) {
      state.selected = null;
      say(state, 'You put it away. The room waits.');
    }
  }
}

export function dispatchButton(state, id, hooks) {
  if (id.startsWith('start:')) { hooks.start(id.slice(6)); return; }
  if (id === 'play-again') { hooks.start(state.difficulty); return; }
  if (id === 'change-difficulty') { hooks.toTitle(); return; }
  if (id === 'restart') { hooks.start(state.difficulty); return; }
  if (id === 'close-overlay') { state.overlay = null; sfx.click(state); return; }
  if (id === 'sound') {
    state.soundOn = !state.soundOn;
    if (!state.soundOn) stopRainAmbience();
    else { sfx.click(state); startRainAmbience(state); }
    return;
  }
  if (id === 'journal') {
    state.overlay = state.overlay?.kind === 'journal' ? null : { kind: 'journal' };
    sfx.paper(state);
    return;
  }
  if (id === 'hint') {
    const readyIn = hintReadyIn(state);
    if (readyIn > 0) {
      say(state, `No hint yet — the room gives one only once you have truly stalled (${Math.ceil(readyIn)}s more).`);
      sfx.click(state);
    } else {
      requestHint(state);
    }
    return;
  }
  if (id.startsWith('item:')) {
    const itemId = id.slice(5);
    if (state.selected === itemId) {
      state.selected = null;
      say(state, `${ITEMS[itemId].name} put away.`);
    } else {
      state.selected = itemId;
      say(state, `${ITEMS[itemId].name} — ${ITEMS[itemId].blurb} Now click where to use it.`);
      sfx.click(state);
    }
    return;
  }
  if (id.startsWith('keypad:')) {
    const k = id.slice(7);
    if (k === 'clear') clearKeypad(state);
    else pressKeypadDigit(state, k);
    return;
  }
  if (id.startsWith('dialDown:')) { cycleDial(state, Number(id.slice(9)), -1); return; }
  if (id.startsWith('dial:')) { cycleDial(state, Number(id.slice(5)), 1); return; }
  if (id.startsWith('take:')) { takeFromOverlay(state, id.slice(5)); return; }
  if (id === 'read-vent-note') { readVentNote(state); return; }
  if (id === 'pull-book') { pullRedBook(state); return; }
  if (id.startsWith('door:')) { doorAction(state, id.slice(5)); return; }
}

function handleKey(state, event, hooks) {
  const key = event.key;
  if (state.overlay?.kind === 'keypad' && /^[0-9]$/.test(key)) {
    pressKeypadDigit(state, key);
    return;
  }
  if (key === 'Escape') {
    if (state.overlay) state.overlay = null;
    else state.selected = null;
    return;
  }
  if (key === 'Backspace' && state.overlay?.kind === 'keypad') {
    clearKeypad(state);
    return;
  }
  if (state.screen !== 'playing') {
    if (key === 'Enter' && state.screen === 'title') hooks.start(state.difficulty);
    if (key === 'Enter' && state.screen === 'won') hooks.start(state.difficulty);
    return;
  }
  if (key === 'h' || key === 'H') { dispatchButton(state, 'hint', hooks); return; }
  if (key === 'j' || key === 'J') { dispatchButton(state, 'journal', hooks); return; }
  if (/^[1-8]$/.test(key)) {
    const itemId = state.inventory[Number(key) - 1];
    if (itemId) dispatchButton(state, `item:${itemId}`, hooks);
    return;
  }
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowLeft') {
    event.preventDefault();
    if (state.overlay) return;
    const spots = state.hotspots;
    if (!spots.length) return;
    const dir = key === 'ArrowLeft' || event.shiftKey ? -1 : 1;
    const current = spots.findIndex((s) => s.id === state.focusId);
    const next = spots[(current + dir + spots.length) % spots.length];
    state.focusId = next.id;
    state.mouse = { x: next.x + next.w / 2, y: next.y + 10 };
    say(state, next.label);
    return;
  }
  if ((key === 'Enter' || key === ' ') && !state.overlay && state.focusId) {
    event.preventDefault();
    startRainAmbience(state);
    interact(state, state.focusId);
  }
}
