import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const click = (name) => page.getByRole("button", { name, exact: true }).click();
const wait = (fn) => page.waitForFunction(fn, null, { timeout: 16000 });
const bind = () =>
  wait(async () => {
    const url = performance
      .getEntriesByType("resource")
      .find((e) => e.name.includes("/src/state.ts"));
    if (!url) return false;
    window.api = await import(url.name);
    return api.state().ready;
  });
// Intercept all fixture traffic. No third-party requests or recordings.
await page.route("https://example.invalid/**", async (route) => {
  if (route.request().url().endsWith("/offline"))
    return route.fulfill({ status: 503, body: "Unavailable" });
  const bytes = Buffer.alloc(44 + 16000 * 30);
  bytes.write("RIFF");
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(8000, 24);
  bytes.writeUInt32LE(16000, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(bytes.length - 44, 40);
  for (let i = 44; i < bytes.length; i += 2)
    bytes.writeInt16LE(Math.round(800 * Math.sin(i * 0.16)), i);
  await route.fulfill({ status: 200, contentType: "audio/wav", body: bytes });
});
await page.addInitScript(() => {
  const audio = window.Audio;
  window.Audio = class extends audio {
    constructor() {
      super();
      window.stream = this;
    }
  };
  const original = OscillatorNode.prototype.start;
  window.pitches = [];
  OscillatorNode.prototype.start = function (t) {
    window.pitches.push(this.frequency.value);
    return original.call(this, t);
  };
});
try {
  await page.goto("http://127.0.0.1:5173");
  await bind();
  await click("Free exploration");
  await click("Set out");
  await click("Play radio");
  await wait(
    () =>
      document.querySelector(".radio-info small")?.textContent ===
        "After the Last Train" && pitches.length > 8,
  );
  await click("Expand radio");
  await click("Previous station");
  const selector = page.getByLabel("Station", { exact: true });
  assert.equal(await selector.inputValue(), "cloud");
  await click("Next station");
  assert.equal(await selector.inputValue(), "drive");
  for (const id of ["sunset", "ocean", "rain"]) await selector.selectOption(id);
  await page.getByLabel("Radio volume").fill("43");
  await click("Mute radio");
  await click("Unmute radio");
  await page.screenshot({ path: process.env.TEMP + "/journey81.png" });
  await click("Tune an HTTPS stream");
  const tune = async (suffix) => {
    await page
      .getByLabel("Direct HTTPS audio URL")
      .fill("https://example.invalid/" + suffix);
    await click("Tune");
  };
  await tune("offline");
  await wait(() =>
    document
      .querySelector(".radio-info small")
      .textContent.includes("Local mix"),
  );
  await click("Tune an HTTPS stream");
  await tune("ok");
  await wait(() => window.stream?.currentTime > 0 && window.stream.volume > 0);
  await click("Mute radio");
  await wait(() => stream.muted);
  await click("Unmute radio");
  await wait(() => !stream.muted);
  await page.evaluate(() => {
    window.base = stream.volume;
    api.talk("Radio check", "Listen.");
  });
  await wait(() => stream.volume < base * 0.3);
  await page.keyboard.press("Escape");
  await wait(() => stream.volume > base * 0.9);
  await page.evaluate(async () => {
    api.p.set(-2, (await import("/src/layout.ts")).height(-2, -12.7), -12.7);
    api.g.face = Math.PI;
    api.g.yaw = 0;
  });
  await wait(() => api.g.near.includes("Café"));
  await page.keyboard.press("e");
  await wait(() => api.g.room === "Café" && !stream.paused);
  await click("Pause radio");
  await wait(() => stream.paused);
  await selector.selectOption("ocean");
  await click("Play radio");
  await click("Mute radio");
  await page.reload();
  await bind();
  await click("Continue");
  await page.getByLabel("Play radio", { exact: true }).waitFor();
  assert.equal(await selector.inputValue(), "ocean");
  assert.equal(await page.getByLabel("Radio volume").inputValue(), "43");
  await page.getByLabel("Unmute radio").waitFor();
  await page.route("https://all.api.radio-browser.info/**", (route) =>
    route.fulfill({
      json: [
        { name: "Test FM", url_resolved: "https://example.invalid/ok", hls: 0 },
      ],
    }),
  );
  await page.getByText("Search Radio Browser").click();
  await page.getByLabel("FM station name").fill("Test");
  await click("Search");
  await click("Test FM");
  await click("Play radio");
  await wait(() => window.stream?.currentTime > 0);
  await click("Pause radio");
  assert.equal(await page.locator(".radio-player iframe").count(), 0);
  await page.evaluate(async () => {
    const game = performance
      .getEntriesByType("resource")
      .find((e) => e.name.includes("/src/campaign/game.ts"));
    const { events } = await import(game.name);
    window.pitches = [];
    events.emit("CINEMATIC_STARTED", "S12");
  });
  await wait(() => pitches.some((f) => Math.abs(f - 73.416) < 0.05));
  assert.deepEqual(errors, []);
  console.log(
    "Radio playback, switching, HTTPS fixture, fallback, mute, dialogue ducking, café and reload passed",
  );
} catch (e) {
  console.log(
    errors,
    await page.evaluate(() => [
      window.api?.g.near,
      document.querySelector(".radio-player")?.innerText,
      document.body.innerText.slice(-190),
    ]),
  );
  throw e;
} finally {
  await browser.close();
}
