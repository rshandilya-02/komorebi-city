import { installPassenger } from "./passenger.ts";
import { installDream } from "./dream.ts";
import type { Campaign } from "./controller.ts";
import type { createDialogue } from "./dialogue.ts";
import type { Cinematic } from "./timeline.ts";
import type { Goal } from "./quests.ts";
import type { Id } from "./ids.ts";
export const tower = "Clock Tower",
  refuge = "Underground Shelter";
export const marks = ["Sun", "Moon", "Star"],
  order = [1, 2, 0];
export const floors = [
  "Clockwork Entrance",
  "Gearworks",
  "Pendulum Hall",
  "Repeating Gallery",
  "Hour Chamber",
];
// Each registered mechanism owns a deterministic track. Its cursor cannot
// move earlier than the last ten seconds of this track's local time.
export class Moment {
  time = 0;
  latest = 0;
  speed = 1;
  limit = 0;
  start = 0;
  remaining = 0;
  period: number;
  pose: (t: number) => number;
  constructor(period: number, pose: (t: number) => number, initial = 0) {
    this.period = period;
    this.pose = pose;
    this.latest = this.time = initial;
  }
  get value() {
    return this.pose(this.time % this.period);
  }
  get reversing() {
    return this.time > this.limit && this.speed < 0;
  }
  preview(seconds: number) {
    return this.pose(
      Math.max(0, this.latest - 10, this.time - seconds) % this.period,
    );
  }
  zone(speed: number, duration: number) {
    this.speed = Math.max(0, speed);
    this.remaining = duration;
  }
  reverse(seconds: number) {
    this.start = this.time;
    this.limit = Math.max(0, this.time - seconds, this.latest - 10);
    this.speed = -3;
    this.remaining = 0;
  }
  tick(dt: number) {
    if (this.speed < 0) {
      this.time = Math.max(this.limit, this.time + dt * this.speed);
      if (this.time === this.limit) this.speed = 0;
      return;
    }
    if (this.remaining > 0 && dt >= this.remaining) {
      this.time += this.remaining * this.speed;
      dt -= this.remaining;
      this.remaining = 0;
      this.speed = 1;
    }
    this.remaining = Math.max(0, this.remaining - dt);
    this.time += dt * this.speed;
    this.latest = Math.max(this.latest, this.time);
  }
}
export function works() {
  const gears = [0, 0, 0],
    rates = [1, 2, 3];
  let index = 0;
  return {
    gears,
    rates,
    get index() {
      return index;
    },
    get linked() {
      return gears.every((v, i) => v === order[i]);
    },
    door(i: number) {
      index = order[index] === i ? index + 1 : 0;
      return index === 3;
    },
    reset() {
      index = 0;
      gears.fill(0);
      rates.splice(0, 3, 1, 2, 3);
    },
  };
}
export function installClock(
  c: Campaign,
  d: ReturnType<typeof createDialogue>,
) {
  const clue = (
    id: Id<"clues">,
    text: string,
    after: string[] = [],
    destination?: [number, number],
  ): Goal => ({
    id,
    text,
    after,
    destination,
    event: "CLUE_COLLECTED",
    targets: [id],
  });
  const off = [
    d.register({
      id: "keeper",
      npc: "npc.ren",
      once: true,
      priority: 60,
      entry: "hello",
      when: { has: "active", id: "MQ09" },
      nodes: {
        hello: { text: "Strange thing about this clock.", next: "time" },
        time: {
          text: "It always returns to eleven forty-seven.",
          next: "past",
        },
        past: { text: "I've repaired it a hundred times.", next: "ask" },
        ask: {
          text: "Sometimes I wonder whether it was ever broken.",
          responses: [
            { id: "why", text: "Why 11:47?", next: "why" },
            {
              id: "inspect",
              text: "Can I inspect the mechanism?",
              next: "inspect",
            },
            { id: "stop", text: "Have you tried stopping it?", next: "stop" },
          ],
        },
        why: {
          text: "The minute hand misses a tooth. On the replay, catch it when the broken span lies flat.",
          next: "key",
        },
        inspect: {
          text: "The three wheels must mesh in order. Match each mark to the diagram on the shaft.",
          next: "key",
        },
        stop: {
          text: "I did. The pendulum carried on. Wait until its lamps turn blue before crossing.",
          next: "key",
        },
        key: {
          text: "Take my key. Read the diagram from left to right. Moon, Star, Sun. Even the doors remember it.",
        },
      },
    }),
    c.defineQuest({
      id: "MQ09",
      title: "The Sixty Seconds That Never End",
      description:
        "Ren keeps the clock north of the square. His diagram reads Moon, Star, Sun. Completed floors remain open.",
      goals: [
        clue("stillDial", "Examine the stopped clock", [], [5, -17]),
        {
          id: "ren",
          text: "Speak to Ren beside the tower",
          event: "DIALOGUE_COMPLETED",
          targets: ["keeper"],
          destination: [2, -10],
        },
        clue(
          "towerKey",
          "Enter the clock tower",
          ["ren", "stillDial"],
          [5, -17],
        ),
        clue("shaft", "Read the central shaft diagram", ["towerKey"]),
        {
          id: "gears",
          event: "PUZZLE_SOLVED",
          targets: ["P10"],
          after: ["shaft"],
          text: "Gearworks · Match the three wheels",
        },
        clue("swing", "Pendulum Hall · Cross on blue", ["gears"]),
        clue("gallery", "Gallery · Q reveals the doors", ["swing"]),
        clue("moment", "Replay the missing span and pin it level", ["gallery"]),
        {
          id: "owl",
          event: "CINEMATIC_COMPLETED",
          targets: ["S05c"],
          text: "Hour Chamber · Find the feather",
          after: ["moment"],
        },
        clue("seconds", "Q · Identify the moving dial", ["owl"]),
        clue("falling", "Cross the rebuilding platforms on blue", ["seconds"]),
        {
          id: "bond",
          event: "ABILITY_UNLOCKED",
          targets: ["rewind"],
          after: ["falling"],
          text: "Match the three clocks to one beat",
        },
        clue("lesson", "Z · Rewind the fallen practice wheel", ["bond"]),
      ],
    }),
    c.defineQuest({
      id: "MQ10",
      title: "One Minute More",
      description:
        "Repair the clock, then follow your companion east across the river.",
      goals: [
        clue("blueprint", "Q · Read the original clock positions", []),
        clue("cool", "R · Fill the cooling channel", ["blueprint"]),
        clue("regulate", "G · Turn the regulator", ["cool"]),
        {
          id: "tooth",
          event: "PUZZLE_SOLVED",
          targets: ["P11"],
          after: ["regulate"],
          text: "Z · Restore the missing tooth",
        },
        {
          id: "strike",
          event: "CINEMATIC_COMPLETED",
          targets: ["S06a"],
          after: ["tooth"],
          text: "Synchronize the clock",
        },
        {
          id: "breach",
          event: "CINEMATIC_COMPLETED",
          targets: ["S06"],
          after: ["strike"],
          text: "Witness the correction",
        },
        clue("escapeWind", "G · Open the east wind lane", ["breach"], [11, -3]),
        clue(
          "floodgate",
          "R · Drain the western bank",
          ["escapeWind"],
          [38, 0],
        ),
        {
          id: "span",
          event: "PUZZLE_SOLVED",
          targets: ["P12"],
          after: ["floodgate"],
          text: "Z · Reconstruct the river crossing",
          destination: [41, 0],
        },
        clue("sheltered", "Cross east to the shelter", ["span"], [62, 0]),
        {
          id: "radio",
          event: "CINEMATIC_COMPLETED",
          targets: ["S06b"],
          after: ["sheltered"],
          text: "Inspect the locked Memory Archive door",
        },
      ],
    }),
    installDream(c),
    installPassenger(c, d),
    c.bus.on("QUEST_AVAILABLE", (q) => {
      if (q === "MQ10" || q === "MQ11") {
        c.startQuest(q);
        c.createCheckpoint("refuge", {
          x: q === "MQ11" ? 62 : 5,
          z: q === "MQ11" ? 0 : -16,
          yaw: 0,
          face: Math.PI,
        });
      }
    }),
    ...(["CINEMATIC_COMPLETED", "CINEMATIC_SKIPPED"] as const).map((e) =>
      c.bus.on(e, (id) => {
        if (id === "S05c") c.encounterGuardian("kiro");
        if (id === "S06") c.setStoryFlag("call328");
      }),
    ),
  ];
  return () => off.forEach((f) => f());
}
export const clockFilms: Cinematic[] = [
  {
    id: "S05c",
    duration: 16,
    camera: [
      { at: 0, from: [902, 2, 7], look: [900, 2, 3] },
      { at: 4, from: [900, 3, 1], look: [900, 6, -9] },
      { at: 10, from: [903, 4.5, 3], look: [901, 5.45, -6] },
      { at: 16, from: [900, 2, 6.5], look: [900, 1.5, 0] },
    ],
    lines: [
      "Every broken thing was once whole.",
      "Every moment lost still leaves a trace.",
      "Can you find the moment before the mistake?",
    ].map((text, i) => ({
      at: 3 + i * 4,
      until: 6.9 + i * 4,
      speaker: "Kiro",
      text,
    })),
  },
  {
    id: "S06a",
    duration: 8,
    camera: [
      { at: 0, from: [901, 3, -5], look: [900, 5, -11] },
      { at: 8, from: [900, 5, -3], look: [900, 5, -11] },
    ],
    lines: ["11:46", "11:47", "11:48"].map((text, i) => ({
      at: 0.1 + 2.6 * i,
      until: 2.55 + 2.6 * i,
      speaker: "Recording",
      text,
    })),
  },
  {
    id: "S06",
    duration: 17,
    hour: [{ at: 0, value: 23.8 }],
    camera: [
      { at: 0, from: [8, 10, -9], look: [5, 10, -19] },
      { at: 5, from: [-9, 7, 11], look: [3, 5, -12] },
      { at: 10, from: [-3, 4, 10], look: [0, 3, 0] },
      { at: 13, ease: "cut", from: [12, 10, -3], look: [10, 9, -14] },
      { at: 17, from: [9, 7, 1], look: [10, 7, -13] },
    ],
    lines: [
      {
        at: 1,
        until: 4,
        speaker: "npc.mio",
        text: "Good morning… Good morning…",
      },
      {
        at: 4.5,
        until: 10.9,
        speaker: "System",
        text: "Reconstruction number 328 has exceeded the permitted timeline.",
      },
      { at: 11, until: 14, speaker: "System", text: "Initiating correction." },
    ],
  },
  {
    id: "S06b",
    duration: 10,
    camera: [
      { at: 0, from: [903, 2, 2], look: [900, 2, -10] },
      { at: 10, from: [900, 2, -4], look: [900, 2, -10] },
    ],
    lines: [
      {
        at: 0.3,
        until: 5,
        speaker: "Recording",
        text: "If the clock has moved, the archive is no longer safe.",
      },
      {
        at: 5.1,
        until: 9.9,
        speaker: "Recording",
        text: "Find the memories before they disappear.",
      },
    ],
  },
];
