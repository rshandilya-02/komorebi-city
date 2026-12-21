import type { eventBus } from "./campaign/events.ts";
export const themes = {
  meadow: [2, 6, 9, 13, 11, 9, 4, -1, 2, 9, 14, 16, 13, 9, 6, 4],
  moon: [-1, 6, 9, 11, 13, 6, 4, 2, -3, 4, 9, 11, 6, 4, 1, -1],
  ride: [2, 9, 14, 9, 6, 9, 16, 14, 11, 14, 18, 14, 9, 13, 16, 9],
  flight: [2, 9, 16, 18, 21, 18, 16, 9, 4, 11, 18, 21, 23, 21, 18, 11],
  depths: [-10, -3, 2, 5, 4, -3, 2, -3, -9, -2, 3, 7, 5, 3, -2, -9],
  keeper: [-10, -10, -3, 2, -10, 3, 2, -3, -12, -12, -5, 0, -9, -2, 3, 6],
};
export function theme(
  room: string,
  ride: string,
  dark: boolean,
  keeper: boolean,
) {
  if (room === "Heart of Resonance") return keeper ? "keeper" : "depths";
  if (ride === "Balloon") return "flight";
  if (ride === "Bike") return "ride";
  if (
    [
      "Last Train",
      "Forgotten District",
      "Memory Archive",
      "Underground Shelter",
    ].includes(room)
  )
    return "depths";
  return dark ? "moon" : "meadow";
}
// Original phrases in semitones above middle C. The strongest event in a
// single transition wins, so a chapter fanfare can replace its puzzle chime.
export const phrases = {
  find: [9, 16, 18, 25],
  memory: [6, 13, 18, 16, 21],
  puzzle: [2, 9, 14, 18, 21],
  clear: [2, 6, 9, 14, 13, 16, 21, 26],
  mystery: [-10, -3, 3, 2, -5],
  guardian: [-10, -3, 2, 5, 9, 15, 14],
  gift: [2, 9, 14, 18, 16, 21, 26, 30],
  finale: [-22, -10, -9, -3, 2, 3, -10],
  dawn: [2, 9, 13, 16, 18, 21, 25, 26],
};
export type Cue = keyof typeof phrases;
export function connectScore(
  bus: ReturnType<typeof eventBus>,
  cue: (v: Cue) => void,
  reset: () => void,
) {
  const off = [
    bus.on("LANDMARK_DISCOVERED", () => cue("find")),
    bus.on("SECRET_DISCOVERED", () => cue("find")),
    bus.on("MEMORY_RECOVERED", () => cue("memory")),
    bus.on("NEW_MEMORY_CREATED", () => cue("memory")),
    bus.on("QUEST_COMPLETED", () => cue("clear")),
    bus.on("PUZZLE_SOLVED", () => cue("puzzle")),
    bus.on("SUPERNATURAL_EVENT_TRIGGERED", () => cue("mystery")),
    bus.on("GUARDIAN_ENCOUNTERED", () => cue("guardian")),
    bus.on("ABILITY_UNLOCKED", () => cue("gift")),
    bus.on("CINEMATIC_STARTED", (id) => {
      if (id === "S12") cue("finale");
      else if (id === "S02" || id === "S11") cue("mystery");
      else if (id === "endD") cue("dawn");
    }),
    bus.on("CAMPAIGN_RESET", reset),
    bus.on("CAMPAIGN_LOADED", reset),
  ];
  return () => {
    off.forEach((fn) => fn());
    reset();
  };
}
