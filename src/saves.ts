import { g, defaults, menu, p, state, set, toast } from "./state";
import { outside, leave } from "./rooms";
import { safe, height, district, port } from "./layout";
const key = "komorebi.v1";
export function read() {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "null");
    if (
      !a ||
      a.version !== 1 ||
      !Number.isFinite(a.yaw) ||
      !Number.isFinite(a.face) ||
      !Number.isFinite(a.x) ||
      !Number.isFinite(a.z) ||
      !safe(a.x, a.z)
    )
      return;
    for (const [k, v] of Object.entries(defaults)) {
      const u = a.s[k];
      if (
        typeof u !== typeof v ||
        (typeof v === "number" && !Number.isFinite(u))
      )
        return;
    }
    const s = a.s;
    if (
      !Array.isArray(s.found) ||
      s.found.some((v: unknown) => typeof v !== "string") ||
      s.speed < 0.25 ||
      s.speed > 8 ||
      s.sensitivity < 0.3 ||
      s.sensitivity > 2 ||
      !["Low", "Medium", "High"].includes(s.quality) ||
      s.hour < 0 ||
      s.hour >= 24 ||
      s.zoom < 2 ||
      s.zoom > 15 ||
      ["music", "ambient", "effects", "master"].some(
        (k) => s[k] < 0 || s[k] > 1,
      )
    )
      return;
    return a;
  } catch {
    return;
  }
}
export function save() {
  if (state().menu === "Welcome" || state().menu === "Photo") return;
  let { x, z } = g.room ? outside : p;
  if (g.ride === "Balloon" || !safe(x, z)) [x, z] = port;
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        version: 1,
        x,
        z,
        yaw: g.yaw,
        face: g.face,
        s: state().s,
        district: district(x, z),
      }),
    );
    return true;
  } catch {
    toast("Storage unavailable");
    return false;
  }
}
export function start(fresh = false) {
  const a = fresh ? null : read();
  if (g.room) leave();
  const x = a?.x ?? 0,
    z = a?.z ?? 10;
  p.set(x, height(x, z), z);
  Object.assign(g, {
    ride: "",
    sit: false,
    land: false,
    vy: 0,
    yaw: a?.yaw ?? 0,
    face: a?.face ?? Math.PI,
    pitch: 0.17,
    way: null,
    timer: 0,
  });
  set({ s: a?.s ?? { ...state().s, found: [], hour: 15, weather: "Clear" } });
  menu("");
  save();
}
export function reset() {
  if (confirm("Erase this journey and its discoveries?")) {
    localStorage.removeItem(key);
    set({ s: { ...defaults } });
    menu("Welcome");
  }
}
