import type { Campaign } from "./controller.ts";
import type { createDialogue } from "./dialogue.ts";
import type { Progress } from "./model.ts";
import type { Cinematic, Caption } from "./timeline.ts";
import { opening } from "./opening.ts";
export const heart = "Heart of Resonance";
export const rooms = [
  "Hall of Forgotten Names",
  "Drowned Archive",
  "Sky Cathedral",
  "Broken Eternity",
  "Garden of Dreams",
  "Corridor of Shadows",
  heart,
  "The Forgotten World",
  "The Breaking Current",
  "The Last Shadow",
  "A Shared Tomorrow",
  "The final decision",
];
export const locks = ["P29", "P30", "P31", "P32", "P33", "P34", "P35"] as const;
export const seals = ["realSpan", "stillSpan", "freeVoices"] as const;
export const titles = [
  "Forever September",
  "The Last Sunset",
  "The World Beyond",
  "A Tomorrow of Our Own",
];
export const memories = [
  ["SQ01", "Create · Finish Kai’s song at the south bridge", "kaisSong"],
  [
    "SQ04",
    "Witness · Frame the sunrise with Yuna at East Station",
    "dawnTogether",
  ],
  ["SQ08", "Create · Trace your pet’s shadow east of the basin", "petJoy"],
  ["SQ06", "Tend · Water the forgotten garden west of the basin", "waterWish"],
  ["SQ10", "Create · Bake a loaf for two outside the bakery", null],
  ["SQ02", "Witness · Read the guardians’ letter north of the basin", null],
] as const;
const finalSteps = [3, 3, 3, 2, 3, 3, 3, 1, 3, 2, 3, 0];
export const bridgeOpen = (n: number, step: number) => step >= finalSteps[n];
// Authored landings are isolated until their return path becomes solid.
export function canStand(n: number, step: number, x: number, z: number) {
  if (
    !Number.isFinite(x + z) ||
    n < 0 ||
    n >= rooms.length ||
    Math.abs(x) > 5.65 ||
    Math.abs(z) > 11.5
  )
    return false;
  if (n === 11 || z >= 0 || z <= -6) return true;
  if (n === 5 && step === 2)
    return Math.abs(x - 4) < 0.82 && Math.abs(z + 3) < 0.85;
  if ((n === 8 && step === 2) || (n === 9 && step === 1))
    return Math.abs(x) < 0.88 && Math.abs(z + 3) < 0.88;
  return bridgeOpen(n, step) && Math.abs(x) < 1.18;
}
export function nextRoom(p: Progress) {
  const i = locks.findIndex((k) => !p.puzzles.includes(k));
  if (i >= 0) return i;
  const j = seals.findIndex((k) => !p.clues.includes(k));
  return j >= 0 ? 7 + j : p.puzzles.includes("P36") ? 11 : 10;
}
export function finishVisit(
  c: Campaign,
  q: (typeof memories)[number][0] | "SQ07",
) {
  const p = c.getCampaignState();
  if (!p.clues.includes("heartDoor") || (q === "SQ07" && p.ending !== "D"))
    return false;
  const requires = memories.find((m) => m[0] === q)?.[2];
  if (requires && !p.memories.includes(requires)) return false;
  if (!p.completed.includes(q)) {
    if (!p.active.includes(q)) {
      if (!p.available.includes(q)) c.offerQuest(q);
      c.startQuest(q);
    }
    c.completeObjective(`${q}.entry`);
    c.completeObjective(`${q}.resolve`);
    if (!c.completeQuest(q)) return false;
  } else if (q === "SQ07") return false;
  return q === "SQ07" || c.createNewMemory(q);
}
export function installHeart(
  c: Campaign,
  d: ReturnType<typeof createDialogue>,
) {
  const off = [
    c.defineQuest({
      id: "MQ17",
      title: heart,
      description:
        "Enter beneath the fountain. The lift remembers each crossing.",
      goals: locks.map((k, i) => ({
        id: "hall" + i,
        text: i ? rooms[i] : "Enter the Heart of Resonance. · Read the names",
        event: "PUZZLE_SOLVED" as const,
        targets: [k],
        after: i ? ["hall" + (i - 1)] : [],
      })),
    }),
    c.defineQuest({
      id: "MQ18",
      title: "The Keeper",
      description: "The lift stays open. Take the time you need.",
      goals: [
        ...seals.map((k, i) => ({
          id: "seal" + i,
          text: rooms[7 + i],
          event: "CLUE_COLLECTED" as const,
          targets: [k],
          after: i ? ["seal" + (i - 1)] : [],
        })),
        {
          id: "machine",
          after: ["seal2"],
          event: "PUZZLE_SOLVED",
          targets: ["P36"],
          text: "Stabilize the machine",
        },
        {
          id: "answer",
          after: ["machine"],
          event: "CLUE_COLLECTED",
          targets: ["outcomeA", "outcomeB", "outcomeC", "outcomeD"],
          text: "Listen at a console, then confirm at the heart",
        },
      ],
    }),
    c.bus.on("QUEST_AVAILABLE", (q) => {
      if (q === "MQ18") c.startQuest(q);
    }),
    ...(
      [
        [
          "npc.mio",
          "I let the dough rise overnight. Do you know how long I’ve wanted to say that?",
        ],
        [
          "npc.kai",
          "I missed a beat today. Someone on the bridge whistled it back.",
        ],
        [
          "npc.ben",
          "No timetable yet. Let’s write the first departure together.",
        ],
      ] as const
    ).map(([npc, text]) =>
      d.register({
        id: "morning" + npc.slice(4),
        npc,
        priority: 110,
        when: { has: "clues", id: "outcomeD" },
        entry: "hello",
        nodes: { hello: { text } },
      }),
    ),
  ];
  return () => off.forEach((fn) => fn());
}
function lines(...pairs: [Caption["speaker"], string][]): Caption[] {
  return pairs.map(([speaker, text], i) => ({
    at: i * 4 + 0.15,
    until: i * 4 + 3.95,
    speaker,
    text,
  }));
}
const credits: [Caption["speaker"], string] = [
  "System",
  "KOMOREBI   ·   The Heart of Resonance     /     Thank you for playing.",
];
const fade = (t: number) => [
  { at: 0, value: -1 },
  { at: 1, value: 0 },
  { at: t - 1, value: 0 },
  { at: t, value: -1 },
];
export const films: Cinematic[] = [
  {
    id: "S11",
    duration: 8,
    camera: [
      { at: 0, from: [-5, 2, 6], look: [-2, 1, 2] },
      { at: 8, from: [0, 5, 5], look: [0, 0, 2.8] },
    ],
    pet: [
      { at: 0, point: [-2, 0, 3], face: 1.57 },
      { at: 6, point: [-0.6, 0.2, 3], face: 1.57 },
    ],
    lines: lines(
      ["npc.yuna", "Seven little lights. One for each name we brought back."],
      ["npc.yuna", "Look who’s taking the first step. Stay close, little one."],
    ),
    fade: fade(8),
  },
  {
    id: "S12",
    duration: 12,
    camera: [
      { at: 0, from: [1204, 1, 11], look: [1200, 3, -7] },
      { at: 12, from: [1199, 5, 0], look: [1200, 6, -9] },
    ],
    lines: lines(
      ["Keeper", "You have come for the heart."],
      ["Keeper", "Do you know how many memories it costs to keep you here?"],
      ["Keeper", "If I let go, what happens to everything we became?"],
    ),
    fade: fade(12),
  },
  {
    ...opening,
    id: "endA",
    lines: lines(
      ["System", "Forever September   ·   September 17, again."],
      ["327", "Repair complete. Reconstruction 329, take your seat."],
      ["System", "Before you remember your name, a warm nose finds your hand."],
      ["Announcement", "We will shortly arrive at Komorebi."],
      ["System", "A familiar friend. Somehow, they knew you."],
      ["npc.yuna", "Is this seat taken?"],
      credits,
    ),
  },
  {
    id: "endB",
    player: [{ at: 0, point: [1202.2, 0, 0], face: Math.PI }],
    pet: [{ at: 0, point: [1201.45, 0, 0.3], face: Math.PI }],
    duration: 20,
    hour: [
      { at: 0, value: 17.8 },
      { at: 20, value: 19.2 },
    ],
    camera: [
      { at: 0, from: [1196, 2, 7], look: [1200, 1, -1] },
      { at: 10, from: [1202, 3, 7], look: [1200, 2, -6] },
      { at: 20, from: [1200, 6, 1], look: [1200, 1, -10] },
    ],
    lines: lines(
      [
        "327",
        "The Last Sunset   ·   Power down. Everything we have left goes back to them.",
      ],
      [
        "npc.mio",
        "I remember the river before the dam. My father taught me to swim there.",
      ],
      ["npc.yuna", "Let’s watch it together. All the way down."],
      ["System", "Beneath the reservoir, the streets are quiet again."],
      credits,
    ),
    fade: fade(20),
  },
  {
    id: "endC",
    duration: 20,
    camera: [
      { at: 0, from: [1205, 3, 6], look: [1200, 2, -5] },
      { at: 7, from: [1200, 2, 2], look: [1200, 2, -7] },
      { at: 8, ease: "cut", from: [1197, 2, 4], look: [1200, 1, 0] },
      { at: 20, from: [1202, 1.5, 3], look: [1200, 1, 0] },
    ],
    player: [
      { at: 0, point: [1200, 0, -6], face: Math.PI },
      { at: 8, ease: "cut", point: [1200, 0, 30], face: 0 },
    ],
    pet: [{ at: 0, point: [1201, 0, 0], face: -1 }],
    lines: lines(
      [
        "327",
        "The World Beyond   ·   Transfer the last charge. You’ll have to stay at the controls.",
      ],
      ["npc.yuna", "I’ll tell them who kept the door open."],
      ["npc.yuna", "Two moons? Where are we, little one?"],
      ["Luma", "All seven of us made it. Listen. That’s a real sea."],
      credits,
    ),
    fade: [
      ...fade(20).slice(0, 2),
      { at: 7.95, value: 1 },
      { at: 9, value: 0 },
      ...fade(20).slice(2),
    ],
  },
  {
    id: "endD",
    duration: 32,
    hour: [
      { at: 0, value: 23.94 },
      { at: 14, value: 23.99 },
      { at: 14.1, ease: "cut", value: 0 },
      { at: 21, value: 6.4 },
      { at: 32, value: 7 },
    ],
    camera: [
      { at: 0, from: [4, 3, 8], look: [0, 1, 2] },
      { at: 14, from: [-2, 4, 9], look: [0, 1, 2] },
      { at: 21, from: [-6, 2, 5], look: [-3.8, 1, 1.35] },
      { at: 28, from: [-4, 1.5, 4], look: [-3.8, 1.3, 1.35] },
      { at: 32, from: [-6, 4, 10], look: [0, 1, 0] },
    ],
    lines: lines(
      [
        "npc.kai",
        "A Tomorrow of Our Own   ·   That fourth beat was always empty. Hear it now?",
      ],
      [
        "npc.mio",
        "I baked something new. Orange peel and sea salt. Tear off a piece.",
      ],
      [
        "327",
        "I’ve shared every diagram. Seven guardians can spread the load if we keep making memories.",
      ],
      ["Luma", "We have it. Let the hands move."],
      ["System", "00:01   ·   September 18"],
      ["npc.yuna", "Yesterday, I thought tomorrow was a place."],
      ["npc.yuna", "But it's something we make together, isn't it?"],
      credits,
    ),
    fade: fade(32),
  },
];
