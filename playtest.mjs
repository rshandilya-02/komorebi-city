import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  await page.goto("http://127.0.0.1:5173");
  const bind = () =>
    page.waitForFunction(async () => {
      const a = performance
        .getEntriesByType("resource")
        .find((e) => e.name.includes("/src/state.ts"));
      if (!a) return false;
      window.api = await import(a.name);
      return api.state().ready;
    });
  await bind();
  await page.getByText("Free exploration").click();
  await page.getByText("Set out").click();
  await page.evaluate(async () => {
    const url = performance.getEntriesByType("resource").find(e=>e.name.includes("/src/campaign/game.ts"))
    const {events} = await import(url.name)
    window.rides = []
    events.on("PLAYER_MOUNTED_VEHICLE", ride => rides.push("+"+ride))
    events.on("PLAYER_DISMOUNTED_VEHICLE", ride => rides.push("-"+ride))
  });
  const key = (k) => page.keyboard.press(k);
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 12000 });
  async function move(x, z) {
    await page.evaluate(
      async ([x, z]) => {
        api.p.set(x, (await import("/src/layout.ts")).height(x, z), z);
        api.g.yaw = 0;
      },
      [x, z],
    );
    await page.waitForTimeout(480);
  }
  for (const [code, axis, sign] of [
    ["d", "x", 1],
    ["a", "x", -1],
    ["w", "z", -1],
    ["s", "z", 1],
    ["ArrowRight", "x", 1],
    ["ArrowLeft", "x", -1],
    ["ArrowUp", "z", -1],
    ["ArrowDown", "z", 1],
  ]) {
    await move(0, 10);
    const start = await page.evaluate(axis => api.p[axis],axis);
    await key(code);
    await page.waitForFunction(
      ([axis, sign, start]) => (api.p[axis] - start) * sign > 0.08,
      [axis, sign, start],
      { timeout: 3000 },
    );
    console.log(code, "tap passed");
  }
  await move(0, 4);
  await page.keyboard.down("w");
  await page.waitForTimeout(1600);
  await page.keyboard.up("w");
  const stop = await page.evaluate(() => api.p.z);
  console.log("fountain stop", stop);
  assert.ok(stop >= 2.68 && stop < 3.8);
  await key("Space");
  await wait(() => api.p.y > 0.1);
  await move(3, 7);
  await key("e");
  await wait(() => api.state().speaker === "Mio");
  await key("Escape");
  console.log("jump and talk passed");
  await move(-2, -12.7);
  await key("e");
  await wait(() => api.g.room === "Café" && api.g.near === "Go outside");
  await key("e");
  await wait(() => !api.g.room && api.p.x === -2);
  console.log("café passed");
  const doors = await page.evaluate(async () =>
    (await import("/src/layout.ts")).houses.filter((a) => a.name),
  );
  for (const { x, z, name } of doors) {
    await move(x, z + 4.4);
    await wait(() => api.g.near.startsWith("Enter"));
    await key("e");
    await wait(() => api.g.near === "Go outside");
    assert.equal(await page.evaluate(() => api.g.room), name);
    await key("e");
    await wait(() => !api.g.room);
  }
  console.log("all eight doors passed");
  await move(-4, 9);
  await key("f");
  await wait(() => api.g.ride === "Bike");
  await page.keyboard.down("w");
  await wait(() => api.p.z < 8);
  await page.keyboard.up("w");
  await key("f");
  await page.waitForTimeout(450);
  await move(151, -161);
  await key("f");
  await wait(() => api.g.ride === "Balloon");
  await page.keyboard.down("Space");
  await wait(() => api.p.y > 23);
  await page.keyboard.up("Space");
  await key("f");
  await wait(() => api.g.ride === "Balloon");
  await page.keyboard.down("w");
  await page.waitForTimeout(690);
  await page.keyboard.up("w");
  const distance = await page.evaluate(() => -161 - api.p.z);
  console.log("flight displacement", distance);
  assert.ok(distance > 0.4 && distance < 24);
  await key("l");
  await wait(() => !api.g.land);
  await key("f");
  await wait(() => !api.g.ride);
  await wait(()=>rides.length===4)
  assert.deepEqual(await page.evaluate(()=>rides),["+Bike","-Bike","+Balloon","-Balloon"])
  console.log("vehicles and mount events passed");
  await move(-86, 118);
  await wait(() => api.state().s.found.includes("Old cherry"));
  await key("m");
  await page.locator(".atlas svg").first().click();
  await wait(() => api.g.way);
  await key("m");
  await key("t");
  await page.getByText("Sunset", { exact: true }).click();
  await key("Escape");
  await key("v");
  const output = page.waitForEvent("download");
  await page.getByText("Save PNG").click();
  assert.equal((await output).suggestedFilename(), "Komorebi.png");
  await key("v");
  await wait(() => !api.state().menu);
  await key("Escape");
  await page.getByText("Save game").click();
  await page.reload();
  await bind();
  await page.getByText("Continue").click();
  await wait(
    () => api.state().s.found.includes("Old cherry") && api.p.x === -86,
  );
  console.log("discovery, map, environment, photo, reload passed");
  await page.evaluate(() => {
    for(const k of ["komorebi.v1","komorebi.v2","komorebi.v2.previous"])localStorage.setItem(k,"{broken")
  });
  await page.reload();
  await bind();
  assert.equal(await page.getByText("Continue").count(), 0);
  console.log("invalid save ignored");
  console.log(errors);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
