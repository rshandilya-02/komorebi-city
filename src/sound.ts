import { theme, themes, phrases, connectScore, type Cue } from "./score";
import { radioMix } from "./radio";
import { p, g, state } from "./state";
import { river } from "./layout";
let ctx: AudioContext,
  mix: GainNode,
  ambience: GainNode,
  wind: GainNode,
  water: GainNode,
  pan: StereoPannerNode,
  filter: BiquadFilterNode;
let beat = 0,
  next = 0,
  foot = 0;
let rail: GainNode,
  lastJoint = -1;
export function railSound(t: number) {
  if (!ctx) return;
  const s = state().s;
  rail.gain.setTargetAtTime(
    t < 0 ? 0 : s.master * s.ambient * (0.24 + 0.04 * Math.sin(t * 5)),
    ctx.currentTime,
    0.065,
  );
  const joint = Math.floor(t * 1.55);
  if (t >= 0 && lastJoint !== joint) {
    tone(84, s.effects * 0.08, 0.14);
    tone(67, s.effects * 0.06, 0.12, 0.14);
    if (lastJoint < 21 && joint >= 21) {
      tone(660, s.effects * 0.12, 1);
      tone(495, s.effects * 0.12, 1, 0.33);
    }
  }
  lastJoint = joint;
}
let spoken: string | undefined;
let utterance: SpeechSynthesisUtterance | undefined;
export function announcement(line: string | undefined, paused: boolean) {
  const next = paused ? undefined : line;
  if (next === spoken) return;
  spoken = next;
  const synth = window.speechSynthesis;
  if (!synth) return;
  if (utterance) {
    synth.cancel();
    utterance = undefined;
  }
  const s = state().s;
  if (
    !next ||
    !ctx ||
    ctx.state !== "running" ||
    !s.master ||
    !s.effects ||
    synth.speaking
  )
    return;
  const voice = synth
    .getVoices()
    .find((v) => v.localService && /^en[-_]/i.test(v.lang));
  if (!voice) return;
  const message = new SpeechSynthesisUtterance(next);
  message.voice = voice;
  message.volume = s.master * s.effects;
  message.rate = 1.02;
  message.onend = message.onerror = () => {
    if (utterance === message) utterance = undefined;
  };
  utterance = message;
  synth.speak(message);
}
export function radioContext() {
  unlock();
  return ctx;
}
let score: GainNode, accent: GainNode;
function unlock() {
  if (ctx) {
    void ctx.resume();
    return;
  }
  ctx = new AudioContext();
  mix = ctx.createGain();
  mix.connect(ctx.destination);
  score = ctx.createGain();

  score.connect(mix);
  accent = ctx.createGain();
  accent.connect(mix);
  ambience = ctx.createGain();
  ambience.connect(mix);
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
  src.connect(filter).connect(wind).connect(ambience);
  src.connect(water).connect(pan).connect(ambience);
  const low = ctx.createBiquadFilter();
  low.frequency.value = 325;
  rail = ctx.createGain();
  rail.gain.value = 0;
  src.connect(low).connect(rail).connect(mix);
  src.start();
}
window.addEventListener("pointerdown", unlock);
window.addEventListener("keydown", unlock);
function tone(
  hz: number,
  volume: number,
  time: number,
  delay = 0,
  output: AudioNode = mix,
  wave: OscillatorType = "sine",
) {
  if (!ctx || !volume || !state().s.master) return;
  const o = ctx.createOscillator(),
    a = ctx.createGain(),
    t = ctx.currentTime + delay;
  o.type = wave;
  o.frequency.value = hz;
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(
    volume * (output === score || output === accent ? 1 : state().s.master),
    t + 0.026,
  );
  a.gain.exponentialRampToValueAtTime(0.00001, t + time);
  o.connect(a).connect(output);
  o.start(t);
  o.stop(t + time + 0.03);
}
export function nightChime() {
  if (!ctx) return;
  tone(316, 0.08 * state().s.effects, 0.34, 0, ctx.destination);
  tone(468, 0.035 * state().s.effects, 0.68, 0.15, ctx.destination);
}
export function fx(freq: number) {
  tone(freq, 0.19 * state().s.effects, 0.66);
  tone(freq * 1.49, 0.13 * state().s.effects, 0.87, 0.09);
}
let level = 1,
  ambientLevel = 1;
export function mixScene(value: number, ambient = 1) {
  if (!ctx) return;
  if (ambient !== ambientLevel) {
    ambientLevel = ambient;
    ambience.gain.setTargetAtTime(ambient, ctx.currentTime, 0.045);
  }
  if (level === value) return;
  level = value;
  mix.gain.setTargetAtTime(value, ctx.currentTime, 0.045);
}
const pitch = (n: number) => 261.626 * 2 ** (n / 12);
let current: keyof typeof themes = "meadow",
  step = 0;
let lastScore = -1,
  lastAccent = -1;
let pending: Cue | undefined,
  until = 0,
  priority = -1;
const rank = Object.keys(phrases);
export function listenForMusic(bus: Parameters<typeof connectScore>[0]) {
  return connectScore(
    bus,
    (id) => {
      if (
        !ctx ||
        ctx.state !== "running" ||
        !state().s.master ||
        !state().s.music
      )
        return;
      if (!pending || rank.indexOf(id) > rank.indexOf(pending)) pending = id;
    },
    () => {
      pending = undefined;
      until = next = step = 0;
      priority = -1;
    },
  );
}
function flourish(t: number, radio: boolean) {
  const id = pending;
  pending = undefined;
  if (
    !id ||
    radio ||
    state().menu === "Welcome" ||
    (t < until && rank.indexOf(id) <= priority)
  )
    return;
  priority = rank.indexOf(id);
  const tense = ["mystery", "guardian", "finale"].includes(id);
  const interval = tense ? 0.195 : id === "memory" ? 0.18 : 0.108;
  const notes = phrases[id];
  until = t + interval * notes.length + 0.38;
  notes.forEach((n, i) => {
    const tail = i === notes.length - 1,
      at = i * interval;
    tone(pitch(n), 0.158, tail ? 1.45 : 0.48, at, accent, "triangle");
    tone(pitch(n + 12), 0.042, tail ? 1.2 : 0.31, at, accent);
    if (i === 0 || tail) tone(pitch(n - 12), 0.12, 1.18, at, accent);
  });
}
function playBeat(radio: boolean) {
  if (radio || ctx.currentTime < until) return;
  const notes = themes[current],
    i = step++ % notes.length;
  const danger = current === "keeper",
    brisk = danger || current === "ride";
  const f = pitch(notes[i]);
  tone(f, 0.136, brisk ? 0.44 : 2.6, 0, score, brisk ? "triangle" : "sine");
  tone(f * 2, 0.03, brisk ? 0.18 : 1, 0, score);
  if (i % 4 === 0) tone(f / 2, 0.13, brisk ? 0.79 : 3.7, 0, score);
  if (danger && i % 2 === 0) tone(64, 0.145, 0.15, 0, score);
}
export function sound(
  speed: number,
  night: number,
  story = false,
  keeper = false,
) {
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
  const radio = radioMix(s.master, s.music, story || state().menu === "Talk");
  const mood = theme(g.room, g.ride, night > 0.5, keeper);
  if (mood !== current) {
    step = 0;
    current = mood;
    next = t;
  }
  flourish(t, radio);
  const music = s.master * s.music * (radio ? 0 : 1);
  const backing = music * (t < until ? 0.17 : 1);
  if (backing !== lastScore)
    score.gain.setTargetAtTime((lastScore = backing), t, 0.06);
  if (music !== lastAccent)
    accent.gain.setTargetAtTime((lastAccent = music), t, 0.025);
  if (t > next) {
    playBeat(radio);
    if (beat % 7 === 3 && !g.room && !g.ride)
      for (let i = 0; i < 4; i++)
        tone(
          night > 0.5 ? 3980 : 1560 + i * 147,
          s.ambient * 0.04,
          0.13,
          i * 0.136,
          ambience,
        );
    beat++;
    next =
      t +
      (current === "keeper"
        ? 0.205
        : current === "ride"
          ? 0.32
          : current === "flight"
            ? 0.54
            : beat % 4 === 0
              ? 1.96
              : g.room === "Café"
                ? 0.55
                : 0.79);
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
