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
try {
  await page.goto("http://127.0.0.1:5173/?campaignTest=1");
  await bind();
  await click("Free exploration");
  await click("Set out");
  const progress = () =>
    page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("komorebi.test.v2")).campaign.progress,
    );
  await page.evaluate(() => {
    api.state().s.master = 0;
    api.state().s.quality = "Low";
  });
  for (const label of [
    "Preview freeze",
    "Preview pet guidance",
    "Play whale reveal",
    "Preview Yuna",
    "Test whiteout",
  ]) {
    await click(label);
    if (label === "Preview Yuna") await box.waitFor();
    else if (label === "Test whiteout" || label === "Play whale reveal")
      await page.locator("#prologue").waitFor();
    else await wait(() => document.body.innerText.includes("11:47 PM"));
    await page.reload();
    await bind();
    await click("Continue");
    await wait(() => !api.state().menu);
    const s = await progress();
    assert.equal(s.stage, "MQ02");
    assert.ok(s.flags.includes("firstNightReady"));
    assert.ok(!s.events.includes("stillWater"));
    assert.ok(!s.active.includes("MQ02"));
    assert.equal(await page.evaluate(() => api.state().s.master), 0);
    console.log(label, "recovery passed");
  }
  await click("Play whale reveal");
  await page.locator("#prologue").waitFor();
  await key("k");
  await box.waitFor();
  for (let i = 0; i < 20 && (await box.isVisible()); i++) {
    if (await page.locator("#reply-2").isVisible()) await key("2");
    else await key("e");
    await page.waitForTimeout(170);
  }
  await page.locator("#prologue").waitFor();
  await key("k");
  await wait(() => api.g.room === "Home");
  const s = await progress();
  assert.equal(s.stage, "MQ03");
  assert.equal(s.iteration, 1);
  assert.deepEqual(errors, []);
  console.log("Skipped both cinematics, Chapter 1 ready");
} catch (e) {
  console.log(
    errors,
    await page.evaluate(() => document.body.innerText.slice(-500)),
  );
  throw e;
} finally {
  await browser.close();
}
