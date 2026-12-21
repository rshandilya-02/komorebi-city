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
  await page.waitForFunction((l) => api.g.near === l, text, { timeout: 14000 });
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
  for (let i = 0; i < 22 && (await box.isVisible()); i++) {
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
  await click("Start Chapter 2");
  const scene = async (id, t, n) => {
    await page.waitForFunction(
      ([id, t]) => {
        const x = document.querySelector("[data-shot]")?.dataset.shot;
        return x?.startsWith(id + "-") && Number(x.split("-")[1]) >= t;
      },
      [id, t],
      { timeout: 40000 },
    );
    if (n) await shot(n);
  };
  const skip = async () => {
    await key("k");
    await delay(550);
  };
  const at = async (x, z, l) => {
    await move(x, z);
    await use(l);
  };
  await at(38.6, 7.6, "Rei");
  await play();
  await move(0, 198);
  await key("q");
  await use("Remember the keeper");
  await close();
  await key("q");
  await at(-63, 170.5, "Enter Lighthouse");
  await at(603.6, 2, "Keeper's log");
  await close();
  await key("q");
  await move(600, 1.8);
  await shot(30);
  await at(597.35, -2.5, "Turn lens");
  await use("Turn lens");
  await at(600, -2.5, "Turn timing");
  await at(602.65, -2.5, "Turn mirror");
  await use("Turn mirror");
  await at(600, -2.5, "Send signal");
  await scene("S04a", 1, 31);
  await scene("S04a", 8, 32);
  await page.locator("#prologue").waitFor({ state: "hidden", timeout: 25000 });
  await delay(400);
  assert.equal((await progress()).stage, "MQ06");
  await at(-52, 186.9, "Descend");
  await delay(800);
  await shot(33);
  const walk = async (k, done) => {
    await page.keyboard.down(k);
    try {
      await page.waitForFunction(done, null, { timeout: 12000 });
    } finally {
      await page.keyboard.up(k);
    }
    await delay(550);
  };
  await walk("w", () => api.p.z < 15.6);
  await at(696, 15, "Valve 1");
  await at(704, 15, "Valve 3");
  await move(700, 15);
  await walk("w", () => api.p.z < 6.8);
  await shot(34);
  await load();
  await delay(550);
  assert.equal(await page.evaluate(() => api.g.room), "");
  assert.ok((await progress()).clues.includes("lowWater"));
  await move(-52, 186.8, 0);
  await use("Descend");
  await key("q");
  await delay(450);
  await at(696, 4, "Turn west channel");
  await use("Turn west channel");
  await use("Turn west channel");
  await at(704, 4, "Turn east channel");
  await move(700, -6);
  await walk("w", () => api.p.z < -16);
  const bells = async (v, z) => {
    for (const [x, name] of [
      [704, "Moon"],
      [696, "Wave"],
      [700, "Star"],
    ])
      await at(x, z, v + " " + name);
  };
  await bells("Ring", -19);
  await use("Listen to the water");
  await scene("S04", 9, 35);
  await page
    .locator("#prologue")
    .waitFor({ state: "detached", timeout: 50000 });
  await delay(500);
  console.log("whale", (await progress()).encounters);
  for (let i = 0; i < 3; i++)
    await at(696 + i * 4, -15.4, "Open tide gate " + (i + 1));
  await move(700, -21);
  await walk("w", () => api.p.z < -28);
  await use("Trace Star");
  await bells("Feed", -29.4);
  await bells("Sound", -33);
  await move(705.3, 0.5);
  await page.evaluate(() => (api.g.yaw = -Math.PI / 2));
  await delay(480);
  await shot(36);
  await key("r");
  await delay(700);
  await page.evaluate(() => (api.g.yaw = 0));
  await walk("d", () => api.p.x > 713);
  await use("Read newspaper");
  await shot(37);
  await key("e");
  await scene("S04b", 4, 38);
  await skip();
  console.log("paper", (await progress()).clues);
  await move(700, 22, 0);
  await use("Surface");
  await delay(600);
  await at(38.7, 7.5, "Rei");
  await play();
  await scene("S04c", 1);
  await page
    .locator("#prologue")
    .waitFor({ state: "detached", timeout: 30000 });
  await delay(400);
  for (const [x, z] of [
    [42, 7],
    [0, 3.9],
  ]) {
    await move(x, z);
    await wait(() => api.g.near.startsWith("R"));
    await key("r");
    await delay(450);
  }
  await delay(450);
  await load();
  const final = await progress();
  assert.equal(final.stage, "MQ07");
  assert.ok(final.documents.includes("newspaper"));
  assert.ok(final.guardians.includes("mizu"));
  for (const key of ["riverStone", "fountainLetter", "dockBell"])
    assert.ok(final.clues.includes(key));
  assert.deepEqual(errors, []);
  console.log("lake chapter passed", final.completed);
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
