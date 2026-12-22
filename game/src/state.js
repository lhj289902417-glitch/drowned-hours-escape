// Game state for The Drowned Hours: inventory, journal, lock progress, timer, score.
// One plain object, mutated only through the helpers here and in puzzles.js.

export const ITEMS = {
  screwdriver: { name: 'Flat screwdriver', blurb: 'Worn flat blade. Fits slotted screws.' },
  brassKey: { name: 'Brass key', blurb: 'Small, warm from the vent. A drawer key, surely.' },
  oilCan: { name: 'Oil can', blurb: 'Clock oil. One good squirt frees rusted iron.' },
  photograph: { name: 'Photograph', blurb: 'A woman laughing by the harbour, 1929. Take her with you?' },
  crank: { name: 'Iron crank', blurb: 'Heavy crank handle, square socket.' },
  silverKey: { name: 'Silver key', blurb: 'Long-toothed. The door key, at last.' },
  pocketWatch: { name: 'Pocket watch', blurb: 'Still ticking. The only clock here that never stopped.' },
};

export function freshState(difficulty = 'casual') {
  return {
    screen: 'title', // title | playing | won
    difficulty,
    startedAt: 0,
    elapsed: 0,
    frozen: false,
    inventory: [],
    selected: null,
    journal: [],
    message: 'The tide has sealed the door. The clockmaker left in a hurry — or not at all.',
    overlay: null, // { kind: 'keypad' | 'dials' | 'journal' | 'inspect', ... }
    hoverId: null,
    focusId: null,
    mouse: { x: -100, y: -100 },
    buttons: [],
    hotspots: [],
    shake: 0,
    shakeUntil: 0,
    toast: null,
    hintsUsed: 0,
    hintTier: 0,
    wrongCodes: 0,
    lastProgressAt: 0,
    soundOn: true,
    flags: {
      rugMoved: false,
      screwdriverTaken: false,
      ventOpen: false,
      brassKeyTaken: false,
      ventNoteRead: false,
      drawerOpen: false,
      oilTaken: false,
      photoTaken: false,
      safeOpen: false,
      crankTaken: false,
      chartRead: false,
      trunkOpen: false,
      silverKeyTaken: false,
      bookPulled: false,
      watchTaken: false,
      doorOiled: false,
      crankFitted: false,
      crankTurns: 0,
      keyTurned: false,
      escaped: false,
    },
    keypadEntry: '',
    dials: [0, 4, 2], // sun, key, star — every dial must turn; solution is moon, wave, bolt
    bestTime: readBestTime(),
  };
}

function readBestTime() {
  try {
    const v = Number(localStorage.getItem('drowned-hours-best'));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

export function saveBestTime(seconds) {
  try {
    const prev = readBestTime();
    if (!prev || seconds < prev) localStorage.setItem('drowned-hours-best', String(Math.round(seconds)));
    return readBestTime();
  } catch {
    return null;
  }
}

export function say(state, message) {
  state.message = message;
  const el = typeof document !== 'undefined' ? document.getElementById('status') : null;
  if (el) el.textContent = message;
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  state.selected = id;
  markProgress(state);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

export function addJournal(state, title, body) {
  if (state.journal.some((j) => j.title === title)) return;
  state.journal.push({ title, body });
  state.toast = { text: `Journal updated: ${title}`, until: performance.now() + 2600 };
}

export function markProgress(state) {
  state.lastProgressAt = state.elapsed;
  state.hintTier = 0;
}

export function hintWaitSeconds(state) {
  return state.difficulty === 'keeper' ? 120 : 45;
}

export function hintReadyIn(state) {
  return Math.max(0, hintWaitSeconds(state) - (state.elapsed - state.lastProgressAt));
}

export function computeScore(state) {
  const timeBonus = Math.max(0, 900 - Math.floor(state.elapsed));
  const score = 1000 + timeBonus - state.hintsUsed * 75 - state.wrongCodes * 10;
  return Math.max(100, score);
}

export function starRating(state) {
  const score = computeScore(state);
  if (score >= 1500) return 3;
  if (score >= 1050) return 2;
  return 1;
}

export function endingKind(state) {
  return hasItem(state, 'photograph') && hasItem(state, 'pocketWatch') ? 'kept' : 'plain';
}
