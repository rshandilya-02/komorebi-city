import { keys, tapUntil, g, state } from "../state.ts";
export type Activity =
  "CINEMATIC" | "PUZZLE" | "INVESTIGATION" | "GUARDIAN_ENCOUNTER" | "ENDING";
type Restriction = "move" | "interact" | "camera" | "vehicle";
type Layer = {
  dialogue?: boolean;
  activity?: Activity;
  world?: "DREAM_WORLD" | "SHADOW_WORLD";
  block: readonly Restriction[];
};
const layers = new Map<symbol, Layer>();
function clearInput() {
  keys.clear();
  tapUntil.clear();
}
export function restrict(layer: Layer) {
  const token = Symbol();
  clearInput();
  layers.set(token, layer);
  return () => {
    if (layers.delete(token)) clearInput();
  };
}
export function blocked(key: Restriction) {
  if (!layers.size) return false;
  for (const layer of layers.values())
    if (layer.block.includes(key)) return true;
  return false;
}
export function modes() {
  const list = ["EXPLORATION"];
  if (g.ride) list.push("VEHICLE");
  for (const layer of layers.values()) {
    if (layer.world) list.push(layer.world);
    if (layer.activity) list.push(layer.activity);
  }
  const m = state().menu;
  if (m)
    list.push(m === "Talk" ? "DIALOGUE" : m === "Photo" ? "PHOTO" : "PAUSED");
  return list;
}
export function restricted(forSave = false) {
  // Dialogue saves contain only committed choices, never a live menu or lock.
  for (const layer of layers.values())
    if (!forSave || !layer.dialogue) return true;
  return false;
}
export function clearModes() {
  layers.clear();
  clearInput();
}
