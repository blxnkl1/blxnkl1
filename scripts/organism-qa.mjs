import { chromium } from "playwright-core";
import path from "node:path";

const BASE = "http://localhost:3001";
const OUT = path.resolve("screenshots");
const EXECUTABLE = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const browser = await chromium.launch({
  executablePath: EXECUTABLE,
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"],
});

async function open({ width, height, locale, theme, reducedMotion = false }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    locale: locale === "fa" ? "fa-IR" : "en-US",
    reducedMotion: reducedMotion ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      errors.push(`${message.type()}: ${message.text().slice(0, 400)}`);
    }
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  await page.addInitScript((value) => window.localStorage.setItem("blxnkl1-theme", value), theme);
  await page.goto(locale === "fa" ? `${BASE}/fa` : `${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForSelector(".narrative-root.is-ready", { timeout: 30000 });
  await page.waitForTimeout(3200);
  return { page, context, errors };
}

async function fps(page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        const tick = () => {
          frames += 1;
          if (performance.now() - start < 2000) requestAnimationFrame(tick);
          else resolve(Math.round((frames / (performance.now() - start)) * 1000));
        };
        requestAnimationFrame(tick);
      }),
  );
}

const cases = [
  { name: "org-desktop-dark-en", width: 1440, height: 900, locale: "en", theme: "dark" },
  { name: "org-desktop-dark-fa", width: 1440, height: 900, locale: "fa", theme: "dark" },
  { name: "org-desktop-light-fa", width: 1440, height: 900, locale: "fa", theme: "light" },
  { name: "org-desktop-light-en", width: 1440, height: 900, locale: "en", theme: "light" },
  { name: "org-mobile-dark-fa", width: 390, height: 844, locale: "fa", theme: "dark" },
  { name: "org-mobile-light-en", width: 390, height: 844, locale: "en", theme: "light" },
  { name: "org-tablet-light-fa", width: 820, height: 1180, locale: "fa", theme: "light" },
];

for (const item of cases) {
  const { page, context, errors } = await open(item);
  const measured = await fps(page);
  const info = await page.evaluate(() => {
    const canvas = document.querySelector(".narrative-canvas canvas");
    const title = document.querySelector(".narrative-hero-title");
    const rect = title?.getBoundingClientRect();
    const gl = canvas?.getContext("webgl2") ?? canvas?.getContext("webgl");
    return {
      canvas: canvas ? `${canvas.width}x${canvas.height}` : null,
      gl: Boolean(gl),
      title: rect ? [Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height)] : null,
      titleText: title?.innerText,
    };
  });
  await page.screenshot({ path: `${OUT}/${item.name}.png` });
  console.log(item.name, JSON.stringify({ ...info, fps: measured, errors: errors.slice(0, 6) }));
  await context.close();
}

// Reduced motion: should still draw a complete static organism.
{
  const { page, context, errors } = await open({
    width: 1440,
    height: 900,
    locale: "fa",
    theme: "dark",
    reducedMotion: true,
  });
  await page.screenshot({ path: `${OUT}/org-reduced-dark-fa.png` });
  console.log("org-reduced-dark-fa", JSON.stringify({ errors: errors.slice(0, 6) }));
  await context.close();
}

await browser.close();
