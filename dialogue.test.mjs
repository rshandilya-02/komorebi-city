import test from "node:test";
import assert from "node:assert/strict";
import { createCampaign } from "./src/campaign/controller.ts";
import { createDialogue, validateDialogue } from "./src/campaign/dialogue.ts";
import { installMio, startMio } from "./src/campaign/mio.ts";
import { decode } from "./src/campaign/storage.ts";
import { defaults } from "./src/state.ts";
function setup() {
  const c = createCampaign(),
    d = createDialogue(c);
  installMio(c, d);
  return { c, d, visit: () => d.start("Mio", "Hello") };
}
test("reject missing links and automatic loops before playback", () => {
  const check = (nodes) =>
    validateDialogue({ id: "a", npc: "npc.mio", entry: "a", nodes });
  assert.throws(
    () =>
      check({
        a: {
          text: "hi",
          responses: [{ id: "test", text: "test", next: "missing" }],
        },
      }),
    /Missing/,
  );
  assert.throws(
    () =>
      check({
        a: { text: "hi", otherwise: "b" },
        b: { text: "hi", otherwise: "a" },
      }),
    /cycle/,
  );
});
test("ambient fallback, cancellation and polite branch", () => {
  const { c, d, visit } = setup();
  visit();
  assert.equal(d.current().line, "Hello");
  d.cancel();
  startMio(c);
  visit();
  let canceled = 0;
  c.bus.on("DIALOGUE_CANCELLED", () => canceled++);
  assert(d.cancel());
  assert.equal(canceled, 1);
  assert.deepEqual(c.getCampaignState().decisions, {});
  visit();
  assert(d.advance(d.current(), 1));
  assert(!c.getCampaignState().completed.includes("DQ02"));
  assert(d.advance(d.current()));
  assert.deepEqual(c.getCampaignState().clues, []);
  visit();
  assert.equal(d.current().node, "walk");
});
test("one reply commit, interrupted branch and completed revisit survive v2 decoding", () => {
  const { c, d, visit } = setup();
  startMio(c);
  visit();
  const first = d.current();
  let rewards = 0;
  c.bus.on("CLUE_COLLECTED", () => rewards++);
  assert(!d.advance(first));
  assert(!d.advance(first, 3));
  assert(d.advance(first, 0));
  assert(!d.advance(first, 0));
  assert.equal(rewards, 1);
  assert(c.hasStoryFlag("testDirections"));
  assert(!c.commitReply("reply.mioDirections.offer", { clue: "ticket" }));
  assert(d.cancel());
  assert(!c.getCampaignState().completed.includes("DQ02"));
  const next = setup();
  const s = decode(
    JSON.stringify({
      version: 2,
      x: 0,
      z: 10,
      yaw: 0,
      face: 0,
      s: defaults,
      campaign: c.snapshot(),
    }),
  );
  assert(next.c.loadCampaign(s.campaign));
  next.visit();
  assert.equal(next.d.current().node, "asked");
  next.d.advance(next.d.current());
  assert.deepEqual(next.c.getCampaignState().completed, ["DQ02"]);
  assert.deepEqual(next.c.getCampaignState().clues, ["cherryPath"]);
  const again = setup();
  assert(again.c.loadCampaign(next.c.snapshot()));
  again.visit();
  assert.equal(again.d.current().node, "tree");
});
test("conditional choices, noncancelable page, automatic routing, cleanup", () => {
  const { c, d, visit } = setup();
  c.startCampaign();
  const remove = d.register({
    id: "example",
    npc: "npc.mio",
    entry: "a",
    nodes: {
      a: { text: "a", when: { has: "flags", id: "testFlag" }, otherwise: "b" },
      b: {
        text: "b",
        canClose: false,
        responses: [
          { id: "a", text: "a", when: { has: "flags", id: "testFlag" } },
        ],
      },
    },
  });
  visit();
  assert.equal(d.current().line, "b");
  assert(!d.cancel());
  assert(!d.current().responses.length);
  remove();
  assert.equal(d.current(), null);
  visit();
  assert.equal(d.current().line, "Hello");
});
