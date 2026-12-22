// The three chained locks of The Drowned Hours and every hotspot interaction.
// Chain: screwdriver -> vent -> brass key -> drawer (oil) ; clock 7:42 + painting '29
// -> keypad safe (crank) ; vent note order moon/wave/bolt -> dial trunk (silver key) ;
// oil + crank + silver key -> the door. The final lock rewards reading, not brute force.

import { addItem, addJournal, hasItem, markProgress, removeItem, say } from './state.js';
import { sfx } from './audio.js';

export const SAFE_CODE = '7429'; // the hour the sea stopped (7:42) and the year she left ('29)
export const DIAL_SYMBOLS = ['sun', 'moon', 'star', 'wave', 'key', 'bolt'];
export const DIAL_SOLUTION = [1, 3, 5]; // moon, wave, bolt

const WRONG_USE = {
  screwdriver: 'The screwdriver finds nothing to turn there.',
  brassKey: 'The brass key does not fit that.',
  oilCan: 'Oil there would only make a mess.',
  photograph: 'You hold the photograph up. Nothing changes, except you.',
  crank: 'The crank needs a socket made for it.',
  silverKey: 'The silver key turns nothing there.',
  pocketWatch: 'The pocket watch ticks on, indifferent.',
};

function wrongUse(state) {
  sfx.denied(state);
  say(state, WRONG_USE[state.selected] || 'That does nothing here.');
  state.selected = null;
}

function needSelected(state, itemId, prompt) {
  if (state.selected === itemId) return true;
  if (state.selected) { wrongUse(state); return false; }
  say(state, prompt);
  sfx.click(state);
  return false;
}

export function interact(state, id) {
  const f = state.flags;
  switch (id) {
    case 'window':
      sfx.click(state);
      state.overlay = { kind: 'inspect', art: 'window', title: 'The porthole',
        body: 'Rain needling the glass, and below it the harbour has climbed the steps. The water outside is higher than the floor in here. Whatever you do, do it before the room learns to swim.' };
      return;
    case 'rug':
      if (!f.rugMoved) {
        f.rugMoved = true;
        sfx.creak(state);
        say(state, 'You drag the oxblood rug aside. One floorboard sits proud of the rest — and something glints in the gap.');
        markProgress(state);
      } else if (!f.screwdriverTaken) {
        f.screwdriverTaken = true;
        addItem(state, 'screwdriver');
        sfx.pickup(state);
        say(state, 'Taken: flat screwdriver, hidden under the floorboard. The clockmaker hid his tools like secrets.');
      } else {
        sfx.click(state);
        say(state, 'Dust, a dead moth, and the outline where the screwdriver lay.');
      }
      return;
    case 'vent':
      if (!f.ventOpen) {
        if (!hasItem(state, 'screwdriver')) {
          sfx.click(state);
          say(state, 'A slatted vent, four slotted screws. Something paper-thin is tucked behind the slats. You need a flat screwdriver.');
          return;
        }
        if (!needSelected(state, 'screwdriver', 'The vent screws are slotted. Select the screwdriver, then use it here.')) return;
        f.ventOpen = true;
        state.selected = null;
        sfx.ratchet(state);
        say(state, 'Four screws, one held breath. The vent cover swings open on a hinge of rust.');
        markProgress(state);
      }
      state.overlay = { kind: 'ventInside' };
      return;
    case 'bookshelf':
      sfx.paper(state);
      state.overlay = { kind: 'bookshelf' };
      return;
    case 'painting':
      sfx.click(state);
      addJournal(state, 'The painting', 'A lighthouse in a storm, signed in the corner: “E. Vane, ’29”. The painted clock on the tower reads 7:42.');
      state.overlay = { kind: 'inspect', art: 'painting', title: '“The Hour the Sea Stopped”',
        body: 'A lighthouse, a wave standing still, and on the tower a clock frozen at 7:42. Signed in the corner, in a hand you almost recognise: E. Vane, ’29.' };
      return;
    case 'clock':
      sfx.click(state);
      addJournal(state, 'The stopped clock', 'The grandfather clock stopped at 7:42. The pendulum hangs mid-swing, as if time left the room first.');
      state.overlay = { kind: 'inspect', art: 'clock', title: 'The grandfather clock',
        body: 'Stopped at 7:42 — the same hour as the painting. The pendulum hangs mid-swing. Every other clock in the room agrees: 7:42, 7:42, 7:42.' };
      return;
    case 'deskNote':
      sfx.paper(state);
      addJournal(state, 'Desk note', '“I set the safe to the hour the sea stopped, and the year she left. Four digits, so I would never forget either.”');
      state.overlay = { kind: 'inspect', art: 'note', title: 'A note in the clockmaker’s hand',
        body: '“I set the safe to the hour the sea stopped, and the year she left. Four digits, so I would never forget either. Forgive the locks. The tide forgives nothing.”' };
      return;
    case 'lamp':
      sfx.click(state);
      say(state, 'The oil lamp gutters, steadies. In its light the room looks almost kind. Almost.');
      return;
    case 'drawer':
      if (!f.drawerOpen) {
        if (!hasItem(state, 'brassKey')) {
          sfx.denied(state);
          say(state, 'The desk drawer is locked. A small brass keyhole, polished bright by thumbs.');
          return;
        }
        if (!needSelected(state, 'brassKey', 'The drawer wants its brass key. Select it, then use it here.')) return;
        f.drawerOpen = true;
        state.selected = null;
        sfx.unlock(state);
        say(state, 'The brass key turns like it remembers you. The drawer sighs open.');
        markProgress(state);
      }
      state.overlay = { kind: 'drawer' };
      return;
    case 'safe':
      sfx.click(state);
      if (f.safeOpen) state.overlay = { kind: 'safeInside' };
      else {
        state.keypadEntry = '';
        state.overlay = { kind: 'keypad' };
      }
      return;
    case 'trunk':
      sfx.click(state);
      state.overlay = { kind: 'dials' };
      return;
    case 'door':
      sfx.click(state);
      state.overlay = { kind: 'doorZoom' };
      return;
    case 'tideChart':
      sfx.paper(state);
      addJournal(state, 'Tide chart', 'Tonight’s tide peaks at midnight. A pencilled arrow: “crank first, key last — never force the iron.”');
      state.overlay = { kind: 'inspect', art: 'chart', title: 'The tide chart',
        body: 'Tonight’s tide peaks at midnight, higher than the step, higher than the sill. Pencilled in the margin: “crank first, key last — never force the iron.”' };
      return;
    default:
      sfx.click(state);
  }
}

export function pressKeypadDigit(state, digit) {
  if (state.flags.safeOpen || state.keypadEntry.length >= 4) return;
  state.keypadEntry += digit;
  sfx.keypadBeep(state, digit);
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === SAFE_CODE) {
      state.flags.safeOpen = true;
      sfx.unlock(state);
      say(state, '7-4-2-9. The hour, and the year. The safe door swings open on oiled hinges — he kept this one loved.');
      addJournal(state, 'The safe', 'Code 7429: the stopped hour and the year she left. Inside: an iron crank.');
      markProgress(state);
      state.overlay = { kind: 'safeInside' };
    } else {
      state.wrongCodes += 1;
      state.keypadEntry = '';
      state.shakeUntil = performance.now() + 350;
      sfx.denied(state);
      say(state, 'A flat buzz. The keypad clears itself. The clockmaker’s note and the room itself hold the four digits.');
    }
  }
}

export function clearKeypad(state) {
  state.keypadEntry = '';
  sfx.click(state);
}

export function cycleDial(state, index, dir = 1) {
  if (state.flags.trunkOpen) return;
  const n = DIAL_SYMBOLS.length;
  state.dials[index] = (state.dials[index] + dir + n) % n;
  sfx.dialTick(state);
  if (state.dials.every((d, i) => d === DIAL_SOLUTION[i])) {
    state.flags.trunkOpen = true;
    sfx.unlock(state);
    say(state, 'Moon, then wave, then storm. Three bolts draw back like a held breath let go. The trunk is open.');
    addJournal(state, 'The trunk', 'Moon, wave, bolt — the order from the vent note. Inside: the silver door key.');
    markProgress(state);
  }
}

export function takeFromOverlay(state, itemId) {
  const f = state.flags;
  const flagByItem = {
    brassKey: 'brassKeyTaken', oilCan: 'oilTaken', photograph: 'photoTaken',
    crank: 'crankTaken', silverKey: 'silverKeyTaken', pocketWatch: 'watchTaken',
  };
  const flag = flagByItem[itemId];
  if (flag && f[flag]) return;
  if (flag) f[flag] = true;
  addItem(state, itemId);
  sfx.pickup(state);
  const lines = {
    brassKey: 'Taken: brass key, taped inside the vent beside a folded note.',
    oilCan: 'Taken: oil can, still half full of clock oil.',
    photograph: 'Taken: the photograph. She is laughing at whoever held the camera. You put her somewhere safe.',
    crank: 'Taken: iron crank. Heavy enough to argue with the tide.',
    silverKey: 'Taken: silver key. Long teeth, cold as harbour water.',
    pocketWatch: 'Taken: pocket watch, ticking steadily behind the red book. The only honest clock here.',
  };
  say(state, lines[itemId] || 'Taken.');
}

export function readVentNote(state) {
  state.flags.ventNoteRead = true;
  sfx.paper(state);
  addJournal(state, 'Vent note', '“She winds the moon first, then the tide, then the storm. The trunk remembers what I cannot say aloud.”');
  state.overlay = { kind: 'inspect', art: 'note', title: 'The note behind the vent',
    body: '“She winds the moon first, then the tide, then the storm. The trunk remembers what I cannot say aloud. If you are reading this, the water has already decided.”' };
}

export function pullRedBook(state) {
  if (state.flags.bookPulled) return;
  state.flags.bookPulled = true;
  sfx.creak(state);
  say(state, 'The red book — “Tides of 1929” — tips forward on a hidden hinge. Behind it, something ticks.');
  markProgress(state);
}

export function doorAction(state, action) {
  const f = state.flags;
  if (action === 'oil') {
    if (f.doorOiled) { say(state, 'The mechanism gleams. No more oil needed.'); return; }
    if (!hasItem(state, 'oilCan')) { sfx.denied(state); say(state, 'The crank socket is furred with rust. It wants oil before iron.'); return; }
    if (!needSelected(state, 'oilCan', 'Select the oil can, then oil the rusted mechanism.')) return;
    f.doorOiled = true;
    state.selected = null;
    removeItem(state, 'oilCan');
    sfx.oilSquirt(state);
    say(state, 'Clock oil runs into the rust like a rumour. The iron darkens, loosens, remembers moving.');
    markProgress(state);
    return;
  }
  if (action === 'fitCrank') {
    if (f.crankFitted) { say(state, 'The crank sits square in its socket.'); return; }
    if (!hasItem(state, 'crank')) { sfx.denied(state); say(state, 'An empty square socket. Somewhere in this room is a crank that fits it.'); return; }
    if (!needSelected(state, 'crank', 'Select the iron crank, then fit it to the socket.')) return;
    if (!f.doorOiled) {
      sfx.denied(state);
      state.shakeUntil = performance.now() + 350;
      say(state, 'The crank seats — then grinds against rust and will not turn. “Never force the iron.” Oil first.');
      return;
    }
    f.crankFitted = true;
    state.selected = null;
    removeItem(state, 'crank');
    sfx.unlock(state);
    say(state, 'The crank slides home with a sound like a knuckle cracking. Now turn it.');
    markProgress(state);
    return;
  }
  if (action === 'turnCrank') {
    if (!f.crankFitted) { sfx.denied(state); say(state, 'Nothing to turn yet. The socket waits for its crank.'); return; }
    if (f.crankTurns >= 3) { say(state, 'The bolts are fully drawn. Only the key remains.'); return; }
    f.crankTurns += 1;
    sfx.ratchet(state);
    const lines = [
      'One turn. Somewhere inside the door, a bolt shoulders aside.',
      'Two turns. The door groans; harbour air needles through the seam.',
      'Three turns. Every bolt is drawn. The door hangs on its key alone.',
    ];
    say(state, lines[f.crankTurns - 1]);
    markProgress(state);
    return;
  }
  if (action === 'key') {
    if (f.crankTurns < 3) {
      sfx.denied(state);
      say(state, '“Crank first, key last.” The keyhole is shuttered until the bolts are drawn.');
      return;
    }
    if (!hasItem(state, 'silverKey')) { sfx.denied(state); say(state, 'The keyhole is open now, and empty. The silver key must be somewhere in this room.'); return; }
    if (!needSelected(state, 'silverKey', 'Select the silver key, then turn it in the door.')) return;
    f.keyTurned = true;
    f.escaped = true;
    state.selected = null;
    removeItem(state, 'silverKey');
    sfx.unlock(state);
    sfx.creak(state);
    say(state, 'The silver key turns. The door opens onto grey dawn and a falling tide.');
    markProgress(state);
    state.overlay = null;
    state.screen = 'won';
  }
}

// Ordered objectives: the hint system always points at the next unsolved link in the chain.
export function nextObjective(state) {
  const f = state.flags;
  if (!f.rugMoved) return ['Something in this room is hidden underfoot.', 'Drag the oxblood rug aside and look at the floorboards.'];
  if (!f.screwdriverTaken) return ['The glint under the floorboard is a tool.', 'Take the flat screwdriver from under the loose floorboard.'];
  if (!f.ventOpen) return ['A tool wants screws. Where are the screws?', 'Select the screwdriver and use it on the slatted vent on the left wall.'];
  if (!f.brassKeyTaken || !f.ventNoteRead) return ['The vent hid more than dust.', 'Take the brass key from the vent and read the folded note beside it.'];
  if (!f.drawerOpen) return ['A small brass key, a small brass keyhole.', 'Select the brass key and unlock the desk drawer.'];
  if (!f.oilTaken) return ['The drawer holds something for rusted iron.', 'Take the oil can from the desk drawer.'];
  if (!f.safeOpen) return ['Four digits: an hour and a year, both on the walls.', 'The clock stopped at 7:42 and the painting is signed ’29 — the safe code is 7429.'];
  if (!f.crankTaken) return ['The safe kept the door’s missing piece.', 'Take the iron crank from the safe.'];
  if (!f.trunkOpen) return ['The vent note named an order of three.', 'Set the trunk dials to moon, wave, bolt — in that order.'];
  if (!f.silverKeyTaken) return ['The trunk is open. Take what it guarded.', 'Take the silver key from the trunk.'];
  if (!f.doorOiled) return ['Rust before iron, always.', 'Select the oil can and oil the door mechanism.'];
  if (!f.crankFitted) return ['The socket is ready for its crank.', 'Select the iron crank and fit it into the door socket.'];
  if (f.crankTurns < 3) return ['Turn, and listen to the bolts.', 'Click the fitted crank three times to draw every bolt.'];
  return ['Crank first, key last. It is time for last.', 'Select the silver key and turn it in the door.'];
}

export function requestHint(state) {
  const [vague, specific] = nextObjective(state);
  state.hintsUsed += 1;
  state.hintTier += 1;
  sfx.paper(state);
  say(state, state.hintTier >= 2 ? `Hint: ${specific}` : `Hint: ${vague}`);
  // A hint restarts the stall timer, so the next one must also be earned by waiting.
  state.lastProgressAt = state.elapsed - Math.floor(hintWaitFor(state) / 2);
}

function hintWaitFor(state) {
  return state.difficulty === 'keeper' ? 120 : 45;
}
