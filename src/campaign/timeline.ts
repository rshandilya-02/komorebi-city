import { ids, has, npcs, type Id, type NPC } from "./ids.ts";
type Point = [number, number, number];
type Key = { at: number; ease?: "smooth" | "linear" | "cut" };
type Shot = Key & { from: Point; look: Point };
type Motion = Key & { point: Point; face: number };
type Curve = (Key & { value: number })[];
type Freeze = Partial<
  Record<"environment" | "water" | "clouds" | "npc", boolean>
>;
export type Caption = {
  at: number;
  until: number;
  speaker:
    | NPC
    | "Announcement"
    | "Zephi"
    | "Keeper"
    | "Eira"
    | "327"
    | "Nemu"
    | "Kiro"
    | "System"
    | "Mizu"
    | "Luma"
    | "Recording";
  text: string;
};
export type SceneId =
  Id<"cinematics"> | "preview" | "trainPreview" | "arrivalPreview";
export type Cinematic = {
  id: SceneId;
  duration: number;
  camera: Shot[];
  player?: Motion[];
  pet?: Motion[];
  hour?: Curve;
  light?: Curve;
  ambient?: Curve;
  volume?: Curve;
  fade?: Curve;
  freeze?: ({ at: number } & Freeze)[];
  lines?: Caption[];
  cues?: { at: number; name: string }[];
};
function validate(d: Cinematic) {
  const check = (ok: unknown) => {
    if (!ok) throw Error("Invalid cinematic " + d.id);
  };
  check(
    (d.id === "arrivalPreview" ||
      d.id === "trainPreview" ||
      d.id === "preview" ||
      has(ids.cinematics, d.id)) &&
      Number.isFinite(d.duration) &&
      d.duration > 0,
  );
  function keys(track: Key[], first = true) {
    check(Array.isArray(track) && (!first || track[0]?.at === 0));
    track.forEach(({ at, ease }, i) =>
      check(
        Number.isFinite(at) &&
          at >= 0 &&
          at <= d.duration &&
          (!i || at > track[i - 1].at) &&
          (ease === undefined || ["smooth", "linear", "cut"].includes(ease)),
      ),
    );
  }
  const point = (p: Point) =>
    Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
  keys(d.camera);
  for (const k of d.camera)
    check(
      point(k.from) && point(k.look) && k.from.some((v, i) => v !== k.look[i]),
    );
  for (const track of [d.player, d.pet])
    if (track) {
      keys(track);
      for (const k of track) check(point(k.point) && Number.isFinite(k.face));
    }
  for (const [track, min, max] of [
    [d.hour, 0, 24],
    [d.light, 0, 5],
    [d.fade, -1, 1],
    [d.ambient, 0, 1],
    [d.volume, 0, 1],
  ] as const)
    if (track) {
      keys(track);
      for (const k of track)
        check(Number.isFinite(k.value) && k.value >= min && k.value <= max);
    }
  keys(d.lines ?? [], false);
  keys(d.cues ?? [], false);
  keys(d.freeze ?? [], false);
  for (const k of d.freeze ?? [])
    for (const [name, v] of Object.entries(k))
      if (name !== "at")
        check(
          ["environment", "npc", "water", "clouds"].includes(name) &&
            typeof v === "boolean",
        );
  for (const k of d.cues ?? []) check(k.name.trim());
  d.lines?.forEach((k, i) =>
    check(
      (k.speaker === "Zephi" ||
        k.speaker === "327" ||
        k.speaker === "Keeper" ||
        k.speaker === "Eira" ||
        k.speaker === "Nemu" ||
        k.speaker === "Kiro" ||
        k.speaker === "System" ||
        k.speaker === "Mizu" ||
        k.speaker === "Luma" ||
        k.speaker === "Recording" ||
        k.speaker === "Announcement" ||
        has(npcs, k.speaker)) &&
        k.text.trim() &&
        k.until > k.at &&
        k.until <= (d.lines?.[i + 1]?.at ?? d.duration),
    ),
  );
}
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const vec = (a: Point, b: Point, u: number) =>
  a.map((v, i) => mix(v, b[i], u)) as Point;
export function sample(d: Cinematic, t: number, locked = false) {
  function segment<T extends Key>(track: T[]): [T, T, number] {
    const i = track.findIndex((k) => k.at > t);
    if (i < 0) {
      const last = track[track.length - 1];
      return [last, last, 0];
    }
    const a = track[i - 1],
      b = track[i],
      f = (t - a.at) / (b.at - a.at);
    return [
      a,
      b,
      b.ease === "cut" ? 0 : b.ease === "linear" ? f : f * f * (3 - 2 * f),
    ];
  }
  function motion(track?: Motion[]) {
    if (!track) return;
    const [a, b, u] = segment(track),
      angle = b.face - a.face;
    const speed =
      a === b || b.ease === "cut"
        ? 0
        : Math.hypot(...a.point.map((v, i) => v - b.point[i])) / (b.at - a.at);
    return {
      point: vec(a.point, b.point, u),
      face: a.face + Math.atan2(Math.sin(angle), Math.cos(angle)) * u,
      speed,
    };
  }
  function value(track?: Curve) {
    if (!track) return;
    const [a, b, u] = segment(track);
    return mix(a.value, b.value, u);
  }
  const [a, b, u] = segment(d.camera);
  let shot = d.camera[0];
  if (locked)
    for (const k of d.camera) if (k.at <= t && k.ease === "cut") shot = k;
  let freeze: Freeze = {};
  for (const k of d.freeze ?? []) if (k.at <= t) freeze = k;
  return {
    scene: d.id,
    time: t,
    from: locked ? ([...shot.from] as Point) : vec(a.from, b.from, u),
    look: locked ? ([...shot.look] as Point) : vec(a.look, b.look, u),
    player: motion(d.player),
    pet: motion(d.pet),
    hour: value(d.hour),
    light: value(d.light) ?? 1,
    ambient: value(d.ambient) ?? 1,
    volume: value(d.volume) ?? 1,
    fade: value(d.fade) ?? 0,
    freeze,
    line: d.lines?.find((k) => t >= k.at && t < k.until),
  };
}
// Accumulate only live time so thawing never catches up skipped animation.
export function clocks(start: number) {
  const time = { water: start, clouds: start, npc: start, environment: start };
  return (dt: number, f?: Freeze) => {
    if (!f?.environment) time.environment += dt;
    if (!(f?.water ?? f?.environment)) time.water += dt;
    if (!(f?.clouds ?? f?.environment)) time.clouds += dt;
    if (!f?.npc) time.npc += dt;
    return time;
  };
}
export type Frame = ReturnType<typeof sample>;
export function createDirector(ports: {
  acquire: (id: SceneId) => (() => void) | undefined;
  complete: (id: SceneId, skip: boolean) => void;
  cue?: (id: SceneId, name: string) => void;
  started?: (id: SceneId) => void;
}) {
  const library = new Map<SceneId, Cinematic>();
  let live:
    | {
        d: Cinematic;
        t: number;
        paused: boolean;
        next: number;
        release: () => void;
      }
    | undefined;
  function end(skip?: boolean) {
    if (!live) return false;
    const { d, release } = live;
    live = undefined;
    release();
    if (skip !== undefined) ports.complete(d.id, skip);
    return true;
  }
  function tick(dt: number, locked = false) {
    const run = live;
    if (!run) return;
    try {
      if (!Number.isFinite(dt) || dt < 0)
        throw Error("Invalid cinematic delta");
      if (!run.paused) run.t += dt;
      const cues = run.d.cues ?? [];
      while (cues[run.next]?.at <= run.t) {
        const cue = cues[run.next++];
        ports.cue?.(run.d.id, cue.name);
        if (run !== live) return;
      }
      if (run.t >= run.d.duration) {
        end(false);
        return;
      }
      return sample(run.d, run.t, locked);
    } catch (error) {
      if (live === run) end();
      throw error;
    }
  }
  return {
    register(def: Cinematic) {
      const d = structuredClone(def);
      validate(d);
      if (library.has(d.id)) throw Error("Duplicate cinematic");
      library.set(d.id, d);
      return () => {
        if (library.get(d.id) !== d) return;
        library.delete(d.id);
        if (live?.d === d) end();
      };
    },
    play(id: SceneId) {
      const d = library.get(id);
      if (live || !d) return false;
      const release = ports.acquire(id);
      if (!release) return false;
      live = { d, t: 0, next: 0, paused: false, release };
      try {
        ports.started?.(id);
      } catch (e) {
        end();
        throw e;
      }
      return true;
    },
    tick,
    active: () => !!live,
    paused: () => !!live?.paused,
    toggle() {
      if (live) live.paused = !live.paused;
    },
    skip: () => end(true),
    cancel: () => end(),
  };
}
