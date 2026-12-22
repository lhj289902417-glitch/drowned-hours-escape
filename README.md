# The Drowned Hours

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/competitions/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/lhj289902417-glitch/drowned-hours-escape/rank.svg)](https://make.fun/competitions/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/lhj289902417-glitch/drowned-hours-escape/reward.svg)](https://make.fun/competitions/best-escape-room-game-20261221-1600)

A point-and-click escape room in a single flooded room, built for the
[make.fun best escape room game competition](https://make.fun/competitions/best-escape-room-game-20261221-1600).

The tide has sealed you in clockmaker Elias Vane's study. Three locks stand
between you and the dawn:

1. **The keypad safe** — four digits, hidden in plain sight: the hour every
   clock in the room stopped, and the year signed in the corner of the painting.
2. **The trunk of three symbol dials** — the order of moon, tide and storm,
   written down and hidden where only a screwdriver can reach.
3. **The door** — oil before iron, crank before key. It rewards reading the
   room, not trying everything.

![The room: keypad safe, symbol-dial trunk, crank-and-key door, stopped clock and inventory](screenshots/01-room.jpg)

## How to play

- **Click** objects to inspect them; zoom views open for the painting, clock,
  notes, bookshelf, keypad, dials and door mechanism.
- **Select an inventory item**, then click where to use it (screwdriver on the
  vent, brass key on the drawer, oil and crank and silver key on the door).
- **Journal (J)** collects every clue you find. **Hint (H)** unlocks only once
  you have truly stalled — 45 seconds on Casual, 2 minutes on Keeper — and
  starts vague before it gets specific.
- **Keyboard:** Tab / arrows cycle the room's hotspots, Enter inspects,
  1–8 select inventory items, digits type on the keypad, Esc closes a view.
- Two difficulties (Casual with sparkles, Keeper without), a timer, score and
  star rating, a best-time record, and a second ending for players who carry
  out both keepsakes.

![Entering the safe code](screenshots/02-keypad.jpg)
![The three symbol dials](screenshots/03-dials.jpg)
![Escaping at dawn](screenshots/04-escape.jpg)

## Running it

Static files, no build step, no network, no external assets — every pixel is
Canvas 2D and every sound is synthesized with WebAudio.

```sh
node serve.ts        # then open http://localhost:8080
```

Screenshot states are deterministic: `?shot=room|keypad|dials|win&freeze=1`
(see `shots.json`).

## Source layout

- `game/src/room-art.js` — the room, painted in code
- `game/src/puzzles.js` — the three chained locks and every interaction
- `game/src/overlays.js` — zoom views, journal, title and escape screens
- `game/src/hud.js` — timer, hint gate, narration and inventory bar
- `game/src/hotspots.js` — clickable regions and hover labels
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized clicks, creaks, ratchets and rain
- `game/src/state.js` — inventory, journal, score and endings
- `game/src/shots.js` — deterministic screenshot scenes

## License

MIT — see `LICENSE`.
