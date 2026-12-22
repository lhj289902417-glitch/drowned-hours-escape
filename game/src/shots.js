// Deterministic screenshot states (?shot=room|keypad|dials|win&freeze=1).
// Each is a real mid-game scene built through the same state the player reaches,
// so the screenshots show the game exactly as it plays.

export function applyShot(state, name) {
  state.screen = 'playing';
  state.difficulty = 'casual';
  state.frozen = true;
  const f = state.flags;
  const journal = [
    { title: 'The stopped clock', body: 'The grandfather clock stopped at 7:42. The pendulum hangs mid-swing, as if time left the room first.' },
    { title: 'The painting', body: 'A lighthouse in a storm, signed in the corner: “E. Vane, ’29”. The painted clock on the tower reads 7:42.' },
    { title: 'Desk note', body: '“I set the safe to the hour the sea stopped, and the year she left. Four digits, so I would never forget either.”' },
    { title: 'Vent note', body: '“She winds the moon first, then the tide, then the storm. The trunk remembers what I cannot say aloud.”' },
  ];

  if (name === 'room' || name === 'keypad' || name === 'dials' || name === 'win') {
    Object.assign(f, {
      rugMoved: true, screwdriverTaken: true, ventOpen: true, brassKeyTaken: true,
      ventNoteRead: true, drawerOpen: true, oilTaken: true, photoTaken: true,
    });
    state.inventory = ['screwdriver', 'brassKey', 'oilCan', 'photograph'];
    state.journal = journal.slice();
    state.elapsed = 372;
    state.lastProgressAt = 372;
  }

  if (name === 'room') {
    state.selected = 'oilCan';
    state.hoverId = 'safe';
    state.mouse = { x: 1041, y: 196 };
    state.message = 'The safe wants four digits. The clock stopped at 7:42, the painting is signed ’29 — the hour, and the year she left.';
  } else if (name === 'keypad') {
    state.elapsed = 438;
    state.lastProgressAt = 438;
    state.keypadEntry = '742';
    state.overlay = { kind: 'keypad' };
    state.message = '7… 4… 2… — one digit left. The year she left, from the corner of the painting.';
  } else if (name === 'dials') {
    Object.assign(f, { safeOpen: true, crankTaken: true });
    state.inventory = ['screwdriver', 'brassKey', 'oilCan', 'photograph', 'crank'];
    state.dials = [1, 3, 2]; // moon, wave, star — one turn from the storm
    state.elapsed = 586;
    state.lastProgressAt = 586;
    state.overlay = { kind: 'dials' };
    state.message = 'Moon, then wave, then the storm. Two dials agree with the vent note; the third still argues.';
  } else if (name === 'win') {
    Object.assign(f, {
      safeOpen: true, crankTaken: true, trunkOpen: true, silverKeyTaken: true,
      bookPulled: true, watchTaken: true, doorOiled: true, crankFitted: true,
      crankTurns: 3, keyTurned: true, escaped: true,
    });
    state.dials = [1, 3, 5];
    state.inventory = ['screwdriver', 'brassKey', 'photograph', 'pocketWatch'];
    state.elapsed = 754;
    state.hintsUsed = 1;
    state.bestTime = 754;
    state.screen = 'won';
    state.message = 'The silver key turns. The door opens onto grey dawn and a falling tide.';
  } else if (name === 'door' || name === 'journal') {
    Object.assign(f, {
      rugMoved: true, screwdriverTaken: true, ventOpen: true, brassKeyTaken: true,
      ventNoteRead: true, drawerOpen: true, oilTaken: true, photoTaken: true,
      safeOpen: true, crankTaken: true, trunkOpen: true, silverKeyTaken: true,
      doorOiled: true, crankFitted: true, crankTurns: 3,
    });
    state.dials = [1, 3, 5];
    state.inventory = ['screwdriver', 'brassKey', 'photograph', 'silverKey'];
    state.selected = 'silverKey';
    state.journal = journal.slice();
    state.elapsed = 701;
    state.lastProgressAt = 701;
    state.overlay = { kind: name === 'door' ? 'doorZoom' : 'journal' };
    state.message = 'Every bolt is drawn. Crank first, key last — it is time for last.';
  }
  return state;
}
