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
try {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("http://127.0.0.1:5173/?campaignTest=1");
  await bind();
  await click("Free exploration");
  await click("Set out");
  await click("Test first-night readiness");
  await key("F8");
  const snap = (n) =>
    page.screenshot({ path: process.env.TEMP + "/journey" + n + ".png" });
  const move = (x, z) =>
    page.evaluate(
      ([x, z]) => {
        api.p.set(x, 0, z);
        api.g.face = Math.PI;
      },
      [x, z],
    );
  const near = async (label) => {
    await page.waitForFunction((l) => api.g.near === l, label, {
      timeout: 20000,
    });
    await key("e");
  };
  await move(-24, -10.6);
  await near("Enter Home");
  await wait(() => api.g.room === "Home");
  await move(597, 2);
  await near("Rest");
  await box.waitFor();
  await key("Escape");
  await move(600, 3);
  await near("Go outside");
  await wait(() => !api.g.room);
  await move(-9, -4);
  await page.waitForTimeout(450);
  await snap(11);
  await move(4, -6);
  const shot = async (t, n) => {
    await page
      .locator('[data-shot="S02-' + t + '"]')
      .waitFor({ state: "attached", timeout: 60000 });
    await key("Escape");
    await snap(n);
    await key("Escape");
  };
  await shot(16, 12);
  await shot(21, 13);
  await box.waitFor({ timeout: 50000 });
  await page.waitForTimeout(1300);
  await snap(14);
  for (let i = 0; i < 18 && (await box.isVisible()); i++) {
    if (await page.locator("#reply-1").isVisible()) await key("1");
    else await key("e");
    await page.waitForTimeout(170);
  }
  await page.waitForFunction(() => api.g.room === "Home", null, {
    timeout: 30000,
  });
  await page.waitForTimeout(6000);
  await snap(15);
  await move(598.95, .91);
  await near("Blue feather");
  await box.waitFor();
  await key("Escape");
  await page.waitForTimeout(500);
  const saved = () =>
    page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("komorebi.test.v2")).campaign.progress,
    );
  const s = await saved();
  assert.equal(s.stage, "MQ03");
  assert.ok(s.clues.includes("blueFeather"));
  await page.reload();
  await bind();
  await click("Continue");
  await wait(() => api.g.room === "Home");
  await key("w");
  await wait(() => api.p.z !== 1.72);
  assert.deepEqual(errors, []);
  console.log("Night, pause, reveal, Yuna, wake, feather, Continue passed");
} catch (e) {
  console.log(
    errors,
    await page.evaluate(() => [
      api.g.room,
      api.g.near,
      api.state().menu,
      document.body.innerText.slice(-480),
    ]),
  );
  throw e;
} finally {
  await browser.close();
}
