/**
 * Checks every scene in a real browser:  node test/browser/run.mjs [scene,…] [--port 5230]
 *   - it runs without an error, in both themes
 *   - axe finds nothing wrong
 *   - it fits a screen of 320px
 *   - with less transparency no pane has a filter left, and every pane has a background
 *   - with forced colours one can see what has the focus
 *   - `styles.unlayered.css` makes the same of it as `styles.css`
 * and, on glass-surface, that the lens is there, bends what is behind it, and goes when it is switched off.
 */
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { createServer } from "vite";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const args = process.argv.slice(2);
const port = args.includes("--port") ? args[args.indexOf("--port") + 1] : "5230";
process.env.SCENE_PORT = port;
const only = args[0] && !args[0].startsWith("--") ? args[0].split(",") : undefined;
const scenes = readdirSync(path.join(import.meta.dirname, "scenes")).map((name) => name.replace(/\.tsx$/, "")).filter((name) => !only || only.includes(name));

const server = await createServer({ configFile: path.join(import.meta.dirname, "vite.config.ts"), logLevel: "silent" });
await server.listen();
const browser = await chromium.launch();
const problems = [];

async function open(scene, options = {}, size = { width: 1000, height: 800 }) {
  const page = await browser.newPage({ viewport: size });
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (error) => problems.push(`${scene}: ${error.message.split("\n")[0]}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !/Failed to load resource/.test(message.text())) problems.push(`${scene}: ${message.text().slice(0, 300)}`);
  });
  await page.goto(`http://127.0.0.1:${port}/?${new URLSearchParams({ scene, ...options })}`);
  await page.waitForSelector("html[data-ready]");
  await page.waitForTimeout(350);
  return page;
}

// Both without the font, so that it is loaded in neither.
const sheets = ["styles.css", "styles.unlayered.css"].map((name) => readFileSync(path.join(import.meta.dirname, "../../css", name), "utf8").replace(/@import[^;]+;/, ""));

/** Without layers it is the weight of the selectors that decides, and a rule for glass must not win over one for a component. */
const compareSheets = (page) =>
  page.evaluate(([layered, unlayered]) => {
    const sheet = [...document.querySelectorAll("style")].find((style) => style.textContent.includes("@layer mulbit"));
    const still = document.head.appendChild(document.createElement("style"));
    still.textContent = "*,*::before,*::after{transition:none!important;animation:none!important}";
    const parts = [...document.querySelectorAll("[class*=mulbit-]")].flatMap((node) => [null, "::before", "::after"].map((pseudo) => [node, pseudo]));
    const read = () =>
      parts.map(([node, pseudo]) => {
        const style = getComputedStyle(node, pseudo);
        return Object.fromEntries([...style].map((name) => [name, style.getPropertyValue(name)]));
      });
    sheet.textContent = layered;
    const before = read();
    sheet.textContent = unlayered;
    return read().flatMap((now, i) => {
      const name = Object.keys(now).find((each) => now[each] !== before[i][each]);
      const [node, pseudo] = parts[i];
      return name ? [`${node.getAttribute("class").split(" ").find((each) => each.includes("__")) ?? "mulbit-glass"}${pseudo ?? ""} ${name}: ${before[i][name]} is ${now[name]}`] : [];
    });
  }, sheets);

async function check(scene) {
  for (const theme of ["light", "dark"]) {
    const page = await open(scene, { theme, bg: "plain" });
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const found = await page.evaluate(async () => {
      const { violations } = await window.axe.run(document, {
        rules: { region: { enabled: false }, "landmark-one-main": { enabled: false }, "page-has-heading-one": { enabled: false }, "heading-order": { enabled: false }, "landmark-unique": { enabled: false }, /* It takes visually hidden words for visible ones. */ "label-content-name-mismatch": { enabled: false }, "landmark-no-duplicate-banner": { enabled: false }, "landmark-no-duplicate-main": { enabled: false } },
      });
      // What cannot be used is pale on purpose, and WCAG leaves it out. Axe only knows native controls to be disabled.
      const pale = (id, node) => id === "color-contrast" && document.querySelector(node.target[0])?.closest("[data-disabled],[aria-disabled=true]");
      return violations.flatMap((each) => each.nodes.filter((node) => !pale(each.id, node)).map((node) => `${each.id} ${node.html.slice(0, 140)} ${node.any?.[0]?.message ?? ""}`));
    });
    for (const each of found) problems.push(`${scene}/${theme} axe: ${each}`);
    for (const each of new Set(await compareSheets(page))) problems.push(`${scene}/${theme}: other without layers: ${each}`);
    await page.close();
  }
  const narrow = await open(scene, {}, { width: 320, height: 720 });
  const wide = await narrow.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) problems.push(`${scene}: ${wide}px too wide for a screen of 320px`);
  await narrow.close();
  const solid = await open(scene, { transparency: "reduced" });
  const left = await solid.evaluate(() =>
    [...document.querySelectorAll(".mulbit-glass")]
      .filter((node) => {
        const style = getComputedStyle(node);
        return style.display !== "none" && (style.backdropFilter !== "none" || /, 0\)$|^transparent$/.test(style.backgroundColor));
      })
      .map((node) => `${node.className.split(" ").filter((name) => /__|material/.test(name))[0]} ${getComputedStyle(node).backdropFilter} ${getComputedStyle(node).backgroundColor}`),
  );
  for (const each of new Set(left)) problems.push(`${scene}: still see-through with less transparency: ${each}`);
  for (const each of new Set(await compareSheets(solid))) problems.push(`${scene}: other without layers, with less transparency: ${each}`);
  await solid.close();
}

/** With forced colours backgrounds and shadows are gone, so what has the focus needs an outline of its own. */
async function checkForcedColors(scene) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, forcedColors: "active", reducedMotion: "reduce" });
  page.setDefaultTimeout(20_000);
  await page.goto(`http://127.0.0.1:${port}/?${new URLSearchParams({ scene })}`);
  await page.waitForSelector("html[data-ready]");
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const at = await page.evaluate(async () => {
      const node = document.activeElement;
      if (!node || node === document.body) return "end";
      await new Promise((done) => setTimeout(done, 40));
      const ring = (each, pseudo) => {
        const { outlineStyle, outlineWidth } = getComputedStyle(each, pseudo);
        // `auto` is the ring of the browser, on controls that are not ours.
        return outlineStyle === "auto" || (outlineStyle !== "none" && Number.parseFloat(outlineWidth) >= 2);
      };
      // The ring may be on the pane around a field, or on the box before a label.
      const near = [node, ...node.querySelectorAll("*"), node.parentElement, node.parentElement?.parentElement, ...(node.parentElement?.children ?? [])];
      const seen = near.some((each) => each && [null, "::before", "::after"].some((pseudo) => ring(each, pseudo)));
      return seen ? "fine" : node.outerHTML.slice(0, 160);
    });
    if (at === "end") break;
    if (at !== "fine") problems.push(`${scene}: focus cannot be seen with forced colours: ${at}`);
  }
  await page.close();
}

async function checkLens() {
  const shot = async (options) => {
    const page = await open("glass-surface", { bg: "dusk", ...options });
    const lenses = await page.locator("[data-lens]").count();
    const picture = await page.screenshot();
    await page.close();
    return { lenses, picture };
  };
  const [on, off] = [await shot({}), await shot({ refraction: "off" })];
  if (!on.lenses) problems.push("glass-surface: there is no lens");
  if (off.lenses) problems.push("glass-surface: a lens is there although refraction is off");
  if (on.picture.equals(off.picture)) problems.push("glass-surface: the lens bends nothing");
}

try {
  // Two at a time: more would only wait for each other.
  const queue = [...scenes];
  await Promise.all([0, 1].map(async () => {
    for (let scene = queue.shift(); scene; scene = queue.shift()) await check(scene).then(() => checkForcedColors(scene)).catch((error) => problems.push(`${scene}: ${error.message.split("\n")[0]}`));
  }));
  if (scenes.includes("glass-surface")) await checkLens();
} finally {
  await browser.close();
  await server.close();
}
console.log(problems.length ? [...new Set(problems)].map((problem) => `- ${problem}`).join("\n") : `${scenes.length} scenes, fine`);
process.exit(problems.length ? 1 : 0);
