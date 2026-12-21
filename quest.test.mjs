import test from "node:test";
import assert from "node:assert/strict";
import { createCampaign } from "./src/campaign/controller.ts";
import {
  startWelcome,
  installScenario,
  welcome,
} from "./src/campaign/scenario.ts";
import { selectTarget } from "./src/campaign/spatial.ts";
import { decode } from "./src/campaign/storage.ts";
import { defaults } from "./src/state.ts";

const point = { x: 0, y: 0, z: 0 };
const item = (id, x, z, options = {}) => ({
  id,
  point: { x, y: 0, z },
  kind: "object",
  space: "",
  label: id,
  run() {},
  ...options,
});
const select = (list, space = "", clear = () => true) =>
  selectTarget(list, point, 0, space, clear)?.id;
test("facing, priority, occlusion, distance and stable tie ownership", () => {
  const a = item("a", 0, 1),
    b = item("b", 0, -1);
  assert.equal(select([b, a]), "a");
  assert.equal(select([a, { ...b, priority: 1 }]), "b");
  assert.equal(
    select([a, b], "", (p) => p.z < 0),
    "b",
  );
  assert.equal(
    select([a, b], "", () => false),
    undefined,
  );
  assert.equal(select([item("far", 0, 3), item("behind", 0, -2)]), undefined);
  assert.equal(select([item("z", 0, 1), a]), "a");
});
test("room scope, height and disabled targets isolate overlapping actions", () => {
  const room = item("inside", 0, 1, { space: "Café" });
  assert.equal(select([room]), undefined);
  assert.equal(select([room], "Library"), undefined);
  assert.equal(select([room], "Café"), "inside");
  assert.equal(
    select([
      item("roof", 0, 0, { point: { ...point, y: 2 } }),
      item("hidden", 0, 0.1, { enabled: () => false }),
    ]),
    undefined,
  );
});
function proof() {
  const c = createCampaign();
  installScenario(c);
  assert(startWelcome(c));
  return c;
}
test("welcome flow honors dependencies, parallel tasks, distinct people and saved progress", () => {
  const c = proof(),
    emit = c.bus.emit;
  emit("LOCATION_VISITED", "square.fountain");
  emit("NPC_INTERACTED", "npc.mio");
  emit("NPC_INTERACTED", "npc.mio");
  emit("PET_INTERACTED", "Pepper");
  const a = c.getCampaignState().book.steps.DQ01;
  assert.equal(a.neighbors.count, 1);
  assert(!a.square && !a.pet);
  emit("LOCATION_VISITED", "square.fountain");
  emit("PET_INTERACTED", "Pepper");
  emit("LOCATION_VISITED", "memory.cherry");
  assert(c.trackQuest(null));
  assert(!c.trackQuest("SQ01"));
  const saved = decode(
    JSON.stringify({
      version: 2,
      ...point,
      yaw: 0,
      face: 0,
      z: 10,
      s: defaults,
      campaign: c.snapshot(),
    }),
  );
  const restored = proof();
  assert(restored.loadCampaign(saved.campaign));
  assert.equal(restored.getCampaignState().book.tracked, null);
  assert(restored.trackQuest("DQ01"));
  const fire = restored.bus.emit;
  fire("NPC_INTERACTED", "npc.mio");
  fire("NPC_INTERACTED", "npc.jun");
  assert(!restored.completeObjective("DQ01.resolve"));
  fire("NPC_INTERACTED", "npc.aki");
  let rewards = 0;
  restored.bus.on("STORY_FLAG_CHANGED", ({ flag }) => {
    if (flag === "testWelcome") rewards++;
  });
  fire("LOCATION_VISITED", "memory.cherry");
  fire("LOCATION_VISITED", "memory.cherry");
  assert(!startWelcome(restored));
  assert.equal(rewards, 1);
  assert.deepEqual(restored.getCampaignState().completed, ["DQ01"]);
  assert.equal(restored.getCampaignState().stage, "MQ01");
  assert.equal(restored.getCampaignState().book.tracked, null);
});
test("numeric, optional, same-event sequence and prerequisites", () => {
  const c = createCampaign();
  c.defineQuest({
    ...welcome,
    id: "MQ01",
    requires: { has: "flags", id: "testFlag" },
    goals: [
      {
        id: "bell",
        text: "Ring twice",
        event: "PLAYER_INTERACTED",
        targets: ["bell"],
        count: 2,
      },
      { id: "bonus", text: "Chat", event: "NPC_INTERACTED", optional: true },
      {
        id: "again",
        text: "Ring again",
        event: "PLAYER_INTERACTED",
        targets: ["bell"],
        after: ["bell"],
      },
    ],
  });
  c.startCampaign();
  assert(!c.startQuest("MQ01"));
  c.setStoryFlag("testFlag");
  assert(c.startQuest("MQ01"));
  const bell = () => c.bus.emit("PLAYER_INTERACTED", "bell");
  bell();
  bell();
  assert(!c.getCampaignState().completed.length);
  bell();
  assert.deepEqual(c.getCampaignState().completed, ["MQ01"]);
});
test("old v2 snapshot and checkpoint get empty books and corrupt progress fails", () => {
  const c = proof();
  c.createCheckpoint("test", { x: 0, z: 10, yaw: 0, face: 0 });
  const s = structuredClone(c.snapshot());
  delete s.progress.book;
  delete s.checkpoint.progress.book;
  const data = {
    version: 2,
    x: 0,
    z: 10,
    yaw: 0,
    face: 0,
    s: defaults,
    campaign: s,
  };
  const migrated = decode(JSON.stringify(data));
  assert.deepEqual(migrated.campaign.checkpoint.progress.book, {
    tracked: null,
    steps: {},
  });
  migrated.campaign.progress.book.steps.DQ01 = {
    hello: { count: -1, seen: [] },
  };
  assert(!decode(JSON.stringify(migrated)));
});
test("definition validation rejects cycles and unreachable distinct counts", () => {
  const c = createCampaign();
  for (const fields of [
    { after: ["a"] },
    { targets: ["npc.mio"], unique: true, count: 2 },
  ]) {
    assert.throws(() =>
      c.defineQuest({
        ...welcome,
        goals: [{ id: "a", event: "NPC_INTERACTED", ...fields }],
      }),
    );
  }
});
test("existing durable clues satisfy newly opened steps without duplicate rewards", () => {
  const c = createCampaign();
  c.defineQuest({
    ...welcome,
    id: "MQ01",
    goals: [
      { id: "pet", event: "PET_INTERACTED", text: "Say hello" },
      {
        id: "reading",
        event: "CLUE_COLLECTED",
        count: 2,
        targets: ["ticket", "paw"],
        after: ["pet"],
        text: "Inspect the evidence",
      },
    ],
  });
  c.startCampaign();
  c.collectClue("ticket");
  c.startQuest("MQ01");
  c.bus.emit("PET_INTERACTED", "Pepper");
  c.bus.emit("CLUE_COLLECTED", "ticket");
  assert.equal(c.getCampaignState().book.steps.MQ01.reading.count, 1);
  c.collectClue("paw");
  assert.deepEqual(c.getCampaignState().completed, ["MQ01"]);
});
