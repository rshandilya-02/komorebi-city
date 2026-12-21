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
  await page.goto("http://127.0.0.1:5173/");
  await bind();
  page.on("dialog", (d) => d.accept());
  const start = async () => {
    await click("New Journey");
    await click("Set out");
    await page.locator("#prologue").waitFor();
  };
  const check = async () => {
    await page
      .locator("#prologue")
      .waitFor({ state: "hidden", timeout: 130000 });
    await wait(() =>
      JSON.parse(
        localStorage.getItem("komorebi.v2"),
      )?.campaign.progress.cinematics.includes("S01a"),
    );
    assert.deepEqual(
      await page.evaluate(() => [api.p.x, api.p.z, api.state().s.pet]),
      [179, 88, pet],
    );
  };
  await start();
  const pet = await page.evaluate(() => api.state().s.pet);
  await key("k");
  await key("k");
  await check();
  await page.reload();
  await bind();
  await click("Continue");
  await check();
  await key("w");
  await wait(() => api.p.x !== 179);
  await page.reload();
  await bind();
  await start();
  const shot = async (n) =>
    page.screenshot({ path: process.env.TEMP + "/journey" + n + ".png" });
  await page.waitForTimeout(3000);
  await shot(1);
  await page.waitForTimeout(4700);
  await shot(2);
  await box.waitFor({ timeout: 50000 });
  await shot(3);
  await check();
  await shot(4);
  await page.goto("http://127.0.0.1:5173/?campaignTest=1");
  await bind();
  await click("Free exploration");
  await click("Set out");
  await click("Replay train");
  await page.locator("#prologue").waitFor();
  await key("k");
  await page.locator("#prologue").waitFor({ state: "hidden" });
  assert.deepEqual(
    await page.evaluate(() => [
      api.p.x,
      api.p.z,
      JSON.parse(localStorage.getItem("komorebi.test.v2")).campaign.progress
        .cinematics,
    ]),
    [0, 10, []],
  );
  assert.deepEqual(errors, []);
  console.log(
    "Train skip, continue, controls, arrival, pet and normal completion passed",
  );
} finally {
  await browser.close();
}
