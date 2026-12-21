import type { Cinematic } from "./timeline.ts";
export const opening: Cinematic = {
  id: "S01",
  duration: 32,
  camera: [
    { at: 0, from: [17, 4, 19], look: [0, 2, 0] },
    { at: 5, from: [12, 2, 15], look: [0, 1, 0] },
    { at: 5.1, ease: "cut", from: [2.55, 1.62, 1.22], look: [0, 1, -0.91] },
    { at: 10, from: [1.78, 1.26, 0.38], look: [0, 1, -0.95] },
    { at: 10.1, ease: "cut", from: [1.62, 1.14, -0.35], look: [0, 1, -1] },
    { at: 13, from: [1.8, 1.24, -0.48], look: [0, 1.05, -1] },
    { at: 13.1, ease: "cut", from: [0.75, 1.08, 0.42], look: [0.72, 1.45, -5] },
    { at: 25, from: [0.77, 1.06, -1.45], look: [0.72, 1.44, -5] },
    { at: 27, from: [0.77, 1.06, -1.5], look: [0.72, 1.44, -5] },
    { at: 27.1, ease: "cut", from: [19, 2.4, 12], look: [4, 1, 0] },
    { at: 32, from: [13, 1.8, 9], look: [5, 1, 0] },
  ],
  lines: [
    {
      at: 14,
      until: 17,
      speaker: "Announcement",
      text: "We will shortly arrive at Komorebi.",
    },
    {
      at: 17,
      until: 20.7,
      speaker: "Announcement",
      text: "Passengers are reminded to take all their belongings...",
    },
    {
      at: 21,
      until: 24,
      speaker: "Announcement",
      text: "...including their memories.",
    },
  ],
  fade: [
    { at: 0, value: -1 },
    { at: 1.3, value: 0 },
    { at: 30.4, value: 0 },
    { at: 31.85, value: -1 },
  ],
  ambient: [{ at: 0, value: 0 }],
  volume: [
    { at: 0, value: 0 },
    { at: 2, value: 1 },
    { at: 30, value: 1 },
    { at: 32, value: 0 },
  ],
};
