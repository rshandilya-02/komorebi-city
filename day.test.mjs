import test from "node:test";
import assert from "node:assert/strict";
import { createCampaign } from "./src/campaign/controller.ts";
import { createDialogue } from "./src/campaign/dialogue.ts";
import { installDay, keyOwned, arrival } from "./src/campaign/day.ts";
import { createDirector } from "./src/campaign/timeline.ts";
function setup(saved) {
  const c = createCampaign(),
    d = createDialogue(c);
  installDay(c, d);
  if (saved) assert.ok(c.loadCampaign(structuredClone(saved)));
  else {
    c.startCampaign();
    c.markCinematicCompleted("S01");
  }
  return { c, d };
}
test("station skip and completion agree", () => {
  for (const skip of [true, false]) {
    const { c } = setup();
    const player = createDirector({
      acquire: () => () => {},
      complete: (id, s) => c.markCinematicCompleted(id, s),
    });
    player.register(arrival);
    player.play("S01a");
    if (skip) player.skip();
    player.tick(12);
    assert.deepEqual(c.getCampaignState().cinematics, ["S01", "S01a"]);
  }
});
test("Ben cancellation, decision restore, single key, home, pet, discoveries and readiness", () => {
  let { c, d } = setup();
  const restore = () => {
    const old = c.getCampaignState();
    ({ c, d } = setup(c.snapshot()));
    assert.deepEqual(c.getCampaignState(), old);
  };
  const next = () => {
    const page = d.current();
    assert.ok(d.advance(page, page.responses.length ? 0 : undefined));
  };
  d.start("Ben", "");
  assert.ok(c.getCampaignState().active.includes("MQ01"));
  next();
  next();
  d.cancel();
  assert.ok(!keyOwned(c.getCampaignState()));
  restore();
  d.start("Ben", "");
  assert.equal(d.current().node, "resumeback");
  while (d.current()) next();
  assert.ok(keyOwned(c.getCampaignState()));
  restore();
  d.start("Ben", "");
  assert.equal(d.current().id, "settling");
  d.cancel();
  c.discoverLocation("square.fountain");
  c.discoverLocation("memory.cherry");
  c.discoverLocation("home.path");
  c.bus.emit("PLAYER_ENTERED_BUILDING", "shop.cafe");
  c.bus.emit("PET_INTERACTED", "pet");
  assert.ok(!c.getCampaignState().completed.includes("MQ01"));
  c.bus.emit("PLAYER_ENTERED_BUILDING", "house.home");
  c.bus.emit("PET_INTERACTED", "pet");
  assert.ok(c.getCampaignState().active.includes("PQ01"));
  restore();
  for (const n of ["Mio", "Mio", "Rei"]) {
    d.start(n, "");
    d.cancel();
  }
  c.discoverLocation("river.middle");
  assert.equal(c.getCampaignState().book.steps.PQ01.people.count, 2);
  restore();
  d.start("Jun", "");
  assert.ok(c.getCampaignState().completed.includes("PQ01"));
  assert.ok(c.mark("events", "clockPause"));
  c.setStoryFlag("firstNightReady");
  restore();
  assert.equal(c.mark("events", "clockPause"), false);
  assert.equal(c.getCampaignState().stage, "MQ02");
});
