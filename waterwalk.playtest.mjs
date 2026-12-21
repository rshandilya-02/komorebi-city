import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const key = (k) => page.keyboard.press(k);
const click = (name) => page.getByRole("button", { name, exact: true }).click();
const wait = (fn) => page.waitForFunction(fn, null, { timeout: 45000 });

async function bind() {
  await wait(async () => {
    const url = performance
      .getEntriesByType("resource")
      .find((e) => e.name.includes("/src/state.ts"));
    if (!url) return false;
    window.api = await import(url.name);
    return api.state().ready;
  });
}
const progress = () =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("komorebi.test.v2")).campaign.progress,
  );
const delay = (ms) => page.waitForTimeout(ms);
const use = async (text) => {
  await page.waitForFunction((l) => api.g.near === l, text, { timeout: 14000 });
  await key("e");
  await delay(260);
};
try {
  await page.goto("http://127.0.0.1:5173/?campaignTest=1");
  await bind();
  await click("Free exploration");
  await click("Set out");

  await click("Enter submerged district");
  await delay(900);
  await key("q");
  // Hold one movement key per segment. All movement after the F8 spawn
  // passes through the same input, collision and pet logic as exploration.
  async function axis(which, n) {
    const before = await page.evaluate((k) => api.p[k], which);
    const dir = Math.sign(n - before);
    if (Math.abs(n - before) < 0.55) return;
    const btn = which === "x" ? (dir < 0 ? "a" : "d") : dir < 0 ? "w" : "s";
    await page.keyboard.down(btn);
    try {
      await page.waitForFunction(
        ([k, n, d]) => (api.p[k] - n) * d >= -0.52,
        [which, n, dir],
        { timeout: 15000 },
      );
    } finally {
      await page.keyboard.up(btn);
    }
    await delay(420);
    const after = await page.evaluate((k) => api.p[k], which);
    assert.ok(
      Math.abs(after - n) < 1.2,
      which + " missed " + n + " at " + after,
    );
  }
  const x = (n) => axis("x", 700 + n),
    z = (n) => axis("z", n);
  const pet = async () => {
    await delay(600);
    await key("p");
    await delay(200);
    assert.equal(await page.evaluate(() => api.g.action), "Pet");
  };
  await z(14.8);
  await x(-4);
  await use("Valve 1");
  await x(4);
  await use("Valve 3");
  await x(0);
  await z(3.5);
  await pet();
  await x(-4);
  for (let n = 0; n < 3; n++) await use("Turn west channel");
  await x(4);
  await use("Turn east channel");
  await z(-6);
  await x(0);
  await z(-19.5);
  await pet();
  const order = async (verb) => {
    for (const [n, s] of [
      [4, "Moon"],
      [-4, "Wave"],
      [0, "Star"],
    ]) {
      await x(n);
      await use(verb + " " + s);
    }
  };
  await order("Ring");
  await use("Listen to the water");
  await delay(1100);
  await key("k");
  await delay(700);
  await z(-15.1);
  for (let i = 0; i < 3; i++) {
    await x(-4 + 4 * i);
    await use("Open tide gate " + (i + 1));
  }
  await x(0);
  await z(-28.9);
  await use("Trace Star");
  await order("Feed");
  await z(-33.65);
  await order("Sound");
  await z(-5);
  await x(5.9);
  await z(0);
  await key("r");
  await delay(900);
  await x(14.35);
  await pet();
  await use("Read newspaper");
  await key("Escape");
  await delay(400);
  assert.ok(!(await page.locator("dialog").isVisible()));
  await x(4);
  await z(5.8);
  await x(0);
  await z(22.85);
  await use("Surface");
  await delay(500);
  assert.equal(await page.evaluate(() => api.g.room), "");
  assert.ok((await progress()).guardians.includes("mizu"));
  assert.deepEqual(errors, []);
  console.log(
    "Keyboard-only submerged round trip, pet checks and newspaper cancellation passed",
  );
} catch (e) {
  console.log(
    errors,
    await page.evaluate(() => [
      api.g.room,
      api.g.near,
      api.p.toArray(),
      document.body.innerText.slice(-420),
    ]),
  );
  throw e;
} finally {
  await browser.close();
}
