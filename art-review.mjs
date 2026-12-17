import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 920, height: 574 } });
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  await page.goto("http://127.0.0.1:5173");
  await page.waitForFunction(async () => {
    const a = performance
      .getEntriesByType("resource")
      .find((e) => e.name.includes("/src/state.ts"));
    if (!a) return false;
    window.api = await import(a.name);
    return api.state().ready;
  });
  await page.waitForTimeout(1900);
  const views = {
    plaza: [0, 10, 0, 0.14, 15, 7],
    shop: [-6, -6, -0.57, 0.11, 14, 5],
    lane: [-140, 0, 0.5, 0.16, 16, 8],
    portrait: [-3, 4, 3.36, 0.17, 11, 3.3],
    evening: [4, 6, 0.45, 0.23, 19, 9],
    town: [-13, 1, -0.7, 0.5, 14, 15],
    bank: [36, 6, -0.9, 0.22, 16, 7],
    city: [105, 0, -0.48, 0.09, 15, 10],
    shore: [-57, 181, 0.38, 0.11, 17, 8],
    woods: [0, -139, 0, 0.2, 13, 7],
    farm: [-97, -93, 2.45, 0.15, 16, 9],
    mill: [-98, -99, 2.67, 0.03, 11, 12],
    light: [-56, 184, 0.35, 0.04, 15, 14],
    run: [0, 10, 0, 0.22, 13, 4],
  };
  for (const name of process.argv.slice(3)) {
    await page.evaluate(async ([x, z, yaw, pitch, hour, zoom]) => {
      const { g, p, edit, menu, set } = api;
      menu("");
      set({ hide: true });
      Object.assign(g, { yaw, pitch, face: Math.PI });
      edit({ hour, zoom, auto: false });
      p.set(x, (await import("/src/layout.ts")).height(x, z), z);
    }, views[name]);
    if (name === "run") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("d");
      await page.waitForTimeout(560);
    } else await page.waitForTimeout(1450);
    await page.screenshot({ path: process.argv[2] + "-" + name + ".png" });
    console.log(
      name,
      await page.evaluate(() => api.g.stats.split("\n").slice(0, 2)),
    );
  }
} finally {
  await browser.close();
}
