import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1120, height: 700 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const wait = (fn) => page.waitForFunction(fn, null, { timeout: 12000 });
const click = (name) => page.getByRole("button", { name, exact: true }).click();
const key = (k) => page.keyboard.press(k);
const hud = page.locator(".quest-hud");
const bind = () =>
  wait(async () => {
    const url = performance
      .getEntriesByType("resource")
      .find((e) => e.name.includes("/src/state.ts"));
    if (!url) return false;
    window.api = await import(url.name);
    return api.state().ready;
  });
async function move(x, z) {
  await page.evaluate(([x, z]) => api.p.set(x, 0, z), [x, z]);
  await page.waitForTimeout(700);
}
async function talk(x, z, name) {
  await move(x, z);
  await page.waitForFunction((name) => api.g.near === name, name);
  await key("e");
  await wait(() => api.state().menu === "Talk");
  assert.equal(await hud.count(), 0);
  await key("Escape");
}
try {
  await page.goto("http://127.0.0.1:5173/?campaignTest=1");
  await bind();
  await click("Free exploration");
  await click("Set out");
  await click("Start welcome quest");
  await key("F8");
  await hud.waitFor();
  assert.match(await hud.innerText(), /Getting to Know/);
  if (process.env.QUEST_REVIEW) {
    await page.waitForTimeout(550);
    await page.screenshot({ path: process.env.QUEST_REVIEW + "-hud.png" });
  }
  await key("j");
  await page.locator("[data-quest-journal]").waitFor();
  if (process.env.QUEST_REVIEW) {
    await page.waitForTimeout(550);
    await page.screenshot({ path: process.env.QUEST_REVIEW + "-journal.png" });
  }
  assert.equal(await hud.count(), 0);
  await key("ArrowDown");
  await key("Enter");
  await page.getByRole("button", { name: "Track", exact: true }).waitFor();
  await key("Escape");
  await wait(() => !api.state().menu);
  assert.equal(await hud.count(), 0);
  await key("j");
  await click("Track");
  await key("j");
  await hud.waitFor();
  await talk(3, 7, "Mio");
  await talk(3, 7, "Mio");
  await move(0, 4);
  await wait(() =>
    document.querySelector(".quest-hud")?.textContent.includes("1/3"),
  );
  await key("p");
  await wait(
    () =>
      JSON.parse(localStorage.getItem("komorebi.test.v2")).campaign.progress
        .book.steps.DQ01?.pet,
  );
  await page.reload();
  await bind();
  await click("Continue");
  await key("F8");
  await hud.waitFor();
  assert.match(await hud.innerText(), /1\/3/);
  await talk(9, -10, "Jun");
  await talk(18, -8, "Fumi");
  await wait(() =>
    document.querySelector(".quest-hud")?.textContent.includes("Old cherry"),
  );
  await move(-86, 118);
  await wait(() =>
    JSON.parse(
      localStorage.getItem("komorebi.test.v2"),
    ).campaign.progress.completed.includes("DQ01"),
  );
  await key("j");
  assert.match(await page.locator("[data-quest-journal]").innerText(), /3\/3/);
  await key("Escape");
  await wait(() => !api.state().menu);
  const x = await page.evaluate(() => api.p.x);
  await key("d");
  await page.waitForFunction((x) => api.p.x > x + 0.02, x);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("komorebi.v2")),
    null,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Journal keyboard, HUD visibility, unique NPCs, parallel progress, reload, pet and Old cherry completion passed",
  );
} catch (e) {
  console.log(errors, await page.locator("body").innerText());
  throw e;
} finally {
  await browser.close();
}
