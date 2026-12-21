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
  await click("Start Chapter 4");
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

  const act = async (x, z, l) => at(x + 900, z, l);
  const power = async (x, z, k) => {
    await move(x, z);
    await page.waitForFunction(
      (k) => api.g.near.startsWith(k.toUpperCase()),
      k,
      { timeout: 6000 },
    );
    await key(k);
    await delay(500);
  };
  const walk = async (z, k = "w", x = false) => {
    await page.keyboard.down(k);
    try {
      await page.waitForFunction(
        ([z, x]) => (x ? api.p.x >= z : api.p.z <= z),
        [z, x],
        { timeout: 15000 },
      );
    } finally {
      await page.keyboard.up(k);
    }
    await delay(500);
  };
  const cross = async () => {
    await move(900, 5);
    for (let i = 0; i < 6; i++) {
      await page.keyboard.down("w");
      await delay(1350);
      await page.keyboard.up("w");
      await delay(360);
      if (await page.evaluate(() => api.p.z < 2)) {
        await walk(-4.5);
        return;
      }
    }
    throw Error("crossing");
  };
  await move(3, -7);
  await page.evaluate(() => (api.g.pitch = -0.18));
  await delay(420);
  await shot(51);
  await at(5, -16, "Inspect clock");
  await at(2, -9, "Ren");
  await play();
  await at(5, -16, "Enter tower");
  await act(0, 2, "Read diagram");
  await close();
  await act(0, -8, "Upstairs");
  await delay(500);
  await shot(52);
  await act(-4, 4, "Rotate wheel 1");
  await act(0, 4, "Rotate wheel 2");
  await use("Rotate wheel 2");
  await load();
  await delay(700);
  await at(5, -16, "Enter tower");
  await delay(600);
  await shot(53);
  await cross();
  await walk(-8);
  await use("Upstairs");
  await key("q");
  for (let i of [1, 2, 0]) await act((i - 1) * 4, -1, "Door " + (i + 1));
  await act(0, -2, "Replay span");
  for (let i = 0; i < 7; i++) {
    await delay(4100);
    await use("Pin span");
    await delay(480);
    if ((await progress()).clues.includes("moment")) break;
    await use("Replay span");
  }
  await walk(-8);
  await use("Upstairs");
  console.log("four floors passed");
  await act(0, 6, "Touch feather");
  await scene("S05c", 9, 54);
  await skip();
  await delay(350);
  await act(4, 6, "Study dial 3");
  await cross();
  await act(0, -5, "Adjust clock 2");
  await use("Adjust clock 2");
  await act(4, -5, "Adjust clock 3");
  await power(896, -8, "z");
  await delay(620);
  await shot(55);
  await delay(1700);
  await act(0, -8, "Scan clock");
  await power(904, -8, "r");
  await power(900, -8, "g");
  await power(900, -8, "z");
  await delay(2300);
  await use("Synchronize");
  await scene("S06a", 6);
  await scene("S06", 7, 56);
  await page.keyboard.down("w");
  await delay(400);
  await page.keyboard.up("w");
  await page
    .locator("#prologue")
    .waitFor({ state: "detached", timeout: 60000 });
  await delay(600);
  console.log("correction", (await progress()).stage);
  await power(11, -2.4, "g");
  await move(13, 0);
  await walk(36.8, "d", true);
  await power(38, 0, "r");
  await load();
  await delay(700);
  await power(41, 0, "z");
  await delay(2400);
  await walk(60.8, "d", true);
  await use("Enter shelter");
  await delay(700);
  await shot(57);
  await walk(-9);
  await use("Memory Archive");
  await scene("S06b", 3);
  await skip();
  await delay(700);
  await load();
  const result = await progress();
  assert.equal(result.stage, "MQ11");
  assert.ok(result.guardians.includes("kiro"));
  assert.ok(result.flags.includes("call328"));
  assert.deepEqual(errors, []);
  console.log("clock passed");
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
