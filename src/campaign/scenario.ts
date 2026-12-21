import type { Campaign } from "./controller.ts";
import type { Definition } from "./quests.ts";
export const welcome: Definition = {
  id: "DQ01",
  title: "Getting to Know Komorebi",
  description:
    "Say hello around town, spend a moment with your companion, then follow the lane southwest to the old cherry tree.",
  goals: [
    { id: "hello", text: "Speak to a villager", event: "NPC_INTERACTED" },
    {
      id: "square",
      text: "Visit the fountain in the central square",
      event: "LOCATION_VISITED",
      targets: ["square.fountain"],
      after: ["hello"],
      destination: [0, 0],
    },
    {
      id: "neighbors",
      text: "Meet three different villagers",
      event: "NPC_INTERACTED",
      count: 3,
      unique: true,
    },
    {
      id: "pet",
      text: "Pet your companion · P",
      event: "PET_INTERACTED",
      after: ["square"],
    },
    {
      id: "cherry",
      text: "Visit Old cherry in Garden Lane",
      event: "LOCATION_VISITED",
      targets: ["memory.cherry"],
      after: ["square", "neighbors", "pet"],
      destination: [-86, 118],
    },
  ],
  reward: "testWelcome",
};
export function startWelcome(c: Campaign) {
  if (!c.getCampaignState().started) c.startCampaign();
  c.offerQuest("DQ01");
  return c.startQuest("DQ01");
}
export function installScenario(c: Campaign) {
  const remove = [
    c.defineQuest(welcome),
    c.register({
      id: "test.mio",
      event: "NPC_INTERACTED",
      filter: (n) => n === "npc.mio",
      when: { has: "met", id: "npc.mio" },
      actions: [{ flag: "testFlag" }],
    }),
    c.register({
      id: "test.cafe",
      event: "PLAYER_ENTERED_BUILDING",
      filter: (b) => b === "shop.cafe",
      when: {
        all: [
          { has: "met", id: "npc.mio" },
          { has: "flags", id: "testFlag" },
        ],
      },
      actions: [{ discover: "test.discovery" }, { world: "test.return" }],
    }),
    c.register({
      id: "test.pet",
      event: "PET_INTERACTED",
      when: { has: "locations", id: "test.discovery" },
      actions: [{ flag: "testComplete" }],
    }),
  ];
  return () => remove.forEach((off) => off());
}
