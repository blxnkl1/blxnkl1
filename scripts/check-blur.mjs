import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => window.localStorage.setItem("blxnkl1-theme", "light"));
await page.goto("http://localhost:3001/fa", { waitUntil: "networkidle" });
await page.waitForSelector(".narrative-root.is-ready", { timeout: 30000 });
await page.waitForTimeout(1200);
await page.locator(".narrative-menu-btn").click();
await page.waitForTimeout(700);
console.log(await page.evaluate(() => {
  const b = document.querySelector(".narrative-menu-backdrop");
  const s = getComputedStyle(b);
  return {
    webkit: s.webkitBackdropFilter,
    standard: s.backdropFilter,
    supportsWebkit: CSS.supports("-webkit-backdrop-filter", "blur(2px)"),
    inlineTest: (() => { b.style.backdropFilter = "blur(24px)"; return getComputedStyle(b).backdropFilter; })(),
  };
}));
await page.screenshot({ path: "screenshots/tmp-blur-inline.png", clip: { x: 900, y: 380, width: 540, height: 120 } });
await page.evaluate(() => { document.querySelector(".narrative-menu-backdrop").style.backdropFilter = ""; });
await page.waitForTimeout(300);
await page.screenshot({ path: "screenshots/tmp-blur-css.png", clip: { x: 900, y: 380, width: 540, height: 120 } });
await browser.close();
