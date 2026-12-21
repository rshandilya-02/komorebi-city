import { installWind } from "./wind.ts";
import type { Campaign } from "./controller.ts";
import type { createDialogue } from "./dialogue.ts";
import type { Cinematic } from "./timeline.ts";
import type { Id } from "./ids.ts";
import type { Goal } from "./quests.ts";

export const deep = "Sunken Plaza";
export const notes = ["Wave", "Star", "Moon"];
export const song = "Moon · Wave · Star";
export const pattern = [2, 0, 1];
export function reservoir() {
  const signal = [0, 0, 0],
    valves = [false, false, false],
    channels = [0, 0],
    gates = [false, false, false],
    flow = [false, false, false];
  let beat = 0;
  return {
    signal,
    valves,
    channels,
    gates,
    flow,
    get lit() {
      return signal.every((n, i) => n === [2, 1, 2][i]);
    },
    get level() {
      return 6 - valves.reduce((n, v, i) => n + (v ? i + 1 : 0), 0);
    },
    get filled() {
      return channels[0] === 3 && channels[1] === 1;
    },
    get beat() {
      return beat;
    },
    ring(i: number, final = false) {
      if (i !== pattern[beat] || (final && !flow[i])) {
        beat = 0;
        return false;
      }
      return ++beat === 3;
    },
    reset() {
      signal.fill(0);
      valves.fill(false);
      channels.fill(0);
      gates.fill(false);
      flow.fill(false);
      beat = 0;
    },
  };
}
export function passage(
  x: number,
  z: number,
  has: (id: Id<"clues">) => boolean,
) {
  x -= 700;
  if (Math.abs(x) < 6.6 && z >= 13 && z < 24) return true;
  if (Math.abs(x) < 2.6 && z > 8 && z < 13) return has("lowWater");
  if (Math.abs(x) < 7 && Math.abs(z) <= 8) return Math.hypot(x, z) > 1.7;
  if (x >= 7 && x < 18 && Math.abs(z) < 3.5) return has("press");
  if (Math.abs(x) < 2.8 && z >= -13 && z < -8) return has("basins");
  if (Math.abs(x) < 8 && z >= -22 && z < -13) return true;
  if (Math.abs(x) < 3.8 && z >= -27 && z < -22) return has("tide");
  return Math.abs(x) < 7 && z >= -36 && z < -27 && has("tide");
}
export function installLake(c: Campaign, d: ReturnType<typeof createDialogue>) {
  const clue = (id: Id<"clues">, text: string, after: string[] = []): Goal => ({
    id,
    text,
    after,
    event: "CLUE_COLLECTED",
    targets: [id],
  });
  const off = [
    d.register({
      id: "reiBell",
      npc: "npc.rei",
      priority: 40,
      once: true,
      when: { has: "active", id: "MQ05" },
      entry: "bell",
      nodes: {
        bell: {
          text: "Every night, just before the water goes still, I hear a bell.",
          next: "pattern",
        },
        pattern: {
          text: "Three notes. Always the same. Moon, Wave, Star.",
          next: "old",
        },
        old: {
          text: "My grandfather told me there used to be a village out there. But look around. There's nothing.",
          responses: [
            {
              id: "where",
              text: "Where exactly do you hear it?",
              next: "dock",
            },
            {
              id: "light",
              text: "Could it be coming from the lighthouse?",
              next: "lens",
            },
            {
              id: "past",
              text: "What happened to the village?",
              next: "mirror",
            },
          ],
        },
        dock: {
          text: "From the south pier. Stand where the boards end. Maybe you'll see the bell keeper.",
          next: "map",
        },
        lens: {
          text: "Its keeper used to send three flashes out southeast. Then the lamp went quiet.",
          next: "map",
        },
        mirror: {
          text: "Only the photographs remain. The keeper drew the mirror angle behind them in silver ink.",
          next: "map",
        },
        map: {
          text: "Here, I'll mark the lighthouse on your map. Check the keeper's log by the stairs.",
        },
      },
    }),
    d.register({
      id: "reiFlood",
      npc: "npc.rei",
      priority: 45,
      once: true,
      when: { has: "clues", id: "surface" },
      entry: "hi",
      nodes: {
        hi: {
          text: "Morning! The bakery's open. I saved you a warm roll.",
          responses: [
            { id: "ask", text: "Was there ever a flood here?", next: "what" },
            { id: "quiet", text: "Thank you, Rei." },
          ],
        },
        what: { text: "A flood? Here?", next: "home" },
        home: {
          text: "I've lived in Komorebi all my life. Nothing like that has ever happened.",
        },
      },
    }),
    c.defineQuest({
      id: "MQ05",
      title: "The Town Beneath the Lake",
      description:
        "Rei fishes east of the square. Follow the river south to the lighthouse on the western shore.",
      goals: [
        {
          id: "bells",
          event: "DIALOGUE_COMPLETED",
          targets: ["reiBell"],
          text: "Investigate the bells beneath the lake. Ask Rei by the river",
          destination: [39, 7],
        },
        {
          ...clue("lakeLog", "Read the lighthouse logbook"),
          destination: [-63, 170],
        },
        {
          id: "signal",
          text: "Align lens, timing and mirror at the lighthouse",
          event: "PUZZLE_SOLVED",
          targets: ["P05"],
          after: ["bells", "lakeLog"],
          destination: [-63, 170],
        },
        {
          id: "beam",
          text: "Send the signal from the lighthouse",
          event: "CINEMATIC_COMPLETED",
          targets: ["S04a"],
          after: ["signal"],
        },
      ],
    }),
    c.defineQuest({
      id: "MQ06",
      title: "High Water Mark",
      description:
        "Enter the air pocket east of the lighthouse. Rei's call was " +
        song +
        ". Return through the south arch at any time.",
      goals: [
        {
          ...clue("drowned", "Descend through the stone arch"),
          destination: [-52, 188],
        },
        clue("lowWater", "Drain Drowned Street to the blue line", ["drowned"]),
        clue("basins", "Fill both plaza basins · Q shows the channels", [
          "lowWater",
        ]),
        {
          id: "bells",
          text: "Cross north and play Rei's three notes",
          after: ["basins"],
          event: "PUZZLE_SOLVED",
          targets: ["P06"],
        },
        {
          id: "whale",
          text: "Listen at the sanctuary pool",
          after: ["bells"],
          event: "CINEMATIC_COMPLETED",
          targets: ["S04"],
        },
        clue("tide", "Open three tide gates by the bells", ["whale"]),
        clue("stream", "Q · Cross north and follow the original stream", [
          "tide",
        ]),
        {
          id: "bond",
          text: "Feed each bell and replay the call",
          after: ["stream"],
          event: "ABILITY_UNLOCKED",
          targets: ["waterResonance"],
        },
        clue("press", "R · Raise the archive path east of the plaza", ["bond"]),
        clue("newspaper", "Examine the newspaper in the archive", ["press"]),
        clue("surface", "Return through the southern arch", ["newspaper"]),
        {
          id: "return",
          text: "Speak to Rei by the river",
          destination: [39, 7],
          event: "DIALOGUE_COMPLETED",
          targets: ["reiFlood"],
          after: ["surface"],
        },
        {
          id: "last",
          text: "Listen by the river",
          destination: [39, 7],
          event: "CINEMATIC_COMPLETED",
          targets: ["S04c"],
          after: ["return"],
        },
      ],
    }),
    installWind(c, d),
    c.bus.on("QUEST_AVAILABLE", (q) => {
      if (q === "MQ06" || q === "MQ07") {
        c.startQuest(q);
        c.createCheckpoint(
          "refuge",
          q === "MQ06"
            ? { x: -52, z: 186, yaw: Math.PI, face: 0 }
            : { x: 38, z: 5, yaw: Math.PI, face: 0 },
        );
      }
    }),
    ...(["CINEMATIC_COMPLETED", "CINEMATIC_SKIPPED"] as const).map((event) =>
      c.bus.on(event, (id) => {
        if (id === "S04") c.encounterGuardian("mizu");
        if (id === "S04b") {
          c.mark("documents", "newspaper");
          c.setStoryFlag("flood");
          c.collectClue("newspaper");
        }
      }),
    ),
  ];
  return () => off.forEach((fn) => fn());
}
export const lakeFilms: Cinematic[] = [
  {
    id: "S04a",
    duration: 9,
    hour: [{ at: 0, value: 18.55 }],
    camera: [
      { at: 0, from: [-95, 12, 192], look: [-63, 14, 165] },
      { at: 4, from: [-80, 20, 199], look: [-59, 11, 175] },
      { at: 4.1, ease: "cut", from: [-47, 5, 178], look: [-52, 1, 190] },
      { at: 9, from: [-49, 1.2, 179], look: [-52, 1, 189] },
    ],
  },
  {
    id: "S04",
    duration: 20,
    camera: [
      { at: 0, from: [704, 3, -12], look: [700, 2, -22] },
      { at: 3, from: [700, 2, -18], look: [700, 7, -36] },
      { at: 7, from: [696, 3, -22], look: [700, 9, -36] },
      { at: 7.1, ease: "cut", from: [709, 7, -12], look: [700, 7, -30] },
      { at: 11, from: [693, 5.7, -14], look: [700, 7, -30] },
      { at: 15, from: [684, 5, -25], look: [700, 7, -29] },
      { at: 15.1, ease: "cut", from: [704, 3, -23], look: [700, 1, -31] },
      { at: 20, from: [700, 2, -26], look: [700, 1, -32] },
    ],
    lines: [
      "You came looking for the bells.",
      "They have been ringing for a very long time.",
      "Can you hear what the water remembers?",
    ].map((text, i) => ({
      at: 5 + i * 5,
      until: 9.7 + i * 5,
      speaker: "Mizu",
      text,
    })),
  },
  {
    id: "S04b",
    duration: 10,
    camera: [
      { at: 0, from: [704, 3, 7], look: [700, 2, 0] },
      { at: 10, from: [704, 3, 7], look: [700, 2, 0] },
    ],
    lines: [
      {
        at: 4,
        until: 9,
        speaker: "Recording",
        text: "The same fountain. The same crooked roof. This is Komorebi.",
      },
    ],
  },
  {
    id: "S04c",
    duration: 5,
    camera: [
      { at: 0, from: [36, 2, 3], look: [41, 1, 9] },
      { at: 5, from: [42, 5, 12], look: [50, 1, 48] },
    ],
  },
];
