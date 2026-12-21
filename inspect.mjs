import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader", "--disable-gpu-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  await page.goto("http://127.0.0.1:5173");
  await page.waitForFunction(
    () =>
      !document.body.innerText.includes("Growing") &&
      document.querySelector("canvas"),
  );
  const snap = async (name) => {
    await page.waitForTimeout(1400);
    await page.screenshot({ path: name + ".png", timeout: 15000 });
    console.log(name, await page.locator("body").innerText());
  };
  await page.getByText("Free exploration").waitFor();
  await snap("start");
  await page.getByText("Free exploration").click();
  await snap("person");
  await page.getByText("Set out").click();
  await snap("game");
  await page.keyboard.down("w");
  await page.waitForTimeout(1200);
  await page.keyboard.up("w");
  await page.mouse.move(400, 250);
  await page.mouse.down();
  await page.mouse.move(320, 325, { steps: 4 });
  await page.mouse.up();
  await snap("walk");
} finally {
  await browser.close();
}
