import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  await page.goto("http://127.0.0.1:5173");
  await page.waitForFunction(async () => {
    window.api = await import(
      performance
        .getEntriesByType("resource")
        .find((e) => e.name.includes("/src/state.ts")).name
    );
    return api.state().ready;
  });
  const snap = async (name, x, z, hour = 13, weather = "Clear", ride = "") => {
    await page.evaluate(
      async ([x, z, hour, weather, ride]) => {
        const { g, p, edit, menu } = api;
        menu("");
        Object.assign(g, {
          room: "",
          yaw: 0,
          pitch: ride ? 0.56 : 0.17,
          ride,
          face: Math.PI,
        });
        edit({ hour, weather, auto: false });
        p.set(x, ride ? 89 : (await import("/src/layout.ts")).height(x, z), z);
      },
      [x, z, hour, weather, ride],
    );
    await shot(name);
  };
  async function shot(name) {
    await page.waitForTimeout(1300);
    await page.screenshot({ path: name + ".png" });
    console.log(
      name,
      await page.evaluate(() => [api.p.toArray(), api.g.near, api.g.stats]),
    );
  }
  await snap("day", 0, 10);
  await snap("night", 0, 10, 23);
  await snap("street", -143, 1);
  await snap("forest", 0, -139);
  await snap("river", 49, 1, 18);
  await snap("rain", 0, 12, 12, "Rain");
  await snap("air", 10, 77, 14, "Clear", "Balloon");
  await snap("door", -2, -12.8);
  await page.keyboard.press("e");
  await shot("inside");
} finally {
  await browser.close();
}
