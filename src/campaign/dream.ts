import type { Campaign } from "./controller.ts";
import type { Goal } from "./quests.ts";
import type { Cinematic } from "./timeline.ts";
import type { Id } from "./ids.ts";
export const archive = "Memory Archive";
export const memories = [
  {
    id: "bread",
    name: "Endless Bakery",
    owner: "Mio",
    items: ["Dough", "Loaf", "Flour"],
    order: [2, 0, 1],
    hint: "Mill the wheat, knead with water, then bake. The shelter needs supper.",
    ending:
      "I remember the smell. I wish I could remember who I was feeding. The delivery slip says Emergency Evacuation Shelter.",
  },
  {
    id: "song",
    name: "Sky Concert",
    owner: "Kai",
    items: ["Sun", "Moon", "Star"],
    order: [1, 2, 0],
    hint: "The score rises from moonrise through starlight to dawn. Listen to the three chimes.",
    ending:
      "I wasn't playing for an audience. I was trying to warn them. This was the last broadcast before the dam gave way.",
  },
  {
    id: "book",
    name: "Infinite Library",
    owner: "Emi",
    items: ["II · Copy", "III · Loss", "I · Original"],
    order: [2, 0, 1],
    hint: "Q reveals the first edition. Read the Roman numerals. The copies insist nothing was lost.",
    ending:
      "I helped design the preservation archive. A copy could lose whole pages. We knew, and we went ahead.",
  },
  {
    id: "wave",
    name: "Inverted Sea",
    owner: "Rei",
    items: ["Wave", "Star", "Moon"],
    order: [2, 0, 1],
    hint: "The ferry bell called Moon, Wave, Star. Follow it to my boat.",
    ending:
      "I saw the dam split. A wave came over the roofs toward us. Then everything was silent.",
  },
  {
    id: "promise",
    name: "House of Years",
    owner: "Mae",
    items: ["1986", "1979", "1994"],
    order: [1, 0, 2],
    hint: "Birth letter · 1979. School photograph · 1986. First invention · 1994. Follow the family lullaby.",
    ending:
      "Aoi? Is that really you? That photograph was taken beside the first invention.",
  },
] as const;
export const anchors = [
  [-8, 1],
  [-6, -5],
  [0, -8],
  [6, -5],
  [8, 1],
] as const;
export const tasks = [
  ["R", "Divert steam", "Z", "Right the tray", "Serve supper"],
  ["E", "Play score", "E", "Rotate stage", "Finish phrase"],
  ["E", "Read titles", "Z", "Rewind stairs", "File index"],
  ["R", "Turn current", "R", "Raise crossing", "Search wreck"],
  ["E", "Read letters", "E", "Study photos", "Open final door"],
] as const;
export const seasons = ["First bloom", "Farewell", "Seed"];
export const evidence = ["Evacuation", "Archive", "Warning"];
export function sequence(order: readonly number[]) {
  let step = 0;
  return {
    get step() {
      return step;
    },
    touch(i: number) {
      if (step >= order.length) return false;
      step = i === order[step] ? step + 1 : 0;
      return step === order.length;
    },
    reset() {
      step = 0;
    },
  };
}
export function installDream(c: Campaign) {
  const clue = (id: Id<"clues">, text: string, after: string[]): Goal => ({
    id,
    text,
    after,
    event: "CLUE_COLLECTED",
    targets: [id],
  });
  const off = [
    c.defineQuest({
      id: "MQ11",
      title: "The Things We Choose to Forget",
      description:
        "Enter the shelter east of the river. Five people left invitations inside the archive. Visit in any order.",
      goals: [
        {
          ...clue("archiveDoor", "Investigate the Memory Archive.", []),
          destination: [62, 0],
        },
        clue("wiring", "Q · Trace the west circuit", ["archiveDoor"]),
        clue("coolant", "R · Redirect the east coolant", ["wiring"]),
        clue("conductor", "Z · Restore the central conductor", ["coolant"]),
        {
          id: "rabbit",
          event: "CINEMATIC_COMPLETED",
          targets: ["S06c"],
          text: "Listen at the extraction capsule",
          after: ["conductor"],
        },
        clue("paired", "Enter Nemu’s trial · Q to match keepsakes", ["rabbit"]),
        clue("folded", "Z then G · Unfold the north passage", ["paired"]),
        {
          id: "bond",
          event: "ABILITY_UNLOCKED",
          targets: ["dreamwalking"],
          text: "Quiet Garden · Restore a life in order",
          after: ["folded"],
        },
        {
          id: "dreams",
          event: "MEMORY_RECOVERED",
          targets: memories.map((m) => m.id),
          count: 5,
          unique: true,
          text: "Y · Enter the five invited memories",
          after: ["bond"],
        },
      ],
    }),
    c.defineQuest({
      id: "MQ12",
      title: "Behind Every Door",
      description:
        "Read the five witnesses' accounts in the archive. Compare the evidence at the laboratory recorder.",
      goals: [
        clue("record", "Reconstruct the record beside Nemu", []),
        clue("labDoor", "Enter the hidden laboratory", ["record"]),
        {
          id: "reveal",
          event: "CINEMATIC_COMPLETED",
          targets: ["S07"],
          text: "Q · Activate the holographic recorder",
          after: ["labDoor"],
        },
        clue("observer", "Inspect the empty reflection", ["reveal"]),
        clue("returned", "Return through the south door", ["observer"]),
      ],
    }),

    c.bus.on("QUEST_AVAILABLE", (q) => {
      if (q === "MQ12" || q === "MQ13") {
        c.startQuest(q);
        c.createCheckpoint("refuge", { x: 62, z: 2, yaw: 0, face: Math.PI });
      }
    }),
    ...(["CINEMATIC_COMPLETED", "CINEMATIC_SKIPPED"] as const).map((e) =>
      c.bus.on(e, (id) => {
        if (id === "S06c") c.encounterGuardian("nemu");
        if (id === "S07" && c.getCampaignState().puzzles.includes("P19"))
          c.setStoryFlag("operator");
      }),
    ),
  ];
  return () => off.forEach((f) => f());
}
export const intro: Cinematic = {
  id: "S06c",
  player: [{ at: 0, point: [997, 0, -2], face: 2.1 }],
  volume: [{ at: 0, value: 0 }],
  duration: 19,
  camera: [
    { at: 0, from: [1006, 5, 6], look: [1000, 2, -3] },
    { at: 5, from: [997, 3, 2], look: [1000, 2.65, -4] },
    { at: 10, from: [1001, 2, 2.6], look: [1000, 2.65, -4] },
    { at: 19, from: [1002, 2.7, 3], look: [1000, 2.65, -4] },
  ],
  lines: [
    "People forget more than they realize.",
    "Some memories hide because they are painful.",
    "Others hide because they are waiting.",
    "Will you enter a dream that belongs to someone else?",
  ].map((text, i) => ({
    at: 2 + i * 4,
    until: 5.9 + i * 4,
    speaker: "Nemu",
    text,
  })),
};
export function revelation(name: string): Cinematic {
  const lines = [
    "Hello, Aoi.",
    "If you're watching this, I suppose I've failed again.",
    "Whatever the machine tells you, do not repair it.",
    "…including their memories. Remember Ben at the station? He recognized me.",
    "I’m the inventor in your photograph. I built the first model of Komorebi.",
    "You are reconstruction 328 of my consciousness. Not a copy of my choices.",
    "Mae was my mother. " + name + ", this life belongs to you.",
    "Subject 001.",
    "Emotional continuity preserved.",
    "Monitor · Another presence detected.",
    "You weren't supposed to remember this yet.",
  ];
  return {
    id: "S07",
    player: [{ at: 0, point: [998, 0, -2], face: 2.5 }],
    duration: 46,
    camera: [
      { at: 0, from: [1003, 3, -1], look: [1000, 1, -6] },
      { at: 12, from: [1000, 1.6, -3.8], look: [1000, 1.36, -6] },
      { at: 12.1, ease: "cut", from: [999, 2, -3], look: [996, 1, -6] },
      { at: 20, from: [1001, 3, -2], look: [1004, 1, -6] },
      { at: 20.1, ease: "cut", from: [1001, 1.7, -3], look: [1000, 1, -6] },
      { at: 36, from: [998, 1.1, -3], look: [1000, 0.84, -6] },
      { at: 36.1, ease: "cut", from: [1003, 2, -3], look: [1005, 1.6, -7] },
      { at: 46, from: [1005, 2, -4], look: [1005, 1.6, -7] },
    ],
    pet: [
      { at: 0, point: [1001, 0, 1], face: 3.14 },
      { at: 24, point: [1001, 0, 1], face: 3.14 },
      { at: 29, point: [1000.5, 0.2, -5.5], face: 3.8 },
    ],
    lines: lines.map((text, i) => ({
      at: 0.3 + i * 4,
      until: 4 + i * 4,
      speaker: "Recording",
      text,
    })),
  };
}
