import { installLake } from "./lake.ts";
import type { Campaign } from "./controller.ts";
import type { createDialogue } from "./dialogue.ts";
import type { Cinematic } from "./timeline.ts";
import type { Progress } from "./model.ts";

export const witnesses = ["askMio", "askAki", "askJun"];
export const investigated = (s: Progress) =>
  s.clues.includes("blueFeather") &&
  witnesses.every((id) => s.fired.includes("dialogue." + id));
export function installForest(
  c: Campaign,
  d: ReturnType<typeof createDialogue>,
) {
  const off = [
    ...(
      [
        [
          "npc.mio",
          "A girl beneath the streetlamp?",
          "I'm afraid I don't recognize her. Even on market days, I know every face in that square.",
        ],
        [
          "npc.aki",
          "Yuna? I've never sketched anyone by that name.",
          "Nobody lives beyond the forest path anymore. Not since the shrine went dark.",
        ],
        [
          "npc.jun",
          "No Yuna on the library register. But look at those ears!",
          "Your companion seems to know something. Try the red gate above Cedar Ridge.",
        ],
      ] as const
    ).map(([npc, text, reply], i) =>
      d.register({
        npc,
        id: witnesses[i],
        entry: "ask",
        once: true,
        priority: 30,
        when: { has: "active", id: "MQ03" },
        nodes: {
          ask: {
            text: "Good morning. Looking for someone?",
            responses: [
              {
                id: "ask",
                text: "Do you remember Yuna, the girl beneath the streetlamp?",
                next: "answer",
              },
            ],
          },
          answer: { text, next: "reply" },
          reply: { text: reply },
        },
      }),
    ),
    c.defineQuest({
      id: "MQ03",
      title: "The Girl Who Doesn't Exist",
      description:
        "No one remembers the girl in the square. Follow the tracks beyond Cedar Ridge.",
      goals: [
        {
          id: "feather",
          text: "Inspect the blue feather at Home",
          destination: [-24, -11],
          event: "CLUE_COLLECTED",
          targets: ["blueFeather"],
        },
        {
          id: "ask",
          text: "Ask Mio, Aki and Jun about Yuna",
          event: "DIALOGUE_COMPLETED",
          targets: witnesses,
          count: 3,
          unique: true,
        },
        {
          id: "path",
          text: "Follow your pet north to the red gate",
          event: "LANDMARK_DISCOVERED",
          targets: ["ridge.gate"],
          destination: [0, -183],
          after: ["ask", "feather"],
        },
        {
          id: "shrine",
          text: "Find the abandoned shrine",
          event: "LANDMARK_DISCOVERED",
          targets: ["forest.shrine"],
          destination: [0, -192],
          after: ["path"],
        },
        {
          id: "prints",
          text: "Examine the blue paw prints",
          event: "PUZZLE_SOLVED",
          targets: ["P02"],
          destination: [0, -188],
          after: ["shrine"],
        },
        {
          id: "lights",
          text: "Turn the three mirrors toward the lanterns",
          event: "PUZZLE_SOLVED",
          targets: ["P03"],
          after: ["prints"],
        },
        {
          id: "maze",
          text: "Beyond the gate, cross three silver fox arches",
          event: "PUZZLE_SOLVED",
          targets: ["P04"],
          after: ["lights"],
        },
        {
          id: "fox",
          text: "Meet Luma at the northern stone",
          event: "CINEMATIC_COMPLETED",
          targets: ["S03"],
          destination: [0, -211],
          after: ["maze"],
        },
        {
          id: "trail",
          text: "Walk the golden paw prints east, then south",
          event: "SUPERNATURAL_EVENT_TRIGGERED",
          targets: ["foxTrail"],
          after: ["fox"],
        },
        {
          id: "bridge",
          text: "Cross the stars from the gold threshold",
          event: "SUPERNATURAL_EVENT_TRIGGERED",
          targets: ["starBridge"],
          destination: [10, -197],
          after: ["trail"],
        },
        {
          id: "bond",
          text: "Read the pool right to left. Touch the seals",
          event: "ABILITY_UNLOCKED",
          targets: ["echoVision"],
          destination: [10, -186],
          after: ["bridge"],
        },
        {
          id: "record",
          text: "Q · Follow blue tracks west to the recorder",
          event: "MEMORY_RECOVERED",
          targets: ["experiment"],
          destination: [-10, -203],
          after: ["bond"],
        },
      ],
    }),
    installLake(c, d),
    // MQ03 now includes the old MQ04 shrine beat. Keep the sequential ledger intact.
    c.bus.on("QUEST_AVAILABLE", (q) => {
      if (
        q === "MQ04" &&
        c.getCampaignState().memories.includes("experiment")
      ) {
        c.startQuest(q);
        c.completeObjective("MQ04.entry");
        c.completeObjective("MQ04.resolve");
        c.completeQuest(q);
      }
      if (q === "MQ05") {
        c.startQuest(q);
        c.createCheckpoint("threshold", {
          x: -9,
          z: -201,
          yaw: 0,
          face: Math.PI,
        });
      }
    }),
    ...(["CINEMATIC_COMPLETED", "CINEMATIC_SKIPPED"] as const).map((event) =>
      c.bus.on(event, (id) => {
        if (id === "S03") c.encounterGuardian("luma");
        if (id === "S03b" && c.getCampaignState().guardians.includes("luma"))
          c.recoverMemory("experiment");
      }),
    ),
  ];
  return () => off.forEach((f) => f());
}
export function markTrial(c: Campaign, id: "foxTrail" | "starBridge") {
  if (
    !c.hasCompletedCinematic("S03") ||
    (id === "starBridge" &&
      !c.getCampaignState().events.includes("foxTrail")) ||
    !c.mark("events", id)
  )
    return false;
  c.bus.emit("SUPERNATURAL_EVENT_TRIGGERED", id);
  return true;
}
export const directions = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
export const align = [0, 1, 0];
export const lit = (angles: number[]) =>
  angles.map((_, i) => angles.slice(0, i + 1).every((a, j) => align[j] === a));
export const lanes = (flip: boolean) => (flip ? [2, -2, 2] : [-2, 2, -2]);
export const runes = ["Moon", "Pine", "Sun"];
export const order = [2, 0, 1];
export function challenge() {
  const angles = [2, 3, 1];
  let row = 0,
    flip = false,
    prints = 0,
    steps = 0,
    rune = 0,
    misses = 0;
  return {
    angles,
    get row() {
      return row;
    },
    get lanes() {
      return lanes(flip);
    },
    get prints() {
      return prints;
    },
    get steps() {
      return steps;
    },
    get rune() {
      return rune;
    },
    get misses() {
      return misses;
    },
    rotate(i: number) {
      angles[i] = (angles[i] + 1) % 4;
      return lit(angles).every(Boolean);
    },
    reset() {
      angles.splice(0, 3, 2, 3, 1);
      row = prints = steps = rune = 0;
      flip = false;
    },
    cross(lane: number) {
      if (lane !== lanes(flip)[row]) {
        row = 0;
        flip = !flip;
        misses++;
        return false;
      }
      row++;
      return true;
    },
    track(correct: boolean) {
      prints = correct ? prints + 1 : 0;
      return prints === trail.length;
    },
    step(i: number) {
      if (i === steps) steps++;
      return steps === bridge.length;
    },
    fall() {
      steps = 0;
    },
    touch(i: number) {
      rune = i === order[rune] ? rune + 1 : 0;
      return rune === 3;
    },
  };
}
export const trail = [
  [4, -210],
  [7, -207],
  [8, -203],
  [10, -199],
];
export const bridge = [
  [10, -197],
  [10, -195],
  [11, -193],
  [11, -191],
  [10, -189],
];
export const look: Cinematic = {
  id: "S03",
  duration: 17,
  camera: [
    { at: 0, from: [-4, 33, -187], look: [0, 33, -198] },
    { at: 3, from: [-2, 32.7, -192], look: [-2.3, 32, -197] },
    { at: 3.1, ease: "cut", from: [2, 32, -192], look: [0, 35, -197] },
    { at: 7, from: [1, 35.8, -193], look: [0, 35.7, -197] },
    {
      at: 7.1,
      ease: "cut",
      from: [1.6, 36.88, -193.6],
      look: [0, 36.27, -197],
    },
    { at: 10, from: [0.92, 36.93, -193.94], look: [0, 36.42, -197] },
    { at: 10.1, ease: "cut", from: [4, 33, -191], look: [0, 35, -197] },
    { at: 13, from: [2.8, 32.64, -190.92], look: [0.82, 32, -194] },
    { at: 17, from: [1.57, 32.65, -191.1], look: [0.82, 32, -194] },
  ],
  hour: [{ at: 0, value: 18.3 }],
  lines: [
    {
      at: 3.5,
      until: 7,
      speaker: "Luma",
      text: "Someone has walked this path before you.",
    },
    {
      at: 7.3,
      until: 10.6,
      speaker: "Luma",
      text: "But your footsteps sound different.",
    },
    {
      at: 12,
      until: 16.8,
      speaker: "Luma",
      text: "Show me that you can see what is hidden.",
    },
  ],
};
export const recording: Cinematic = {
  id: "S03b",
  duration: 22,
  camera: [
    { at: 0, from: [-8.1, 33, -198], look: [-10, 32.1, -203] },
    { at: 8, from: [-9.2, 32.94, -199], look: [-10.42, 32.15, -203] },
    { at: 8.1, ease: "cut", from: [-7, 34, -205], look: [0, 33, -197] },
    { at: 16, from: [-6, 33, -203], look: [0, 34, -197] },
    { at: 16.1, ease: "cut", from: [-8, 32.4, -200], look: [-10, 32, -204] },
  ],
  hour: [{ at: 0, value: 16 }],
  light: [{ at: 0, value: 1.3 }],
  fade: [
    { at: 0, value: 1 },
    { at: 1, value: 0 },
    { at: 21, value: 0 },
    { at: 22, value: 1 },
  ],
  lines: [
    "Resonance experiment zero-zero-one.",
    "Emotional memory retained after reconstruction.",
    "The subject recognizes its companion.",
    "Further observation is necessary.",
  ].map((text, i) => ({
    at: 1 + i * 4,
    until: 4.9 + i * 4,
    speaker: "Recording",
    text,
  })),
};
