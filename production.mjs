import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4186, strictPort: true },
});
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1240, height: 760 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  page.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      !r.url().startsWith("http://127.0.0.1:4186/")
    )
      errors.push(r.url());
  });
  await page.goto("http://127.0.0.1:4186");
  await page.getByText("Free exploration").waitFor();
  await page.waitForTimeout(2300);
  await page.screenshot({ path: "welcome.png" });
  await page.getByText("Free exploration").click();
  await page.getByText("Set out").click();
  await page.getByText("Fountain Square").waitFor();
  await page.waitForTimeout(2600);
  for (const preset of ["Low", "Medium", "High"]) {
    await page.keyboard.press("Escape");
    await page.getByText("Settings", { exact: true }).click();
    await page.locator("select").selectOption(preset);
    await page.getByLabel("Performance panel").check();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(3200);
    console.log(preset, await page.locator("pre").innerText());
  }
  await page.keyboard.press("m");
  await page.waitForTimeout(650);
  await page.screenshot({ path: "atlas.png" });
  console.log("errors and external requests", errors);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
