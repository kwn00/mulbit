/**
 * Checks every scene in a real browser:  node test/browser/run.mjs [scene,…] [--port 5230] [--shard 1/4]
 *   - it runs without an error, in both themes
 *   - axe finds nothing wrong, also with its first menu, list or dialog open
 *   - it fits a screen of 320px
 *   - a drop that is held is a lens, and nothing is seen through anything where the reader wants no transparency:
 *     no filter is left and every pane has a background. With less of it, or with more contrast, everything that is
 *     seen through is frosted. This holds for panes, scroll edges, what is held and what is open
 *   - with forced colours one can see what has the focus
 *   - `styles.unlayered.css` makes the same of it as `styles.css`
 * on adaptive, that glass turns dark over dark content and back, also without a lens, on sidebar and
 * bottom-navigation-phone, that the bars leave room for each other, for the keyboard and for what can be read on them,
 * and, on glass-surface, that the lens is there, bends what is behind it, and goes when it is switched off. There and
 * on glass-group, that a pane which the window cuts off looks like the rest of it, on a screen with a device ratio of 2.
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
const [shard, shards] = (args.includes("--shard") ? args[args.indexOf("--shard") + 1] : "1/1").split("/").map(Number);
const scenes = readdirSync(path.join(import.meta.dirname, "scenes"))
  .map((name) => name.replace(/\.tsx$/, ""))
  .filter((name) => !only || only.includes(name))
  .filter((_, i) => i % shards === shard - 1);

const server = await createServer({ configFile: path.join(import.meta.dirname, "vite.config.ts"), logLevel: "silent" });
await server.listen();
const browser = await chromium.launch();
const problems = new Set();
/** Says at once what it has found, and everything once. */
function report(problem) {
  if (!problems.has(problem)) console.log(`- ${problem}`);
  problems.add(problem);
}

async function open(scene, options = {}, size = { width: 1000, height: 800 }) {
  const page = await browser.newPage({ viewport: size });
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (error) => report(`${scene}: ${error.message.split("\n")[0]}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !/Failed to load resource/.test(message.text())) report(`${scene}: ${message.text().slice(0, 300)}`);
  });
  // Observers of sizes that chase each other are heard by the page alone. Not while the sheets are changed, which gives
  // everything another size at once.
  await page.exposeFunction("__heard", (message) => /ResizeObserver/.test(message) && report(`${scene}: ${message}`));
  await page.addInitScript(() => addEventListener("error", ({ message }) => window.__swapped || window.__heard(message)));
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
    window.__swapped = true;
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

/** What axe finds wrong with the page as it is. */
const askAxe = (page) =>
  page.evaluate(async () => {
    // While a list is open under an input, Base UI hides all else from a screen reader. Tab closes it before the focus gets there.
    const typing = !!document.querySelector("input[role=combobox][aria-expanded=true]");
    const { violations } = await window.axe.run(document, {
      rules: { "aria-hidden-focus": { enabled: !typing }, region: { enabled: false }, "landmark-one-main": { enabled: false }, "page-has-heading-one": { enabled: false }, "heading-order": { enabled: false }, "landmark-unique": { enabled: false }, /* It takes visually hidden words for visible ones. */ "label-content-name-mismatch": { enabled: false }, "landmark-no-duplicate-banner": { enabled: false }, "landmark-no-duplicate-main": { enabled: false } },
    });
    /** The pane a text lies on: around it, or a layer of its component. */
    const paneOf = (node) => {
      for (let at = node; at; at = at.parentElement) {
        const pane = at.matches(".mulbit-glass") ? at : at.querySelector(":scope > .mulbit-glass[aria-hidden]");
        if (pane) return pane;
      }
    };
    // What cannot be used is pale on purpose, and WCAG leaves it out. Axe only knows native controls to be disabled.
    // It does not know what a filter makes of the ground either: `contrast.test.ts` does, over every ground. This
    // only finds colours that are not made for glass at all.
    const pale = (id, { target, any }) => {
      const node = id === "color-contrast" && document.querySelector(target[0]);
      if (!node) return false;
      // Nor is it ours to choose the colours of a photograph that a scene has drawn after.
      if (node.closest("[data-disabled],[aria-disabled=true],[data-imitated]")) return true;
      const pane = paneOf(node);
      return !!pane && getComputedStyle(pane).backdropFilter !== "none" && any[0]?.data?.contrastRatio >= 3;
    };
    return violations.flatMap((each) => each.nodes.filter((node) => !pale(each.id, node)).map((node) => `${each.id} ${node.html.slice(0, 140)} ${node.any?.[0]?.message ?? ""}`));
  });

/** Some scenes begin with a dialog over the page. Says whether there was one. */
async function closeDialog(page) {
  if (!(await page.locator("[role=dialog][data-open],[role=alertdialog][data-open]").count())) return false;
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  return true;
}

/** Opens the first menu, list or dialog there is. */
async function openFirst(page) {
  const opener = page.locator("#root [aria-haspopup]:not([disabled],[aria-disabled=true],[aria-expanded=true]):visible").first();
  if (!(await opener.count())) return false;
  await opener.click();
  await page.waitForTimeout(900);
  return true;
}

/** What turns into a lens while it is held, and the lens it turns into. */
const CHOSEN = ":is([data-checked],[data-active],[data-selected],[aria-selected=true],[aria-current])";
const DROPS = {
  ".mulbit-switch__control": ".mulbit-switch__lens",
  ".mulbit-slider__thumb": ".mulbit-slider__lens",
  [`.mulbit-segmented-control__item${CHOSEN}`]: ".mulbit-segmented-control__lens",
  [`.mulbit-tabs__bar:has(> .mulbit-tabs__lens) .mulbit-tabs__trigger${CHOSEN}`]: ".mulbit-tabs__lens",
  [`.mulbit-bottom-navigation__item${CHOSEN}`]: ".mulbit-bottom-navigation__lens",
};
/** Holds one of each kind, and calls `look` while it does. */
async function holdEach(page, look) {
  for (const [part, lens] of Object.entries(DROPS)) {
    // In a pane of glass there is no page to bend.
    const node = page.locator(`${part}:not([data-disabled],[data-disabled] *,.mulbit-glass *):visible`).first();
    if (!(await node.count())) continue;
    await node.scrollIntoViewIfNeeded();
    await node.hover();
    await page.mouse.down();
    await page.waitForTimeout(500);
    await look(part, lens);
    await page.mouse.up();
    await page.waitForTimeout(300);
  }
}

/** Blur in px from which on glass counts as frosted. */
const FROST = 30;
/** Everything that lets the page through more than `wish` allows: `none` nothing at all, `frost` only colours, `contrast` hardly those. */
const seenThrough = (page, wish) =>
  page.evaluate(([wish, frost]) => {
    const found = [];
    const alphaOf = (colour) => (colour === "transparent" ? 0 : Number(/[,/] ?([\d.]+)\)$/.exec(colour.startsWith("rgb(") ? "" : colour)?.[1] ?? 1));
    for (const node of document.querySelectorAll("[class*=mulbit-]")) {
      if (!node.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const name = node.getAttribute("class").split(" ").find((each) => each.includes("__") || each.includes("material")) ?? node.className;
      const inGlass = node.parentElement.closest(".mulbit-glass");
      for (const pseudo of [null, "::before", "::after"]) {
        const { content, display, backdropFilter } = getComputedStyle(node, pseudo);
        if (backdropFilter === "none" || display === "none" || (pseudo && content === "none")) continue;
        const blur = Math.max(0, ...[...backdropFilter.matchAll(/blur\(([\d.]+)px\)/g)].map(([, px]) => Number(px)));
        if (wish === "none" || backdropFilter.includes("url(") || blur < frost) found.push(`${name}${pseudo ?? ""} ${backdropFilter}`);
      }
      const { backgroundColor, opacity } = getComputedStyle(node);
      const alpha = alphaOf(backgroundColor);
      // The items of a group have one pane for all of them, which is not theirs.
      const pane = node.classList.contains("mulbit-glass") && !inGlass && !node.closest(".mulbit-glass-group__item");
      if (pane && alpha < { none: 1, frost: 0.2, contrast: 0.8 }[wish]) found.push(`${name} ${backgroundColor}`);
      // The band of a scroll edge is the page itself, and lies over what has been scrolled beneath a bar.
      if (name.startsWith("mulbit-scroll-edge__veil") && opacity !== "0") {
        const band = getComputedStyle(node, "::after");
        if (alphaOf(band.backgroundColor) < 1 || band.maskImage !== "none" || band.opacity !== "1") found.push(`${name} ${band.backgroundColor} ${band.maskImage} ${band.opacity}`);
      }
    }
    return [...new Set(found)];
  }, [wish, FROST]);

const WISHES = [
  ["none", { transparency: "none" }, "no transparency"],
  ["frost", { transparency: "reduced" }, "less transparency"],
  ["contrast", { contrast: "more" }, "more contrast"],
];

async function check(scene) {
  for (const theme of ["light", "dark"]) {
    const page = await open(scene, { theme, bg: "plain" });
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    for (const each of await askAxe(page)) report(`${scene}/${theme} axe: ${each}`);
    if (await closeDialog(page)) for (const each of await askAxe(page)) report(`${scene}/${theme}/closed axe: ${each}`);
    if (theme === "light") {
      await holdEach(page, async (part, lens) => {
        const bends = await page.evaluate((name) => [...document.querySelectorAll(name)].some((node) => getComputedStyle(node).visibility === "visible" && getComputedStyle(node).backdropFilter.includes("url(")), lens);
        if (!bends) report(`${scene}: ${part} is held and there is no lens`);
      });
    }
    if (await openFirst(page)) for (const each of await askAxe(page)) report(`${scene}/${theme}/open axe: ${each}`);
    for (const each of new Set(await compareSheets(page))) report(`${scene}/${theme}: other without layers: ${each}`);
    await page.close();
  }
  const narrow = await open(scene, {}, { width: 320, height: 720 });
  const wide = await narrow.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) report(`${scene}: ${wide}px too wide for a screen of 320px`);
  await narrow.close();
  for (const [wish, options, words] of WISHES) {
    const page = await open(scene, options);
    const look = async (when) => {
      for (const each of await seenThrough(page, wish)) report(`${scene}${when}: seen through with ${words}: ${each}`);
    };
    await look("");
    if (await closeDialog(page)) await look(" (closed)");
    await holdEach(page, (part) => look(` (${part} held)`));
    // What is beneath a bar shows only once something has been scrolled there.
    await page.evaluate(() => {
      for (const node of [document.scrollingElement, ...document.querySelectorAll("#root *")]) if (node.scrollHeight > node.clientHeight + 40) node.scrollTop = 80;
    });
    await page.waitForTimeout(400);
    await look(" (scrolled)");
    await page.evaluate(() => scrollTo(0, 0));
    if (await openFirst(page)) await look(" (open)");
    for (const each of new Set(await compareSheets(page))) report(`${scene}: other without layers, with ${words}: ${each}`);
    await page.close();
  }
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
    if (at !== "fine") report(`${scene}: focus cannot be seen with forced colours: ${at}`);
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
  if (!on.lenses) report("glass-surface: there is no lens");
  if (off.lenses) report("glass-surface: a lens is there although refraction is off");
  if (on.picture.equals(off.picture)) report("glass-surface: the lens bends nothing");
}

/** The browser has to know of the ratio, see `shot.mjs`. */
async function checkCut(scene, part) {
  const dense = await chromium.launch({ args: ["--force-device-scale-factor=2"] });
  try {
    const page = await dense.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 });
    await page.goto(`http://127.0.0.1:${port}/?${new URLSearchParams({ scene, bg: "plain" })}`);
    await page.waitForSelector(`${part}[data-lens]`);
    // What lies behind the pane moves with it.
    await page.addStyleTag({ content: "#root{position:absolute;width:900px;min-height:700px;background:repeating-linear-gradient(45deg,#0af 0 10px,#fa0 10px 20px,#fff 20px 34px,#c3e 34px 44px)}" });
    const shot = async (x, y) => {
      const box = await page.evaluate(([part, x, y]) => {
        const root = document.getElementById("root");
        root.style.translate = "none";
        const { left, top, width, height } = document.querySelector(part).getBoundingClientRect();
        root.style.translate = `${x - left}px ${y - top}px`;
        return { width, height };
      }, [part, x, y]);
      await page.waitForTimeout(1500);
      return { box, picture: `data:image/png;base64,${(await page.screenshot()).toString("base64")}` };
    };
    // Whole px of the screen, or the pictures would lie between each other's pixels.
    const [whole, cut] = [await shot(60, 60), await shot(-24, -14)];
    const other = await page.evaluate(async ([whole, cut, { width, height }]) => {
      const pixels = async (picture, x, y) => {
        const image = await createImageBitmap(await (await fetch(picture)).blob());
        const canvas = new OffscreenCanvas((width - 24) * 2, (height - 14) * 2);
        const context = canvas.getContext("2d");
        context.drawImage(image, -x * 2, -y * 2);
        return context.getImageData(0, 0, canvas.width, canvas.height).data;
      };
      const [a, b] = [await pixels(whole, 84, 74), await pixels(cut, 0, 0)];
      let count = 0;
      for (let i = 0; i < a.length; i += 4) if (Math.max(...[0, 1, 2].map((k) => Math.abs(a[i + k] - b[i + k]))) > 24) count++;
      return (count * 4) / a.length;
    }, [whole.picture, cut.picture, whole.box]);
    if (!(other < 0.04)) report(`${scene}: ${Math.round(other * 100)}% of a pane looks different once the window cuts it off`);
  } finally {
    await dense.close();
  }
}

async function checkAdaptation(refraction) {
  const page = await open("adaptive", { bg: "plain", refraction }, { width: 390, height: 700 });
  const themes = async (part) => {
    await page.evaluate((name) => scrollTo(0, document.querySelector(`[data-part="${name}"]`).offsetTop - 60), part);
    const inks = () => page.evaluate(() => [...document.querySelectorAll("[role=radiogroup],[role=toolbar],button")].filter((node) => !node.closest("nav,header")).map((node) => getComputedStyle(node.querySelector("svg,label,span") ?? node).color));
    await page.waitForTimeout(1200);
    // A busy machine turns them later. They have come to rest once two looks are alike.
    let last = await inks();
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(500);
      const now = await inks();
      if (now.join() === last.join()) break;
      last = now;
    }
    return last;
  };
  const [light, dark, again] = [await themes("light"), await themes("black"), await themes("text")];
  if (light.some((ink) => ink !== "rgb(0, 0, 0)" && !/^rgb\((\d|[1-7]\d), /.test(ink))) report(`adaptive: light letters over light content (${refraction}): ${light}`);
  if (dark.some((ink) => !/^rgba?\(2\d\d, /.test(ink))) report(`adaptive: dark letters over dark content (${refraction}): ${dark}`);
  if (again.join() !== light.join()) report(`adaptive: it did not turn back (${refraction}): ${again}`);
  await page.close();
}

/** What only a page that is laid out can tell of the calendar. */
async function checkCalendar() {
  const start = async (size, letters) => {
    const page = await open("calendar", {}, size);
    if (letters) await page.addStyleTag({ content: `html{font-size:${letters}}` });
    return page;
  };
  const title = (page) => page.getByTestId("calendar").locator("[aria-expanded]");
  const month = async (page) => (await title(page).innerText()).split(",")[0].trim();
  /** What stands in the middle of a list, where the pill is. */
  const inPill = (page) => page.evaluate(() => [...document.querySelectorAll("[role=listbox]")].map((list) => {
    const { left, top, width, height } = list.getBoundingClientRect();
    return document.elementFromPoint(left + width / 2, top + height / 2).textContent;
  }).join(" "));
  for (const letters of ["16px", "20px", "24px"]) {
    const page = await start({ width: 1000, height: 1000 }, letters);
    await title(page).click();
    await page.waitForTimeout(700);
    if ((await inPill(page)) !== (await month(page))) report(`calendar: with letters of ${letters} the pill has ${await inPill(page)} for ${await month(page)}`);
    // The month is turned while the year still comes to a stop.
    const [years, months] = [page.getByRole("listbox").first(), page.getByRole("listbox").last()];
    await years.hover();
    await page.mouse.wheel(0, -400);
    await page.waitForTimeout(60);
    await months.hover();
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(1500);
    const now = await month(page);
    if ((await inPill(page)) !== now || now.startsWith("2026") || now.endsWith(" 3월")) report(`calendar: turned both lists with letters of ${letters}, and it says ${now} with ${await inPill(page)} in the pill`);
    await page.close();
  }
  // Over its field the pane grows upwards. The arrow has to stay under the finger all the same.
  const page = await start({ width: 500, height: 700 });
  const field = page.getByTestId("range");
  await field.evaluate((node) => (document.getElementById("root").style.marginTop = `${600 - node.getBoundingClientRect().top}px`));
  await field.click();
  await page.waitForTimeout(800);
  const { x, y, width, height } = await page.getByRole("dialog").getByRole("button", { name: "다음 달" }).boundingBox();
  for (let i = 0; i < 4; i++) {
    await page.mouse.click(x + width / 2, y + height / 2);
    await page.waitForTimeout(400);
  }
  if (!(await page.locator('[role=dialog] [data-day="2026-07-01"]').count())) report("calendar: pressing the arrow four times does not go four months on");
  await page.close();
}

/** The edge of a bar beside a sidebar goes on beneath that, on either side. An icon alone is in the middle of its row. */
async function checkSidebar() {
  for (const side of ["start", "end"]) {
    const page = await open("sidebar", { in: "page", side }, { width: 1000, height: 640 });
    const [edge, bar, wide] = await page.evaluate(() => {
      const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return [...["header > .mulbit-scroll-edge__root", "header"].map((each) => document.querySelector(each).getBoundingClientRect().width), wide];
    });
    if (edge !== bar + 280 || wide) report(`sidebar: at the ${side} the edge of the bar is ${edge}px wide beside ${bar}px, and the page ${wide}px too wide`);
    await page.close();
  }
  const page = await open("sidebar", { in: "page", rail: "1" });
  const off = await page.evaluate(() => {
    const [row, icon] = ["[data-sidebar-item]", "[data-sidebar-item] svg"].map((each) => document.querySelector(each).getBoundingClientRect());
    return icon.left + icon.width / 2 - row.left - row.width / 2;
  });
  if (Math.abs(off) > 0.5) report(`sidebar: an icon alone is ${off}px beside the middle`);
  await page.close();
}

/** What the keyboard goes to comes to a stop above the dock, and a dock that is not shown takes no room. */
async function checkDock() {
  const page = await open("bottom-navigation-phone", { accessory: "none" }, { width: 390, height: 700 });
  await page.evaluate(() => {
    const button = (_, i) => Object.assign(document.createElement("button"), { textContent: `글 ${i}`, style: "height:44px" });
    document.querySelector("main").prepend(...Array.from({ length: 24 }, button));
  });
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(20);
    const under = await page.evaluate(() => document.activeElement.getBoundingClientRect().bottom - document.querySelector(".mulbit-bottom-navigation__dock").getBoundingClientRect().top);
    if (under > 0) report(`bottom-navigation-phone: ${under}px of what has the focus is under the dock`);
  }
  const space = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--mulbit-dock-space"));
  if (!(await space())) report("bottom-navigation-phone: the dock does not say how much room it takes");
  await page.addStyleTag({ content: "nav{display:none}" });
  await page.waitForTimeout(200);
  if (await space()) report("bottom-navigation-phone: a dock that is not shown takes room");
  await page.close();
}

/** A lamp in a picture of the night, right under the chosen item: its small label has 4.5:1 there. */
async function checkLamp(tone) {
  const page = await open("bottom-navigation-phone", { theme: "dark", tone, trailing: "none", accessory: "none", value: "library" }, { width: 390, height: 700 });
  const label = "[aria-current=page] .mulbit-bottom-navigation__label";
  const box = await page.locator(label).boundingBox();
  await page.addStyleTag({ content: `main{height:100vh;overflow:hidden;box-sizing:border-box;background:radial-gradient(circle at ${box.x + box.width / 2}px calc(100% - 45px),#fff 0 26px,#1a2440 50px)!important}main>:not(nav),.mulbit-scroll-edge__root{display:none!important}` });
  // It may have been light over what was there before, and takes its time to turn.
  await page.waitForTimeout(800);
  await page.waitForFunction(() => !document.querySelector(".mulbit-bottom-navigation__dock").getAnimations({ subtree: true }).length);
  if (await page.locator(".mulbit-bottom-navigation__dock[data-mulbit-theme=light]").count()) report("bottom-navigation-phone: glass over a dark picture has turned light for one lamp");
  const ink = await page.locator(label).evaluate((node) => getComputedStyle(node).color);
  await page.addStyleTag({ content: ".mulbit-bottom-navigation__label{visibility:hidden}" });
  const picture = `data:image/png;base64,${(await page.screenshot({ clip: box })).toString("base64")}`;
  const least = await page.evaluate(async ([picture, ink]) => {
    const image = await createImageBitmap(await (await fetch(picture)).blob());
    const context = new OffscreenCanvas(image.width, image.height).getContext("2d");
    const read = () => context.getImageData(0, 0, image.width, image.height).data;
    const bright = (data, i) => 0.05 + [0.2126, 0.7152, 0.0722].reduce((sum, share, k) => sum + share * ((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))(data[i + k] / 255), 0);
    context.fillStyle = ink;
    context.fillRect(0, 0, 1, 1);
    const letters = bright(read(), 0);
    context.drawImage(image, 0, 0);
    const ground = read();
    let least = 21;
    for (let i = 0; i < ground.length; i += 4) least = Math.min(least, Math.max(letters, bright(ground, i)) / Math.min(letters, bright(ground, i)));
    return least;
  }, [picture, ink]);
  if (!(least >= 4.5)) report(`bottom-navigation-phone: over a lamp the chosen label (${tone}) has only ${least.toFixed(2)}:1`);
  await page.close();
}

try {
  // Two at a time: more would only wait for each other.
  const queue = [...scenes];
  await Promise.all([0, 1].map(async () => {
    for (let scene = queue.shift(); scene; scene = queue.shift()) await check(scene).then(() => checkForcedColors(scene)).catch((error) => report(`${scene}: ${error.message.split("\n")[0]}`));
  }));
  if (scenes.includes("glass-surface")) {
    await checkLens();
    await checkCut("glass-surface", ".mulbit-glass--material_clear");
  }
  if (scenes.includes("glass-group")) await checkCut("glass-group", ".mulbit-glass-group__pane");
  if (scenes.includes("calendar")) await checkCalendar();
  if (scenes.includes("sidebar")) await checkSidebar();
  if (scenes.includes("bottom-navigation-phone")) await Promise.all([checkDock(), checkLamp("brand"), checkLamp("neutral")]);
  if (scenes.includes("adaptive")) await Promise.all([checkAdaptation("on"), checkAdaptation("off")]);
} finally {
  await browser.close();
  await server.close();
}
console.log(problems.size ? `${scenes.length} scenes, ${problems.size} problems` : `${scenes.length} scenes, fine`);
process.exit(problems.size ? 1 : 0);
