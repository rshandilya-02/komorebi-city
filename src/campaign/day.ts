import type { Campaign } from "./controller.ts";
import type { Conversation, createDialogue } from "./dialogue.ts";
import { npcs } from "./ids.ts";
import type { Condition, Progress } from "./model.ts";
import type { Cinematic } from "./timeline.ts";
export const arrival: Cinematic = {
  id: "S01a",
  duration: 11,
  camera: [
    { at: 0, from: [169, 5, 98], look: [179, 2, 85] },
    { at: 4, from: [173, 3, 94], look: [179, 1, 87] },
    { at: 4.1, ease: "cut", from: [175, 1.7, 87], look: [179, 1, 88] },
    { at: 7, from: [176, 1.6, 87], look: [179, 1, 88.6] },
    { at: 7.1, ease: "cut", from: [177.6, 1.52, 87.2], look: [179, 1.25, 89] },
    { at: 11, from: [178, 1.48, 87.6], look: [179, 1.3, 89] },
  ],
  player: [
    { at: 0, point: [182, 0, 88], face: -1.57 },
    { at: 6.5, point: [179, 0, 88], face: 0 },
  ],
  pet: [
    { at: 0, point: [183, 0, 88], face: -1.57 },
    { at: 7, point: [180, 0, 88], face: -0.75 },
  ],
  hour: [
    { at: 0, value: 17.4 },
    { at: 11, value: 18 },
  ],
  fade: [
    { at: 0, value: -1 },
    { at: 1.2, value: 0 },
  ],
};
export const keyOwned = (p: Progress) => p.fired.includes("dialogue.houseKey");
export const home = [-24, -10.65];
const story: Condition = { has: "cinematics", id: "S01" };
const settled: Condition = { has: "completed", id: "MQ01" };
const conversations: Conversation[] = [
  {
    id: "houseKey",
    npc: "npc.ben",
    once: true,
    priority: 10,
    when: story,
    entry: "hello",
    nodes: {
      hello: { text: "Ah, there you are.", next: "back" },
      back: {
        text: "I was beginning to think you wouldn't come back.",
        responses: (
          [
            ["back", "Come back? I've never been here before."],
            ["met", "Have we met before?"],
            ["thanks", "Thank you."],
          ] as const
        ).map(([option, text]) => ({
          id: option,
          text,
          next: "r" + option,
          effect: { decision: { key: "greeting", option } },
        })),
      },
      rback: {
        text: "Of course. How foolish of me. It's been a long day at the station.",
        next: "sorry",
      },
      rmet: {
        text: "Your face seemed familiar for a moment. Perhaps it's the light.",
        next: "sorry",
      },
      rthanks: { text: "You're very welcome, traveller.", next: "sorry" },
      sorry: { text: "Forgive me. You remind me of someone.", next: "house" },
      house: { text: "Your house is exactly where you left it.", next: "key" },
      key: {
        text: "Take the path past the fountain. You'll find it easily enough.",
        next: "accept",
      },
      accept: {
        text: "Ben holds out a small brass key.",
        responses: [{ id: "take", text: "Take the house key" }],
      },
    },
  },
  {
    id: "bag",
    npc: "npc.ben",
    once: true,
    priority: 5,
    when: {
      all: [
        settled,
        { has: "clues", id: "changedPhoto" },
        { has: "clues", id: "calendar" },
      ],
    },
    entry: "a",
    nodes: {
      a: {
        text: "I could have sworn you were carrying a different bag the last time you arrived.",
        next: "b",
      },
      b: { text: "Well, the evening service is right on time." },
    },
  },
  {
    id: "dream",
    npc: "npc.ben",
    once: true,
    priority: 4,
    when: settled,
    entry: "a",
    nodes: {
      a: { text: "You know, I had the strangest dream last night.", next: "b" },
      b: { text: "Someone just like you stepped off the train.", next: "c" },
      c: { text: "Never mind. These old memories play tricks on me." },
    },
  },
  {
    id: "settling",
    npc: "npc.ben",
    when: story,
    entry: "a",
    nodes: {
      a: { text: "Settling in already?", next: "b" },
      b: { text: "There's always something peaceful about this town." },
    },
  },
  {
    id: "sunlight",
    npc: "npc.mio",
    when: story,
    once: true,
    entry: "a",
    nodes: {
      a: {
        text: "Beautiful afternoon, isn't it? The fountain looks especially lovely in this light.",
        next: "b",
      },
      b: {
        text: "Take your time here. Nobody in Komorebi is in a hurry.",
        responses: [
          { id: "ask", text: "Is it always this peaceful?", next: "c" },
          { id: "bye", text: "Thank you." },
        ],
      },
      c: { text: "Mostly. That's one of the things I love about it." },
    },
  },
  {
    id: "bells",
    npc: "npc.rei",
    once: true,
    when: story,
    entry: "a",
    nodes: {
      a: { text: "I come here whenever I need to think.", next: "b" },
      b: {
        text: "Sometimes, very late at night, I hear bells coming from beneath the lake.",
        responses: [
          { id: "what", text: "Bells? Under the water?", next: "c" },
          { id: "nice", text: "It sounds peaceful.", next: "d" },
        ],
      },
      c: { text: "Strange, isn't it? Perhaps it's only the wind." },
      d: { text: "It is. Until you start wondering where they come from." },
    },
  },
  {
    id: "friend",
    npc: "npc.jun",
    once: true,
    when: story,
    entry: "a",
    nodes: {
      a: { text: "Oh! You're finally—", next: "b" },
      b: {
        text: "Sorry. I thought you were someone else.",
        responses: [
          { id: "who", text: "Who did you think I was?", next: "c" },
          { id: "ok", text: "It's alright.", next: "d" },
        ],
      },
      c: { text: "An old friend. I haven't seen them in a very long time." },
      d: { text: "Thank you for understanding." },
    },
  },
];
export function installDay(c: Campaign, d: ReturnType<typeof createDialogue>) {
  const key = conversations[0];
  // Re-enter a chosen branch if interrupted before the handoff.
  const nodes = { ...key.nodes };
  for (const option of ["back", "met", "thanks"] as const)
    nodes["resume" + option] = {
      ...nodes["r" + option],
      when: { choice: "greeting", option },
      otherwise:
        option === "back"
          ? "resumemet"
          : option === "met"
            ? "resumethanks"
            : "hello",
    };
  const startDay = () => {
    if (c.getCampaignState().available.includes("PQ01") || c.offerQuest("PQ01"))
      c.startQuest("PQ01");
  };
  const off = [
    d.register({ ...key, nodes, entry: "resumeback" }),
    ...conversations.slice(1).map((x) => d.register(x)),
    c.defineQuest({
      id: "MQ01",
      title: "Welcome to Komorebi",
      description:
        "The station master has welcomed you to Komorebi. Find your new home and settle in with your companion.",
      requires: story,
      goals: [
        {
          id: "ben",
          text: "Speak to the station master",
          event: "NPC_MET",
          targets: ["npc.ben"],
        },
        {
          id: "key",
          text: "Receive the house key from Ben",
          destination: [179, 89],
          event: "DIALOGUE_COMPLETED",
          targets: ["houseKey"],
          after: ["ben"],
        },
        {
          id: "find",
          text: "Find Home past the fountain",
          destination: [-24, -11],
          event: "LANDMARK_DISCOVERED",
          targets: ["home.path"],
          after: ["key"],
        },
        {
          id: "enter",
          text: "Enter Home",
          destination: [-24, -11],
          event: "PLAYER_ENTERED_BUILDING",
          targets: ["house.home"],
          after: ["find"],
        },
        {
          id: "pet",
          text: "Pet your companion (P)",
          event: "PET_INTERACTED",
          after: ["enter"],
        },
      ],
    }),
    c.defineQuest({
      id: "PQ01",
      title: "A Little Piece of Home",
      description:
        "Take some time to explore Komorebi and get to know the people who call it home.",
      requires: settled,
      goals: [
        {
          id: "people",
          text: "Meet villagers",
          event: "NPC_MET",
          targets: npcs.filter((n) => n !== "npc.ben" && n !== "npc.yuna"),
          unique: true,
          count: 3,
        },
        {
          id: "water",
          text: "Visit the town fountain",
          event: "LANDMARK_DISCOVERED",
          targets: ["square.fountain"],
          destination: [0, 0],
        },
        {
          id: "river",
          text: "Visit the riverside",
          event: "LANDMARK_DISCOVERED",
          targets: ["river.middle"],
          destination: [39, 7],
        },
        {
          id: "tree",
          text: "Visit Old Cherry",
          event: "LANDMARK_DISCOVERED",
          targets: ["memory.cherry"],
          destination: [-86, 118],
        },
      ],
    }),
    c.bus.on("NPC_INTERACTED", (n) => {
      if (n === "npc.ben" && c.hasCompletedCinematic("S01"))
        c.startQuest("MQ01");
    }),
    c.bus.on("QUEST_COMPLETED", (q) => {
      if (q === "MQ01") startDay();
    }),
    c.bus.on("CAMPAIGN_LOADED", () => {
      const p = c.getCampaignState();
      if (
        p.completed.includes("MQ01") &&
        !p.completed.includes("PQ01") &&
        !p.active.includes("PQ01")
      )
        startDay();
    }),
  ];
  return () => off.forEach((f) => f());
}
