import test from "node:test";
import assert from "node:assert/strict";
import {
  safe,
  height,
  river,
  bridges,
  houses,
  people,
  secrets,
  district,
  port,
} from "./src/layout.ts";
test("bank is closed between all three crossings", () => {
  for (let z = -210; z < 189; z++)
    assert.equal(
      safe(river(z), z),
      bridges.some((b) => Math.abs(z - b) < 3.6),
    );
});
test("districts, accessible doors and discovery points", () => {
  assert.ok(houses.length >= 60 && houses.length <= 90);
  assert.equal(houses.filter((h) => h.name).length, 8);
  for (const { x, z, name } of houses)
    if (name) assert.ok(safe(x, z + 4.35), name);
  assert.ok(people.length >= 15);
  for (const [x, z, n] of secrets) assert.ok(safe(x, z), n);
  assert.equal(district(...port), "Cloud Hill");
});
test("height continuity and edges", () => {
  for (let x = -210; x <= 210; x += 10)
    for (let z = -210; z < 187; z++)
      assert.ok(Math.abs(height(x, z + 1) - height(x, z)) < 0.6);
  for (const [x, z] of [
    [219, 0],
    [-220, 0],
    [0, -225],
    [0, 209],
  ])
    assert.ok(!safe(x, z));
});
test("meadow relief joins farmland in both axes", () => {
  for (let x = -110; x <= -34; x++)
    for (let z = -80; z <= -39; z++) {
      const y = height(x, z);
      assert.ok(
        Math.abs(y - height(x + 1, z)) < 0.6 &&
          Math.abs(y - height(x, z + 1)) < 0.6,
      );
    }
});
