import { installForest } from "./forest.ts";
import type { Campaign } from "./controller.ts";
import type { createDialogue, Conversation } from "./dialogue.ts";
import type { Cinematic } from "./timeline.ts";
import type { Progress } from "./model.ts";
export const ready = (s: Progress) =>
  s.stage === "MQ02" &&
  s.completed.includes("MQ01") &&
  s.completed.includes("PQ01") &&
  s.flags.includes("firstNightReady") &&
  !s.flags.includes("resetSeen");
export const nightMinute = (t: number) => 1424 + Math.min(3, Math.floor(t / 2));
export const nightHome = { x: -24, z: -10, yaw: 0, face: Math.PI };
export function beginNight(c: Campaign) {
  if (!ready(c.getCampaignState()) || !c.startQuest("MQ02")) return false;
  c.setStoryFlag("appointment");
  c.advanceTime(1424);
  c.bus.emit("PLAYER_INTERACTED", "home.rest");
  return true;
}
export function nightEvent(c: Campaign, id: "stillWater" | "lampReached") {
  if (!c.getCampaignState().active.includes("MQ02") || !c.mark("events", id))
    return false;
  c.bus.emit("SUPERNATURAL_EVENT_TRIGGERED", id);
  return true;
}
export function dawn(c: Campaign) {
  if (
    !c.hasCompletedCinematic("S02b") ||
    !c.getCampaignState().active.includes("MQ02") ||
    !c.getCampaignState().fired.includes("dialogue.firstYuna")
  )
    return false;
  c.resetTime("loop", 420);
  c.setStoryFlag("appointment", false);
  c.bus.emit("PLAYER_INTERACTED", "home.wake");
  c.startQuest("MQ03");
  return c.createCheckpoint("home", nightHome);
}
const yuna: Conversation = {
  id: "firstYuna",
  npc: "npc.yuna",
  entry: "see",
  once: true,
  when: { has: "cinematics", id: "S02" },
  nodes: {
    see: { text: "You can see it too...", next: "again" },
    again: {
      text: "...this time?",
      responses: [
        { id: "name", text: "Who are you?", next: "name" },
        { id: "whale", text: "What was that creature?", next: "whale" },
        { id: "pet", text: "Why does my companion know you?", next: "pet" },
      ],
    },
    name: { text: "I'm Yuna. I was hoping you'd remember me.", next: "clock" },
    whale: {
      text: "A whale, I think. Although I've never seen one swim in water.",
      next: "clock",
    },
    pet: {
      text: "Your little friend always recognizes me. Some things are harder to forget.",
      next: "clock",
    },
    clock: { text: "Oh. It's happening again.", next: "afraid" },
    afraid: { text: "Please don't be afraid.", next: "bye" },
    bye: { text: "See you tomorrow." },
  },
};
for (const n of Object.values(yuna.nodes)) n.canClose = false;
export function installNight(
  c: Campaign,
  d: ReturnType<typeof createDialogue>,
) {
  const off = [
    c.defineQuest({
      id: "MQ02",
      title: "The Night That Stood Still",
      description: "Something has changed in the square.",
      requires: {
        all: [
          { has: "completed", id: "PQ01" },
          { has: "flags", id: "firstNightReady" },
        ],
      },
      reward: "resetSeen",
      goals: [
        {
          id: "rest",
          text: "Rest at home",
          event: "PLAYER_INTERACTED",
          targets: ["home.rest"],
        },
        {
          id: "silence",
          text: "Investigate the strange silence",
          event: "SUPERNATURAL_EVENT_TRIGGERED",
          targets: ["stillWater"],
          after: ["rest"],
        },
        {
          id: "follow",
          text: "Follow your companion.",
          event: "SUPERNATURAL_EVENT_TRIGGERED",
          targets: ["lampReached"],
          after: ["silence"],
          destination: [4, -6],
        },
        {
          id: "sky",
          text: "Witness the celestial creature",
          event: "CINEMATIC_COMPLETED",
          targets: ["S02"],
          after: ["follow"],
        },
        {
          id: "girl",
          text: "Speak to Yuna",
          event: "DIALOGUE_COMPLETED",
          targets: ["firstYuna"],
          after: ["sky"],
        },
        {
          id: "wake",
          text: "Wake in your home",
          event: "PLAYER_INTERACTED",
          targets: ["home.wake"],
          after: ["girl"],
        },
      ],
    }),
    installForest(c, d),
    c.bus.on("NARRATIVE_TIME_REACHED", () => nightEvent(c, "stillWater")),
    d.register(yuna),
    d.register({
      id: "vividDream",
      once: true,
      npc: "npc.mio",
      priority: 12,
      when: { has: "flags", id: "resetSeen" },
      entry: "ask",
      nodes: {
        ask: {
          text: "Good morning! Did you sleep well?",
          responses: [
            {
              id: "ask",
              text: "Did you see the whale last night?",
              next: "answer",
            },
            { id: "fine", text: "Very well, thanks." },
          ],
        },
        answer: {
          text: "A whale? Above the town? Perhaps you had a vivid dream.",
        },
      },
    }),
  ];
  return () => off.forEach((f) => f());
}
const still = {
  hour: [{ at: 0, value: 1427 / 60 }],
  freeze: [{ at: 0, environment: true, npc: true }],
  volume: [{ at: 0, value: 0 }],
  light: [{ at: 0, value: 0.76 }],
};
export const reveal: Cinematic = {
  ...still,
  id: "S02",
  duration: 30,
  camera: [
    { at: 0, from: [10, 6, 5], look: [2, 1, -7] },
    { at: 4, from: [5, 2, -2], look: [4, 1, -7] },
    { at: 4.1, ease: "cut", from: [3.2, 0.63, -7.9], look: [3.7, 0.4, -6.6] },
    { at: 6, from: [3.1, 0.55, -7.65], look: [3.7, 0.44, -6.6] },
    { at: 6.1, ease: "cut", from: [4, 2, -3], look: [4, 6, -20] },
    { at: 10, from: [4, 2, -3], look: [-12, 18, -27] },
    { at: 14, from: [5, 3, -2], look: [-6, 18, -27] },
    { at: 14.1, ease: "cut", from: [-2, 9, 29], look: [-10, 17, -26] },
    { at: 20, from: [3, 9, 27], look: [6, 17, -26] },
    { at: 20.1, ease: "cut", from: [-6, 6, 0], look: [9, 15, -24] },
    { at: 23, from: [-4, 6, 1], look: [14, 16, -24] },
    { at: 23.1, ease: "cut", from: [5, 1.4, -8], look: [4, 1.43, -6] },
    { at: 25, from: [4.8, 1.45, -7.7], look: [4, 1.4, -6] },
    { at: 25.1, ease: "cut", from: [0, 9, 4], look: [45, 14, -38] },
    { at: 29, from: [1, 8, 4], look: [53, 9, -42] },
    { at: 29.1, ease: "cut", from: [2, 1.62, -6.4], look: [4.65, 1.15, -7] },
  ],
  player: [{ at: 0, point: [4, 0, -6], face: Math.PI }],
  pet: [{ at: 0, point: [3.7, 0, -6.6], face: Math.PI }],
};
export const whiteout: Cinematic = {
  ...still,
  id: "S02b",
  duration: 5,
  camera: [
    { at: 0, from: [2, 1.62, -6.4], look: [4.65, 1.15, -7] },
    { at: 5, from: [2.6, 1.5, -6.5], look: [4.7, 1.2, -7] },
  ],
  light: [
    { at: 0, value: 0.8 },
    { at: 0.6, value: 0.62 },
    { at: 3, value: 3 },
  ],
  fade: [
    { at: 0, value: 0 },
    { at: 3, value: 1 },
    { at: 5, value: 1 },
  ],
};
