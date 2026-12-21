import {
  ducked,
  preferences,
  radioKey,
  stations,
  streamURL,
  type Station,
} from "./stations";

function read() {
  try {
    return preferences(localStorage.getItem(radioKey));
  } catch {
    return preferences(null);
  }
}
type Status = "Paused" | "Tuning" | "Buffering" | "Playing" | "Tap play";
let prefs = read(),
  snapshot = { ...prefs, status: "Paused" as Status, fallback: false };
const listeners = new Set<() => void>();
export const radioState = () => snapshot;
export function subscribeRadio(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function update(status: Status, fallback = false) {
  snapshot = { ...prefs, status, fallback };
  listeners.forEach((fn) => fn());
}
export function radioPrefs(p: Partial<typeof prefs>) {
  prefs = { ...prefs, ...p };
  try {
    localStorage.setItem(radioKey, JSON.stringify(prefs));
  } catch {}
  update(snapshot.status, snapshot.fallback);
}
export const active = () =>
  snapshot.status === "Playing" ||
  snapshot.status === "Buffering" ||
  snapshot.status === "Tuning";
let output: GainNode | undefined, stream: HTMLAudioElement | undefined;
let timer = 0,
  timeout = 0,
  step = 0,
  next = 0,
  master = 0,
  music = 0,
  story = false,
  last = -1;
// The game drives volume, but Web Audio's own clock schedules notes during scene changes.
export function radioMix(m: number, bgm: number, quiet: boolean) {
  master = m;
  music = bgm;
  story = quiet;
  const gain = ducked(m, bgm, prefs.volume, prefs.muted, quiet);
  if (output && last !== gain) {
    last = gain;
    output.gain.setTargetAtTime(
      gain,
      output.context.currentTime,
      gain ? 0.07 : 0.008,
    );
  }
  if (stream) {
    stream.muted = prefs.muted || gain === 0;
    const delta = gain - stream.volume;
    if (delta)
      stream.volume =
        Math.abs(delta) < 0.003 ? gain : stream.volume + delta * 0.24;
  }
  return snapshot.status === "Playing";
}
function playScore(ac: AudioContext, s: Station) {
  const out = (output = ac.createGain());
  out.gain.value = 0;
  out.connect(ac.destination);
  last = -1;
  radioMix(master, music, story);
  const tick = 30 / s.bpm;
  const hz = (i: number) =>
    440 * 2 ** ((s.key + s.scale[i % 7] + 12 * Math.floor(i / 7) - 69) / 12);
  function voice(
    f: number,
    t: number,
    len: number,
    gain: number,
    attack: number,
    type: OscillatorType = "sine",
    slide = 0,
  ) {
    const osc = ac.createOscillator(),
      env = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f * (1 - slide), t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(f, t + 0.11);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(env).connect(out);
    osc.start(t);
    osc.stop(t + len + 0.01);
  }
  next = ac.currentTime + 0.02;
  function schedule() {
    if (next < ac.currentTime) next = ac.currentTime + 0.01;
    while (next < ac.currentTime + 0.24) {
      const t = next,
        bar = Math.floor(step / 8),
        root = s.chords[bar % s.chords.length],
        i = step % 8;
      const lead = s.tune[step % s.tune.length],
        soft = s.voice === "bell",
        strings = s.voice === "guitar";
      if (!i) {
        voice(hz(root) / 2, t, tick * 10, 0.33, 0.08);
        for (const j of [0, 2, 4, 8])
          voice(
            hz(root + j),
            t + j * 0.008,
            tick * 12,
            strings ? 0.044 : 0.094,
            soft ? 0.65 : 0.22,
          );
      }
      if (strings || s.voice === "pluck" || s.voice === "reed") {
        const f = hz(root + [0, 4, 7, 2, 4, 9, 7, 4][i]);
        voice(f, t, 1.25, 0.119, 0.009, "triangle");
        voice(f * 2.002, t, 0.62, 0.034, 0.003);
      }
      if (!soft && !strings && i % 4 === 0)
        voice(62, t, 0.34, 0.2, 0.006, "sine", -0.65);
      if (lead >= 0) {
        const f = hz(lead + (bar % 8 >= 4 && i === 0 ? 2 : 0));
        voice(
          f,
          t,
          soft ? 4.1 : 1.48,
          0.235,
          s.voice === "pad" ? 0.14 : 0.045,
          strings ? "triangle" : "sine",
          s.voice === "reed" ? 0.075 : 0,
        );
        voice(f * 2.003, t, soft ? 2.6 : 0.87, 0.047, 0.04);
        voice(f, t + tick * 1.5, 1.5, 0.053, 0.08);
      }
      next += tick;
      step++;
    }
  }
  schedule();
  timer = window.setInterval(schedule, 95);
}
function stop() {
  clearTimeout(timeout);
  timeout = 0;
  clearInterval(timer);
  if (stream) {
    const old = stream;
    stream = undefined;
    old.onplaying =
      old.onerror =
      old.onended =
      old.onwaiting =
      old.onstalled =
        null;
    old.pause();
    old.removeAttribute("src");
    old.load();
  }
  if (output) {
    const old = output;
    output = undefined;
    old.gain.setTargetAtTime(0, old.context.currentTime, 0.012);
    setTimeout(() => old.disconnect(), 100);
  }
}
export function pauseRadio() {
  stop();
  update("Paused");
}
export function startRadio(ac: AudioContext) {
  stop();
  const station = stations.find((s) => s.id === prefs.id);
  const url = station ? streamURL(station.stream) : prefs.url;
  update("Tuning");
  function local(fallback: boolean) {
    if (ac.state !== "running") {
      update("Tap play");
      return;
    }
    playScore(ac, station ?? stations[4]);
    update("Playing", fallback);
  }
  if (!url) {
    if (ac.state === "running") local(false);
    else {
      const token = snapshot;
      ac.resume().then(
        () => {
          if (snapshot === token) local(false);
        },
        () => {
          if (snapshot === token) update("Tap play");
        },
      );
    }
    return;
  }
  const el = (stream = new Audio());
  el.volume = ducked(master, music, prefs.volume, prefs.muted, story);
  function failed(err?: unknown) {
    if (stream !== el) return;
    stop();
    if (err instanceof DOMException && err.name === "NotAllowedError") {
      update("Tap play");
      return;
    }
    local(true);
  }
  function waiting() {
    if (stream !== el || timeout) return;
    update(el.currentTime ? "Buffering" : "Tuning");
    timeout = window.setTimeout(failed, 10500);
  }
  el.onplaying = () => {
    if (stream === el) {
      clearTimeout(timeout);
      timeout = 0;
      update("Playing");
    }
  };
  el.onwaiting = waiting;
  el.onstalled = () => {
    if (el.readyState < 3) waiting();
  };
  el.onerror = el.onended = () => failed();
  el.src = url;
  waiting();
  el.play().catch(failed);
}
export function tune(id: string, ac: AudioContext, url = prefs.url) {
  const resume = active();
  stop();
  step = 0;
  radioPrefs({ id, url });
  update("Paused");
  if (resume) startRadio(ac);
}
