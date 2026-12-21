import { installHeart } from "./heart.ts";
import type { Campaign } from "./controller.ts";
import type { createDialogue } from "./dialogue.ts";
import type { Id } from "./ids.ts";
import type { Goal } from "./quests.ts";
import type { Cinematic, Caption } from "./timeline.ts";
import type { Progress } from "./model.ts";
export const trainRoom = "Last Train",
  districtRoom = "Forgotten District";
export const stamps = ["P22", "P23", "P24", "P25", "P26", "P27"] as const;
export const worlds = [
  "The Perfect Town",
  "The Empty Town",
  "The Collapsed Town",
  "The Nightmare Town",
  "The World Without People",
  "The Life Never Questioned",
];
export const shadows = ["shadePrint", "shadeGlass", "shadeStub"] as const;
export const station = { x: 179, z: 91, yaw: 0, face: Math.PI };
export const cases = [
  ["Watch the baker", "Check 11:47", "Find the same ticket"],
  ["Trace the meal", "Follow footprints", "Read the last echo"],
  ["Restore span", "Ride updraft", "Seal the crossing"],
  ["Inspect door", "Turn the loop", "Compare the little bell"],
  ["Find paw prints", "Remember the house", "Keep the old collar"],
  ["Read rehearsal", "Compare the square", "Leave Yuna’s seat open"],
  ["Inspect doorway", "Switch room", "Climb remembered stairs"],
  ["Trace bridge", "Restore platform", "Switch crossing"],
  ["Redirect water", "Wake the wind", "Cross shade"],
  ["Preview seam", "Confirm stitch", "Cross joined ticket"],
];
export function resumeRoom(p: Progress) {
  if (p.stage === "MQ13") return -2;
  if (p.stage === "MQ14") return -1;
  if (p.clues.includes("horizon") && !p.guardians.includes("eira")) return 8;
  const missing = stamps.findIndex((id) => !p.puzzles.includes(id));
  if (missing !== -1) return missing;
  const i = (
    ["twoRooms", "lostSpan", "horizon", "stitched"] as const
  ).findIndex((id) => !p.clues.includes(id));
  return i < 0 ? 10 : i + 6;
}
// The same room coordinate system is used by both the renderer and traversal.
export function variant(level: number, alternate: boolean) {
  return {
    door: level !== 6 || !alternate,
    stairs: level === 6 && alternate,
    bench: alternate ? -3 : 3,
    companion: level === 5 && alternate,
    bridge: level === 7 && alternate,
    loop: level === 3 && alternate,
  };
}
export function traversable(n: number, step: number, x: number, z: number) {
  if (!Number.isFinite(x + z) || Math.abs(x) > 5.75 || Math.abs(z) > 11.3)
    return false;
  if (n === -2 && z < -2 && step < 4) return false;
  if (n === -1 && z < 0 && step < 2) return false;
  if ([2, 6, 7].includes(n) && z < -2 && step < 2) return false;
  if (n === 8 && z < -2 && step < 3) return false;
  if (n === 9 && z < -2 && step < 2) return false;
  if ([2, 6, 7, 9].includes(n) && z < -2 && z > -6 && Math.abs(x) > 1.35)
    return false;
  return true;
}
export function stitch(
  target: "ticket" | "basin",
  step: number,
  action: "preview" | "confirm" | "cancel" | "undo",
  x: number,
  z: number,
) {
  const ticket = target === "ticket";
  if (!Number.isFinite(x + z) || Math.hypot(x, z - (ticket ? 0 : 3.4)) > 2.5)
    return step;
  if (step === 0 && action === "preview") return 1;
  if (step === 1 && action === "cancel") return 0;
  if (step === 2 && action === "undo" && ticket && z >= 0) return 0;
  if (
    step === 1 &&
    action === "confirm" &&
    (!ticket || traversable(9, 2, 0, -6.5))
  )
    return 2;
  return step;
}
export function installPassenger(
  c: Campaign,
  d: ReturnType<typeof createDialogue>,
) {
  const clue = (
    id: Id<"clues">,
    text: string,
    destination?: [number, number],
  ): Goal => ({
    id,
    text,
    event: "CLUE_COLLECTED",
    targets: [id],
    destination,
  });
  const film = (id: Id<"cinematics">, text: string): Goal => ({
    id: "watch" + id,
    text,
    event: "CINEMATIC_COMPLETED",
    targets: [id],
  });
  const ability = (id: Id<"tutorials">, text: string): Goal => ({
    id,
    text,
    event: "ABILITY_UNLOCKED",
    targets: [id],
  });
  const chain = (...goals: Goal[]) =>
    goals.map((g, i) => ({ ...g, after: i ? [goals[i - 1].id] : [] }));
  const off = [
    c.defineQuest({
      id: "MQ13",
      title: "The Other You",
      description:
        "Compare three traces near Ben at East Station. Help the frightened wolf reach cover.",
      goals: chain(
        {
          id: "traces",
          text: "Find the entrance to the forgotten district. Inspect three shadows at East Station.",
          event: "CLUE_COLLECTED",
          targets: shadows,
          count: 3,
          unique: true,
          destination: [179, 89],
        },
        clue("districtDoor", "Enter the shadow beside the tracks", [187, 90]),
        clue("wolfShelter", "Turn both lamps outward and lower the last hood"),
        ability("shadowstep", "Invite Sora into cover"),
        clue(
          "shadeChain",
          "X · Follow the linked shadows and light a way back",
        ),
      ),
    }),
    c.defineQuest({
      id: "MQ14",
      title: "The Cost of a Sentence",
      description:
        "Cross the district’s gallery. Compare the sentence with what is left in the fuel ledger.",
      goals: chain(
        clue(
          "lossProof",
          "Follow the numbered pads. Compare the first and last strips.",
        ),
        film("S08", "Ask the observer to lift the visor"),
        clue("comparisonKey", "Offer a seat on the last train"),
      ),
    }),
    c.defineQuest({
      id: "MQ15",
      title: "The Last Passenger",
      description:
        "Ben keeps a service midnight for the missing passenger. Speak to him at East Station. The south gate always takes you back.",
      goals: chain(
        {
          id: "ben",
          text: "Return to East Station at midnight.",
          destination: [179, 89],
          event: "DIALOGUE_COMPLETED",
          targets: ["lastService"],
        },
        clue("nightPlatform", "Follow the blue platform lamps", [187, 90]),
        film("S09", "Meet the last train"),
        clue("boarded", "Board beside the brass clock", [187, 90]),
        ...stamps.map((id, i): Goal => ({
          id: "stamp" + i,
          text: worlds[i] + " · " + cases[i][0],
          event: "PUZZLE_SOLVED",
          targets: [id],
        })),
      ),
    }),
    c.defineQuest({
      id: "MQ16",
      title: "An Extra Seat",
      description:
        "Find a place for the passenger missing from the manifest. Return to the train through East Station if you leave.",
      goals: chain(
        film("S09b", "Offer the split ticket to Eira"),
        clue("twoRooms", "Compare the doorway and staircase"),
        clue("lostSpan", "Rebuild the missing path"),
        clue("horizon", "Align the two horizon fragments"),
        ability("realityStitch", "Accept Eira’s gift"),
        clue("stitched", "U · Preview, then confirm and cross the seam"),
        clue("blankSeat", "Search the historical manifest for Yuna"),
        clue("sourceCheck", "Y · Ask Nemu about the blank line"),
        film("S10", "Listen to Yuna’s first memories"),
        {
          id: "answer",
          event: "DIALOGUE_COMPLETED",
          targets: ["ownLife"],
          text: "Answer Yuna",
        },
        film("S10b", "Share the quiet with Yuna"),
        clue("sevenLines", "Examine seven independent responses"),
        clue("lastWarning", "Speak to 327 at the rear window"),
        clue("backAtEast", "Return to East Station"),
        clue("sevenMarks", "Q · Inspect the seven fountain marks", [0, 3]),
        clue("heartDoor", "U · Join the basin’s two halves", [0, 3]),
      ),
    }),
    installHeart(c, d),
    d.register({
      id: "lastService",
      npc: "npc.ben",
      once: true,
      when: { stage: "MQ15" },
      priority: 100,
      entry: "last",
      nodes: {
        last: { text: "The last train?", next: "years" },
        years: { text: "I haven't seen it arrive in years.", next: "waiting" },
        waiting: { text: "Though I suspect you've been waiting for it." },
      },
    }),
    d.register({
      id: "ownLife",
      npc: "npc.yuna",
      once: true,
      priority: 110,
      when: { all: [{ stage: "MQ16" }, { has: "cinematics", id: "S10" }] },
      entry: "answer",
      nodes: {
        answer: {
          text: "Is there a place for someone like me?",
          canClose: false,
          responses: (["own", "real", "stop"] as const).map((id, i) => ({
            id,
            next: id,
            text: [
              "You have memories of your own.",
              "You don't need a past to be real.",
              "What happens if the machine stops?",
            ][i],
            effect: { decision: { key: "tomorrowReply", option: id } },
          })),
        },
        own: {
          text: "Then I’ll keep the morning we met. Even the part where my voice shook.",
        },
        real: {
          text: "I’m here now. Will you sit with me for a little while?",
        },
        stop: {
          text: "I don’t know. I’m afraid the last thing I’ll remember is being afraid.",
        },
      },
    }),
    c.bus.on("QUEST_AVAILABLE", (id) => {
      if (id === "MQ14" || id === "MQ15" || id === "MQ16" || id === "MQ17") {
        c.startQuest(id);
        c.createCheckpoint(
          "refuge",
          id === "MQ17" ? { ...station, x: 0, z: 5 } : station,
        );
      }
    }),
    ...(["CINEMATIC_COMPLETED", "CINEMATIC_SKIPPED"] as const).map((e) =>
      c.bus.on(e, (id) => {
        if (id === "S08") {
          c.setStoryFlag("extraction");
          c.setStoryFlag("prior327");
        }
        if (id === "S09b") c.encounterGuardian("eira");
        if (id === "S10") {
          c.setStoryFlag("emergence");
          c.collectClue("certificate");
        }
      }),
    ),
  ];
  return () => off.forEach((fn) => fn());
}
function lines(speaker: Caption["speaker"], ...text: string[]): Caption[] {
  return text.map((text, i) => ({
    speaker,
    text,
    at: i * 4 + 0.35,
    until: i * 4 + 4,
  }));
}
const quiet = {
  volume: [{ at: 0, value: 0.05 }],
  ambient: [{ at: 0, value: 0.08 }],
};
export const passengerFilms: Cinematic[] = [
  {
    id: "S08",
    duration: 17,
    camera: [
      { at: 0, from: [1096, 3, 0], look: [1100, 1, -6] },
      { at: 17, from: [1101, 1.65, -3.5], look: [1100, 1.5, -6] },
    ],
    player: [{ at: 0, point: [1098, 0, -5], face: 1.8 }],
    pet: [
      { at: 0, point: [1098, 0, -4], face: 2 },
      { at: 5, point: [1099, 0, -6], face: 1.57 },
    ],
    lines: lines(
      "Recording",
      "Four words missing. Four units of fuel.",
      "I am Aoi, iteration 327. The repair left me here.",
      "Every time the machine holds this town together, someone loses a memory.",
      "I want to switch it off. Come see what that would mean.",
    ),
  },
  {
    id: "S09",
    duration: 14,
    hour: [{ at: 0, value: 23.94 }],
    camera: [
      { at: 0, from: [182, 2, 94], look: [185, 1, 89] },
      { at: 7, from: [187, 3, 95], look: [184, 1, 89] },
      { at: 7.1, ease: "cut", from: [194, 4, 94], look: [188, 1, 86] },
      { at: 14, from: [191, 2, 91], look: [186, 1, 86] },
    ],
    player: [{ at: 0, point: [186, 0, 90], face: 3.14 }],
    pet: [{ at: 0, point: [185.6, 0, 90], face: 3.14 }],
    lines: lines(
      "327",
      "When the clock strikes twelve, step aboard.",
      "Whatever you find inside, remember what I told you.",
    ),
  },
  {
    id: "S09b",
    duration: 15,
    camera: [
      { at: 0, from: [1103, 4, 7], look: [1100, 2, -5] },
      { at: 7, from: [1096, 2, 1], look: [1100, 2.6, -6] },
      { at: 15, from: [1101, 2, -1], look: [1100, 2.5, -6] },
    ],
    lines: lines(
      "Eira",
      "Every world leaves something behind.",
      "Every choice creates a path.",
      "Can you accept what your hands have made?",
    ),
  },
  {
    id: "S10",
    ...quiet,
    duration: 30,
    camera: [
      { at: 0, from: [1104, 3, 2], look: [1100, 1, -4] },
      { at: 12, from: [1101, 2, -1], look: [1100, 1, -5] },
      { at: 30, from: [1099, 1.7, -2], look: [1100, 1.3, -5] },
    ],
    lines: [
      ...lines(
        "npc.yuna",
        "I remember our first words. You could see me.",
        "Kai taught me a melody. We watched flowers grow beside the river.",
        "When the town froze, I was frightened. I kept wondering what tomorrow meant.",
      ),
      ...lines(
        "Nemu",
        "There was no human Yuna outside Komorebi.",
        "Long after the disaster, preserved memories touched. A new consciousness was born here.",
      ).map((l) => ({ ...l, at: l.at + 12, until: l.until + 12 })),
      ...lines(
        "npc.yuna",
        "I thought everyone had a life before this.",
        "I thought I was the only one who couldn't remember mine.",
      ).map((l) => ({ ...l, at: l.at + 20, until: l.until + 20 })),
    ],
  },
  {
    id: "S10b",
    ...quiet,
    player: [{ at: 0, point: [1097.5, 0, -4], face: 1.7 }],
    duration: 21,
    camera: [
      { at: 0, from: [1098, 2, -1], look: [1100, 1, -5] },
      { at: 11, from: [1101, 1.4, -2], look: [1100, 0.85, -5] },
      { at: 21, from: [1101, 2.5, 1], look: [1100, 1.7, -6] },
    ],
    pet: [
      { at: 0, point: [1098, 0, 0], face: 2.6 },
      { at: 8, point: [1099.65, 0, -4.4], face: 2.8 },
    ],
    lines: [
      ...lines(
        "npc.yuna",
        "If I was born here...",
        "Where would I go if here disappeared?",
        "Maybe tomorrow is something we have to make ourselves.",
      ),
      {
        at: 13,
        until: 20,
        speaker: "Eira",
        text: "The seven of us answered differently, too. We are alive. We can choose.",
      },
    ],
  },
];
