// Milestone screenshots of the home page (headless Chrome). Needs a running server:
//   npm run build && npm run start   (or npm run dev)   then   BASE=http://localhost:8787 npm run shots
import { chromium } from "playwright-core";
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const BASE = process.env.BASE ?? "http://localhost:8787";
const OUT = process.env.OUT ?? "/workspace/out/lentes-nextjs/shots";
const COPY = process.env.COPY ?? "/workspace/lentes-artifacts/nextjs-shots";
const SIZES = [
  { name: "390", width: 390, height: 844, dpr: 2, mobile: true },
  { name: "1440", width: 1440, height: 900, dpr: 1, mobile: false },
];

await mkdir(OUT, { recursive: true });
await mkdir(COPY, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const problems = [];
for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.dpr, isMobile: s.mobile, hasTouch: s.mobile });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && problems.push(`[${s.name}] console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`[${s.name}] pageerror: ${e.message}`));
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `home-${s.name}-fold.png`) });
  // Scroll through so every Reveal section plays, then back to the top for the full page.
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += Math.round(s.height * 0.6)) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(900);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) problems.push(`[${s.name}] horizontal overflow ${overflow}px`);
  await page.screenshot({ path: path.join(OUT, `home-${s.name}.png`), fullPage: true });
  await ctx.close();
}
await browser.close();
for (const f of ["home-390.png", "home-1440.png", "home-390-fold.png", "home-1440-fold.png"]) await copyFile(path.join(OUT, f), path.join(COPY, f));
console.log(problems.length ? problems.join("\n") : "no console errors, no horizontal overflow");
