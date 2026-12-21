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
async function visit() {
  await page.evaluate(() => api.p.set(4.3, 0, 7.4));
  await wait(() => api.g.near === "Mio");
  await key("e");
  await box.waitFor();
}
async function resume() {
  await page.reload();
  await bind();
  await click("Continue");
  await page.locator("[data-campaign-debug]").waitFor();
  await key("F8");
}
const saved = () =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("komorebi.test.v2")).campaign.progress,
  );
try {
  await page.goto("http://127.0.0.1:5173/?campaignTest=1");
  await bind();
  await click("Free exploration");
  await click("Set out");
  await click("Start dialogue quest");
  await key("F8");
  await visit();
  await key("Escape");
  await wait(() => !api.state().menu);
  await key("d");
  await wait(() => api.p.x > 4.32);
  await visit();
  await key("e");
  await page.locator("#reply-1").waitFor();
  if (process.env.DIALOGUE_REVIEW) {
    await page.waitForTimeout(600);
    await page.screenshot({ path: process.env.DIALOGUE_REVIEW });
  }
  await key("1");
  await wait(() =>
    document
      .querySelector(".conversation p")
      ?.textContent.includes("southwest"),
  );
  await wait(
    () =>
      JSON.parse(localStorage.getItem("komorebi.test.v2")).campaign.progress
        .decisions.testMio === "ask",
  );
  assert(!(await saved()).completed.includes("DQ02"));
  await resume();
  await visit();
  assert.match(await box.textContent(), /southwest/);
  await page.locator("#advance").click();
  if (await box.count()) await key("Enter");
  await wait(() => !api.state().menu);
  await wait(() =>
    JSON.parse(
      localStorage.getItem("komorebi.test.v2"),
    ).campaign.progress.completed.includes("DQ02"),
  );
  assert.deepEqual((await saved()).clues, ["cherryPath"]);
  await resume();
  await visit();
  assert.match(await box.textContent(), /sandwich/);
  await key("Escape");
  await key("F8");
  await click("Reset test campaign");
  await click("Start dialogue quest");
  await key("F8");
  await visit();
  await page.locator("#reply-2").click();
  assert.match(await box.textContent(), /Enjoy your walk/);
  await page.locator("#advance").click();
  if (await box.count()) await key("e");
  await wait(() => !api.state().menu);
  await wait(() =>
    JSON.parse(
      localStorage.getItem("komorebi.test.v2"),
    ).campaign.progress.completed.includes("DQ02"),
  );
  assert.deepEqual((await saved()).clues, []);
  await visit();
  assert.match(await box.textContent(), /roll/);
  await page.evaluate(() => api.menu("Pause"));
  await wait(() => !document.querySelector(".conversation"));
  await key("Escape");
  await key("d");
  await wait(() => api.p.x > 4.32);
  assert.deepEqual(errors, []);
  console.log(
    "Mio keyboard and mouse, cancel, pause interruption, controls, choices, mid-branch and completed refresh passed",
  );
} catch (e) {
  console.log(errors, await page.locator("body").innerText());
  throw e;
} finally {
  await browser.close();
}
