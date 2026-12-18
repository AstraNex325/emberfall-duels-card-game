// Procedural WebAudio sound effects. Oscillators only, no audio files, works offline.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }
function audioContext() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, start, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const ac = audioContext(); if (!ac || muted) return;
  const osc = ac.createOscillator(); const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination); osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function noiseBurst(start, dur, gain = 0.08) {
  const ac = audioContext(); if (!ac || muted) return;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  const amp = ac.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(ac.currentTime + start);
}
export const sfx = {
  draw() { tone(520, 0, 0.09, 'triangle', 0.06, 760); },
  play() { tone(330, 0, 0.12, 'triangle', 0.1, 495); noiseBurst(0, 0.08, 0.04); },
  select() { tone(660, 0, 0.06, 'sine', 0.05); },
  attack() { noiseBurst(0, 0.16, 0.12); tone(180, 0, 0.16, 'sawtooth', 0.07, 70); },
  hurt() { tone(220, 0, 0.18, 'square', 0.07, 110); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.16, 'sine', 0.07)); },
  freeze() { tone(1200, 0, 0.25, 'sine', 0.06, 500); },
  burn() { noiseBurst(0, 0.3, 0.09); tone(140, 0, 0.3, 'sawtooth', 0.05, 60); },
  shield() { tone(880, 0, 0.14, 'triangle', 0.08, 660); },
  turn() { tone(440, 0, 0.1, 'triangle', 0.07); tone(587, 0.09, 0.12, 'triangle', 0.07); },
  error() { tone(160, 0, 0.14, 'square', 0.06, 120); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.32, 'triangle', 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.1)); },
};
