// All sound is synthesized with the Web Audio API: a handful of envelopes and frequencies,
// no samples, no files. Mute toggles a gain node so every blip stays silent together.
let ctx = null;
let master = null;
let muted = false;

export function initSound() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
  } catch (err) {
    ctx = null;
  }
  return ctx;
}

export function setMuted(flag) {
  muted = flag;
  if (master) master.gain.value = muted ? 0 : 0.18;
}

export function isMuted() {
  return muted;
}

function beep({ freq = 440, dur = 0.08, type = 'square', slide = 0, gain = 0.6, delay = 0 }) {
  if (!ctx || muted) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + dur);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(g).connect(master);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export const SFX = {
  plant() { beep({ freq: 330, dur: 0.07, type: 'triangle', slide: 120, gain: 0.45 }); },
  water() { beep({ freq: 660, dur: 0.05, type: 'sine', slide: -180, gain: 0.35 }); beep({ freq: 440, dur: 0.04, type: 'sine', slide: -120, gain: 0.25, delay: 0.06 }); },
  harvest() { beep({ freq: 520, dur: 0.06, type: 'triangle', slide: 240, gain: 0.5 }); beep({ freq: 780, dur: 0.08, type: 'triangle', slide: 120, gain: 0.4, delay: 0.07 }); },
  sell() { beep({ freq: 440, dur: 0.05, type: 'square', slide: 0, gain: 0.35 }); beep({ freq: 660, dur: 0.05, type: 'square', slide: 0, gain: 0.35, delay: 0.06 }); beep({ freq: 880, dur: 0.09, type: 'square', slide: 0, gain: 0.4, delay: 0.12 }); },
  buy() { beep({ freq: 700, dur: 0.06, type: 'square', slide: -80, gain: 0.35 }); },
  pest() { beep({ freq: 220, dur: 0.05, type: 'sawtooth', slide: -60, gain: 0.3 }); },
  dayEnd() { beep({ freq: 392, dur: 0.12, type: 'sine', slide: -40, gain: 0.35 }); beep({ freq: 330, dur: 0.14, type: 'sine', slide: -30, gain: 0.3, delay: 0.13 }); },
  moon() { beep({ freq: 262, dur: 0.18, type: 'sine', slide: 0, gain: 0.35 }); beep({ freq: 330, dur: 0.18, type: 'sine', slide: 0, gain: 0.3, delay: 0.18 }); beep({ freq: 392, dur: 0.22, type: 'sine', slide: 0, gain: 0.28, delay: 0.36 }); },
  rot() { beep({ freq: 160, dur: 0.12, type: 'sawtooth', slide: -40, gain: 0.35 }); },
  click() { beep({ freq: 500, dur: 0.04, type: 'square', slide: 0, gain: 0.2 }); },
  start() { beep({ freq: 440, dur: 0.06, type: 'triangle', slide: 120, gain: 0.4 }); beep({ freq: 550, dur: 0.06, type: 'triangle', slide: 120, gain: 0.4, delay: 0.07 }); beep({ freq: 660, dur: 0.1, type: 'triangle', slide: 120, gain: 0.45, delay: 0.14 }); },
};
