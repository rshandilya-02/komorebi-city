import { g, defaults, menu, p, state, set, toast } from "./state";
import { guide } from "./campaign/guide";
import { outside, leave, enter } from "./rooms";
import { safe, height, district, port } from "./layout";
import { campaign } from "./campaign/controller";
import { repository, type Journey } from "./campaign/storage";
import { testSlot } from "./campaign/game";
import { clearModes, restricted } from "./campaign/modes";
import type { Position } from "./campaign/model";
import type { checkpoints } from "./campaign/ids";

const db = repository(
  () => localStorage,
  testSlot ? "komorebi.test.v2" : "komorebi.v2",
  !testSlot,
);
let cached: Journey | undefined,
  loaded = false,
  playing = false;
let checkFree = (x: number, z: number) => safe(x, z);
let stopMotion = () => {};
export function bindPlayer(free: typeof checkFree, stop: () => void) {
  checkFree = free;
  stopMotion = stop;
  return () => {
    checkFree = safe;
    stopMotion = () => {};
  };
}
export function read() {
  if (!loaded) {
    cached = db.read();
    loaded = true;
  }
  return cached;
}
function write(data: Journey) {
  if (!db.write(data)) {
    toast("Save unavailable. Check storage or reload this tab.");
    return false;
  }
  cached = structuredClone(data);
  loaded = true;
  return true;
}
export function saveProfile() {
  const a = read();
  if (a) return write({ ...a, s: state().s });
}
export function save() {
  if (
    !playing ||
    ["Welcome", "Photo"].includes(state().menu) ||
    guide.active ||
    restricted(true)
  )
    return false;
  let { x, z } = g.room ? outside : p;
  if (g.ride === "Balloon" || !safe(x, z)) [x, z] = port;
  const savedAt = Date.now();
  const result = write({
    ...(g.room === "Memory Archive" ? { archive: true } : {}),
    ...(g.room === "Home" && campaign.hasStoryFlag("resetSeen")
      ? { bedroom: true }
      : {}),
    version: 2,
    x,
    z,
    yaw: g.yaw,
    face: g.face,
    s: state().s,
    district: district(x, z),
    campaign: { ...campaign.snapshot(), savedAt },
  });
  if (result) campaign.saved(savedAt);
  return result;
}
function place(v: Position) {
  if (!safe(v.x, v.z) || !checkFree(v.x, v.z)) return false;
  if (g.room) leave();
  stopMotion();
  clearModes();
  p.set(v.x, height(v.x, v.z), v.z);
  Object.assign(g, {
    ride: "",
    sit: false,
    land: false,
    vy: 0,
    yaw: v.yaw,
    face: v.face,
    pitch: 0.17,
    way: null,
    timer: 0,
    action: "",
    near: "",
  });
  menu("");
  return true;
}
export function start(fresh = false, story = false) {
  playing = false;
  const a = fresh ? undefined : read();
  const spawn = { x: 0, z: 10, yaw: 0, face: Math.PI };
  if (story)
    Object.assign(spawn, {
      x: 179,
      z: 88,
      yaw: Math.PI / 2,
      face: -Math.PI / 2,
    });
  if (!place(a ?? spawn)) place(spawn);
  set({
    s: a
      ? structuredClone(a.s)
      : { ...state().s, found: [], hour: story ? 18 : 15, weather: "Clear" },
  });
  if (a) campaign.loadCampaign(a.campaign);
  else campaign.resetCampaign();
  if (a?.archive) {
    enter("Memory Archive");
    p.set(1000, 0, 6.6);
    g.yaw = 0;
    g.face = Math.PI;
    g.pitch = 0.39;
  } else if (a?.bedroom) {
    enter("Home");
    p.set(597.55, 0, 1.72);
    g.face = 1.5;
  }
  playing = true;
  if (story) {
    g.face = 0;
    g.yaw = 1.68;
    campaign.startCampaign();
    campaign.bus.emit("CINEMATIC_REQUESTED", "S01");
  }
  save();
}
export function createCheckpoint(id: (typeof checkpoints)[number]) {
  if (
    !playing ||
    state().menu ||
    g.room ||
    g.ride ||
    g.sit ||
    g.vy ||
    restricted() ||
    !checkFree(p.x, p.z)
  )
    return false;
  return campaign.createCheckpoint(id, {
    x: p.x,
    z: p.z,
    yaw: g.yaw,
    face: g.face,
  });
}
export function restoreCheckpoint() {
  if (!playing || state().menu === "Photo" || restricted()) return false;
  return campaign.restoreCheckpoint(place);
}
export function reload() {
  if (!playing || state().menu === "Photo" || restricted()) return false;
  const a = db.read();
  if (!a) return false;
  cached = a;
  loaded = true;
  start();
  return true;
}
export function reset() {
  if (confirm("Erase this journey and its discoveries?")) {
    if (!db.write(null)) {
      toast("Storage unavailable");
      return;
    }
    playing = false;
    cached = undefined;
    loaded = true;
    campaign.resetCampaign();
    set({ s: structuredClone(defaults) });
    menu("Welcome");
  }
}
export function watchProgress() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const arrived = () => {
    save();
  };
  const finish = campaign.bus.on("CINEMATIC_COMPLETED", arrived),
    skip = campaign.bus.on("CINEMATIC_SKIPPED", arrived);
  const off = campaign.subscribe((n, o) => {
    if (
      !playing ||
      (n.progress === o.progress && n.checkpoint === o.checkpoint)
    )
      return;
    clearTimeout(timer);
    timer = setTimeout(save, 120);
  });
  return () => {
    finish();
    skip();
    off();
    clearTimeout(timer);
  };
}
