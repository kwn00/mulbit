/**
 * The scenes in the engines of Firefox and Safari:  node test/browser/engines.mjs firefox|webkit [scene,…] [--port 5241] [--shard 1/2]
 *   - each runs without an error in both themes, draws something and fits a screen of 320px
 *   - what opens a dialog, a menu or a list does so, and Escape closes it
 *   - a picture in a card has the shape it is given, and is where the page has put it
 *   - in a table a date has one line, and a calendar is not squeezed
 *   - a sheet is glass at every height that leaves some of the page in sight
 *   - a button in the footer of a dialog shows the badge in its label
 *   - a drop that is held bends what is under it in WebKit, on its own elements, and nothing does so in Firefox
 * `npx playwright install firefox webkit` fetches both. `run.mjs` checks much more, in Chromium.
 */
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { createServer } from "vite";
import { wrongPictures } from "./checks/bars-and-rows.mjs";

const playwright = createRequire(import.meta.url)("playwright");
const [engine, ...args] = process.argv.slice(2);
const opt = (name, otherwise) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : otherwise);
const port = opt("port", "5241");
process.env.SCENE_PORT = port;
const only = args[0] && !args[0].startsWith("--") ? args[0].split(",") : undefined;
const [shard, shards] = opt("shard", "1/1").split("/").map(Number);
const scenes = readdirSync(path.join(import.meta.dirname, "scenes"))
  .map((name) => name.replace(/\.tsx$/, ""))
  .filter((name) => !only || only.includes(name))
  .filter((_, i) => i % shards === shard - 1);

/** What is pressed to open something, and what has a drop to hold. */
const OPENS = { dialog: "dialog", "alert-dialog": "alertdialog", "bottom-sheet": "dialog", menu: "menu", select: "listbox", combobox: "listbox", calendar: "dialog", popover: "dialog" };
const HOLDS = { switch: "[role=switch]:not([data-disabled])", slider: "[data-drop]", "segmented-control": "[role=radio][data-checked]", tabs: "[data-variant=pill] [role=tab][data-active], [class*=pill] [role=tab][data-active]" };

const server = await createServer({ configFile: path.join(import.meta.dirname, "vite.config.ts"), logLevel: "silent" });
await server.listen();
const browser = await playwright[engine].launch();
console.log(`${engine} ${browser.version()}`);
const problems = new Set();
function report(problem) {
  if (!problems.has(problem)) console.log(`- ${problem}`);
  problems.add(problem);
}

async function open(scene, theme, size, options = {}) {
  const page = await browser.newPage({ viewport: size });
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (error) => report(`${scene}: ${error.message.split("\n")[0]}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !/Failed to load resource/.test(message.text())) report(`${scene}: ${message.text().slice(0, 300)}`);
  });
  await page.goto(`http://127.0.0.1:${port}/?${new URLSearchParams({ scene, theme, ...options })}`);
  await page.waitForSelector("html[data-ready]");
  await page.waitForTimeout(300);
  return page;
}
/** Everything that a filter of ours bends now. */
const bent = (page) => page.evaluate(() => [...document.querySelectorAll("[style*=mulbit-lens]")].length);

for (const scene of scenes) {
  try {
    for (const theme of ["light", "dark"]) {
      const page = await open(scene, theme, { width: 1000, height: 800 });
      if (!(await page.evaluate(() => document.querySelectorAll("[class*=mulbit-]").length))) report(`${scene}: draws nothing`);
      if (theme === "light" && OPENS[scene]) {
        const popups = page.locator(`[role=${OPENS[scene]}]:visible`);
        const settled = (open) => page.waitForFunction(([role, open]) => [...document.querySelectorAll(`[role=${role}]`)].some((node) => node.checkVisibility()) === open, [OPENS[scene], open], { timeout: 5000 });
        // Some of them have one open from the start.
        if (await popups.count()) {
          await page.keyboard.press("Escape");
          await settled(false).catch(() => report(`${scene}: Escape does not close it`));
        }
        await page.locator("#root [aria-haspopup]:not([disabled],[aria-disabled=true]):visible").first().click();
        await settled(true).catch(() => report(`${scene}: does not open`));
        await page.waitForTimeout(500);
        await page.keyboard.press("Escape");
        await settled(false).catch(() => report(`${scene}: Escape does not close it again`));
      }
      if (scene === "card") {
        const wrong = await wrongPictures(page);
        if (wrong.length) report(`${scene}: a picture is ${wrong.join(", ")}`);
      }
      if (scene === "dialog" && theme === "light") {
        const dialog = await open(scene, theme, { width: 390, height: 700 }, { open: "counted" });
        const whole = await dialog.evaluate(() => {
          const badge = document.querySelector("[data-open] [class*=__footer] [class*=badge__root]");
          const [{ right, top, bottom }, text] = [badge.getBoundingClientRect(), badge.closest("[class*=__text]").getBoundingClientRect()];
          return right <= text.right + 0.5 && bottom <= text.bottom + 0.5 && top >= text.top - 0.5;
        });
        if (!whole) report(`${scene}: the badge in the label of an answer is cut off`);
        await dialog.close();
      }
      if (scene === "bottom-sheet" && theme === "light") {
        const sheet = await open(scene, theme, { width: 390, height: 844 }, { open: "snap", points: "0.5,0.7,0.9" });
        for (const key of ["Home", "ArrowUp", "End"]) {
          await sheet.locator("[role=dialog] [role=slider]").press(key);
          await sheet.waitForTimeout(900);
          const opaque = await sheet.evaluate(() => getComputedStyle(document.querySelector(".mulbit-bottom-sheet__pane"), "::after").opacity);
          if (opaque > 0.01) report(`${scene}: is ${opaque} opaque at a height that leaves some of the page in sight (${key})`);
        }
        await sheet.close();
      }
      if (HOLDS[scene]) {
        const target = page.locator(HOLDS[scene]).first();
        await target.scrollIntoViewIfNeeded();
        const { x, y, width, height } = await target.boundingBox();
        await page.mouse.move(x + width / 2, y + height / 2);
        await page.mouse.down();
        await page.mouse.move(x + width / 2 + 12, y + height / 2, { steps: 4 });
        const own = engine === "webkit";
        if (own) await page.waitForFunction(() => document.querySelector("[style*=mulbit-lens]"), undefined, { timeout: 5000 }).catch(() => report(`${scene}: nothing bends under the drop (${theme})`));
        else await page.waitForTimeout(600);
        if (engine === "firefox" && (await bent(page))) report(`${scene}: something is bent that Firefox cannot bend`);
        await page.mouse.up();
        if (own) await page.waitForFunction(() => !document.querySelector("[style*=mulbit-lens]"), undefined, { timeout: 5000 }).catch(() => report(`${scene}: a lens is left behind (${theme})`));
      }
      await page.close();
    }
    if (scene === "calendar") {
      const page = await open(scene, "light", { width: 800, height: 900 }, { show: "narrow" });
      const read = (role, side) => page.getByRole(role).evaluateAll((all, side) => all.map((node) => node[side]), side);
      const [high, wide] = [await read("combobox", "offsetHeight"), await read("grid", "offsetWidth")];
      if (high.some((px) => px !== 52) || wide.some((px) => px < 150)) report(`${scene}: in boxes as wide as what is in them fields are ${high}px high and calendars ${wide}px wide`);
      await page.close();
    }
    const phone = await open(scene, "light", { width: 320, height: 640 });
    const wide = await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) report(`${scene}: is ${wide}px wider than a screen of 320px`);
    await phone.close();
  } catch (error) {
    report(`${scene}: ${error.message.split("\n")[0]}`);
  }
}
await browser.close();
await server.close();
console.log(problems.size ? `${problems.size} problems` : `${scenes.length} scenes, fine`);
process.exit(problems.size ? 1 : 0);
