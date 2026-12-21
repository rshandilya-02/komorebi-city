import type { Cinematic } from "./timeline";
export function fountain(hour: number): Cinematic {
  return {
    id: "preview",
    duration: 12,
    camera: [
      { at: 0, from: [-5, 4.6, 13], look: [0, 1.2, 0] },
      { at: 4.6, from: [1, 2.7, 11], look: [2, 1.1, 5] },
      { at: 5, from: [1.1, 1.6, 9.7], look: [3, 1.13, 7], ease: "cut" },
      { at: 9, from: [1.65, 1.5, 9.3], look: [3, 1.18, 7] },
      { at: 9.1, from: [6, 2.8, 12], look: [0, 2, 0], ease: "cut" },
      { at: 12, from: [6, 3.6, 13], look: [0, 3, 0] },
    ],
    player: [
      { at: 0, point: [-2, 0, 8], face: 1.85 },
      { at: 4, point: [1.3, 0, 7.5], face: 1.85 },
    ],
    pet: [
      { at: 0, point: [-3, 0, 8.4], face: 1.8 },
      { at: 4.5, point: [0.7, 0, 8.2], face: 1.9 },
    ],
    lines: [
      {
        at: 5.1,
        until: 9,
        speaker: "npc.mio",
        text: "Listen. Between the splashes, you can hear the whole square breathing.",
      },
    ],
    freeze: [{ at: 7, environment: true, npc: true }],
    hour: [
      { at: 0, value: hour },
      { at: 7, value: hour },
      { at: 10.6, value: 24 },
    ],
    light: [
      { at: 0, value: 1 },
      { at: 7, value: 1 },
      { at: 10.6, value: 0.79 },
    ],
    volume: [
      { at: 0, value: 1 },
      { at: 9, value: 1 },
      { at: 11.8, value: 0 },
    ],
    ambient: [
      { at: 0, value: 1 },
      { at: 6, value: 0.8 },
      { at: 11.8, value: 0 },
    ],
    fade: [
      { at: 0, value: -1 },
      { at: 1.3, value: 0 },
      { at: 10.6, value: 0 },
      { at: 11.8, value: 1 },
    ],
  };
}
