/**
 * Pictures of scenes:  node test/browser/shot.mjs <scene>[,<scene>…] [--out dir] [--port 5230] [--size 900x700]
 *                      [--themes light,dark] [--bg reef] [--refraction off] [--transparency reduced] [--contrast more]
 *                      [--dpr 1] [--headed]
 * Starts its own server on that port and stops it. Prints page errors and console errors.
 *
 * Without a graphics card, and so without `--headed`, Chromium draws in software. Then it finds what lies behind a
 * bent pane in the wrong place when the layout and the screen are not of the same scale: under a `deviceScaleFactor`
 * that is only emulated, and when the window cuts the pane off. So the browser is told of `--dpr` here, as a real
 * screen would tell it. That does not help a pane which a transform makes smaller or turns: its lens is out of place,
 * and its corners are cut off. Only `--headed` draws it right, on a server under `xvfb-run -a`. Do the same in pictures
 * of your own, and don't mend the glass for what only they show.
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
const dpr = Number(opt("dpr", "1"));
const headed = args.includes("--headed");
const browser = await chromium.launch({
  ...(headed ? { headless: false, channel: "chromium" } : {}),
  // In a window Chromium draws as on a graphics card, also where there is none, once it is told not to mind.
  args: [`--force-device-scale-factor=${dpr}`, ...(headed ? ["--ignore-gpu-blocklist"] : [])],
});
try {
  for (const scene of args[0].split(",")) {
    for (const theme of opt("themes", "light,dark").split(",")) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
      page.on("pageerror", (error) => console.log(`${scene}/${theme} ERROR ${error.message}`));
      page.on("console", (message) => ["error", "warning"].includes(message.type()) && console.log(`${scene}/${theme} ${message.type()}: ${message.text()}`));
      const query = new URLSearchParams({ scene, theme });
      for (const name of ["bg", "refraction", "transparency", "contrast"]) if (opt(name)) query.set(name, opt(name));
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
