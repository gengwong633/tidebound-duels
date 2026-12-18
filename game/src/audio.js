// WebAudio synth SFX: card slaps, tide surges, win/loss stingers. No assets.
// The context is created on the first user gesture; M mutes everything.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.12, delay = 0, lowpass = 900 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, { type: 'triangle', gain: 0.08 }); },
  select() { tone(880, 0.09, { type: 'triangle', gain: 0.09, slide: 220 }); },
  slap() { noiseBurst(0.12, { gain: 0.2, lowpass: 1400 }); tone(150, 0.14, { type: 'sine', gain: 0.18, slide: -70 }); },
  draw() { noiseBurst(0.16, { gain: 0.07, lowpass: 2400 }); },
  squall() { noiseBurst(0.4, { gain: 0.14, lowpass: 700 }); tone(320, 0.35, { type: 'sawtooth', gain: 0.05, slide: -180 }); },
  surge() { tone(392, 0.3, { type: 'sine', gain: 0.13, slide: 392 }); noiseBurst(0.35, { gain: 0.08, lowpass: 1100 }); },
  damage(big) {
    tone(big ? 90 : 120, 0.4, { type: 'sine', gain: 0.26, slide: -50 });
    noiseBurst(0.3, { gain: 0.16, lowpass: 600 });
  },
  heal() { tone(523, 0.25, { type: 'triangle', gain: 0.11 }); tone(784, 0.35, { type: 'triangle', gain: 0.11, delay: 0.12 }); },
  denied() { tone(180, 0.16, { type: 'square', gain: 0.06 }); },
  turn() { tone(440, 0.14, { type: 'triangle', gain: 0.1 }); tone(587, 0.18, { type: 'triangle', gain: 0.1, delay: 0.1 }); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, { type: 'triangle', gain: 0.15, delay: i * 0.16 }));
    noiseBurst(0.8, { gain: 0.06, lowpass: 1800, delay: 0.3 });
  },
  loss() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, { type: 'sine', gain: 0.15, delay: i * 0.2 }));
  },
};
