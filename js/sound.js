// Basit yer tutucu sesler (dosya gerekmez). Sonra gerçek ses dosyaları buraya eklenebilir.
let ctx = null;
export function beep(freq = 600, dur = 0.12, type = 'sine', vol = 0.12) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch (e) {}
}
export const SES = {
  sev: () => { beep(900, .1); setTimeout(() => beep(1200, .12), 90); },
  coin: () => beep(1400, .1, 'triangle'),
  buy: () => { beep(500, .1); setTimeout(() => beep(800, .15), 100); },
  tik: () => beep(500, .05, 'square', .05),
  yem: () => beep(300, .08, 'square', .06),
};
