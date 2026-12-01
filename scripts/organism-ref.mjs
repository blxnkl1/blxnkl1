import { chromium } from "playwright-core";
import path from "node:path";

const EXECUTABLE = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await chromium.launch({
  executablePath: EXECUTABLE,
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"],
});

for (const [name, width, height] of [
  ["ref-1440", 1440, 900],
  ["ref-390", 390, 844],
]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on("console", (message) => console.log(name, message.type(), message.text().slice(0, 200)));
  await page.goto(
    `file://${path.resolve("docs/green-organism.html")}`,
    { waitUntil: "load" },
  );
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.resolve(`screenshots/${name}.png`) });
  await context.close();
}

await browser.close();
