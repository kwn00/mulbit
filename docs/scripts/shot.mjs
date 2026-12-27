/**
 * Pictures of pages:  node scripts/shot.mjs <port> <slug[@dark][@390x844][@<scroll in px>]> …
 * Starts its own server on that port, prints what goes wrong on the pages, writes to .cache/shots/<port>.
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { createServer } from "vite";

const { chromium } = createRequire(path.join(import.meta.dirname, "../../packages/mulbit/package.json"))("playwright");
const [port, ...jobs] = process.argv.slice(2);
process.env.DOCS_PORT = port;
process.env.DOCS_HMR = "off";
const root = path.join(import.meta.dirname, "..");
const out = path.join(root, ".cache/shots", port);
mkdirSync(out, { recursive: true });
const server = await createServer({ root, configFile: path.join(root, "vite.config.ts"), logLevel: "error" });
await server.listen();
const browser = await chromium.launch();
try {
  for (const job of jobs) {
    const [slug, ...options] = job.split("@");
    const theme = options.includes("dark") ? "dark" : "light";
    const [width, height] = (options.find((each) => /^\d+x\d+$/.test(each)) ?? "1440x900").split("x").map(Number);
    const top = Number(options.find((each) => /^\d+$/.test(each)) ?? 0);
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(50_000);
    page.on("pageerror", (error) => console.log(`${slug} ERROR ${error.message.slice(0, 400)}`));
    page.on("console", (message) => message.type() === "error" && !/Failed to load resource/.test(message.text()) && console.log(`${slug} ${message.text().slice(0, 400)}`));
    await page.addInitScript((value) => localStorage.setItem("mulbit-color-mode", value), theme);
    await page.goto(`http://127.0.0.1:${port}/#${slug}`);
    await page.waitForSelector(slug === "home" ? ".hero" : ".prose, .missing");
    await page.waitForTimeout(1200);
    if (top) {
      await page.evaluate((y) => scrollTo(0, y), top);
      await page.waitForTimeout(1200);
    }
    const file = path.join(out, `${slug}-${theme}-${width}${top ? `-${top}` : ""}.png`);
    await page.screenshot({ path: file });
    console.log(`${file} (page is ${await page.evaluate(() => document.documentElement.scrollHeight)}px high)`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
