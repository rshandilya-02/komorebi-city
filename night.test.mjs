import test from "node:test";
import assert from "node:assert/strict";
import { createCampaign } from "./src/campaign/controller.ts";
import { createDialogue } from "./src/campaign/dialogue.ts";
import { installDay } from "./src/campaign/day.ts";
import {
  beginNight,
  nightMinute,
  nightEvent,
  dawn,
  installNight,
  reveal,
  whiteout,
} from "./src/campaign/night.ts";
import { createDirector, clocks } from "./src/campaign/timeline.ts";
import { route } from "./src/campaign/guide.ts";
function setup() {
  const c = createCampaign(),
    d = createDialogue(c);
  installDay(c, d);
  installNight(c, d);
  c.startCampaign();
  c.markCinematicCompleted("S01");
  c.recordNPCMeeting("npc.ben");
  c.startQuest("MQ01");
  c.finishDialogue("houseKey");
  c.bus.emit("DIALOGUE_COMPLETED", "houseKey");
  c.discoverLocation("home.path");
  c.bus.emit("PLAYER_ENTERED_BUILDING", "house.home");
  c.bus.emit("PET_INTERACTED", "cat");
  assert.equal(beginNight(c), false);
  for (const id of ["npc.rei", "npc.mio", "npc.jun"]) c.recordNPCMeeting(id);
  for (const id of ["square.fountain", "river.middle", "memory.cherry"])
    c.discoverLocation(id);
  assert.equal(beginNight(c), false);
  c.setStoryFlag("firstNightReady");
  return { c, d };
}
test("narrative appointment, guide, reveal, reset and checkpoint agree on skip", () => {
  function run(skip) {
    const { c, d } = setup(),
      before = c.snapshot();
    assert.ok(beginNight(c));
    assert.ok(!beginNight(c));
    const advance = clocks(2);
    for (const t of [0, 2, 4]) c.advanceTime(nightMinute(t));
    assert.ok(!c.getCampaignState().events.includes("stillWater"));
    c.advanceTime(nightMinute(6));
    assert.ok(c.getCampaignState().events.includes("stillWater"));
    assert.ok(!nightEvent(c, "stillWater"));
    assert.equal(advance(3, { environment: true, npc: true }).water, 2);
    assert.equal(advance(1).water, 3);
    assert.ok(nightEvent(c, "lampReached"));
    assert.ok(!nightEvent(c, "lampReached"));
    const player = createDirector({
      acquire: () => () => {},
      complete: (id, s) => c.markCinematicCompleted(id, s),
    });
    for (const def of [reveal, whiteout]) {
      player.register(def);
      assert.ok(player.play(def.id));
      if (skip) player.skip();
      player.tick(40);
      if (def === reveal) {
        d.start("Yuna", "");
        assert.ok(!d.cancel());
        while (d.current()) {
          const page = d.current();
          assert.ok(d.advance(page, page.responses.length ? 1 : undefined));
        }
      }
      const recovery = createCampaign();
      assert.ok(recovery.loadCampaign(before));
      assert.equal(recovery.getCurrentStoryStage(), "MQ02");
    }
    assert.ok(dawn(c));
    assert.ok(!dawn(c));
    assert.equal(c.getCurrentChapter(), "chapter1");
    assert.equal(c.minute(), 420);
    assert.ok(c.collectClue("blueFeather"));
    assert.ok(!c.collectClue("blueFeather"));
    const after = createCampaign();
    assert.ok(after.loadCampaign(c.snapshot()));
    assert.equal(after.snapshot().checkpoint.progress.stage, "MQ03");
    return c.getCampaignState().completed;
  }
  assert.deepEqual(run(false), run(true));
});
test("pet detours around solid obstacles and rejects sealed routes", () => {
  const start = { x: 0, z: 0 },
    end = { x: 3, z: 0 };
  const free = (x, z) => x !== 1 || z > 1;
  const path = route(start, end, free);
  assert.ok(path.some((a) => a.z > 1) && path.every((a) => free(a.x, a.z)));
  assert.deepEqual(
    route(start, end, () => false),
    [],
  );
});
