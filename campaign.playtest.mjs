import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { defaults } from "./src/state.ts";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1240, height: 760 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const panel = page.locator("[data-campaign-debug]");
const click = (name) => page.getByRole("button", { name, exact: true }).click();
const key = (k) => page.keyboard.press(k);
const wait = (fn) => page.waitForFunction(fn, null, { timeout: 20000 });
const base = process.argv[2] || "http://127.0.0.1:5173/";
const fixture = JSON.stringify({
  version: 1,
  x: 1,
  z: 10,
  face: 3,
  yaw: 0.5,
  s: {
    ...defaults,
    buddy: "Pebble",
    pet: "Shiba Inu",
    found: ["Old cherry"],
    quality: "Low",
  },
});
try {
  await page.addInitScript((v) => {
    if (!localStorage.getItem("komorebi.v1"))
      localStorage.setItem("komorebi.v1", v);
  }, fixture);
  await page.goto(base);
  await click("Continue");
  await wait(() => localStorage.getItem("komorebi.v2"));
  const record = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("komorebi.v2")),
  );
  assert.deepEqual(record.s, JSON.parse(fixture).s);
  assert.equal(record.x, 1);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("komorebi.v1")),
    fixture,
  );
  console.log("Validated actual legacy migration");
  await key("F8");
  if (process.argv[2]) {
    await page.waitForTimeout(750);
    assert.equal(await panel.count(), 0);
    assert.deepEqual(errors, []);
    console.log("Production launched, F8 unavailable");
  } else {
    await panel.waitFor();
    await click("Open isolated test slot");
    await page.waitForURL("**/*campaignTest=1");
    const normal = await page.evaluate(() =>
      localStorage.getItem("komorebi.v2"),
    );
    const bind = () =>
      wait(async () => {
        const url = performance
          .getEntriesByType("resource")
          .find((e) => e.name.includes("/src/state.ts"));
        if (!url) return false;
        window.api = await import(url.name);
        return api.state().ready;
      });
    await bind();
    await click("Free exploration");
    await click("Set out");
    await click("Start test campaign");
    const move = async (x, z) => {
      await page.evaluate(([x, z]) => api.p.set(x, 0, z), [x, z]);
      await page.waitForTimeout(500);
    };
    await move(3, 7);
    await key("e");
    await wait(() => api.state().speaker === "Mio");
    await key("Escape");
    async function cafe() {
      await move(-2, -12.7);
      await key("e");
      await wait(() => api.g.room === "Café" && api.g.near === "Go outside");
      await key("e");
      await wait(() => !api.g.room);
    }
    await cafe();
    await key("p");
    await wait(() =>
      document.querySelector("aside")?.textContent.includes("testComplete"),
    );
    await click("Create checkpoint");
    await click("Save test progress");
    const slot = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("komorebi.test.v2")));
    const s = await slot();
    assert.equal(s.campaign.checkpoint.id, "test");
    assert.deepEqual(s.campaign.progress.fired, [
      "test.mio",
      "test.cafe",
      "test.pet",
    ]);
    assert.equal(
      ((await panel.innerText()).match(/SUPERNATURAL_EVENT_TRIGGERED/g) || [])
        .length,
      1,
    );
    await click("Clear test flag");
    await click("Restore checkpoint");
    await click("Save test progress");
    await page.reload();
    await bind();
    await click("Continue");
    await cafe();
    await key("p");
    await page.waitForTimeout(600);
    assert(!(await panel.innerText()).includes("SUPERNATURAL_EVENT_TRIGGERED"));
    assert.deepEqual((await slot()).campaign.progress, s.campaign.progress);
    await click("Inspect state");
    await click("Clear log");
    await click("Reload test progress");
    await click("Reset test campaign");
    assert.equal((await slot()).campaign.progress.started, false);
    assert.equal(
      await page.evaluate(() => localStorage.getItem("komorebi.v2")),
      normal,
    );
    assert.equal(
      await page.evaluate(() => localStorage.getItem("komorebi.v1")),
      fixture,
    );
    await key("F8");
    await panel.waitFor({ state: "hidden" });
    assert.deepEqual(errors, []);
    console.log(
      "F8, Mio, café, pet, checkpoint, reload, once-only triggers and reset isolation passed",
    );
  }
} catch (e) {
  console.log(
    errors,
    await page
      .locator("body")
      .innerText()
      .catch(() => ""),
  );
  throw e;
} finally {
  await browser.close();
}
