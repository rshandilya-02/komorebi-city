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
  await page.goto("http://127.0.0.1:5173/?campaignTest=1");
  await bind();
  await click("Free exploration");
  await click("Set out");
  const play = () => click("Play fountain scene");
  const skip = page.getByRole("button", { name: /Skip/ });
  const snapshot = () =>
    page.evaluate(() => [
      api.p.toArray(),
      api.g.yaw,
      api.g.pitch,
      api.state().s.hour,
      api.state().menu,
    ]);
  await page.evaluate(() => (api.state().s.auto = false));
  const before = await snapshot();
  await play();
  await skip.waitFor();
  await key("Escape");
  await page.getByText("Resume · Esc").waitFor();
  for (const k of ["d", "j", "e", "p", "F8"]) await key(k);
  assert.deepEqual(await snapshot(), before);
  await skip.click();
  await skip.waitFor({ state: "hidden" });
  await key("F8");
  await play();
  await box.waitFor({ timeout: 60000 });
  assert.match(await box.innerText(), /Mio/i);
  await key("Escape");
  await page.screenshot({
    path: process.env.TEMP + "/komorebi-fountain-preview.png",
  });
  await key("Escape");
  await skip.waitFor({ state: "hidden", timeout: 90000 });
  assert.deepEqual(await snapshot(), before);
  await key("d");
  await wait(() => api.p.x !== 0);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("komorebi.v1")),
    null,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Fountain playback, pause, skip, replay, dialogue and restoration passed",
  );
} finally {
  await browser.close();
}
