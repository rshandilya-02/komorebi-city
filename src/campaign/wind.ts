import { installClock } from "./clock.ts";
import type { Campaign } from "./controller.ts";
import type { createDialogue } from "./dialogue.ts";
import type { Cinematic } from "./timeline.ts";
import type { Goal } from "./quests.ts";
import type { Id } from "./ids.ts";
export const upper = "Cloud Islands";
export type Wind = {
  x: number;
  z: number;
  r: number;
  force: [number, number, number];
  gust?: number;
  active?: boolean;
};
export function sample(w: Wind, x: number, z: number, t: number) {
  const k =
    w.active === false
      ? 0
      : Math.max(0, Math.min(1, (1 - Math.hypot(x - w.x, z - w.z) / w.r) * 3)) *
        (1 + (w.gust ?? 0) * Math.sin(t * 1.6));
  return w.force.map((a) => a * k);
}
export const ascent: Wind = {
  x: 151,
  z: -177,
  r: 25,
  force: [2, 23, -4],
  gust: 0.25,
};
export const thermal: Wind = { x: 800, z: -45, r: 3, force: [0, 6, -1] };
export const sink: Wind = { x: 806, z: -47, r: 4, force: [-1, -4, 0] };
export const tune = [0, 2, 1];
export function mechanism() {
  const vanes = [0, 2, 3];
  let beat = 0;
  return {
    vanes,
    brake: true,
    get aligned() {
      return !this.brake && vanes.every((n) => n === 1);
    },
    get beat() {
      return beat;
    },
    strike(i: number) {
      beat = i === tune[beat] ? beat + 1 : 0;
      return beat === 3;
    },
  };
}
export function installWind(c: Campaign, d: ReturnType<typeof createDialogue>) {
  const clue = (
    id: Id<"clues">,
    text: string,
    after: string,
    destination?: [number, number],
  ): Goal => ({
    id,
    text,
    after: after ? [after] : [],
    destination,
    event: "CLUE_COLLECTED",
    targets: [id],
  });
  const off = [
    d.register({
      id: "millKeeper",
      npc: "npc.mae",
      priority: 50,
      once: true,
      when: { has: "active", id: "MQ07" },
      entry: "start",
      nodes: {
        start: {
          text: "The windmill hasn't turned since yesterday.",
          next: "wind",
        },
        wind: {
          text: "But listen carefully. There's wind up there.",
          next: "ask",
        },
        ask: {
          text: "Somewhere between the mountain and the sky, it's forgotten which way to go.",
          responses: [
            {
              id: "mill",
              text: "What happened to the windmill?",
              next: "mill",
            },
            { id: "stars", text: "What is the observatory?", next: "stars" },
            {
              id: "strange",
              text: "Have you noticed anything strange?",
              next: "strange",
            },
          ],
        },
        mill: {
          text: "The brake caught when the wind changed. Release it first. Match the arrows to the ribbons.",
          next: "hint",
        },
        stars: {
          text: "A research station. Its lights still come on when nobody's there. The balloon deck is northeast, above the pines.",
          next: "hint",
        },
        strange: {
          text: "Three pipes sang on their own. Long, short, middle. The same tune comes back from the mountain.",
          next: "hint",
        },
        hint: {
          text: "Look on the south side of the mill. The red ribbons point east. Turn all three vanes that way, then mesh the gears.",
        },
      },
    }),
    c.defineQuest({
      id: "MQ07",
      title: "Where the Wind Remembers",
      description:
        "Investigate the mountain observatory. Mae tends the mill in the western fields.",
      goals: [
        {
          id: "mae",
          text: "Ask Mae about the stopped mill",
          destination: [-100, -90],
          event: "DIALOGUE_COMPLETED",
          targets: ["millKeeper"],
        },
        {
          id: "mill",
          text: "Release the brake and align the mill",
          destination: [-105, -81],
          event: "PUZZLE_SOLVED",
          targets: ["P07"],
          after: ["mae"],
        },
        clue("launch", "Activate the Cloudhill beacon", "mill", [148, -158]),
        clue(
          "moored",
          "Take the north wind from Cloudhill",
          "launch",
          [151, -161],
        ),
      ],
    }),
    c.defineQuest({
      id: "MQ08",
      title: "A Second Shadow",
      description:
        "Follow the islands north. The pipes sang Long, Short, Middle. L returns to Cloudhill.",
      goals: [
        clue("gardenWind", "Align the garden vane north", ""),
        clue(
          "skyBridge",
          "Q · Find the lost path, then R to lift it",
          "gardenWind",
        ),
        {
          id: "chord",
          text: "Play the mill tune on Singing Summit",
          after: ["skyBridge"],
          event: "PUZZLE_SOLVED",
          targets: ["P08"],
        },
        {
          id: "deer",
          text: "Approach the glowing hoofprint",
          after: ["chord"],
          event: "CINEMATIC_COMPLETED",
          targets: ["S05"],
        },
        clue("breath", "Turn both sanctuary vanes and ride the breeze", "deer"),
        clue("fragments", "Q · Cross the silver fragments", "breath"),
        clue("skyLift", "Q + R · Raise the final sluice", "fragments"),
        {
          id: "bell",
          text: "Release the wind latch and ring the bell",
          after: ["skyLift"],
          event: "ABILITY_UNLOCKED",
          targets: ["windWhisper"],
        },
        clue("draft", "G · Call the wind at the feather arch", "bell"),
        clue(
          "glided",
          "Hold W + Space through ring and updraft to land",
          "draft",
        ),
        clue("dome", "Enter the observatory", "glided"),
        {
          id: "model",
          text: "Q · Examine the town model",
          event: "CINEMATIC_COMPLETED",
          targets: ["S05b"],
          after: ["dome"],
        },
      ],
    }),
    installClock(c, d),
    c.bus.on("QUEST_AVAILABLE", (q) => {
      if (q === "MQ08" || q === "MQ09") {
        c.startQuest(q);
        c.createCheckpoint("refuge", {
          x: 151,
          z: -161,
          face: Math.PI,
          yaw: 0,
        });
      }
    }),
    ...(["CINEMATIC_COMPLETED", "CINEMATIC_SKIPPED"] as const).map((event) =>
      c.bus.on(event, (id) => {
        if (id === "S05") c.encounterGuardian("zephi");
        if (id === "S05b") {
          c.markPuzzleSolved("P09");
          c.setStoryFlag("follower");
        }
      }),
    ),
  ];
  return () => off.forEach((f) => f());
}
export const films: Cinematic[] = [
  {
    id: "S05",
    duration: 16,
    hour: [{ at: 0, value: 17.9 }],
    camera: [
      { at: 0, from: [802, 1, 17], look: [800, 0, 14] },
      { at: 4, from: [798, 1.5, 14], look: [800, 1, 8] },
      { at: 7, from: [801, 0.7, 11], look: [800, 2, 8] },
      { at: 7.1, ease: "cut", from: [805, 2, 11], look: [800, 2, 7] },
      { at: 11, from: [802, 2.3, 12], look: [800, 2, 5] },
      { at: 16, from: [800.5, 2.5, 10.2], look: [800, 1.98, 5] },
    ],
    lines: [
      "You have learned to see.",
      "You have learned to listen.",
      "But can you trust a path that has no ground?",
    ].map((text, i) => ({
      at: 3 + 4 * i,
      until: 6.9 + 4 * i,
      speaker: "Zephi",
      text,
    })),
  },
  {
    id: "S05b",
    duration: 23,
    camera: [
      { at: 0, from: [803, 4, -60], look: [800, 1, -63] },
      { at: 11, from: [801, 2.4, -61], look: [800, 1.3, -63] },
      { at: 12, ease: "cut", from: [800, 2, -62], look: [800, 2, -66] },
      { at: 16, from: [800, 2, -63], look: [800, 2, -66] },
      { at: 16.1, ease: "cut", from: [800, 2, -64], look: [800, 1, -57] },
      { at: 23, from: [800, 3, -65], look: [800, 1, -55] },
    ],
    lines: [
      "Movement synchronization confirmed.",
      "Subject position matches the town model.",
      "An additional signature has appeared.",
      "That shouldn't be possible.",
      "The town is being watched.",
      "Something is following your path.",
    ].map((text, i) => ({
      at: i * 3.8,
      until: i * 3.8 + 3.72,
      speaker: "Recording",
      text,
    })),
  },
];
