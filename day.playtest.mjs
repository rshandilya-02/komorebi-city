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
const wait = (fn) => page.waitForFunction(fn, null, { timeout: 14000 });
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
const move = async (x, z, face = Math.PI) => {
  await page.evaluate(
    ([x, z, f]) => {
      api.p.set(x, 0, z);
      api.g.face = f;
      api.g.yaw = 0;
    },
    [x, z, face],
  );
  await page.waitForTimeout(430);
};
const shot = (n) =>
  page.screenshot({ path: process.env.TEMP + "/journey" + n + ".png" });
const progress = () =>
  page.evaluate(
    () => JSON.parse(localStorage.getItem("komorebi.v2")).campaign.progress,
  );
const use = async (label) => {
  await page.waitForFunction((l) => api.g.near === l, label, { timeout: 8000 });
  await key("e");
};
const close = async () => {
  await box.waitFor();
  await key("Escape");
  await wait(() => !api.state().menu);
};
const inside = async () => {
  await move(-24, -10.6);
  await use("Enter Home");
  await wait(() => api.g.room === "Home" && api.g.near === "Go outside");
};
try {
  await page.goto("http://127.0.0.1:5173/");
  await bind();
  await click("New Journey");
  await click("Set out");
  await page.locator("#prologue").waitFor();
  await key("k");
  await page.waitForTimeout(2300);
  await shot(5);
  await key("k");
  await box.waitFor();
  await page.waitForTimeout(650);
  await shot(6);
  await close();
  await move(-24, -10.6);
  await use("Enter Home");
  await close();
  await move(179, 88, 0);
  await use("Ben");
  for (let i = 0; i < 17 && (await box.isVisible()); i++) {
    if (await page.locator("#reply-1").isVisible()) await key("1");
    else await key("e");
    await page.waitForTimeout(150);
  }
  await wait(() => !api.state().menu);
  await page.waitForTimeout(430);
  assert.ok((await progress()).fired.includes("dialogue.houseKey"));
  await page.reload();
  await bind();
  await click("Continue");
  await inside();
  await key("p");
  await wait(() => api.g.action === "Pet");
  await move(600.98, -1.7);
  await use("Framed photograph");
  await page.waitForTimeout(900);
  await shot(7);
  await close();
  await move(604.6, -3);
  await use("Wall calendar");
  await close();
  const exit = async () => {
    await move(600, 3, 0);
    await use("Go outside");
    await wait(() => !api.g.room);
  };
  await exit();
  for (const [x, z, n] of [
    [4.3, 7.4, "Mio"],
    [9, -9, "Jun"],
    [39, 8, "Rei"],
  ]) {
    await move(x, z);
    await use(n);
    await close();
  }
  await move(0, 4);
  await move(5, -7);
  await page.waitForTimeout(700);
  await move(-86, 118);
  await page.waitForTimeout(4700);
  await move(-189, 106);
  await page.waitForFunction(
    () =>
      JSON.parse(
        localStorage.getItem("komorebi.v2"),
      ).campaign.progress.events.includes("ridgeLight"),
    null,
    { timeout: 35000 },
  );
  await page.waitForTimeout(1700);
  await shot(8);
  console.log((await progress()).completed, (await progress()).events);
  await inside();
  await move(601.6, -2);
  await use("Framed photograph");
  await close();
  await move(597, 2);
  await use("Rest");
  await close();
  await page.waitForTimeout(500);
  await page.reload();
  await bind();
  await click("Continue");
  const s = await progress();
  assert.ok(s.flags.includes("firstNightReady"));
  assert.ok(s.clues.includes("changedPhoto"));
  assert.ok(s.events.includes("clockPause"));
  assert.deepEqual(errors, []);
  console.log("first night ready", s.clues, s.events);
} catch (e) {
  console.log(
    errors,
    await page.evaluate(() => [
      api.g.near,
      api.state().menu,
      api.g.room,
      api.p.toArray(),
      document.body.innerText.slice(-350),
    ]),
  );
  throw e;
} finally {
  await browser.close();
}
