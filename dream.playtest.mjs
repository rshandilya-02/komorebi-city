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
  await click("Start Chapter 5");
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

  const act = async (x, z, l) => at(x + 1000, z, l);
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
  await at(900, -8.6, "Inspect archive");
  await delay(600);
  await shot(61);
  await key("q");
  await act(-4, 6.4, "Trace wiring");
  await power(1004, 6.4, "r");
  await power(1000, 5.4, "z");
  await wait(() =>
    JSON.parse(
      localStorage.getItem("komorebi.test.v2"),
    ).campaign.progress.clues.includes("conductor"),
  );
  await act(0, -2.6, "Open capsule");
  await scene("S06c", 9, 62);
  await skip();
  await move(1000, 2);
  await walk(-1);
  await act(0, -2.6, "Enter trial");
  for (const sign of [-1, 1]) {
    await act(sign * 4, 5.5, sign > 0 ? "Bow" : "Spoon");
    await act(-sign * 4, -2.6, sign > 0 ? "Violin" : "Soup");
  }
  await power(1000, 5.4, "z");
  await delay(4500);
  await power(1000, -1.6, "g");
  const arrange = async (list) => {
    for (const [x, l] of list) await act(x, 1.45, l);
  };
  await arrange([
    [4, "Seed"],
    [-4, "First bloom"],
    [0, "Farewell"],
  ]);
  await act(0, -4.6, "Bond with Nemu");
  await power(1000, 1.4, "y");
  await act(0, 1.4, "Recall cup");
  const wake = async () => {
    await move(1000, 8.5, 0);
    await use("Return to archive");
  };
  await wake();
  console.log("bond");
  const { memories, tasks, anchors } = await page.evaluate(async () => {
    const { memories, tasks, anchors } = await import("/src/campaign/dream.ts");
    return { memories, tasks, anchors };
  });
  for (const i of [1, 2, 3, 4, 0]) {
    const m = memories[i],
      a = tasks[i];
    await power(1000 + anchors[i][0], anchors[i][1] + 1.4, "y");
    if (i === 1) {
      await load();
      await wait(() => api.g.room === "Memory Archive");
      await power(1000 + anchors[i][0], anchors[i][1] + 1.4, "y");
    }
    await delay(650);
    await shot(i ? 62 + i : 69);
    for (const j of [0, 2]) {
      let x = j ? 4 : -4;
      if (a[j] === "E") await act(x, 6.4, a[j + 1]);
      else await power(1000 + x, 6.4, a[j].toLowerCase());
      if (a[j] === "Z") await delay(4600);
    }
    if (i === 2) await key("q");
    await arrange(m.order.map((k) => [(k - 1) * 4, m.items[k]]));
    await act(0, -4.6, a[4]);
    await close();
    await wake();
    console.log(i, (await progress()).memories);
    if (i === 1) await load();
  }
  await act(0, -2.6, "Research record");
  await arrange([
    [4, "Warning"],
    [-4, "Evacuation"],
    [0, "Archive"],
  ]);
  await act(0, -4.6, "Assemble record");
  await act(0, -4.6, "Enter laboratory");
  await act(0, -2.5, "Turn dial");
  await act(0, -2.5, "Turn dial");
  await act(2.6, -2.5, "Pull lever");
  await act(0, -2.5, "Authenticate");
  await scene("S07", 9, 67);
  await scene("S07", 31, 68);
  await scene("S07", 39, 70);
  await wait(() => !document.body.classList.contains("screening"));
  await act(5, -5.6, "Inspect reflection");
  await wake();
  await move(1000, 8.5, 0);
  await use("Surface");
  await close();
  await load();
  const result = await progress();
  assert.equal(result.stage, "MQ13");
  assert.ok(result.flags.includes("operator"));
  assert.deepEqual(errors, []);
  console.log("dream passed");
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
