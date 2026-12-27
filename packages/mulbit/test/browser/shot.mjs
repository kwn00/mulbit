/**
 * Pictures of scenes:  node test/browser/shot.mjs <scene>[,<scene>…] [--out dir] [--port 5230] [--size 900x700]
 *                      [--themes light,dark] [--bg reef] [--refraction off] [--transparency reduced] [--dpr 1]
 * Starts its own server on that port and stops it. Prints page errors and console errors.
 */
import path from "node:path";
import { createRequire } from "node:module";
import { createServer } from "vite";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const port = opt("port", "5230");
process.env.SCENE_PORT = port;
const out = path.resolve(opt("out", ".cache/shots"));
const [width, height] = opt("size", "900x700").split("x").map(Number);
const server = await createServer({ configFile: path.join(import.meta.dirname, "vite.config.ts"), logLevel: "error" });
await server.listen();
const browser = await chromium.launch();
try {
  for (const scene of args[0].split(",")) {
    for (const theme of opt("themes", "light,dark").split(",")) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: Number(opt("dpr", "1")) });
      page.on("pageerror", (error) => console.log(`${scene}/${theme} ERROR ${error.message}`));
      page.on("console", (message) => ["error", "warning"].includes(message.type()) && console.log(`${scene}/${theme} ${message.type()}: ${message.text()}`));
      const query = new URLSearchParams({ scene, theme });
      for (const name of ["bg", "refraction", "transparency"]) if (opt(name)) query.set(name, opt(name));
      await page.goto(`http://127.0.0.1:${port}/?${query}`);
      await page.waitForSelector("html[data-ready]");
      await page.waitForTimeout(500);
      const file = path.join(out, `${scene}-${theme}.png`);
      await page.screenshot({ path: file });
      console.log(file);
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
