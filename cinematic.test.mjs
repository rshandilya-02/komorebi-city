import { opening } from "./src/campaign/opening.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { welcome, startWelcome } from "./src/campaign/scenario.ts";
import { clocks, createDirector, sample } from "./src/campaign/timeline.ts";
import { fountain } from "./src/campaign/fountain.ts";
import { createCampaign } from "./src/campaign/controller.ts";
import { restrict, restricted, blocked } from "./src/campaign/modes.ts";
test("channel clocks resume without catch-up and reduced motion holds shots", () => {
  const advance = clocks(3);
  assert.deepEqual(advance(2, { environment: true, water: false, npc: true }), {
    environment: 3,
    water: 5,
    clouds: 3,
    npc: 3,
  });
  assert.deepEqual(advance(1, { water: true, clouds: true }), {
    environment: 4,
    water: 5,
    clouds: 3,
    npc: 4,
  });
  assert.deepEqual(advance(1), { environment: 5, water: 6, clouds: 4, npc: 5 });
  assert.deepEqual(sample(scene, 3, true).from, scene.camera[0].from);
  assert.deepEqual(sample(scene, 7, true).from, scene.camera[2].from);
});
test("opening validates, pauses after the announcement and finishes once", () => {
  const results = [];
  const director = createDirector({
    acquire: () => () => {},
    complete: (id, skip) => results.push([id, skip]),
  });
  director.register(opening);
  assert.ok(director.play("S01"));
  for (const k of opening.lines)
    assert.equal(sample(opening, k.at).line.speaker, "Announcement");
  assert.equal(director.tick(24.5).line, undefined);
  director.tick(8);
  director.skip();
  assert.deepEqual(results, [["S01", false]]);
});
const scene = {
  ...fountain(11),
  id: "S01",
  cues: [
    { at: 0, name: "open" },
    { at: 4, name: "bell" },
  ],
};
test("eased camera, hard cut, independently staged actors, frozen night and fades", () => {
  assert.deepEqual(sample(scene, 2.3).from, [-2, 3.65, 12]);
  assert.equal(sample(scene, 0).fade, -1);
  assert.deepEqual(sample(scene, 4.99).from, scene.camera[1].from);
  assert.deepEqual(sample(scene, 5).from, scene.camera[2].from);
  assert.equal(sample(scene, 4.1).player.speed, 0);
  assert.ok(sample(scene, 4.1).pet.speed > 0);
  assert.equal(sample(scene, 8).line.speaker, "npc.mio");
  assert.equal(sample(scene, 8).freeze.environment, true);
  const end = sample(scene, 11.9);
  assert.deepEqual(
    [end.hour, end.fade, end.ambient, end.line],
    [24, 1, 0, undefined],
  );
});
test("skip and natural completion commit identical facts just once", () => {
  function play(skip) {
    const c = createCampaign();
    c.defineQuest({
      ...welcome,
      goals: [
        {
          id: "watch",
          text: "Watch",
          event: "CINEMATIC_COMPLETED",
          targets: ["S01"],
        },
      ],
    });
    assert.ok(startWelcome(c));
    let count = 0;
    const cues = [];
    const player = createDirector({
      acquire: () =>
        restrict({ activity: "CINEMATIC", block: ["move", "camera"] }),
      complete(id, s) {
        assert.equal(s, skip);
        count++;
        assert.ok(c.markCinematicCompleted(id, s));
      },
      cue: (_, name) => cues.push(name),
    });
    player.register(scene);
    assert.ok(player.play("S01"));
    assert.ok(!player.play("S01"));
    assert.ok(restricted(true) && blocked("camera"));
    const frame = player.tick(1);
    player.toggle();
    assert.deepEqual(player.tick(20), frame);
    player.toggle();
    player.tick(4);
    player.tick(0);
    assert.deepEqual(cues, ["open", "bell"]);
    if (skip) player.skip();
    player.tick(30);
    player.skip();
    player.cancel();
    assert.equal(count, 1);
    assert.ok(!restricted());
    assert.ok(c.hasStoryFlag("testWelcome"));
    assert.equal(c.markCinematicCompleted("S01", !skip), false);
    return c.getCampaignState();
  }
  assert.deepEqual(play(false), play(true));
});
test("invalid definitions, disposal, cancellation and cue errors release ownership", () => {
  let locks = 0;
  const player = createDirector({
    acquire() {
      locks++;
      return () => locks--;
    },
    complete: () => assert.fail(),
    cue() {
      throw Error("interrupted");
    },
  });
  for (const d of [
    { duration: 0 },
    { camera: [] },
    { lines: [{ at: 2, until: 30 }] },
    { light: [{ at: 0, value: NaN }] },
  ])
    assert.throws(() => player.register({ ...scene, ...d }));
  const off = player.register(scene);
  assert.throws(() => player.register(scene));
  player.play("S01");
  player.cancel();
  player.cancel();
  assert.equal(locks, 0);
  player.play("S01");
  assert.throws(() => player.tick(1), /interrupted/);
  assert.equal(locks, 0);
  player.play("S01");
  off();
  assert.equal(locks, 0);
  assert.equal(player.play("S01"), false);
});
