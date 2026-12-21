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
  await click("Start Chapter 3");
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

  await at(-100, -89, "Mae");
  await play();
  await move(-105, -71);
  await page.evaluate(() => (api.g.pitch = -0.14));
  await delay(400);
  await shot(41);
  await at(-109, -77, "Release brake");
  for (let i = 0; i < 3; i++) {
    await move(-109 + i * 4, -80);
    for (let j = 0; j < [1, 3, 2][i]; j++) await use("Turn vane " + (i + 1));
  }
  await at(-105, -77, "Mesh gears");
  await at(148, -157, "Light beacon");
  await at(151, -160, "Ride north wind");
  await page.keyboard.down("w");
  await wait(() => api.g.room === "Cloud Islands");
  await page.keyboard.up("w");
  await delay(550);
  await shot(42);
  console.log("launch passed");
  await at(800, 59, "Turn garden vane");
  await use("Turn garden vane");
  const walk = async (n) => {
    await page.keyboard.down("w");
    try {
      await page.waitForFunction((n) => api.p.z < n, n, { timeout: 15000 });
    } finally {
      await page.keyboard.up("w");
    }
    await delay(400);
  };
  await walk(36.3);
  await key("q");
  await delay(400);
  await key("r");
  await delay(500);
  await walk(20);
  for (let i of [0, 2, 1])
    await at(797 + 3 * i, 18, ["Long", "Middle", "Short"][i]);
  await at(800, 15, "Meet Zephi");
  await scene("S05", 12, 43);
  await skip();
  await at(797, 6, "Open vane 1");
  await at(803, 6, "Open vane 2");
  await move(800, 4);
  await walk(-10);
  const sideways = async (k, target) => {
    await page.keyboard.down(k);
    try {
      await page.waitForFunction(
        ([n, s]) => (api.p.x - n) * s > -0.47,
        [target, k === "a" ? -1 : 1],
        { timeout: 7000 },
      );
    } finally {
      await page.keyboard.up(k);
    }
    await delay(420);
  };
  await sideways("a", 798.75);
  await walk(-14.55);
  await sideways("d", 801.25);
  await walk(-16.55);
  await sideways("a", 798.75);
  await walk(-19.12);
  await key("r");
  await delay(500);
  await at(798, -26, "Release latch");
  await at(802, -28, "Ring horizon bell");
  await move(800, -32);
  await key("g");
  await delay(400);
  console.log("bond", (await progress()).guardians);
  await page.keyboard.down("Space");
  await page.keyboard.down("w");
  await wait(() => api.p.z < -38);
  await shot(44);
  await wait(() => api.p.z < -52);
  await page.keyboard.up("w");
  await page.keyboard.up("Space");
  await delay(1350);
  await walk(-54.6);
  await use("Enter observatory");
  await walk(-60);
  await shot(45);
  await use("Play recording");
  await scene("S05b", 14, 46);
  await page
    .locator("#prologue")
    .waitFor({ state: "detached", timeout: 65000 });
  await delay(800);
  await load();
  const result = await progress();
  assert.equal(result.stage, "MQ09");
  assert.ok(result.guardians.includes("zephi"));
  assert.deepEqual(errors, []);
  console.log("wind passed");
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
