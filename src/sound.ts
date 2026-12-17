import { p, g, state } from "./state";
import { river } from "./layout";
let ctx: AudioContext,
  wind: GainNode,
  water: GainNode,
  pan: StereoPannerNode,
  filter: BiquadFilterNode;
let beat = 0,
  next = 0,
  foot = 0;
function unlock() {
  if (ctx) {
    void ctx.resume();
    return;
  }
  ctx = new AudioContext();
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const a = noise.getChannelData(0);
  for (let j = 0; j < a.length; j++) a[j] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  wind = ctx.createGain();
  water = ctx.createGain();
  wind.gain.value = water.gain.value = 0;
  pan = ctx.createStereoPanner();
  filter = ctx.createBiquadFilter();
  src.connect(filter).connect(wind).connect(ctx.destination);
  src.connect(water).connect(pan).connect(ctx.destination);
  src.start();
}
window.addEventListener("pointerdown", unlock);
window.addEventListener("keydown", unlock);
function tone(hz: number, volume: number, time: number, delay = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(),
    a = ctx.createGain(),
    t = ctx.currentTime + delay;
  o.frequency.value = hz;
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(volume * state().s.master, t + 0.026);
  a.gain.exponentialRampToValueAtTime(0.00001, t + time);
  o.connect(a).connect(ctx.destination);
  o.start(t);
  o.stop(t + time + 0.03);
}
export function fx(freq: number) {
  tone(freq, 0.19 * state().s.effects, 0.66);
  tone(freq * 1.49, 0.13 * state().s.effects, 0.87, 0.09);
}
export function sound(speed: number, night: number) {
  if (!ctx) return;
  const s = state().s,
    t = ctx.currentTime,
    dx = river(p.z) - p.x,
    shore = Math.max(0, p.z - 157) / 37;
  filter.frequency.setTargetAtTime(
    s.weather === "Rain" ? 3800 : s.weather === "Windy" ? 800 : 380,
    t,
    0.4,
  );
  wind.gain.setTargetAtTime(
    s.master *
      s.ambient *
      (g.room ? 0.009 : s.weather === "Rain" ? 0.115 : 0.052),
    t,
    0.4,
  );
  water.gain.setTargetAtTime(
    s.master *
      s.ambient *
      Math.max(
        0,
        1 - Math.abs(dx) / 24,
        shore * (0.65 + Math.sin(t * 0.74) * 0.21),
      ) *
      0.11,
    t,
    0.32,
  );
  pan.pan.value = Math.tanh(dx / 12);
  if (t > next) {
    const f = [
      293.66, 369.99, 440, 554.37, 493.88, 440, 329.63, 246.94, 293.66, 440,
      587.33, 659.25, 554.37, 440, 369.99, 329.63,
    ][beat % 16];
    tone(f, s.music * 0.136, 2.6);
    tone(f * 2, s.music * 0.03, 1);
    if (beat % 4 === 0) tone(f / 2, s.music * 0.13, 3.7);
    if (beat % 7 === 3 && !g.room)
      for (let i = 0; i < 4; i++)
        tone(
          night > 0.5 ? 3980 : 1560 + i * 147,
          s.ambient * 0.04,
          0.13,
          i * 0.136,
        );
    beat++;
    next = t + (beat % 4 === 0 ? 1.96 : g.room === "Café" ? 0.55 : 0.79);
  }
  if (speed > 0.5 && t > foot && g.ride !== "Balloon" && !g.vy) {
    tone(
      g.ride ? 390 : Math.abs(p.x) < 25 ? 126 : 89,
      s.effects * 0.061,
      0.094,
    );
    foot = t + (speed > 5 ? 0.23 : 0.4);
  }
}
