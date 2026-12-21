import test from "node:test";
import {
  shadows,
  stamps,
  resumeRoom,
  passengerFilms,
  stitch,
  traversable,
  variant,
} from "./src/campaign/passenger.ts";
test("Reality Stitch requires the authored anchor, preview and safe side", () => {
  assert.equal(stitch("ticket", 0, "confirm", 0, 0), 0);
  assert.equal(stitch("ticket", 0, "preview", 0, 8), 0);
  assert.equal(stitch("ticket", 0, "preview", NaN, 0), 0);
  assert.equal(stitch("ticket", 0, "preview", 0, 1), 1);
  assert.equal(stitch("ticket", 1, "cancel", 0, 0), 0);
  assert.equal(stitch("ticket", 1, "confirm", 0, 0), 2);
  assert.equal(stitch("ticket", 2, "undo", 0, -1), 2);
  assert.equal(stitch("ticket", 2, "undo", 0, 1), 0);
  assert.equal(stitch("basin", 2, "undo", 0, 3), 2);
  for (const n of [2, 6, 7, 9]) {
    assert.ok(!traversable(n, 1, 0, -4));
    assert.ok(!traversable(n, 2, 4, -4));
    assert.ok(traversable(n, 2, 0, -4));
    assert.ok(!traversable(n, 2, 0, Infinity));
  }
  assert.ok(
    variant(6, false).door && !variant(6, true).door && variant(6, true).stairs,
  );
  assert.ok(!variant(5, false).companion && variant(5, true).companion);
});
import { clockFilms, works, Moment } from "./src/campaign/clock.ts";
test("bounded local replay, temporary freezes, different speeds and untouched peer", () => {
  const a = new Moment(30, (t) => t),
    other = new Moment(4, (t) => t);
  a.zone(0, 2);
  a.tick(3);
  assert.equal(a.time, 1);
  a.zone(2, 3);
  a.tick(4);
  assert.equal(a.time, 8);
  a.tick(12);
  assert.equal(a.preview(99), 10);
  a.reverse(50);
  a.tick(9);
  assert.equal(a.time, 10);
  a.reverse(6);
  a.tick(4);
  assert.equal(a.time, 10);
  assert.equal(other.time, 0);
  const b = works();
  assert.ok(!b.linked);
  b.gears.splice(0, 3, 1, 2, 0);
  assert.ok(b.linked);
  b.door(1);
  b.door(0);
  assert.equal(b.index, 0);
  b.door(1);
  b.door(2);
  assert.ok(b.door(0));
  b.reset();
  assert.equal(b.index, 0);
});
import {
  films,
  mechanism,
  sample,
  thermal,
  sink,
  ascent,
} from "./src/campaign/wind.ts";
test("mill brake, tune reset and wind boundaries", () => {
  const b = mechanism();
  b.vanes.fill(1);
  assert.ok(!b.aligned);
  b.brake = false;
  assert.ok(b.aligned);
  b.strike(0);
  b.strike(1);
  assert.equal(b.beat, 0);
  b.strike(0);
  b.strike(2);
  assert.ok(b.strike(1));
  assert.ok(sample(thermal, 800, -45, 1)[1] > 0);
  assert.ok(sample(sink, 806, -47, 1)[1] < 0);
  assert.ok(sample(ascent, 151, -172, 1)[1] > 15);
  assert.ok(
    sample({ ...ascent, active: false }, 151, -172, 1).every((v) => !v),
  );
  assert.ok(sample(ascent, 0, 0, 1).every((v) => !v));
});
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
import { forestGuide, guideForest } from "./src/campaign/guide.ts";
import { p, g, state, set } from "./src/state.ts";

test("forest pet waits, retries a blocked route, detours and releases control", () => {
  const start = p.clone(),
    menu = state().menu,
    time = g.t;
  const pet = p.clone();
  const open = (x, z) => z > 9 || z < 8 || Math.abs(x) >= 1;
  try {
    set({ menu: "" });
    forestGuide.target = { x: 0, z: -3 };
    p.z += 6;
    assert.equal(guideForest(pet, 0.1, open).moving, false);
    p.copy(start);
    assert.equal(
      guideForest(pet, 0.1, () => false),
      undefined,
    );
    g.t += 2;
    assert.ok(guideForest(pet, 0.1, open)?.moving);
    for (let i = 0; i < 40; i++) {
      g.t += 0.1;
      p.copy(pet);
      guideForest(pet, 0.1, open);
      assert.ok(open(pet.x, pet.z));
    }
    assert.ok(pet.z < 9);
  } finally {
    forestGuide.target = undefined;
    p.copy(start);
    g.t = time;
    set({ menu });
    assert.equal(guideForest(pet, 0.1, open), undefined);
  }
});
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

import {
  challenge,
  lit,
  look,
  recording,
  markTrial,
  investigated,
} from "./src/campaign/forest.ts";
test("light chain has one solution, reset, mirrored layouts and trial recovery", () => {
  let solutions = 0;
  for (let n = 0; n < 64; n++)
    if (lit([n % 4, (n >> 2) % 4, n >> 4]).every(Boolean)) solutions++;
  assert.equal(solutions, 1);
  const q = challenge();
  assert.ok(!q.rotate(2));
  q.reset();
  for (const i of [0, 0, 1, 1, 2, 2]) assert.ok(!q.rotate(i));
  assert.ok(q.rotate(2));
  assert.ok(!q.cross(2));
  assert.equal(q.row, 0);
  for (const lane of [2, -2, 2]) assert.ok(q.cross(lane));
  assert.equal(q.row, 3);
  q.track(true);
  q.track(false);
  assert.equal(q.prints, 0);
  q.step(0);
  q.fall();
  assert.equal(q.steps, 0);
  q.touch(1);
  assert.equal(q.rune, 0);
  for (const i of [2, 0]) assert.ok(!q.touch(i));
  assert.ok(q.touch(1));
});
import { passage, reservoir, lakeFilms } from "./src/campaign/lake.ts";
test("reservoir alignment, incorrect notes, safe paths and dry exit", () => {
  const b = reservoir();
  for (let i = 0; i < 27; i++) {
    b.signal.splice(0, 3, i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9));
    assert.equal(b.lit, i === 23);
  }
  b.reset();
  b.valves[1] = true;
  assert.equal(b.level, 4);
  b.reset();
  b.valves[0] = b.valves[2] = true;
  assert.equal(b.level, 2);
  b.channels[0] = 3;
  assert.equal(b.filled, false);
  b.channels[1] = 1;
  assert.ok(b.filled);
  b.ring(2);
  b.ring(1);
  assert.equal(b.beat, 0);
  b.ring(2, true);
  assert.equal(b.beat, 0);
  b.flow.fill(true);
  b.ring(2, true);
  b.ring(0, true);
  assert.ok(b.ring(1, true));
  for (const [x, z, id] of [
    [700, 10, "lowWater"],
    [700, -11, "basins"],
    [700, -24, "tide"],
    [709, 0, "press"],
  ]) {
    assert.ok(!passage(x, z, () => false));
    assert.ok(passage(x, z, (k) => k === id));
  }
  assert.ok(passage(700, 22, () => false));
  assert.ok(!passage(700, 0, () => true));
});
import { canStand, bridgeOpen } from "./src/campaign/heart.ts";
test("Heart platforms block walking across unresolved gaps and contain every landing", () => {
  for (let n = 0; n < 11; n++) {
    assert.ok(canStand(n, 0, 0, 8));
    assert.ok(!canStand(n, 0, 0, -2));
    assert.ok(!canStand(n, 3, 6, 2));
    assert.ok(!canStand(n, 3, 0, -12));
    assert.ok(bridgeOpen(n, 3));
    for (let z = 0; z >= -9; z -= 0.2) assert.ok(canStand(n, 3, 0, z));
    assert.ok(!canStand(n, 3, 2, -2));
  }
  for (const [n, step, x] of [
    [5, 2, 4],
    [8, 2, 0],
    [9, 1, 0],
  ]) {
    assert.ok(canStand(n, step, x, -3));
    assert.ok(!canStand(n, step, x, -4.1));
  }
  assert.ok(canStand(11, 0, 4, -3));
});
test("MQ03–18 natural and skipped scenes, all Rei branches, guardian rewards and checkpoints", () => {
  function run(skip) {
    const { c, d } = setup();
    beginNight(c);
    c.advanceTime(1427);
    nightEvent(c, "lampReached");
    c.markCinematicCompleted("S02");
    c.finishDialogue("firstYuna");
    c.bus.emit("DIALOGUE_COMPLETED", "firstYuna");
    c.markCinematicCompleted("S02b");
    assert.ok(dawn(c));
    const save = () => {
      const restored = createCampaign();
      assert.ok(restored.loadCampaign(c.snapshot()));
      assert.deepEqual(restored.getCampaignState(), c.getCampaignState());
    };
    for (const name of ["Jun", "Mio", "Aki"]) {
      d.start(name, "");
      while (d.current()) {
        const page = d.current();
        assert.ok(d.advance(page, page.responses.length ? 0 : undefined));
      }
    }
    assert.ok(!investigated(c.getCampaignState()));
    c.collectClue("blueFeather");
    assert.ok(investigated(c.getCampaignState()));
    save();
    c.discoverLocation("ridge.gate");
    c.discoverLocation("forest.shrine");
    for (const id of ["P02", "P03", "P04"]) {
      assert.ok(c.markPuzzleSolved(id));
      save();
    }
    const player = createDirector({
      acquire: () => () => {},
      complete: (id, s) => c.markCinematicCompleted(id, s),
    });
    function play(def) {
      player.register(def);
      player.play(def.id);
      if (skip) player.skip();
      player.tick(60);
      save();
    }
    play(look);
    assert.ok(!markTrial(c, "starBridge"));
    assert.ok(markTrial(c, "foxTrail"));
    assert.ok(markTrial(c, "starBridge"));
    assert.ok(c.bondGuardian("luma"));
    assert.ok(!c.bondGuardian("luma"));
    assert.ok(c.mark("tutorials", "echoVision"));
    assert.ok(c.collectClue("eastTracks"));
    assert.ok(!c.collectClue("eastTracks"));
    save();
    play(recording);
    assert.equal(c.getCurrentChapter(), "chapter2");
    assert.equal(c.snapshot().checkpoint.id, "threshold");
    assert.deepEqual(c.getCampaignState().active, ["MQ05"]);
    return { c, d, save, play };
  }
  assert.deepEqual(
    run(true).c.getCampaignState().completed,
    run(false).c.getCampaignState().completed,
  );
  function chapter(skip, branch = 0) {
    const { c, d, save, play } = run(skip);
    function speak() {
      d.start("Rei", "");
      const pages = [];
      while (d.current()) {
        const page = d.current();
        pages.push(page.line);
        assert.ok(d.advance(page, page.responses.length ? branch : undefined));
      }
      return pages;
    }
    if (branch) c.collectClue("lakeLog");
    const pages = speak();
    assert.ok(
      pages.some((line) =>
        line.includes(["south pier", "three flashes", "photographs"][branch]),
      ),
    );
    if (!branch) c.collectClue("lakeLog");
    c.markPuzzleSolved("P05");
    save();
    play(lakeFilms[0]);
    assert.deepEqual(c.getCampaignState().active, ["MQ06"]);
    for (const id of ["drowned", "lowWater", "basins"]) {
      c.collectClue(id);
      save();
    }
    assert.ok(!c.bondGuardian("mizu"));
    c.markPuzzleSolved("P06");
    play(lakeFilms[1]);
    c.collectClue("tide");
    c.collectClue("stream");
    assert.ok(c.bondGuardian("mizu"));
    assert.ok(!c.bondGuardian("mizu"));
    save();
    c.mark("tutorials", "waterResonance");
    c.collectClue("press");
    play(lakeFilms[2]);
    assert.ok(c.getCampaignState().documents.includes("newspaper"));
    c.collectClue("surface");
    branch = 0;
    speak();
    play(lakeFilms[3]);
    assert.deepEqual(c.getCampaignState().active, ["MQ07"]);
    assert.equal(c.snapshot().checkpoint.id, "refuge");
    d.start("Mae", "");
    while (d.current()) {
      const page = d.current();
      assert.ok(d.advance(page, page.responses.length ? 0 : undefined));
    }
    c.markPuzzleSolved("P07");
    c.collectClue("launch");
    save();
    c.collectClue("moored");
    assert.equal(c.getCampaignState().stage, "MQ08");
    c.collectClue("gardenWind");
    c.collectClue("skyBridge");
    c.markPuzzleSolved("P08");
    play(films[0]);
    for (const id of ["breath", "fragments", "skyLift"]) c.collectClue(id);
    assert.ok(c.bondGuardian("zephi"));
    assert.ok(!c.bondGuardian("zephi"));
    save();
    for (const id of ["draft", "glided", "dome"]) c.collectClue(id);
    play(films[1]);
    assert.deepEqual(c.getCampaignState().active, ["MQ09"]);
    assert.ok(c.hasStoryFlag("follower"));
    d.start("Ren", "");
    while (d.current()) {
      let a = d.current();
      assert.equal(a.id, "keeper");
      assert.ok(d.advance(a, a.responses.length ? (skip ? 0 : 1) : undefined));
    }
    for (const id of ["stillDial", "towerKey", "shaft"]) c.collectClue(id);
    c.markPuzzleSolved("P10");
    for (const id of ["swing", "gallery", "moment"]) c.collectClue(id);
    assert.ok(!c.bondGuardian("kiro"));
    play(clockFilms[0]);
    c.collectClue("seconds");
    c.collectClue("falling");
    assert.ok(c.bondGuardian("kiro"));
    assert.ok(!c.bondGuardian("kiro"));
    c.mark("tutorials", "rewind");
    save();
    c.collectClue("lesson");
    assert.equal(c.getCampaignState().stage, "MQ10");
    for (const id of ["blueprint", "cool", "regulate"]) c.collectClue(id);
    c.markPuzzleSolved("P11");
    play(clockFilms[1]);
    assert.ok(!c.hasStoryFlag("call328"));
    play(clockFilms[2]);
    assert.ok(c.hasStoryFlag("call328"));
    c.collectClue("escapeWind");
    c.collectClue("floodgate");
    c.markPuzzleSolved("P12");
    c.collectClue("sheltered");
    save();
    play(clockFilms[3]);
    assert.deepEqual(c.getCampaignState().active, ["MQ11"]);
    assert.equal(c.snapshot().checkpoint.position.x, 62);
    for (const clue of ["archiveDoor", "wiring", "coolant", "conductor"])
      assert.ok(c.collectClue(clue));
    play(intro);
    assert.ok(c.getCampaignState().encounters.includes("nemu"));
    c.collectClue("paired");
    c.collectClue("folded");
    c.markPuzzleSolved("P13");
    assert.ok(c.bondGuardian("nemu"));
    assert.ok(!c.bondGuardian("nemu"));
    c.mark("tutorials", "dreamwalking");
    for (const m of skip ? [...memories].reverse() : memories) {
      assert.equal(c.getCampaignState().stage, "MQ11");
      const puzzle = sequence(m.order);
      assert.ok(!puzzle.touch((m.order[0] + 1) % 3));
      assert.equal(puzzle.step, 0);
      assert.deepEqual(
        m.order.map((i) => puzzle.touch(i)),
        [false, false, true],
      );
      assert.ok(c.recoverMemory(m.id));
      assert.ok(!c.recoverMemory(m.id));
      save();
    }
    assert.deepEqual(c.getCampaignState().active, ["MQ12"]);
    c.markPuzzleSolved("P18");
    c.collectClue("record");
    c.collectClue("labDoor");
    c.markPuzzleSolved("P19");
    play(revelation("Ren"));
    assert.ok(c.hasStoryFlag("operator"));
    c.collectClue("observer");
    c.collectClue("returned");
    save();
    assert.deepEqual(c.getCampaignState().active, ["MQ13"]);
    for (const id of shadows) c.collectClue(id);
    c.collectClue("districtDoor");
    c.collectClue("wolfShelter");
    c.encounterGuardian("sora");
    assert.ok(c.bondGuardian("sora"));
    c.markPuzzleSolved("P20");
    c.collectClue("shadeChain");
    save();
    assert.equal(resumeRoom(c.getCampaignState()), -1);
    c.markPuzzleSolved("P21");
    c.collectClue("lossProof");
    play(passengerFilms[0]);
    assert.ok(c.hasStoryFlag("prior327"));
    assert.ok(c.hasStoryFlag("extraction"));
    c.collectClue("comparisonKey");
    assert.equal(c.getCampaignState().stage, "MQ15");
    d.start("Ben", "");
    while (d.current()) d.advance(d.current());
    c.collectClue("nightPlatform");
    play(passengerFilms[1]);
    c.collectClue("boarded");
    for (const [i, k] of stamps.entries()) {
      assert.equal(resumeRoom(c.getCampaignState()), i);
      assert.ok(c.markPuzzleSolved(k));
      assert.ok(!c.markPuzzleSolved(k));
      save();
    }
    assert.equal(c.getCampaignState().stage, "MQ16");
    play(passengerFilms[2]);
    for (const k of ["twoRooms", "lostSpan", "horizon"]) c.collectClue(k);
    assert.equal(resumeRoom(c.getCampaignState()), 8);
    assert.ok(c.bondGuardian("eira"));
    assert.ok(!c.bondGuardian("eira"));
    assert.equal(resumeRoom(c.getCampaignState()), 9);
    c.mark("tutorials", "realityStitch");
    c.markPuzzleSolved("P28");
    for (const k of ["stitched", "blankSeat", "sourceCheck"]) c.collectClue(k);
    assert.ok(!c.createNewMemory("waterWish"));
    assert.ok(!c.hasStoryFlag("emergence"));
    play(passengerFilms[3]);
    assert.ok(c.hasStoryFlag("emergence"));
    d.start("Yuna", "");
    assert.equal(d.current().responses.length, 3);
    d.advance(d.current(), branch);
    d.advance(d.current());
    save();
    assert.equal(
      c.getCampaignState().decisions.tomorrowReply,
      ["own", "real", "stop"][branch],
    );
    play(passengerFilms[4]);
    for (const k of [
      "sevenLines",
      "lastWarning",
      "backAtEast",
      "sevenMarks",
      "heartDoor",
    ])
      c.collectClue(k);
    assert.equal(c.getCampaignState().stage, "MQ17");
    assert.ok(c.createNewMemory("waterWish"));
    assert.ok(!c.createNewMemory("waterWish"));
    assert.ok(!c.getCampaignState().created.includes("waterWish"));
    assert.ok(!c.recordEnding("A"));
    play(finalFilms[0]);
    for (const [i, k] of locks.entries()) {
      assert.equal(nextRoom(c.getCampaignState()), i);
      assert.ok(c.markPuzzleSolved(k));
      save();
    }
    assert.equal(c.getCampaignState().stage, "MQ18");
    play(finalFilms[1]);
    for (const [i, k] of seals.entries()) {
      assert.equal(nextRoom(c.getCampaignState()), 7 + i);
      assert.ok(c.collectClue(k));
      save();
    }
    assert.ok(c.markPuzzleSolved("P36"));
    assert.ok(!c.recordEnding("D"));
    assert.ok(c.createCheckpoint("refuge", { x: 0, z: 5, yaw: 0, face: 0 }));
    assert.ok(!finishVisit(c, "SQ07"));
    for (const [i, id] of ["A", "B", "C"].entries()) {
      assert.ok(c.recordEnding(id));
      play(finalFilms[i + 2]);
      assert.equal(c.getCampaignState().ending, "A");
    }
    for (const [q, , m] of visits) {
      if (m) c.createNewMemory(m);
      assert.ok(finishVisit(c, q), q);
      assert.ok(!finishVisit(c, q));
      assert.equal(
        c.summary().eligible,
        c.getCampaignState().created.length >= 5,
      );
    }
    assert.ok(c.recordEnding("D"));
    play(finalFilms[5]);
    assert.ok(finishVisit(c, "SQ07"));
    assert.ok(c.recordEnding("B"));
    assert.ok(c.restoreCheckpoint(() => true));
    assert.equal(c.getCampaignState().day, 18);
    assert.equal(c.getCampaignState().ending, "D");
    assert.equal(
      c.getCampaignState().clues.filter((k) => k.startsWith("outcome")).length,
      4,
    );
    save();
    return c.getCampaignState().completed;
  }
  assert.deepEqual(chapter(true), chapter(false, 1));
  chapter(true, 2);
});
import {
  locks,
  seals,
  nextRoom,
  films as finalFilms,
  finishVisit,
  memories as visits,
} from "./src/campaign/heart.ts";
import { intro, revelation, memories, sequence } from "./src/campaign/dream.ts";
import { sample as filmFrame } from "./src/campaign/timeline.ts";

test("Archive invitations use five distinct memories and recover from incorrect arrangements", () => {
  assert.equal(new Set(memories.map((m) => m.id)).size, 5);
  for (const m of memories) {
    assert.notEqual(m.id, "bell");
    const progress = sequence(m.order);
    progress.touch(m.order[0]);
    progress.touch(m.order[0]);
    assert.equal(progress.step, 0);
    for (const i of m.order) progress.touch(i);
    assert.equal(progress.step, m.items.length);
    assert.equal(progress.touch(m.order[2]), false);
    progress.reset();
    assert.equal(progress.step, 0);
  }
});

test("Nemu protects the reveal and the companion approaches before the recorder identifies it", () => {
  assert.ok(intro.lines.every((line) => !line.text.includes("Aoi")));
  const film = revelation("River");
  assert.ok(film.lines.some((line) => line.text.includes("River")));
  assert.deepEqual(filmFrame(film, 23).pet.point, [1001, 0, 1]);
  assert.ok(filmFrame(film, 26).pet.speed > 0);
  assert.deepEqual(filmFrame(film, 31).pet.point, [1000.5, 0.2, -5.5]);
  assert.equal(filmFrame(film, 31).line.text, "Subject 001.");
  assert.equal(
    filmFrame(film, 34).line.text,
    "Emotional continuity preserved.",
  );
  assert.ok(!film.lines.some((line) => line.text.includes("327")));
});
