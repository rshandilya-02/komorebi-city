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
const box = page.locator(".conversation");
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
const shot = (i) =>
  page.screenshot({ path: process.env.TEMP + "/journey" + i + ".png" });
const delay = (ms) => page.waitForTimeout(ms);
const move = async (x, z, face = Math.PI) => {
  await page.evaluate(
    async ([x, z, f]) => {
      const { height } = await import("/src/layout.ts");
      api.p.set(x, height(x, z), z);
      api.g.face = f;
      api.g.yaw = 0;
      api.g.pitch = 0.3;
      api.g.vy = 0;
    },
    [x, z, face],
  );
  await delay(400);
};
const use = async (text) => {
  await page.waitForFunction((l) => api.g.near === l, text, { timeout: 9000 });
  await key("e");
  await delay(260);
};
const close = async () => {
  await box.waitFor();
  await key("Escape");
  await wait(() => !api.state().menu);
};
const play = async () => {
  await box.waitFor();
  for (let i = 0; i < 10 && (await box.isVisible()); i++) {
    await key((await page.locator("#reply-1").isVisible()) ? "1" : "e");
    await delay(175);
  }
  await wait(() => !api.state().menu);
};
const load = async () => {
  await page.reload();
  await bind();
  await click("Continue");
  await key("F8");
};
try {
  await page.goto("http://127.0.0.1:5173/?campaignTest=1");
  await bind();
  await click("Free exploration");
  await click("Set out");
  await click("Start Chapter 1");
  await move(-24, -10.6);
  await use("Enter Home");
  await move(598.95, 0.91);
  await use("Blue feather");
  await close();
  await move(600, 3, 0);
  await use("Go outside");
  for (const [x, z, name] of [
    [4.3, 7.4, "Mio"],
    [-7, -3.9, "Aki"],
    [9, -9, "Jun"],
  ]) {
    await move(x, z);
    await use(name);
    await play();
  }
  await move(0, -183);
  await move(0, -187);
  await shot(21);
  await use("Inspect luminous tracks");
  await close();
  for (const [i, x, z] of [
    [1, -4, -190],
    [2, -4, -194],
    [3, 4, -194],
  ]) {
    await move(x, z);
    await use("Turn mirror " + i);
    await use("Turn mirror " + i);
    if (i === 3) await use("Turn mirror " + i);
  }
  await move(0, -193);
  await shot(22);
  console.log("lamps", (await progress()).puzzles);
  await load();
  await move(2, -201);
  await wait(() => api.p.z === -198.5);
  for (const [x, z] of [
    [2, -201],
    [-2, -205],
    [2, -209],
    [0, -211],
  ])
    await move(x, z);
  const at = async (n) =>
    page
      .locator('[data-shot="' + n + '"]')
      .waitFor({ state: "attached", timeout: 40000 });
  await at("S03-8");
  await key("Escape");
  await shot(23);
  await key("Escape");
  await at("S03-14");
  await shot(24);
  await key("k");
  await delay(650);
  for (const [x, z] of [
    [4, -210],
    [7, -207],
    [8, -203],
    [10, -199],
    [10, -197],
    [10, -195],
    [11, -193],
    [11, -191],
    [10, -189],
  ])
    await move(x, z);
  console.log("trials", (await progress()).events);
  for (const [x, name] of [
    [13, "Sun"],
    [7, "Moon"],
    [10, "Pine"],
  ]) {
    await move(x, -185);
    await use("Touch " + name);
  }
  await close();
  await delay(450);
  await load();
  await key("q");
  await move(178, 88, 0);
  await use("Read echo");
  await close();
  await move(-10, -201.5);
  await shot(25);
  await use("Reconstruct recording");
  await at("S03b-4");
  await shot(26);
  await at("S03b-9");
  await page.keyboard.down("d");
  await delay(500);
  await page.keyboard.up("d");
  assert.notEqual(await page.evaluate(() => api.p.x), -10);
  await page.locator("#prologue").waitFor({ state: "hidden", timeout: 50000 });
  await delay(550);
  await load();
  const s = await progress();
  assert.equal(s.stage, "MQ05");
  assert.ok(s.clues.includes("eastTracks"));
  assert.ok(s.memories.includes("experiment"));
  assert.ok(s.guardians.includes("luma"));
  assert.deepEqual(errors, []);
  console.log("Chapter passed", s.completed);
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
