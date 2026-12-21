import test from "node:test";
import assert from "node:assert/strict";
import { stations, preferences, ducked, streamURL } from "./src/stations.ts";
test("Radio preferences validate independently and never persist playback", () => {
  const valid = {
    id: "ocean",
    volume: 0.28,
    muted: true,
    expanded: true,
    url: "",
  };
  assert.deepEqual(
    preferences(JSON.stringify({ ...valid, playing: true })),
    valid,
  );
  assert.deepEqual(preferences("{"), preferences(null));
  assert.equal(
    preferences('{"id":"live","url":"data:,","volume":5}').volume,
    1,
  );
  assert.equal(preferences('{"id":"live"}').id, stations[0].id);
  assert.equal(streamURL("http://example.invalid/"), "");
  assert.equal(streamURL("https://user:pass@example.invalid/"), "");
  assert.equal(
    streamURL("https://example.invalid/audio"),
    "https://example.invalid/audio",
  );
});
test("All five scores have playable scales and unique station IDs", () => {
  assert.equal(new Set(stations.map((s) => s.id)).size, 5);
  for (const s of stations) {
    assert.equal(s.scale.length, 7);
    assert.ok(s.bpm > 0);
    assert.ok(s.tune.length && s.chords.length);
    assert.ok(s.tune.every((x) => Number.isInteger(x) && x >= -1));
    if (s.stream) assert.ok(streamURL(s.stream));
  }
});
import { theme, connectScore } from "./src/score.ts";
import { eventBus } from "./src/campaign/events.ts";
test("Exploration music follows transport, time and Keeper state", () => {
  assert.equal(theme("", "Bike", true, false), "ride");
  assert.equal(theme("", "Balloon", false, false), "flight");
  assert.equal(theme("", "", true, false), "moon");
  assert.equal(theme("Heart of Resonance", "", false, false), "depths");
  assert.equal(theme("Heart of Resonance", "", false, true), "keeper");
});
test("Story cues follow the bus and release subscriptions", () => {
  const bus = eventBus(),
    got = [];
  const stop = connectScore(
    bus,
    (k) => got.push(k),
    () => got.push("reset"),
  );
  bus.emit("PUZZLE_SOLVED", "P29");
  bus.emit("CINEMATIC_STARTED", "S12");
  bus.emit("ABILITY_UNLOCKED", "rewind");
  stop();
  bus.emit("QUEST_COMPLETED", "MQ17");
  assert.deepEqual(got, ["puzzle", "finale", "gift", "reset"]);
});
test("Radio follows master and music while story ducking preserves mute", () => {
  const normal = ducked(0.8, 0.5, 0.5, false, false);
  assert.equal(normal, 0.2);
  assert.equal(ducked(0.8, 0.5, 0.5, false, true), normal * 0.13);
  assert.equal(ducked(0.8, 0.5, 0.5, true, true), 0);
  assert.equal(ducked(0, 1, 1, false, false), 0);
});
