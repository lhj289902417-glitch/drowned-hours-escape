// Clickable regions of the room, with labels for hover and keyboard focus.
// Sparkle marks the next links in the chain on Casual; Keeper mode gets none.

export function roomHotspots(state) {
  const f = state.flags;
  const spots = [
    { id: 'window', label: 'Porthole — the tide', x: 26, y: 110, w: 172, h: 186 },
    { id: 'vent', label: f.ventOpen ? 'Open vent' : 'Slatted vent', x: 46, y: 312, w: 158, h: 148, sparkle: !f.ventOpen && state.inventory.includes('screwdriver') },
    { id: 'bookshelf', label: 'Bookshelf', x: 228, y: 104, w: 172, h: 430 },
    { id: 'painting', label: 'Painting — “The Hour the Sea Stopped”', x: 420, y: 100, w: 230, h: 204, sparkle: !f.safeOpen },
    { id: 'clock', label: 'Grandfather clock — stopped at 7:42', x: 662, y: 90, w: 94, h: 464, sparkle: !f.safeOpen },
    { id: 'door', label: 'The door — crank and key', x: 786, y: 92, w: 182, h: 482, sparkle: f.silverKeyTaken && !f.escaped },
    { id: 'safe', label: f.safeOpen ? 'Open safe' : 'Safe — 4-digit keypad', x: 970, y: 146, w: 150, h: 196, sparkle: !f.safeOpen && f.oilTaken },
    { id: 'tideChart', label: 'Tide chart', x: 1126, y: 104, w: 128, h: 188 },
    { id: 'deskNote', label: 'Note on the desk', x: 532, y: 478, w: 120, h: 48, sparkle: !f.safeOpen },
    { id: 'lamp', label: 'Oil lamp', x: 404, y: 424, w: 76, h: 84 },
    { id: 'drawer', label: f.drawerOpen ? 'Open desk drawer' : 'Locked desk drawer', x: 552, y: 522, w: 152, h: 118, sparkle: !f.drawerOpen && state.inventory.includes('brassKey') },
    { id: 'trunk', label: f.trunkOpen ? 'Open trunk — 3 symbol dials' : 'Trunk — 3 symbol dials', x: 908, y: 488, w: 232, h: 172, sparkle: !f.trunkOpen && f.crankTaken },
    { id: 'rug', label: f.rugMoved ? (f.screwdriverTaken ? 'Loose floorboard' : 'Under the floorboard') : 'Oxblood rug', x: f.rugMoved ? 690 : 400, y: 612, w: 180, h: 80, sparkle: !f.screwdriverTaken },
  ];
  return spots;
}

export function hotspotAt(state, x, y) {
  // Later entries win, so small hotspots listed last sit above big furniture.
  const spots = state.hotspots;
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}
