// Synthesized sound for The Drowned Hours: every click, creak and chime is WebAudio,
// generated in code. No audio files, nothing loaded over the network.

let ctx = null;
let rainNodes = null;

export function ensureAudio(state) {
  if (!state.soundOn || typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.1, delay = 0, type = 'bandpass') {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  click(state) { if (ensureAudio(state)) tone(660, 0.05, 'triangle', 0.06); },
  hoverTick(state) { if (ensureAudio(state)) tone(990, 0.03, 'sine', 0.015); },
  pickup(state) {
    if (!ensureAudio(state)) return;
    tone(523, 0.1, 'triangle', 0.1);
    tone(784, 0.14, 'triangle', 0.1, null, 0.07);
  },
  keypadBeep(state, digit) {
    if (!ensureAudio(state)) return;
    tone(620 + Number(digit || 0) * 40, 0.09, 'square', 0.045);
  },
  dialTick(state) {
    if (!ensureAudio(state)) return;
    noiseBurst(0.04, 2400, 0.12);
    tone(180, 0.05, 'triangle', 0.08);
  },
  denied(state) {
    if (!ensureAudio(state)) return;
    tone(160, 0.18, 'sawtooth', 0.07, 110);
    tone(140, 0.2, 'sawtooth', 0.06, 95, 0.12);
  },
  unlock(state) {
    if (!ensureAudio(state)) return;
    noiseBurst(0.06, 1800, 0.16);
    tone(392, 0.12, 'triangle', 0.12, null, 0.05);
    tone(587, 0.2, 'triangle', 0.12, null, 0.14);
    noiseBurst(0.1, 700, 0.1, 0.2);
  },
  creak(state) {
    if (!ensureAudio(state)) return;
    tone(90, 0.7, 'sawtooth', 0.05, 55);
    tone(135, 0.6, 'sawtooth', 0.03, 80, 0.08);
    noiseBurst(0.5, 420, 0.05, 0.05);
  },
  ratchet(state) {
    if (!ensureAudio(state)) return;
    for (let i = 0; i < 5; i++) noiseBurst(0.035, 1500 + i * 160, 0.13, i * 0.07);
    tone(120, 0.35, 'triangle', 0.09, 70);
  },
  oilSquirt(state) {
    if (!ensureAudio(state)) return;
    noiseBurst(0.28, 3200, 0.07, 0, 'highpass');
    tone(300, 0.2, 'sine', 0.05, 180, 0.1);
  },
  paper(state) {
    if (!ensureAudio(state)) return;
    noiseBurst(0.22, 2600, 0.06, 0, 'highpass');
  },
  thunder(state) {
    if (!ensureAudio(state)) return;
    noiseBurst(1.6, 110, 0.16, 0, 'lowpass');
    tone(48, 1.4, 'sine', 0.12, 34);
  },
  success(state) {
    if (!ensureAudio(state)) return;
    [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, null, i * 0.13));
    tone(1046, 0.9, 'sine', 0.09, null, 0.55);
  },
};

export function startRainAmbience(state) {
  if (!ensureAudio(state) || rainNodes) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.82 + white * 0.18;
    data[i] = last * 0.7;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const g = ctx.createGain();
  g.gain.value = 0.035;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
  rainNodes = { src, g };
}

export function stopRainAmbience() {
  if (!rainNodes) return;
  try { rainNodes.src.stop(); } catch { /* already stopped */ }
  rainNodes = null;
}
