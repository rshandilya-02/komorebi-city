import type { Campaign } from "./controller.ts";
import type { createDialogue, Conversation } from "./dialogue.ts";
const question: Conversation = {
  id: "mioDirections",
  npc: "npc.mio",
  once: true,
  when: { has: "active", id: "DQ02" },
  entry: "asked",
  nodes: {
    asked: {
      when: { choice: "testMio", option: "ask" },
      otherwise: "declined",
      text: "Follow the lane southwest. Where the road bends toward the beach, look for the old cherry tree.",
    },
    declined: {
      when: { choice: "testMio", option: "decline" },
      otherwise: "offer",
      text: "Of course. Enjoy your walk!",
    },
    offer: {
      text: "I always take the long way home with the last warm loaf. Would you like to know my favorite spot?",
      responses: [
        {
          id: "ask",
          text: "Where do you stop?",
          next: "asked",
          effect: {
            decision: { key: "testMio", option: "ask" },
            flag: "testDirections",
            clue: "cherryPath",
          },
        },
        {
          id: "decline",
          text: "Another time, thank you.",
          next: "declined",
          effect: { decision: { key: "testMio", option: "decline" } },
        },
      ],
    },
  },
};
export function installMio(c: Campaign, d: ReturnType<typeof createDialogue>) {
  const off = [
    c.defineQuest({
      id: "DQ02",
      title: "The Long Way Home",
      description: "Mio has a favorite walk after the bakery closes.",
      goals: [
        {
          id: "talk",
          text: "Finish a conversation with Mio",
          event: "DIALOGUE_COMPLETED",
          targets: ["mioDirections"],
          destination: [3, 7],
        },
      ],
    }),
    d.register(question),
    d.register({
      id: "mioReturn",
      npc: "npc.mio",
      entry: "tree",
      when: { has: "completed", id: "DQ02" },
      nodes: {
        tree: {
          text: "Did you find the cherry tree? A petal landed right in my sandwich yesterday.",
          when: { choice: "testMio", option: "ask" },
          otherwise: "walk",
        },
        walk: {
          text: "Out for another walk? I’ll save you a roll for the way back.",
        },
      },
    }),
  ];
  return () => off.forEach((fn) => fn());
}
export function startMio(c: Campaign) {
  if (!c.getCampaignState().started) c.startCampaign();
  c.offerQuest("DQ02");
  return c.startQuest("DQ02");
}
