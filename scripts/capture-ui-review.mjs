import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3001";
const OUT = path.resolve("screenshots");
const EXECUTABLE = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: EXECUTABLE,
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"],
});

async function openPage({ width, height, locale, theme }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    locale: locale === "fa" ? "fa-IR" : "en-US",
  });
  const page = await context.newPage();
  await page.addInitScript((value) => {
    window.localStorage.setItem("blxnkl1-theme", value);
  }, theme);
  await page.goto(locale === "fa" ? `${BASE}/fa` : `${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForSelector(".narrative-root.is-ready", { timeout: 30000 });
  await page.waitForTimeout(1600);
  return { page, context };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name) });
  console.log("saved", name);
}

async function scrollToSection(page, id) {
  await page.evaluate((sectionId) => {
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: "auto", block: "start" });
  }, id);
  await page.waitForTimeout(1400);
}

// --- Menu: dark / EN ------------------------------------------------------
{
  const { page, context } = await openPage({ width: 1440, height: 900, locale: "en", theme: "dark" });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.6));
  await page.waitForTimeout(900);
  await page.locator(".narrative-menu-btn").click();
  await page.waitForTimeout(220);
  await shot(page, "menu-dark-en-opening.png");
  await page.waitForTimeout(900);
  await shot(page, "menu-dark-en.png");

  // Exit transition: shortly after closing, the backdrop must still be fading.
  await page.evaluate(() => {
    const button = document.querySelector(".narrative-menu-btn");
    button?.click();
  });
  await page.waitForTimeout(120);
  const midClose = await page.evaluate(() => {
    const menu = document.querySelector(".narrative-menu");
    const backdrop = document.querySelector(".narrative-menu-backdrop");
    const style = menu ? getComputedStyle(menu) : null;
    return {
      visibility: style?.visibility,
      backdropOpacity: backdrop ? getComputedStyle(backdrop).opacity : null,
      open: menu?.classList.contains("is-open"),
    };
  });
  console.log("mid-close state", JSON.stringify(midClose));
  await page.waitForTimeout(700);
  const afterClose = await page.evaluate(() => {
    const menu = document.querySelector(".narrative-menu");
    return {
      visibility: menu ? getComputedStyle(menu).visibility : null,
      bodyOverflow: getComputedStyle(document.body).overflow,
    };
  });
  console.log("after-close state", JSON.stringify(afterClose));
  await context.close();
}

// --- Menu: light / FA ----------------------------------------------------
{
  const { page, context } = await openPage({ width: 1440, height: 900, locale: "fa", theme: "light" });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.6));
  await page.waitForTimeout(900);
  await page.locator(".narrative-menu-btn").click();
  await page.waitForTimeout(800);
  await shot(page, "menu-light-fa.png");
  await context.close();
}

// --- Research (desktop + mobile) ----------------------------------------
{
  const { page, context } = await openPage({ width: 1440, height: 900, locale: "en", theme: "dark" });
  await scrollToSection(page, "research");
  await shot(page, "research-desktop-dark-en.png");
  await scrollToSection(page, "about");
  await shot(page, "about-desktop-dark-en.png");
  await context.close();
}
{
  const { page, context } = await openPage({ width: 390, height: 844, locale: "en", theme: "dark" });
  await scrollToSection(page, "research");
  await shot(page, "research-mobile-dark-en.png");
  await scrollToSection(page, "about");
  await shot(page, "about-mobile-dark-en.png");
  await context.close();
}
{
  const { page, context } = await openPage({ width: 820, height: 1180, locale: "en", theme: "light" });
  await scrollToSection(page, "about");
  await shot(page, "about-tablet-light-en.png");
  await context.close();
}

// --- Finale --------------------------------------------------------------
{
  const { page, context } = await openPage({ width: 1440, height: 900, locale: "en", theme: "dark" });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1800);
  await shot(page, "finale-dark-en.png");
  await context.close();
}
{
  const { page, context } = await openPage({ width: 1440, height: 900, locale: "fa", theme: "light" });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1800);
  await shot(page, "finale-light-fa.png");
  await context.close();
}
{
  const { page, context } = await openPage({ width: 390, height: 844, locale: "en", theme: "dark" });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1800);
  await shot(page, "finale-mobile-dark-en.png");
  await context.close();
}

await browser.close();
console.log("done");
