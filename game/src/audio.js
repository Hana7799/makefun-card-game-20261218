// TIDEBINDER sound: tiny WebAudio synth, no assets. Toggle with M or the speaker button.
let ctx = null; export let soundOn = true;
export function toggleSound() { soundOn = !soundOn; return soundOn; }
function tone(freq, dur = 0.12, type = 'sine', vol = 0.12, when = 0) {
  if (!soundOn) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur);
  } catch (e) { /* silent seas */ }
}
export const sfx = {
  play: () => { tone(520, .1, 'triangle'); tone(780, .14, 'triangle', .1, .06); },
  flood: () => { tone(392, .16, 'sine'); tone(587, .2, 'sine', .12, .08); tone(880, .26, 'sine', .1, .16); },
  hit: () => tone(140, .18, 'sawtooth', .14),
  block: () => tone(300, .1, 'square', .07),
  heal: () => { tone(659, .14); tone(988, .2, 'sine', .1, .09); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'triangle', .13, i * .13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, .34, 'sine', .12, i * .16)),
  click: () => tone(700, .05, 'triangle', .06),
};
