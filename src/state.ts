import { create } from "zustand";
import { Vector3 } from "three";
export const defaults = {
  name: "Ren",
  style: "Bob",
  gender: "Girl",
  hair: "#583932",
  skin: "#ffcd99",
  coat: "#ef704a",
  bag: "#a96a39",
  pet: "Orange cat",
  buddy: "Mochi",
  hour: 15,
  weather: "Clear",
  auto: true,
  speed: 1,
  random: false,
  master: 0.5,
  music: 0.34,
  ambient: 0.45,
  effects: 0.6,
  quality: "Medium",
  invert: false,
  sensitivity: 1,
  zoom: 6.7,
  mini: false,
  stats: false,
  found: [] as string[],
};
export type Profile = typeof defaults;
export const p = new Vector3(0, 0, 10),
  keys = new Set<string>();
export const arrows: Record<string, string> = {
  ArrowRight: "KeyD",
  ArrowLeft: "KeyA",
  ArrowUp: "KeyW",
  ArrowDown: "KeyS",
};
export const tapUntil = new Map<string, number>();
const alias = Object.fromEntries(
  Object.entries(arrows).map(([arrow, key]) => [key, arrow]),
);
export function pressed(code: string) {
  return keys.has(code) || keys.has(alias[code]);
}
export const g = {
  yaw: 0,
  pitch: 0.17,
  face: Math.PI,
  vy: 0,
  ride: "",
  room: "",
  sit: false,
  action: "",
  timer: 0,
  near: "",
  pet: () => false as boolean,
  message: "",
  until: 0,
  t: 0,
  way: null as null | number[],
  pose: "Idle",
  serviceClock: "",
  railArrived: false,
  railStart: false,
  railPet: null as null | number,
  petPose: "Idle",
  fov: 50,
  land: false,
  lights: true,
  stats: "",
};
export const useGame = create(() => ({
  s: { ...defaults },
  menu: "Welcome",
  speaker: "",
  line: "",
  hide: false,
  ready: false,
}));
export const state = useGame.getState,
  set = useGame.setState;
export function edit(v: Partial<Profile>) {
  set({ s: { ...state().s, ...v } });
}
export function menu(menu: string) {
  keys.clear();
  tapUntil.clear();
  set({ menu, hide: false });
}
export function toast(message: string) {
  g.message = message;
  g.until = g.t + 3;
}
export function talk(speaker: string, line: string) {
  set({ speaker, line });
  menu("Talk");
}
