// The Drowned Hours — boot, main loop, letterboxed rendering, lightning, win bookkeeping.
// A complete point-and-click escape room: three chained locks in one flooded study.

import { H, W, rect } from './draw-helpers.js';
import { freshState, saveBestTime, say } from './state.js';
import { roomHotspots } from './hotspots.js';
import { drawRoom } from './room-art.js';
import { drawHoverLabel, drawMessageAndInventory, drawToast, drawTopBar } from './hud.js';
import { drawOverlay, drawTitleScreen, drawWinScreen } from './overlays.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const frozen = params.get('freeze') === '1';

let state = freshState('casual');
if (shotName) {
  applyShot(state, shotName);
  state.frozen = frozen || state.frozen;
}

const hooks = {
  start(difficulty) {
    const soundOn = state.soundOn;
    state = freshState(difficulty);
    state.soundOn = soundOn;
    state.screen = 'playing';
    state.startedAt = performance.now();
    say(state, 'The tide has sealed the door. Three locks: a keypad safe, a trunk of dials, and the door itself. Look closely — everything you need is in plain sight.');
    sfx.click(state);
  },
  toTitle() {
    const soundOn = state.soundOn;
    const difficulty = state.difficulty;
    state = freshState(difficulty);
    state.soundOn = soundOn;
  },
};

// Input holds a reference to the state object; keep it pointed at the live one.
const liveState = new Proxy({}, {
  get: (_, prop) => state[prop],
  set: (_, prop, value) => { state[prop] = value; return true; },
});
attachInput(canvas, liveState, hooks);

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let lastNow = performance.now();
let lightningAt = 18 + Math.random() * 30;
let lightningUntil = 0;
let winRecorded = false;

function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  const t = state.frozen ? 12.4 : now / 1000;

  if (!state.frozen && state.screen === 'playing') {
    state.elapsed += dt;
    if (t > lightningAt) {
      lightningUntil = t + 0.16;
      lightningAt = t + 26 + Math.random() * 34;
      sfx.thunder(state);
    }
  }
  if (state.screen === 'won' && !winRecorded && !shotName) {
    winRecorded = true;
    state.bestTime = saveBestTime(state.elapsed);
    sfx.success(state);
  }
  if (state.screen !== 'won') winRecorded = false;

  state.buttons = [];
  state.hotspots = roomHotspots(state);

  const scale = Math.min(canvas.width / W, canvas.height / H);
  const ox = (canvas.width - W * scale) / 2;
  const oy = (canvas.height - H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  rect(ctx, 0, 0, canvas.width, canvas.height, '#0a1214');
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  if (!state.frozen && now < state.shakeUntil) {
    ctx.translate(Math.sin(now * 0.09) * 3, 0);
  }
  drawRoom(ctx, state, t);
  if (state.screen === 'title') drawTitleScreen(ctx, state, t);
  else if (state.screen === 'won') drawWinScreen(ctx, state, t);
  else drawOverlay(ctx, state, t);
  drawTopBar(ctx, state, t);
  drawMessageAndInventory(ctx, state);
  drawHoverLabel(ctx, state);
  drawToast(ctx, state);
  if (!state.frozen && t < lightningUntil) {
    rect(ctx, 0, 56, W, 636, 'rgba(220,232,255,0.20)');
  }
  ctx.restore();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
