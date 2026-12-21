import test from "node:test";
import assert from "node:assert/strict";
import { createCampaign } from "./src/campaign/controller.ts";
import { eventBus } from "./src/campaign/events.ts";
import { matches, fresh, validSnapshot } from "./src/campaign/model.ts";
import { repository, decode } from "./src/campaign/storage.ts";
import { installScenario } from "./src/campaign/scenario.ts";
import { defaults } from "./src/state.ts";
import { restrict, blocked, clearModes } from "./src/campaign/modes.ts";
const pos = { x: 0, z: 10, face: 3, yaw: 1 };
const legacy = JSON.stringify({
  version: 1,
  ...pos,
  s: {
    ...defaults,
    buddy: "Pepper",
    pet: "Shiba Inu",
    quality: "High",
    music: 0.17,
    found: ["Old cherry", "Other"],
  },
});
const memory = () => {
  const data = new Map([["komorebi.v1", legacy]]);
  return {
    data,
    db: repository(() => ({
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    })),
  };
};
function started() {
  const c = createCampaign();
  assert(c.startCampaign());
  return c;
}
function resolve(c, q) {
  assert(c.startQuest(q));
  assert(c.completeObjective(q + ".entry"));
  assert(c.completeObjective(q + ".resolve"));
}
test("empty, opt in, single start, independent reset", () => {
  const c = createCampaign();
  assert.deepEqual(c.snapshot(), fresh());
  assert(!c.recordNPCMeeting("npc.mio"));
  assert(c.startCampaign());
  assert(!c.startCampaign());
  c.resetCampaign();
  assert.deepEqual(c.snapshot(), fresh());
});
test("prefix, objective order, chapter and transition guards", () => {
  const c = started();
  assert(!c.advanceStoryStage("MQ05"));
  assert(!c.completeObjective("MQ01.resolve"));
  resolve(c, "MQ01");
  assert(!c.completeChapter("prologue"));
  assert(c.advanceStoryStage("MQ02"));
  assert(!c.completeChapter("prologue"));
  resolve(c, "MQ02");
  assert(c.completeChapter("prologue"));
  assert.equal(c.getCurrentChapter(), "chapter1");
  assert(!c.advanceStoryStage("MQ01"));
  assert(!c.startQuest("MQ04"));
});
test("nested deterministic conditions, choices, flags and relationship bounds", () => {
  const c = started();
  assert(c.setStoryFlag("appointment"));
  assert(!c.setStoryFlag("appointment"));
  assert(c.setStoryFlag("appointment", false));
  assert(c.recordNPCMeeting("npc.mio"));
  assert(c.setRelationship("npc.mio", 50));
  assert(!c.setRelationship("npc.mio", 101));
  assert(c.recordChoice({ key: "seat", option: "aisle" }));
  assert(!c.recordChoice({ key: "seat", option: "window" }));
  const old = structuredClone(c.snapshot());
  assert(
    matches(c.getCampaignState(), {
      all: [
        { not: { has: "flags", id: "appointment" } },
        {
          any: [
            { stage: "MQ05" },
            {
              all: [
                { has: "met", id: "npc.mio" },
                { relationship: "npc.mio", min: 49 },
                { choice: "seat", option: "aisle" },
              ],
            },
          ],
        },
      ],
    }),
  );
  assert.deepEqual(c.snapshot(), old);
});
test("unsubscribe, once, deduplication, cleanup and bounded cycles", () => {
  const bus = eventBus();
  let n = 0;
  const fn = () => n++;
  const off = bus.on("PET_INTERACTED", fn);
  bus.on("PET_INTERACTED", fn);
  bus.once("PET_INTERACTED", () => (n += 10));
  bus.emit("PET_INTERACTED", "pet");
  bus.emit("PET_INTERACTED", "pet");
  off();
  bus.emit("PET_INTERACTED", "pet");
  assert.equal(n, 12);
  bus.on("PET_INTERACTED", () => bus.emit("PET_INTERACTED", "pet"));
  assert.throws(() => bus.emit("PET_INTERACTED", "pet"), /cycle/);
  bus.clear();
  bus.emit("PET_INTERACTED", "pet");
});
test("encounter, stage gating, atomic bond and no duplicate rewards", () => {
  const c = started();
  let n = 0;
  c.bus.on("ABILITY_UNLOCKED", () => n++);
  assert(!c.unlockAbility("echoVision"));
  for (const q of ["MQ01", "MQ02", "MQ03"]) {
    resolve(c, q);
    assert(c.completeQuest(q));
  }
  assert(c.encounterGuardian("luma"));
  assert(c.unlockAbility("echoVision"));
  assert(!c.bondGuardian("luma"));
  assert(!c.unlockAbility("echoVision"));
  for (const [fn, id] of [
    [c.recoverMemory, "bread"],
    [c.markPuzzleSolved, "P01"],
    [c.markCinematicCompleted, "S01"],
    [c.collectClue, "paw"],
  ]) {
    assert(fn(id));
    assert(!fn(id));
  }
  assert(c.loadCampaign(JSON.parse(JSON.stringify(c.snapshot()))));
  assert.equal(n, 1);
});
test("optional proofs require completed quest and count once", () => {
  const c = started();
  assert(!c.offerQuest("SQ01"));
  for (const q of ["MQ01", "MQ02"]) {
    resolve(c, q);
    assert(c.completeQuest(q));
  }
  assert(!c.createNewMemory("SQ01"));
  assert(c.offerQuest("SQ01"));
  assert(c.suspendQuest("SQ01"));
  assert(!c.startQuest("SQ01"));
  assert(c.offerQuest("SQ01"));
  resolve(c, "SQ01");
  assert(c.completeQuest("SQ01"));
  assert(c.createNewMemory("SQ01"));
  assert(!c.createNewMemory("SQ01"));
  assert(!c.summary().eligible);
});
test("legacy read is pure, migration preserves profile, position and names", () => {
  const { db, data } = memory(),
    a = db.read();
  assert.equal(data.size, 1);
  assert.equal(a.version, 2);
  assert.deepEqual(a.s, JSON.parse(legacy).s);
  assert(db.write(a));
  assert.equal(data.get("komorebi.v1"), legacy);
  assert.deepEqual(db.read(), a);
  assert(!decode(legacy.replace("High", "bogus"), true));
  assert(!decode("{", true));
});
test("round trip, rollback on corruption and profile-preserving reset", () => {
  const { db, data } = memory(),
    a = db.read(),
    c = started();
  c.recordNPCMeeting("npc.mio");
  a.campaign = c.snapshot();
  assert(db.write(a));
  c.resetCampaign();
  assert(db.write({ ...a, campaign: c.snapshot() }));
  assert.deepEqual(db.read().s, a.s);
  assert(!db.read().campaign.progress.started);
  data.set("komorebi.v2", "{bad");
  assert.deepEqual(db.read(), a);
  data.set("komorebi.v2", '{"version":3}');
  assert(!db.read());
  assert(!db.write(a));
});
test("bad data, out-of-world and unknown identifiers rejected", () => {
  const c = started();
  for (const bad of [
    { stage: "MQ14" },
    { locations: ["missing"] },
    { guardians: ["kiro"] },
    { minute: 1500 },
    { met: ["npc.mio", "npc.mio"] },
    { flags: null },
  ]) {
    const s = structuredClone(c.snapshot());
    Object.assign(s.progress, bad);
    assert(!validSnapshot(s));
    assert(!c.loadCampaign(s));
  }
  assert(!c.createCheckpoint("test", { ...pos, x: 501 }));
});
test("quota and unavailable storage do not destroy previous data", () => {
  const db = repository(() => {
    throw Error("denied");
  });
  assert(!db.read());
  assert(!db.write(null));
  const quota = repository(() => ({
    getItem: (k) => (k === "komorebi.v1" ? legacy : null),
    setItem() {
      throw Error("quota");
    },
  }));
  assert(!quota.write(quota.read()));
  assert(quota.read());
});
test("checkpoint restores story and time only after safe placement", () => {
  const c = started();
  c.collectClue("ticket");
  c.advanceTime(950);
  assert(c.createCheckpoint("home", pos));
  assert(c.createCheckpoint("test", pos));
  assert(!("checkpoint" in c.snapshot().checkpoint.progress));
  c.advanceTime(1000);
  c.collectClue("paw");
  assert(!c.restoreCheckpoint(() => false));
  assert.equal(c.minute(), 1000);
  assert(c.restoreCheckpoint((v) => v.x === 0));
  assert.equal(c.minute(), 950);
  assert.deepEqual(c.getCampaignState().clues, ["ticket"]);
});
test("time crossing, manual clock independence, load and reset suppression", () => {
  const c = started();
  let n = 0;
  c.bus.on("NARRATIVE_TIME_REACHED", () => n++);
  c.bus.emit("TIME_CHANGED", 23);
  c.advanceTime(1430);
  assert.equal(n, 0);
  resolve(c, "MQ01");
  c.completeQuest("MQ01");
  c.startQuest("MQ02");
  c.setStoryFlag("appointment");
  c.resetTime("loop");
  const off = c.overrideTime(1400);
  assert.equal(c.minute(), 1400);
  off();
  c.advanceTime(1426);
  assert.equal(n, 0);
  c.advanceTime(1435);
  assert.equal(n, 1);
  c.loadCampaign(c.snapshot());
  c.resetTime("loop");
  c.advanceTime(1439);
  assert.equal(n, 1);
});
test("nested locks release independently", () => {
  const first = restrict({ activity: "PUZZLE", block: ["move"] });
  const second = restrict({ activity: "CINEMATIC", block: ["camera", "move"] });
  first();
  assert(blocked("move"));
  second();
  assert(!blocked("camera"));
  clearModes();
});
test("real scenario definitions, ordering, cleanup and durable one-shot ledger", () => {
  const c = started();
  const off = installScenario(c);
  const visit = () => c.bus.emit("PLAYER_ENTERED_BUILDING", "shop.cafe");
  let n = 0;
  c.bus.on("SUPERNATURAL_EVENT_TRIGGERED", () => n++);
  visit();
  assert.equal(n, 0);
  c.recordNPCMeeting("npc.mio");
  c.bus.emit("NPC_INTERACTED", "npc.mio");
  visit();
  visit();
  c.bus.emit("PET_INTERACTED", "Mochi");
  assert(c.hasStoryFlag("testComplete"));
  assert.equal(n, 1);
  off();
  installScenario(c);
  c.loadCampaign(JSON.parse(JSON.stringify(c.snapshot())));
  visit();
  assert.equal(n, 1);
  assert.deepEqual(c.getCampaignState().fired, [
    "test.mio",
    "test.cafe",
    "test.pet",
  ]);
});
test("early content, invalid flags and snapshot mutation are rejected", () => {
  const c = started();
  assert(!c.setStoryFlag("operator"));
  assert(!c.markPuzzleSolved("P36"));
  assert(!c.markCinematicCompleted("S10"));
  assert(!c.offerQuest("SQ02"));
  assert.throws(() => c.getCampaignState().flags.push("operator"), TypeError);
  assert(!c.hasStoryFlag("operator"));
});
test("trigger priority, repeat and unregister", () => {
  const c = started();
  const low = c.register({
    id: "low",
    event: "PET_INTERACTED",
    when: { has: "flags", id: "testFlag" },
    actions: [{ flag: "testComplete" }],
  });
  const high = c.register({
    id: "high",
    event: "PET_INTERACTED",
    priority: 10,
    repeat: true,
    actions: [{ flag: "testFlag" }],
  });
  c.bus.emit("PET_INTERACTED", "Pepper");
  assert(c.hasStoryFlag("testComplete"));
  c.setStoryFlag("testFlag", false);
  c.bus.emit("PET_INTERACTED", "Pepper");
  assert(c.hasStoryFlag("testFlag"));
  low();
  high();
  c.setStoryFlag("testFlag", false);
  c.bus.emit("PET_INTERACTED", "Pepper");
  assert(!c.hasStoryFlag("testFlag"));
});
