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
  const late = process.argv.includes("--late"),
    final = process.argv.includes("--final");
  await click(
    final ? "Test eligibility" : late ? "Test Keeper" : "Start final dungeon",
  );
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

  const act = async (x, z, l) => at(x + 1200, z, l);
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

  const ability = (x, z, k) => power(1200 + x, z, k);

  const lift = async () => at(0, 4.3, "Heart entrance");
  const cross = async () => {
    await act(0, -9, "Carry the light");
    await delay(450);
  };
  const hit = async (x, l) => act(x, 2, l);
  const cast = async (x, k) => ability(x, 2, k);
  if (!late && !final) {
    await lift();
    await scene("S11", 1, 101);
    await skip();
    await key("q");
    await delay(650);
    await shot(102);
    await move(1200, 0.7);
    await page.keyboard.down("w");
    await delay(900);
    await page.keyboard.up("w");
    assert.ok(await page.evaluate(() => api.p.z >= 0));
    await hit(0, "Read Rei");
    await hit(3, "Read Mio");
    await hit(-3, "Read Kai");
    await hit(0, "Read Rei");
    await walk(-7);
    await cross();
    await cast(-3, "r");
    await hit(0, "Load tablet");
    await cast(3, "r");
    await cross();
    await hit(3, "Turn vane west");
    await hit(-3, "Fit reed");
    await cast(0, "g");
    await wait(() => api.p.z <= -6.99);
    await cross();
    await delay(4500);
    await cast(0, "z");
    await delay(1800);
    await hit(-3, "Lock brake");
    await cross();
    await cast(0, "y");
    await hit(3, "Set another chair");
    await hit(-3, "Keep the bowl covered");
    await cross();
    await hit(-3, "Hood lamp");
    await cast(3, "x");
    await ability(4, -3, "x");
    await cross();
    await cast(0, "u");
    await hit(-3, "Listen");
    await cast(3, "u");
    await cross();
  }
  if (!final) {
    await scene("S12", 4, 103);
    await skip();
    if (late) await key("q");
    await hit(-3, "Test arch 1");
    await cross();
    await load();
    await lift();
    await cast(-3, "r");
    await cast(0, "g");
    await wait(() => api.p.z <= -2.99);
    await ability(0, -3, "z");
    await delay(1900);
    await cross();
    await cast(3, "x");
    await ability(0, -3, "y");
    await close();
    await cross();
    await cast(0, "u");
    await hit(-3, "Invite the guardians");
    await cast(3, "u");
    await close();
    await cross();
    await act(0, 10.6, "Lift to town");
    for (const [x, z, l] of [
      [182, 91, "Watch sunrise"],
      [182, 91, "Frame the sunrise"],
      [4, 2, "Play together"],
      [4, 2, "Trace both shadows"],
      [60, 94, "Listen with Yuna"],
      [60, 94, "Answer Kai’s rest"],
      [-13, -11, "Fold orange peel into bread"],
      [0, -5, "Read the seven signatures"],
    ]) {
      await at(x, z, l);
      await close();
    }
    assert.equal((await progress()).created.length, 5);
    await at(-4, 1, "Share a wish");
    await close();
    await power(-4, 1, "r");
    await close();
    await lift();
  }
  await delay(600);
  await shot(104);
  for (const [i, l] of [
    "Forever September",
    "The Last Sunset",
    "The World Beyond",
    "A Tomorrow of Our Own",
  ].entries()) {
    await act([-4, -1.45, 1.45, 4][i], -3, l);
    await close();
    await hit(0, "Confirm " + l);
    await scene("end" + "ABCD"[i], i === 3 ? 22 : 2, 105 + i);
    await skip();
  }
  await page.reload();
  await bind();
  await click("Continue Tomorrow");
  await key("F8");
  await at(3, 179, "The Promise · Share the train whistle");
  await close();
  const result = await progress();
  assert.equal(result.day, 18);
  assert.ok(result.completed.includes("SQ07"));
  assert.deepEqual(errors, []);
  console.log("heart passed");
} catch (e) {
  console.log((await progress()).created, (await progress()).guardians);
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
