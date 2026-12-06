// audio.js — synthesized sound effects for the Sunrise Bakery.
// One job: every sound is built with WebAudio oscillators, so the game
// ships no audio files and makes no network request. The context is
// created lazily on the first pointer interaction (browser autoplay rule).

let ctx = null;
let master = null;
let muted = false;

/** Create (or return) the shared AudioContext + master gain. */
export function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Toggle mute; returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() { return muted; }

/** Play one short oscillator note. */
function note(freq, { at = 0, dur = 0.12, type = 'sine', vol = 0.25, slideTo = null } = {}) {
  const ac = audioContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A soft noise puff (flour, footsteps) via a filtered noise buffer. */
function puff({ at = 0, dur = 0.18, vol = 0.12, freq = 900 } = {}) {
  const ac = audioContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

/** Named effects the game triggers. */
export const sfx = {
  /** Picking an item up: a warm two-note pluck. */
  pickup() { note(523.25, { dur: 0.1, type: 'triangle', vol: 0.22 }); note(784, { at: 0.07, dur: 0.14, type: 'triangle', vol: 0.2 }); },
  /** Dialogue blip: a soft tick per line. */
  talk() { note(660, { dur: 0.05, type: 'sine', vol: 0.12 }); note(880, { at: 0.05, dur: 0.06, type: 'sine', vol: 0.1 }); },
  /** Unlocking the pantry: a wooden clunk + click. */
  unlock() { note(180, { dur: 0.09, type: 'square', vol: 0.14 }); note(320, { at: 0.09, dur: 0.08, type: 'triangle', vol: 0.18 }); },
  /** Dough comes together: a soft thump. */
  dough() { puff({ dur: 0.22, vol: 0.16, freq: 500 }); note(220, { at: 0.05, dur: 0.16, type: 'sine', vol: 0.18, slideTo: 330 }); },
  /** Oven door: a low thunk, then the bell ding when done. */
  oven() { note(140, { dur: 0.12, type: 'square', vol: 0.12 }); puff({ at: 0.05, dur: 0.2, vol: 0.1, freq: 700 }); },
  /** The oven bell: bright ding-ding. */
  ding() { note(1174.66, { dur: 0.5, type: 'sine', vol: 0.22 }); note(1567.98, { at: 0.12, dur: 0.6, type: 'sine', vol: 0.16 }); },
  /** Footstep: a quiet puff. */
  step() { puff({ dur: 0.07, vol: 0.05, freq: 600 }); },
  /** The 7 o'clock bell: three deep tolls. */
  bell() { for (let i = 0; i < 3; i++) note(196, { at: i * 0.55, dur: 0.9, type: 'sine', vol: 0.3, slideTo: 185 }); },
  /** Win fanfare: a rising arpeggio. */
  fanfare() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, { at: i * 0.11, dur: 0.3, type: 'triangle', vol: 0.2 })); },
  /** A wrong use: a dull buzz. */
  nope() { note(160, { dur: 0.14, type: 'sawtooth', vol: 0.07, slideTo: 120 }); },
};
