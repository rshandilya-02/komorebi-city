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
  const shortcut = process.argv.includes("--fountain");
  await click(shortcut ? "Preview fountain entrance" : "Start Chapter 6");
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

  const act = async (x, z, l) => at(x + 1100, z, l);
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

  const dialogue = async () => {
    await box.waitFor();
    for (let i = 0; i < 20 && (await box.isVisible()); i++) {
      await key((await page.locator("#reply-1").isVisible()) ? "1" : "e");
      await delay(260);
    }
    await wait(() => !api.state().menu);
  };
  const ability = (x, z, k) => power(1100 + x, z, k);
  if (!shortcut) {
    await at(173, 90, "Examine prints");
    await at(179, 96, "Check reflection");
    await at(185, 95, "Read punched stub");
    await at(187, 91, "Enter forgotten district");
    await delay(800);
    await shot(91);
    await act(-3, 6, "Turn wall lamp");
    await act(3, 4, "Turn track lamp");
    await act(0, 1, "Lower hood");
    await act(0, 1, "Shelter Sora");
    await ability(0, 1, "x");
    await ability(-3, -3, "x");
    await act(0, -7, "Light return lamp");
    await ability(0, 7, "x");
    await ability(3, 3, "x");
    await ability(-3, -1, "y");
    await close();
    for (const [x, l] of [
      [-1.3, "meet"],
      [3.9, "beside"],
      [1.3, "the"],
      [-3.9, "river"],
    ])
      await act(x, -4, l);
    await act(-3, -7, "Extraction");
    await act(0, -5, "Lift visor");
    await scene("S08", 6, 92);
    await skip();
    await act(-3, -7, "Offer my seat");
    assert.equal((await progress()).stage, "MQ15");
    console.log("district passed");
    await move(179, 90);
    await key("e");
    await dialogue();
    await at(187, 91, "Midnight platform");
    await scene("S09", 12, 93);
    await skip();
    const board = () => at(187, 91, "Board last train");
    await board();
    const cases = await page.evaluate(
      async () => (await import("/src/campaign/passenger.ts")).cases,
    );
    for (let n = 0; n <= 8; n++) {
      if (n === 1 || n === 4) await key("q");
      if (n === 6) {
        await act(0, 6, "Offer split ticket");
        await scene("S09b", 10, 96);
        await skip();
      }
      if (n === 0 || n === 3) {
        await delay(900);
        await shot(n === 0 ? 94 : 95);
      }
      for (let i = 0; i < 3; i++) {
        if (n === 4 && i === 1) await wait(() => api.g.railArrived);
        const k = [
          "eee",
          "eee",
          "zge",
          "eee",
          "eye",
          "eee",
          "eee",
          "eze",
          "rgx",
        ][n][i];
        const x = i === 0 ? -3 : i === 1 && n !== 4 ? 3 : 0,
          z =
            i === 0
              ? 6
              : i === 1
                ? n === 4
                  ? -3
                  : 4
                : n === 2 || n === 4 || n === 6
                  ? -6
                  : 0;
        if (k === "e") await act(x, z, cases[n][i]);
        else await ability(x, z, k);
        if (n === 4 && i === 1) await close();
        if (k === "z") await delay(3800);
      }
      if (n < 8) await act(0, -9, "Next carriage");
      if (n === 3) {
        await load();
        await board();
      }
      console.log("car", n);
    }
    await ability(0, -4, "y");
    await act(-3, -7, "Notched edge");
    await act(0, -8, "Bond with Eira");
    await ability(0, 1, "u");
    await key("x");
    await delay(350);
    await ability(0, 1, "u");
    await use("Confirm stitch");
    await ability(0, 1, "x");
    await ability(0, 1, "u");
    await use("Confirm stitch");
    await walk(-6);
    await act(0, -7, "Join manifest");
    await act(-3, 6, "Search for Yuna");
    await ability(3, 4, "y");
    await close();
    await act(0, -3, "Yuna’s memories");
    await scene("S10", 8, 97);
    await skip();
    await act(0, -3, "Answer Yuna");
    await dialogue();
    await act(0, -3, "Sit with Yuna");
    await scene("S10b", 10, 98);
    await scene("S10b", 18, 99);
    await wait(() => !document.body.classList.contains("screening"));
    await act(-3, -6, "Seven responses");
    await close();
    await act(3, -6, "Hear 327");
    await close();
    await move(1100, 9, 0);
    await use("Return to station");
  } else {
    await key("q");
  }
  await at(182, 92, "Watch sunrise");
  await close();
  await at(4, 3, "Play together");
  await close();
  await at(0, 4.4, "Study basin");
  await power(0, 4.4, "u");
  await use("Confirm stitch");
  await close();
  await move(2, 9);
  await delay(1400);
  await shot(100);
  assert.ok(
    !(await page.evaluate(
      () => api.g.message.includes("X · Cancel") && api.g.until > api.g.t,
    )),
  );
  await load();
  const result = await progress();
  assert.equal(result.stage, "MQ17");
  assert.ok(
    result.memories.includes("petJoy") &&
      result.memories.includes("dawnTogether"),
  );
  assert.ok(
    result.guardians.includes("eira") && result.flags.includes("emergence"),
  );
  assert.deepEqual(errors, []);
  console.log("passenger passed");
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
