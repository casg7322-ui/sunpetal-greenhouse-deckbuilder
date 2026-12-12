// Tiny WebAudio synth: every sound is an oscillator envelope, no assets.
let ctx = null, muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch { /* audio is decoration */ }
}
export const sfx = {
  play: () => tone(660, 0.12, 'triangle', 0.1, 220),
  hit: () => tone(180, 0.16, 'square', 0.08, -90),
  block: () => tone(320, 0.14, 'sine', 0.12, -60),
  hurt: () => tone(140, 0.25, 'sawtooth', 0.09, -60),
  coin: () => { tone(990, 0.1, 'square', 0.06); setTimeout(() => tone(1320, 0.14, 'square', 0.06), 70); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.12), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.11), i * 160)),
  turn: () => tone(440, 0.1, 'sine', 0.07, 110),
};
