/**
 * Checks every scene in a real browser:  node test/browser/run.mjs [scene,…] [--port 5230] [--shard 1/4]
 *   - it runs without an error, in both themes
 *   - axe finds nothing wrong, also with its first menu, list or dialog open
 *   - it fits a screen of 320px. There, on wider phones and with letters twice as large, the buttons stay in their
 *     panes or can be scrolled to in them, the panes stay in the window, a number is whole, and a label that is cut has
 *     whole dots. In a toolbar it is only cut once its groups have given way
 *   - a drop that is held is a lens, and nothing is seen through anything where the reader wants no transparency:
 *     no filter is left and every pane has a background. With less of it, or with more contrast, everything that is
 *     seen through is frosted. This holds for panes, scroll edges, what is held and what is open
 *   - with forced colours one can see what has the focus
 *   - `styles.unlayered.css` makes the same of it as `styles.css`
 * on adaptive, that glass turns dark over dark content and back, also without a lens, on behind, that it sees grounds
 * that are hard to see and no others, what comes behind it and what it comes to, and looks at nothing else, on sidebar and
 * bottom-navigation-phone, that the bars leave room for each other, for the keyboard and for what can be read on them, on
 * navigation, that the keyboard stops below the bar at the top and neither that bar nor an open list moves the page, on
 * top-navigation-tabs, that the mark of the chosen one can be told from the glass around it, on snackbar, that the
 * distances in the docs keep it clear of a button,
 * and, on glass-surface, that the lens is there, bends what is behind it, and goes when it is switched off. There and
 * on glass-group, that a pane which the window cuts off looks like the rest of it, on a screen with a device ratio of 2.
 * On menu, that a press runs a command once, on dialog, that a press beside it closes one layer, and on quantity-picker, that a
 * finger which scrolls the page changes no number. On slider, that a finger moves the thumb alone, and scrolls the page from all else of it, and that either of two thumbs
 * can be taken where they are close to each other, on toolbar, that a finger, the wheel and the keyboard bring all of a
 * crowded group into view, and that no group changes while a menu of it is open, and on bottom-sheet, that the sheet stays where it is
 * while something in it is dragged to the side. On slider and switch, that more contrast draws their edges.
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

async function open(scene, options = {}, size = { width: 1000, height: 800 }, device = {}) {
  const page = await browser.newPage({ viewport: size, ...device });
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
        const pane = at.matches(".mulbit-glass") ? at : at.querySelector(":scope > .mulbit-glass[data-mulbit-layer]");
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

/**
 * Runs in the page. What does not fit in a row of buttons: they stick out of their pane and it does not scroll to them,
 * it leaves the window, a number or the dots of a label are cut off, or a label is cut though a group could give way.
 */
async function tooNarrow() {
  // What scrolls hears of its new size in the next frame.
  for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
  const nameOf = (node) => `"${node.getAttribute("aria-label") ?? node.querySelector("input")?.ariaLabel ?? (node.textContent || node.parentElement.textContent)}"`;
  const boxOf = (node) => node.getBoundingClientRect();
  const panes = [...document.querySelectorAll(".mulbit-quantity-picker__root,.mulbit-button-group__root")];
  const isCut = (label) => label.scrollHeight > label.clientHeight + 1;
  return [
    ...panes.flatMap((pane) => {
      const { left, right } = boxOf(pane);
      const row = pane.querySelector("[data-overflowing]");
      const buttons = [...pane.querySelectorAll("button")];
      const outOf = (each) => Math.max(left - boxOf(each).left, boxOf(each).right - right);
      if (!row) return Math.max(...buttons.map(outOf)) > 1 ? [`${Math.round(Math.max(...buttons.map(outOf)))}px of a button stick out of ${nameOf(pane)}`] : [];
      // The one at the edge says by itself that there is more: it is neither in sight nor out of it.
      const last = buttons.find((each) => boxOf(each).right > right + 1);
      const share = last && (right - boxOf(last).left) / boxOf(last).width;
      const icons = !pane.querySelector(".mulbit-button-group__text");
      const found = icons && last && !(share > 0.3 && share < 0.7) ? [`${Math.round(share * 100)}% of the last icon in sight are left in ${nameOf(pane)}`] : [];
      for (const each of [buttons[0], buttons.at(-1), buttons[0]]) {
        row.scrollLeft += boxOf(each).left - left - (right - left - boxOf(each).width) / 2;
        if (outOf(each) > 0) found.push(`${nameOf(pane)} does not scroll to ${nameOf(each)}`);
      }
      return found;
    }),
    ...[...panes, ...document.querySelectorAll(".mulbit-button-group__bar > :not([aria-hidden])")].flatMap((pane) => {
      const { left, right } = boxOf(pane);
      const out = Math.max(-left, right - innerWidth);
      return out > 1 ? [`${Math.round(out)}px of ${nameOf(pane)} are outside the window`] : [];
    }),
    ...[...document.querySelectorAll(".mulbit-button-group__bar[data-orientation=horizontal]")].flatMap((bar) => {
      const groups = [...bar.querySelectorAll("[role=group]")];
      const small = [...bar.querySelectorAll("button")].filter((each) => boxOf(each).width < 27.9);
      // One and a half items: with words in it a group is wider.
      const wide = groups.filter((group) => group.querySelectorAll("button").length > 1 && boxOf(group).width > Number.parseFloat(getComputedStyle(group).minWidth) + 1);
      const cut = [...bar.querySelectorAll(".mulbit-action-button__text,.mulbit-button-group__items > :not(:only-child) > .mulbit-button-group__text")].filter(isCut);
      return [
        ...small.map((each) => `${nameOf(each)} is only ${boxOf(each).width}px wide`),
        ...(wide.length ? cut.map((label) => `${nameOf(label)} is cut though ${nameOf(wide[0])} could be narrower`) : []),
        ...cut.filter((label) => label.textContent.length < 3).map((label) => `the short ${nameOf(label)} is cut`),
        ...cut.filter((label) => label.clientWidth < 1.65 * Number.parseFloat(getComputedStyle(label).fontSize)).map((label) => `${nameOf(label)} has too little room for its dots`),
      ];
    }),
    ...[...document.querySelectorAll(".mulbit-quantity-picker__input")].flatMap((input) => (input.scrollWidth > input.clientWidth + 1 ? [`${input.scrollWidth - input.clientWidth}px of the number ${input.value} are cut off`] : [])),
    // The dots come after the letters, so they are whole if these begin where their box does.
    ...[...document.querySelectorAll(".mulbit-button-group__text,.mulbit-button-group__bar .mulbit-action-button__text")].flatMap((label) => {
      const letters = document.createRange();
      letters.selectNodeContents(label);
      const late = letters.getClientRects()[0].left - boxOf(label).left;
      return isCut(label) && late > 0.5 ? [`the dots of ${nameOf(label)} are cut off by ${late.toFixed(1)}px`] : [];
    }),
  ];
}

async function check(scene) {
  for (const theme of ["light", "dark"]) {
    const page = await open(scene, { theme, bg: "plain" });
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    for (const each of await askAxe(page)) report(`${scene}/${theme} axe: ${each}`);
    if (await closeDialog(page)) for (const each of await askAxe(page)) report(`${scene}/${theme}/closed axe: ${each}`);
    // What the chosen one wears until its mark is measured must not fade above that.
    const fading = await page.evaluate(() => [...document.querySelectorAll("[data-marked][data-mark]")].flatMap((row) => {
      const all = () => row.getAnimations({ subtree: true }).filter(({ transitionProperty }) => transitionProperty?.startsWith("background"));
      const mark = row.getAttribute("data-mark");
      row.removeAttribute("data-mark");
      all().forEach((each) => each.finish());
      row.setAttribute("data-mark", mark);
      return all().map(({ effect }) => effect.target.className.split(" ")[0]);
    }));
    for (const each of new Set(fading)) report(`${scene}/${theme}: ${each} has a shade that fades above the mark`);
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
  for (const letters of ["100%", "200%"]) {
    await narrow.evaluate((letters) => (document.documentElement.style.fontSize = letters), letters);
    for (const width of [320, 360, 390]) {
      await narrow.setViewportSize({ width, height: 720 });
      for (const each of await narrow.evaluate(tooNarrow)) report(`${scene}: on a screen of ${width}px with letters of ${letters} ${each}`);
    }
  }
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

/** What only a page that is laid out and drawn can tell of what lies behind a pane. */
async function checkBehind() {
  for (const show of ["rows", "levels", "folded", "short", "screen", "modal"]) {
    const page = await open("behind", { bg: "plain", show }, { width: 390, height: 700 });
    // The first chip is cut off in half.
    if (show === "rows") await page.evaluate(() => (document.querySelector("[data-behind]").scrollLeft = 30));
    const wrong = () =>
      page.evaluate(() => {
        const themeOf = (node) => (getComputedStyle(node).getPropertyValue("--mulbit-material-tone-regular").includes("dark") ? "dark" : "light");
        // What is written on a layer lies beside it, in the same theme.
        return [...document.querySelectorAll("[data-behind] .mulbit-glass")].flatMap((node) => {
          const { behind } = node.closest("[data-behind]").dataset;
          const around = node.closest("[data-behind='light'] .mulbit-card__root");
          return themeOf(node) === behind && (!around || themeOf(around) === "light") ? [] : `${node.parentElement.textContent} is not ${behind}`;
        });
      });
    if (show === "screen") {
      await page.locator(".mulbit-glass[data-mulbit-theme=dark]").waitFor();
      await page.getByRole("button").click();
      await page.waitForTimeout(500);
      if (!(await page.evaluate(() => !!document.fullscreenElement))) report("behind/screen: the page does not fill the screen");
    }
    // A busy machine turns them later.
    for (let i = 0; i < 12 && (i < 3 || (await wrong()).length); i++) await page.waitForTimeout(500);
    for (const each of await wrong()) report(`behind/${show}: ${each}`);
    if (show === "modal" && (await page.locator("[data-calm]").count())) report("behind/modal: calm, though nobody can tell what is behind the backdrop");
    await page.close();
  }
}

/** A page on a phone, and a finger that rests for a moment, goes from one place by so many px and calls `look` on its way. */
async function openOnPhone(scene, options, width = 390) {
  const page = await open(scene, options, { width, height: 700 }, { hasTouch: true, isMobile: true });
  const input = await page.context().newCDPSession(page);
  const drag = async ({ x, y }, [aside, along], look = () => {}, rest = 60) => {
    // By its own clock: a busy machine takes longer, and a slow finger means something else.
    let timestamp = Date.now() / 1000;
    const send = (type, after, ...touchPoints) => input.send("Input.dispatchTouchEvent", { type, touchPoints, timestamp: (timestamp += after / 1000) });
    await send("touchStart", 0, { x, y });
    await page.waitForTimeout(rest);
    for (let i = 1; i <= 20; i++) {
      await send("touchMove", i > 1 ? 16 : rest, { x: x + (aside * i) / 20, y: y + (along * i) / 20 });
      await page.waitForTimeout(16);
      if (i > 5) await look();
    }
    await send("touchEnd", 100);
    await page.waitForTimeout(500);
  };
  return { page, drag };
}
const middleOf = async (part, share = 0.5) => {
  const { x, y, width, height } = await part.boundingBox();
  return { x: x + width * share, y: y + height / 2 };
};

/** What a finger does on the thumb of a slider and beside it. */
async function checkFingerOnSlider() {
  const { page, drag } = await openOnPhone("slider");
  const control = page.locator(".mulbit-slider__control", { has: page.getByRole("slider", { name: "이름 없는 슬라이더" }) });
  const thumb = control.locator(".mulbit-slider__thumb");
  // Something around it scrolls to the side as well.
  await control.evaluate((node) => {
    const box = node.closest(".mulbit-glass");
    box.dataset.box = box.style.overflowX = "auto";
    box.appendChild(document.createElement("i")).style.cssText = "position:absolute;left:0;bottom:0;width:900px;height:1px";
    scrollTo(0, node.getBoundingClientRect().top + scrollY - 400);
  });
  const look = () =>
    control.evaluate((node) => ({ value: node.querySelector("input").value, down: scrollY, aside: document.querySelector("[data-box]").scrollLeft, lifted: !!node.querySelector("[data-lifted=up]") }));
  /** What a finger changes that comes down so many px beside `part`. */
  const change = async (part, share, off, by, rest) => {
    const from = await look();
    const { x, y } = await middleOf(part, share);
    let lifted = false;
    await drag({ x: x + off[0], y: y + off[1] }, by, async () => (lifted = (await look()).lifted), rest);
    const to = await look();
    return { value: to.value - from.value, down: to.down - from.down, aside: to.aside - from.aside, lifted };
  };
  const track = await change(control, 0.2, [0, 0], [6, -160]);
  if (track.value || track.lifted || track.down < 100) report(`slider: a finger that goes up beside its thumb does ${JSON.stringify(track)}`);
  const pulled = await change(control, 0.9, [0, 0], [-120, 4], 300);
  if (pulled.value || pulled.lifted || pulled.aside < 60) report(`slider: a finger that goes to the side beside its thumb does ${JSON.stringify(pulled)}`);
  await page.evaluate(() => (document.querySelector("[data-box]").scrollLeft = 0));
  const swiped = await change(thumb, 0.5, [0, 0], [6, 160]);
  if (swiped.value || swiped.lifted || swiped.down > -100) report(`slider: a finger that goes down from its thumb does ${JSON.stringify(swiped)}`);
  const tapped = await change(thumb, 0.5, [20, 20], [0, 0]);
  if (tapped.value || !tapped.lifted) report(`slider: a finger on the edge of its thumb does ${JSON.stringify(tapped)}`);
  const held = await change(thumb, 0.5, [0, 0], [3, -160], 250);
  if (held.value || held.down || !held.lifted) report(`slider: a finger that has rested on its thumb does ${JSON.stringify(held)}`);
  const slid = await change(thumb, 0.5, [-20, -20], [-60, 30]);
  if (!(slid.value < 0) || slid.down || slid.aside || !slid.lifted) report(`slider: a finger that goes to the side on its thumb does ${JSON.stringify(slid)}`);
  await page.close();
}

/** That a finger which scrolls the page from a button changes nothing, that a tap is one step, and that a finger that rests goes on. */
async function checkFingerOnPicker() {
  const { page, drag } = await openOnPhone("quantity-picker");
  await page.addStyleTag({ content: "body{padding-block:400px 1200px}" });
  const plus = page.getByRole("textbox", { name: "감귤 수량" }).locator("xpath=following-sibling::button");
  const value = async () => +(await page.getByRole("textbox", { name: "감귤 수량" }).inputValue());
  const press = async (by, rest) => {
    await plus.evaluate((node) => scrollTo(0, node.getBoundingClientRect().top + scrollY - 400));
    await page.waitForTimeout(100);
    const [was, from] = [await value(), await page.evaluate(() => scrollY)];
    const { x, y, width, height } = await plus.boundingBox();
    await drag({ x: x + width / 2, y: y + height / 2 }, by, undefined, rest);
    await page.waitForTimeout(150);
    return { more: (await value()) - was, down: (await page.evaluate(() => scrollY)) - from };
  };
  for (const rest of [20, 100, 250]) {
    const { more, down } = await press([0, -200], rest);
    if (more || down < 100) report(`quantity-picker: a finger that scrolls from a button after ${rest}ms goes ${down}px and ${more} steps`);
  }
  // `drag` rests a third of a second by itself.
  await page.touchscreen.tap(...(await plus.boundingBox().then(({ x, y, width, height }) => [x + width / 2, y + height / 2])));
  await page.waitForTimeout(100);
  if ((await value()) !== 3) report(`quantity-picker: a tap goes from 2 to ${await value()}`);
  const { more } = await press([0, 0], 600);
  if (more < 3) report(`quantity-picker: under a finger that rests for a second it goes on by ${more}`);
  await page.close();
}

/** That a command is run once when it is pressed with a mouse, after a press that has opened the menu and took its time. */
async function checkMenuPress() {
  const page = await open("menu", {}, { width: 800, height: 700 });
  await page.evaluate(() => {
    window.runs = 0;
    addEventListener("click", ({ target }) => target.closest("[role=menuitem]") && window.runs++, true);
  });
  const press = async (locator, held) => {
    const { x, y, width, height } = await locator.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    await page.waitForTimeout(held);
    await page.mouse.up();
  };
  for (const held of [30, 90, 250]) {
    await page.evaluate(() => (window.runs = 0));
    await press(page.getByRole("button", { name: "편집" }), held);
    await page.waitForTimeout(500);
    if (!(await page.getByRole("menu").count())) report(`menu: it does not stay open after a press of ${held}ms`);
    await press(page.getByRole("menuitem", { name: "복제" }), 60);
    await page.waitForTimeout(500);
    const runs = await page.evaluate(() => window.runs);
    if (runs !== 1) report(`menu: after a press of ${held}ms one press on a row runs it ${runs} times`);
  }
  // A press that goes on to a row and ends there chooses it.
  await page.evaluate(() => (window.runs = 0));
  const { x, y } = await page.getByRole("button", { name: "편집" }).boundingBox();
  await page.mouse.move(x + 20, y + 20);
  await page.mouse.down();
  await page.waitForTimeout(400);
  const row = await page.getByRole("menuitem", { name: "복제" }).boundingBox();
  await page.mouse.move(row.x + 40, row.y + 20, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const runs = await page.evaluate(() => window.runs);
  if (runs !== 1) report(`menu: a press that ends on a row runs it ${runs} times`);
  await page.close();
}

/** That a press beside a dialog closes what is open in it, and the dialog only with the next one. */
async function checkOneLayer() {
  for (const device of [{}, { hasTouch: true, isMobile: true }]) {
    const how = device.hasTouch ? "a tap" : "a click";
    const page = await open("dialog", { open: "none" }, { width: 390, height: 800 }, device);
    const press = (x, y) => (device.hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    const on = async (locator) => {
      const { x, y, width, height } = await locator.boundingBox();
      await press(x + Math.min(width / 2, 60), y + height / 2);
      await page.waitForTimeout(500);
    };
    await on(page.getByRole("button", { name: "칸이 많은 창" }));
    const dialog = page.getByRole("dialog", { name: "앨범 이름 바꾸기", includeHidden: true });
    const inside = { 날짜: page.getByRole("grid"), 장소: page.getByRole("listbox"), 안내: page.getByRole("dialog", { name: "안내" }) };
    for (const [name, popup] of Object.entries(inside)) {
      await on(name === "안내" ? page.getByRole("button", { name }) : page.getByRole("combobox", { name }));
      if (!(await popup.count())) report(`dialog: ${how} does not open ${name}`);
      await press(195, 5);
      // On its way out it is still there for a moment.
      for (let i = 0; i < 20 && (await popup.count()); i++) await page.waitForTimeout(100);
      if (await popup.count()) report(`dialog: ${how} beside it does not close ${name}`);
      if (!(await dialog.count())) {
        report(`dialog: ${how} beside ${name} closes the dialog around it as well`);
        await on(page.getByRole("button", { name: "칸이 많은 창" }));
      }
    }
    await press(195, 5);
    await page.waitForTimeout(500);
    if (await dialog.count()) report(`dialog: ${how} beside it does not close it`);
    await page.close();
  }
}

/** Two thumbs with less than the width of one between them, of which either was used last and lies on top. And another finger on the page. */
async function checkCloseThumbs() {
  for (const dir of ["ltr", "rtl"]) {
    for (const last of [0, 1]) {
      const { page, drag } = await openOnPhone("slider", { dir });
      const control = page.locator(".mulbit-slider__control", { has: page.getByRole("slider", { name: "가까운 둘 최솟값" }) });
      await control.evaluate((node) => scrollTo(0, node.getBoundingClientRect().top + scrollY - 300));
      const look = () => control.evaluate((node) => [...node.querySelectorAll("input")].map((each) => +each.value));
      const which = `slider, ${dir}, the ${last ? "upper" : "lower"} thumb used last`;
      const use = () => control.getByRole("slider").nth(last).evaluate((node) => (node.focus(), node.blur()));
      await use();
      const start = await look();
      for (const thumb of [0, 1]) {
        const { x, y } = await middleOf(control.locator(".mulbit-slider__thumb").nth(thumb));
        // Towards the other one, but nearer to this one.
        const out = (thumb ? 1 : -1) * (dir === "rtl" ? -1 : 1);
        await page.mouse.click(x + out * 4, y);
        if (`${await look()}` !== `${start}`) report(`${which}: a mouse that is only pressed on the ${thumb ? "upper" : "lower"} one makes ${await look()} of ${start}`);
        await use();
        const from = await look();
        await drag({ x: x - out * 6, y }, [out * 60, 0]);
        const to = await look();
        if (to[1 - thumb] !== from[1 - thumb] || (to[thumb] - from[thumb]) * (thumb ? 1 : -1) < 10) report(`${which}: a finger that takes the ${thumb ? "upper" : "lower"} one outwards makes ${to} of ${from}`);
        await page.reload();
        await page.waitForSelector("html[data-ready]");
        await page.waitForTimeout(350);
        await control.evaluate((node) => scrollTo(0, node.getBoundingClientRect().top + scrollY - 300));
        await use();
      }
      await page.close();
    }
  }
  const { page } = await openOnPhone("slider", {});
  const input = await page.context().newCDPSession(page);
  const slider = page.getByRole("slider", { name: "이름 없는 슬라이더" });
  await slider.evaluate((node) => scrollTo(0, node.getBoundingClientRect().top + scrollY - 300));
  const { x, y } = await middleOf(page.locator(".mulbit-slider__thumb", { has: slider }));
  const send = (type, ...touchPoints) => input.send("Input.dispatchTouchEvent", { type, touchPoints });
  const first = (by) => ({ id: 1, x: x + by, y });
  const other = { id: 2, x: x + 10, y: y + 6 };
  await send("touchStart", first(0));
  await send("touchMove", first(-20));
  await send("touchStart", first(-20), other);
  await send("touchEnd", other);
  const before = +(await slider.inputValue());
  await send("touchMove", first(-60));
  await send("touchMove", first(-61));
  const after = +(await slider.inputValue());
  if (!(after < before - 5)) report(`slider: the finger on the thumb takes it from ${before} to ${after} once another one has come and gone`);
  await send("touchEnd", first(-61));
  await page.close();
}

/** Neither the size nor the soft sides of any group change while a menu is open in one of them. */
async function checkOpenMenus() {
  for (const width of [320, 390]) {
    const page = await open("toolbar", {}, { width, height: 1200 });
    const look = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("[role=group],[role=toolbar]:not(:has([role=group]))")].map((group) => {
          const row = group.querySelector("[class*=__items]");
          // Glass swells under a finger, which is no other size.
          return `${group.ariaLabel} ${group.offsetWidth}: ${[...group.querySelectorAll("button")].map((node) => node.offsetWidth)} ${row?.hasAttribute("data-overflowing") ? row.style.cssText : ""}`;
        }),
      );
    const openers = page.locator("#root [aria-haspopup]");
    for (let i = 0; i < (await openers.count()); i++) {
      // One at the end of a crowded group is only seen once that has scrolled.
      await openers.nth(i).evaluate((node) => node.scrollIntoView({ block: "center", inline: "end" }));
      await page.waitForTimeout(200);
      const before = await look();
      await openers.nth(i).click();
      await page.waitForTimeout(600);
      (await look()).forEach((now, at) => now !== before[at] && report(`toolbar, ${width}px: while a menu is open, ${before[at]} is ${now}`));
      await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
    }
    const alone = await page.evaluate(() => ["메뉴 하나", "파일", "막대 밖의 메뉴"].map((name) => document.querySelector(`[aria-label="${name}"]`)).filter((node) => node.offsetWidth !== node.offsetHeight).length);
    if (alone) report(`toolbar, ${width}px: ${alone} of the groups with one icon are not round`);
    await page.close();
  }
}

/** A group with more icons than room: how a finger, the wheel and the keyboard get to them, and that its glass keeps still. */
async function checkCrowdedToolbar() {
  const roomy = await open("toolbar", {}, { width: 900, height: 900 });
  const cut = await roomy.evaluate(() => {
    const badge = document.querySelector("[aria-label='소식'] [class*=notification-badge]");
    const boxes = [];
    for (let node = badge.parentElement; node && node !== document.body; node = node.parentElement) if (getComputedStyle(node).overflowX !== "visible") boxes.push(node.className);
    return boxes;
  });
  if (cut.length) report(`toolbar: a badge on the corner of a group is cut off by ${cut}`);
  await roomy.close();
  const { page, drag } = await openOnPhone("toolbar", {}, 320);
  await page.addStyleTag({ content: "body{min-height:1600px!important}" });
  const group = (name) => page.getByRole("toolbar", { name }).getByRole("group");
  /** Once it has come to rest: a busy machine is still at it when the finger has gone. */
  const scrolled = () => page.evaluate(async () => {
    const at = () => [scrollY, document.querySelector("[aria-label='모두'] > *").scrollLeft].map(Math.round);
    for (let was = "", rest = 0; rest < 10; was = `${at()}`) {
      await new Promise(requestAnimationFrame);
      rest = `${at()}` === was ? rest + 1 : 0;
    }
    return at();
  });
  /** How far a finger draws the glass along. */
  const drawn = async (pane, way) => {
    let most = 0;
    await drag(await middleOf(pane), way, async () => (most = Math.max(most, Math.abs(await pane.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).e)))));
    return most;
  };
  const along = await drawn(group("여섯"), [-60, 6]);
  const [up, aside] = await scrolled();
  if (up || aside < 30) report(`toolbar: a finger to the side scrolls a crowded group by ${aside}px and the page by ${up}px`);
  if (along > 0.5) report(`toolbar: the glass of a group that scrolls is drawn along by ${along.toFixed(1)}px`);
  await drawn(group("여섯"), [4, -150]);
  if ((await scrolled())[0] < 80) report("toolbar: a finger that goes up over a crowded group does not scroll the page");
  await page.evaluate(() => scrollTo(0, 0));
  if ((await drawn(group("편집"), [40, 0])) < 4) report("toolbar: the glass of a group with room does not come along with a finger");
  await page.close();

  for (const dir of ["ltr", "rtl"]) {
    for (const letters of ["100%", "200%"]) {
      const page = await open("toolbar", {}, { width: 320, height: 900 });
      await page.evaluate(([dir, letters]) => Object.assign(document.documentElement, { dir }).style.setProperty("font-size", letters), [dir, letters]);
      await page.waitForTimeout(200);
      const which = `toolbar, ${dir}, letters of ${letters}`;
      const bar = page.getByRole("toolbar", { name: "여섯" });
      const row = bar.locator("[data-overflowing]");
      await bar.getByRole("button", { name: "취소" }).focus();
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press("ArrowRight");
        const { name, out } = await page.evaluate(() => {
          const node = document.activeElement;
          const [item, around] = [node, node.closest("[data-overflowing]") ?? node].map((each) => each.getBoundingClientRect());
          return { name: node.ariaLabel, out: Math.max(around.left - item.left, item.right - around.right) };
        });
        if (!name || out > -2) report(`${which}: the arrow keys leave ${name} ${out.toFixed(1)}px outside of its group`);
      }
      // It is at the end now, and what it opens has to be where it is.
      const more = await bar.getByRole("button", { name: "더 보기" }).boundingBox();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(900);
      const menu = await page.getByRole("menu").boundingBox();
      // It opens over the item, and upwards where there is no room below.
      if (more.x < menu.x - 1 || more.x + more.width > menu.x + menu.width + 1 || more.y < menu.y - 1 || more.y + more.height > menu.y + menu.height + 1) report(`${which}: the menu of a scrolled item is at ${JSON.stringify(menu)} and the item at ${JSON.stringify(more)}`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
      const before = await row.evaluate((node) => Math.abs(node.scrollLeft));
      await row.hover();
      await page.keyboard.down("Shift");
      await page.mouse.wheel(0, dir === "rtl" ? 60 : -60);
      await page.keyboard.up("Shift");
      await page.waitForTimeout(300);
      if (before - (await row.evaluate((node) => Math.abs(node.scrollLeft))) < 30) report(`${which}: the wheel with shift does not scroll a crowded group`);
      // The whole bar is one stop, also in a browser that stops at what scrolls.
      await bar.getByRole("button", { name: "취소" }).focus();
      await page.keyboard.press("Tab");
      if (await bar.evaluate((node) => node.contains(document.activeElement))) report(`${which}: it has more than one stop for the tab key`);
      await page.close();
    }
  }
}

async function checkDragsInSheet() {
  for (const [part, turned] of [
    [".mulbit-slider__thumb", "input[type=range]:not([value='30'])"],
    [".mulbit-switch__control", ".mulbit-switch__control[data-checked]"],
    ["[role=radio][data-checked]", "[role=radio]:not(:first-of-type)[data-checked]"],
    ["[role=tab][data-active]", "[role=tab]:not(:first-of-type)[data-active]"],
  ]) {
    const { page, drag } = await openOnPhone("bottom-sheet", { open: "controls" });
    const sheet = page.getByRole("dialog");
    await page.waitForTimeout(600);
    const top = async () => (await sheet.boundingBox())?.y ?? Infinity;
    const place = await top();
    let moved = 0;
    const look = async () => (moved = Math.max(moved, Math.abs((await top()) - place)));
    await drag(await middleOf(sheet.locator(part).first()), [130, 60], look);
    if (moved > 1) report(`bottom-sheet: it goes ${Math.round(moved)}px along with a drag to the side on ${part}`);
    if (!(await sheet.locator(turned).count())) report(`bottom-sheet: a drag to the side does nothing on ${part}`);
    moved = 0;
    await drag(await middleOf(sheet.locator(part).first()), [0, 60], look);
    if (moved < 20) report(`bottom-sheet: it cannot be pulled down on ${part}`);
    if (part.includes("slider")) {
      const track = sheet.locator(".mulbit-slider__control");
      moved = 0;
      await drag(await middleOf(track, 0.1), [40, 60], look);
      if (moved < 20) report("bottom-sheet: it cannot be pulled down beside the thumb of a slider");
      moved = 0;
      await drag(await middleOf(sheet.locator(part)), [0, 60], look, 250);
      if (moved > 1) report(`bottom-sheet: it goes ${Math.round(moved)}px along with a thumb that is held`);
    }
    await page.close();
  }
}

/** That a pane sees what stays on the screen while it scrolls over that and away from it again, or what passes by while it stays, though nothing on the page says so. */
async function checkSticky(show) {
  const page = await open("behind", { bg: "plain", show }, { width: 390, height: 700 });
  const pane = page.locator(".mulbit-glass");
  await page.waitForTimeout(1000);
  await page.mouse.move(200, 400);
  for (const [by, theme] of [[40, "dark"], [-40, null]]) {
    if ((await pane.getAttribute("data-mulbit-theme")) === theme) report(`behind/${show}: it is ${theme ?? "light"} before it has come there`);
    for (let i = 0; i < 9; i++) {
      await page.mouse.wheel(0, by);
      await page.waitForTimeout(50);
    }
    for (let i = 0; i < 20 && (await pane.getAttribute("data-mulbit-theme")) !== theme; i++) await page.waitForTimeout(100);
    if ((await pane.getAttribute("data-mulbit-theme")) === theme) continue;
    report(`behind/${show}: it does not turn ${theme ?? "light"} when it scrolls there`);
    break;
  }
  await page.close();
}

/** That the other glass on a card is right as well when a shade comes onto it with the pointer, each time. */
async function checkShades() {
  const page = await open("behind", { bg: "plain", show: "shades" }, { width: 390, height: 700 });
  await page.waitForTimeout(1200);
  const cards = page.locator("[data-shade]");
  const wrong = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("[data-shade]")].filter((card) => (card.querySelector("[data-beside]").dataset.mulbitTheme === "dark") !== card.matches(":hover")).map((card) => card.dataset.shade),
    );
  // More often than something can be new on the page.
  for (const at of [0, 1, 0, 1, 2, 3, 2, 3, 4, 5, 4, 5]) {
    await cards.nth(at).locator("a,button").hover();
    await page.waitForTimeout(500);
    for (let i = 0; i < 6 && (await wrong()).length; i++) await page.waitForTimeout(100);
    for (const name of await wrong()) report(`behind/shades: glass on a card is wrong after a shade has come or gone by ${name}`);
  }
  await page.goto(page.url().replace("shades", "hero"));
  await page.waitForTimeout(1500);
  for (let i = 0; i < 8; i++) {
    await (i % 2 ? page.mouse.move(380, 690) : page.getByRole("button").hover());
    await page.waitForTimeout(500);
    for (let i = 0; i < 6 && (await wrong()).length; i++) await page.waitForTimeout(100);
    for (const name of await wrong()) report(`behind/hero: glass on ${name} is wrong after a shade has ${i % 2 ? "gone" : "come"}`);
  }
  await page.close();
}

/** That glass which has been seen comes back as it was over the shade that comes with it, and as what is behind it elsewhere. */
async function checkComes() {
  const page = await open("behind", { bg: "plain", show: "comes" }, { width: 390, height: 700 });
  await page.waitForTimeout(1500);
  /** Its themes in the frames in which it can be seen, after something has brought it. */
  const themes = async (name, bring) => {
    await page.evaluate((name) => {
      const node = document.querySelector(name);
      const pane = node.closest(".mulbit-glass") ?? node.querySelector(".mulbit-glass");
      window.seen = new Set();
      const look = () => {
        if (+getComputedStyle(node).opacity > 0.1) window.seen.add(pane.closest("[data-mulbit-theme]")?.dataset.mulbitTheme ?? "light");
        window.looks = requestAnimationFrame(look);
      };
      look();
    }, name);
    await bring();
    await page.waitForTimeout(900);
    return page.evaluate(() => (cancelAnimationFrame(window.looks), [...window.seen].join(", ")));
  };
  for (let i = 0; i < 4; i++) {
    const seen = await themes(".play", () => page.mouse.move(200, 100));
    if (i > 0 && seen !== "dark") report(`behind/comes: glass that comes with a dark shade is ${seen}`);
    await page.mouse.move(200, 600);
    await page.waitForTimeout(900);
  }
  const scroll = (to) => page.evaluate((to) => scrollTo(0, to), to);
  const near = await themes(".up", () => scroll(300));
  if (near !== "light") report(`behind/comes: a button over a light page is ${near}`);
  await scroll(600);
  await page.waitForTimeout(600);
  const far = await themes(".up", () => scroll(1400));
  if (far !== "dark") report(`behind/comes: a button that comes back over a dark part of the page is ${far}`);
  await page.close();
}

/** That glass on a panel which is hidden and shown again looks as it did from its first frame. */
async function checkPanel() {
  const page = await open("behind", { bg: "plain", show: "panel" }, { width: 390, height: 700 });
  const button = page.getByRole("button");
  const pane = page.locator(".mulbit-glass");
  await page.waitForTimeout(800);
  await button.click();
  for (let i = 0; i < 20 && (await pane.getAttribute("data-mulbit-theme")) !== "dark"; i++) await page.waitForTimeout(100);
  await button.click();
  await page.waitForTimeout(1500);
  const seen = await page.evaluate(async () => {
    document.querySelector("button").click();
    await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
    return document.querySelector(".mulbit-glass").dataset.mulbitTheme;
  });
  if (seen !== "dark") report("behind/panel: glass on a dark panel is light when the panel is shown again");
  await page.close();
}

/** That what comes behind a pane by a rule of the page is noticed each time, also when the same attribute has changed often. */
async function checkRule() {
  const page = await open("behind", { bg: "plain", show: "rule" }, { width: 390, height: 700 });
  await page.waitForTimeout(1500);
  const tabs = page.getByRole("tab");
  for (const at of [1, 0, 1, 2, 3, 0, 1]) {
    // Not by the pointer, which tells of a change as well.
    await tabs.nth(at).evaluate((tab) => tab.click());
    const isRight = async () => ((await page.locator(".mulbit-glass").getAttribute("data-mulbit-theme")) === "dark") === !!(at % 2);
    for (let i = 0; i < 15 && !(await isRight()); i++) await page.waitForTimeout(100);
    if (!(await isRight())) report(`behind/rule: does not notice what a rule of the page has ${at % 2 ? "brought" : "taken away"}`);
    await page.waitForTimeout(500);
  }
  await page.close();
}

/** That glass goes on looking behind itself after a view transition that has come in the middle of a look at a film. */
async function checkFilm() {
  const page = await open("behind", { bg: "plain", show: "film" }, { width: 390, height: 700 });
  await page.waitForTimeout(1500);
  await page.getByRole("button").click();
  const light = () => page.locator(".mulbit-glass:not([data-mulbit-theme=dark])").count();
  // One of the two is half on the canvas.
  for (let i = 0; i < 40 && (await light()) > 1; i++) await page.waitForTimeout(100);
  if ((await light()) > 1) report("behind/film: glass does not look behind itself any more after a view transition");
  await page.close();
}

/** That what lies on a bar is not in the colour for a dark page any more while the page goes over into a light one, with the same things on it or others. */
async function checkThemeInView() {
  for (const others of [{}, { new: "" }]) {
    const page = await open("behind", { bg: "plain", show: "theme", theme: "dark", ...others }, { width: 390, height: 700 });
    const edge = page.locator("[data-over-dark]");
    await edge.waitFor({ state: "attached" });
    await page.getByRole("button").click();
    for (let i = 0; i < 15 && (await edge.count()); i++) await page.waitForTimeout(100);
    if (!(await page.evaluate(() => document.documentElement.matches(":active-view-transition")))) report("behind/theme: the view transition is over too soon");
    if (await edge.count()) report(`behind/theme: the bar takes its ground for dark until the view transition is over${"new" in others ? ", with other things on it" : ""}`);
    await page.close();
  }
}

/** What may bring something else behind a pane, by the names in the scene. Each comes less than a second after the one before. */
const STIRS = {
  transform: (node) => (node.style.transform = "none"),
  "left and top": (node) => Object.assign(node.style, { left: "0", top: "0" }),
  slide: (node) => (node.style.transform = "none"),
  colour: (node) => (node.style.color = "#04101c"),
  mood: (node) => (node.dataset.mood = "night"),
  class: (node) => node.classList.add("is-night"),
  // A bar is no ground for itself, but for the glass that lies in it.
  bar: (node) => (node.style.background = "#04101c"),
  height: (node) => (node.style.height = "0"),
  // While a view goes over into the next one nothing on the page can be reached.
  view: (node) => document.startViewTransition(() => (node.style.background = "#04101c")),
};
/** That a pane notices what comes behind it, and that nobody looks at what changes elsewhere: nothing, one or a hundred and more. */
async function checkStirred(dots) {
  const page = await open("behind", { bg: "plain", show: "stirred", dots }, { width: 390, height: 700 });
  const looks = (ms) =>
    page.evaluate(async (ms) => {
      let count = 0;
      document.elementsFromPoint = (...at) => (count++, Document.prototype.elementsFromPoint.apply(document, at));
      await new Promise((done) => setTimeout(done, ms));
      delete document.elementsFromPoint;
      return count;
    }, ms);
  const isDark = (name) => page.evaluate((name) => document.querySelector(`[data-behind]:has([data-stir="${name}"]) .mulbit-glass`).dataset.mulbitTheme === "dark", name);
  await page.waitForTimeout(1500);
  // All of them are looked at once in two seconds: ten panes at six places each.
  const count = await looks(4000);
  if (count > (dots && 190)) report(`behind/stirred: ${count} looks in 4 s at ${dots} that move behind no pane`);
  /** What only the pointer does, over a photo that grows as well. */
  const hover = () => page.locator('[data-stir="hover"] > i').hover();
  for (const [name, change] of [...Object.entries(STIRS), ["hover", hover]]) {
    if (await isDark(name)) report(`behind/stirred: ${name} is dark before anything has come (${dots})`);
    await (change === hover ? hover() : page.locator(`[data-stir="${name}"]`).evaluate(change));
    // Of the last two nothing says which pane they have to do with. All are looked at, but not over and over.
    for (let i = 0; i < (change === hover || name === "view" ? 30 : 9) && !(await isDark(name)); i++) await page.waitForTimeout(100);
    if (!(await isDark(name))) report(`behind/stirred: does not notice what comes behind the pane by ${name} (${dots})`);
  }
  await page.close();
}

/**
 * That no pane in a box that scrolls is seen in the wrong theme or without its lens when it comes into view. On a busy
 * machine a frame may be over before an observer has its say, so what is wrong once is looked at again.
 */
async function checkBox(show, again = true) {
  const page = await open("behind", { bg: "plain", show }, { width: 390, height: 700 });
  await page.waitForTimeout(1000);
  const wrong = await page.evaluate(async () => {
    const wrong = new Set();
    for (const box of [...document.querySelectorAll("[data-box]")].reverse()) {
      const side = box.scrollWidth > box.clientWidth ? "scrollLeft" : "scrollTop";
      for (let last = -1; box[side] !== last; ) {
        last = box[side];
        // Half of how far the glass looks ahead: a pane is near for one whole frame at least before it can be seen.
        box[side] += 120;
        // What is painted is there once the frame is over.
        await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
        const around = box.getBoundingClientRect();
        for (const pane of box.querySelectorAll(":scope > .mulbit-glass, :scope > div > .mulbit-glass")) {
          const { left, top, right, bottom } = pane.getBoundingClientRect();
          if (right <= around.left + 1 || left >= around.right - 1 || bottom <= around.top + 1 || top >= around.bottom - 1) continue;
          if (pane.dataset.mulbitTheme !== "dark") wrong.add(`${pane.textContent} is light at first`);
          if (!pane.hasAttribute("data-lens")) wrong.add(`${pane.textContent} has no lens at first`);
        }
      }
    }
    return [...wrong];
  });
  await page.close();
  if (wrong.length && again) return checkBox(show, false);
  for (const each of wrong.slice(0, 5)) report(`behind/${show}: ${each}`);
}

/** Readers who want more contrast see where a track and its thumb end, whichever way they say so. */
async function checkEdges(scene, ...parts) {
  for (const [options, device] of [[{ contrast: "more" }, {}], [{}, { contrast: "more" }]]) {
    const page = await open(scene, options, undefined, device);
    for (const [part, pseudo] of parts) {
      const shadow = await page.locator(part).first().evaluate((node, pseudo) => getComputedStyle(node, pseudo).boxShadow, pseudo);
      if (!/^rgb\(0, 0, 0\) 0px 0px 0px 1px inset/.test(shadow)) report(`${scene}: ${part} has no edge with more contrast: ${shadow}`);
    }
    await page.close();
  }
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
  // With little room above and below the field only the weeks scroll, to the day that is chosen.
  for (const [name, letters] of [["day", "16px"], ["glass", "32px"]]) {
    const page = await start({ width: 390, height: 664 }, letters);
    await page.getByTestId("calendar").locator('[data-day="2026-03-28"]').click();
    await page.evaluate(() => scrollTo(0, 0));
    const field = page.getByTestId(name);
    await field.evaluate((node) => (document.getElementById("root").style.marginTop = `${300 - node.getBoundingClientRect().top}px`));
    await field.click();
    await page.waitForTimeout(800);
    const hidden = await page.evaluate(() =>
      ["[aria-expanded]", "[aria-label='다음 달']", "[role=columnheader]", "[data-selected]:focus"].filter((each) => {
        const node = document.querySelector(`[role=dialog] ${each}`);
        if (!node) return true;
        const { left, top, width, height } = node.getBoundingClientRect();
        return !node.contains(document.elementFromPoint(left + width / 2, top + height / 2));
      }),
    );
    if (hidden.length) report(`calendar: in a low window with letters of ${letters} one does not see ${hidden}`);
    await page.close();
  }
}

/** What is chosen is filled there in a colour of the reader, and needs the letters that go with it, also under the pointer. */
async function checkChosenDay() {
  for (const colorScheme of ["light", "dark"]) {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, forcedColors: "active", colorScheme });
    page.setDefaultTimeout(20_000);
    await page.goto(`http://127.0.0.1:${port}/?${new URLSearchParams({ scene: "calendar", theme: colorScheme })}`);
    await page.waitForSelector("html[data-ready]");
    const day = page.getByTestId("calendar").locator("[data-selected]");
    const colours = () => day.evaluate((node) => {
      const probe = document.body.appendChild(document.createElement("i"));
      probe.style.cssText = "forced-color-adjust:none;color:HighlightText;background:Highlight";
      const [is, should] = [node, probe].map((each) => `${getComputedStyle(each).color} on ${getComputedStyle(each).backgroundColor}`);
      probe.remove();
      return is === should ? undefined : `${is} is not ${should}`;
    });
    await page.waitForTimeout(400);
    const wrong = [await colours()];
    await day.hover();
    await page.waitForTimeout(400);
    wrong.push(await colours());
    for (const each of wrong) if (each) report(`calendar/${colorScheme}: the chosen day with forced colours: ${each}`);
    await page.close();
  }
}

/**
 * The edge of a bar beside a sidebar goes on beneath that, on either side and between two of them. Not out of what
 * scrolls beside it by itself, which would have something to scroll to at its side. An icon alone is in the middle of
 * its row, with a badge on its corner.
 */
async function checkSidebar() {
  for (const [options, further] of [[{}, 280], [{ own: "1" }, 0], [{ second: "1" }, 432], [{ second: "closed" }, 216]]) {
    for (const [side, dir] of [["start", "ltr"], ["end", "ltr"], ["end", "rtl"]]) {
      const page = await open("sidebar", { in: "page", side, ...options }, { width: 1280, height: 640 });
      await page.evaluate((dir) => void (document.documentElement.dir = dir), dir);
      await page.waitForTimeout(200);
      const [edge, bar, ...wide] = await page.evaluate(() => {
        // To the left with a page from right to left.
        const ways = [document.scrollingElement, document.querySelector("main")].flatMap((box) => [500, -500].map((by) => (box.scrollBy(by, 0), Math.abs(box.scrollLeft))));
        return [...["header > .mulbit-scroll-edge__root", "header"].map((each) => document.querySelector(each).getBoundingClientRect().width), ...ways];
      });
      const which = `at the ${side}, ${dir}, ${JSON.stringify(options)}`;
      if (edge !== bar + further || Math.max(...wide)) report(`sidebar: ${which}: the edge of the bar is ${edge}px wide beside ${bar}px, and the page scrolls ${Math.max(...wide)}px to the side`);
      await page.close();
    }
  }
  const page = await open("sidebar", { in: "page", rail: "1" });
  for (const dir of ["ltr", "rtl"]) {
    const rows = await page.evaluate((dir) => {
      document.documentElement.dir = dir;
      const pane = document.querySelector("[class*=__content]").getBoundingClientRect();
      return Array.from(document.querySelectorAll("[data-sidebar-item]"), (row) => {
        const [all, icon, badge] = [row, row.querySelector("svg"), row.querySelector("[class*=__badge]")].map((each) => each?.getBoundingClientRect());
        const middle = (box) => box.left + box.width / 2;
        return { off: middle(icon) - middle(all), further: badge && (middle(badge) - middle(icon)) * (dir === "rtl" ? -1 : 1), inside: !badge || (badge.left >= pane.left && badge.right <= pane.right) };
      });
    }, dir);
    for (const { off, further, inside } of rows) {
      if (Math.abs(off) > 0.5) report(`sidebar, ${dir}: an icon alone is ${off}px beside the middle`);
      if (further < 6 || !inside) report(`sidebar, ${dir}: the badge of an icon alone is ${further}px beside it${inside ? "" : ", and out of the pane"}`);
    }
  }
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

/** What stands beside a small dock keeps its size while a menu of the button on its other side is open. */
async function checkDockMenu() {
  const page = await open("bottom-navigation-phone", { trailing: "menu" }, { width: 390, height: 700 });
  await page.evaluate(() => scrollTo(0, 400));
  await page.waitForSelector("[data-minimized]");
  await page.waitForTimeout(1200);
  const width = () => page.evaluate(() => document.querySelector(".mulbit-bottom-navigation__accessory").offsetWidth);
  const before = await width();
  await page.getByRole("button", { name: "더 보기" }).click();
  await page.waitForSelector("[role=menu]");
  await page.waitForTimeout(900);
  const during = await width();
  if (during !== before) report(`bottom-navigation-phone: what stands beside the small dock is ${before}px wide, and ${during}px while a menu is open`);
  await page.close();
}

/**
 * What the keyboard goes back to comes to a stop below a bar at the top of the page. The bar is sticky: with room for it
 * at the top of the page a browser would scroll that for a button in the bar, and with every letter typed there. The same
 * holds for all else that sticks, and for the menu of a button in the bar.
 */
async function checkTopBar() {
  const page = await open("navigation", {}, { width: 390, height: 700 });
  await page.evaluate(() => {
    document.querySelector("header h1").replaceWith(Object.assign(document.createElement("input"), { ariaLabel: "찾기", style: "width:80px" }));
    const button = (_, i) => Object.assign(document.createElement("button"), { textContent: `글 ${i}`, style: "display:block;height:44px;margin-top:24px" });
    document.querySelector("[role=tabpanel]").append(...Array.from({ length: 30 }, button));
    [...document.querySelectorAll("[role=tabpanel] button")].at(-1).focus();
  });
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press("Shift+Tab");
    await page.waitForTimeout(20);
    const under = await page.evaluate(() => document.querySelector("header").getBoundingClientRect().bottom - document.activeElement.getBoundingClientRect().top);
    if (under > 0) report(`navigation: ${under}px of what has the focus is under the bar at the top`);
  }
  // Also for the first step, after a mouse has pressed a button that ends up just below the bar.
  const pressed = page.locator("[role=tabpanel] button").nth(12);
  await pressed.evaluate((node) => scrollBy(0, node.getBoundingClientRect().top - 72));
  const place = await pressed.boundingBox();
  await page.mouse.click(place.x + 5, place.y + 20);
  await page.keyboard.press("Shift+Tab");
  await page.waitForTimeout(100);
  const under = await page.evaluate(() => document.querySelector("header").getBoundingClientRect().bottom - document.activeElement.getBoundingClientRect().top);
  if (under > 0) report(`navigation: after a press ${under}px of what gets the focus is under the bar at the top`);
  const moved = async (what, act) => {
    await page.evaluate(() => scrollTo(0, 600));
    await act();
    await page.waitForTimeout(100);
    const by = (await page.evaluate(() => scrollY)) - 600;
    if (by) report(`navigation: ${what} moves the page by ${by}px`);
  };
  const { x, y } = await page.getByLabel("찾기").boundingBox();
  // Not `click()`, which scrolls by itself.
  await moved("a press on a field in the bar at the top", () => page.mouse.click(x + 20, y + 5));
  await moved("a letter in the bar at the top", () => page.keyboard.type("a"));
  await moved("Tab to a button in the bar at the top", () => page.keyboard.press("Tab"));
  await moved("a menu in the bar at the top", () => page.keyboard.press("Enter").then(() => page.waitForTimeout(600)));
  await moved("an arrow key in a menu of the bar at the top", () => page.keyboard.press("ArrowDown"));
  await page.keyboard.press("Escape");
  await page.evaluate(() => document.querySelector("[role=tablist]").before(Object.assign(document.createElement("input"), { ariaLabel: "옆", style: "position:sticky;top:90px;z-index:9;display:block;width:80px" })));
  const beside = await page.getByLabel("옆").boundingBox();
  await moved("a press on a field that sticks", () => page.mouse.click(beside.x + 20, 98));
  await moved("a letter in a field that sticks", () => page.keyboard.type("a"));
  const over = () => page.evaluate(() => document.querySelector("header").hasAttribute("data-over-page"));
  if (await over()) report("navigation: a field that sticks is kept clear of the bar at the top");
  await page.keyboard.press("Tab");
  if (!(await over())) report("navigation: the bar at the top does not know that the page scrolls under it");
  await page.addStyleTag({ content: "header{display:none!important}" });
  await page.waitForTimeout(200);
  if (await over()) report("navigation: a bar that is not shown takes room at the top");
  await page.close();
  await checkListBelowBar();
}

/** That the page stays where it is while one goes through a list that opens above its field, up to the bar at the top. */
async function checkListBelowBar() {
  const page = await open("navigation", { field: 1 }, { width: 390, height: 700 });
  // The room that the bar makes for what gets the focus is not added to the margin of a heading.
  await page.getByRole("tab", { name: "전체" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(100);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const at = await page.locator("h2").evaluate((node) => Math.round(node.getBoundingClientRect().top));
  if (at !== 72) report(`navigation: a heading with a margin of 72px that a key has led to comes to a stop at ${at}px`);
  const field = page.getByRole("combobox");
  await field.evaluate((node) => scrollBy(0, node.getBoundingClientRect().top - 400));
  const { x, y } = await field.boundingBox();
  const from = await page.evaluate(() => scrollY);
  await page.mouse.click(x + 40, y + 10);
  await page.keyboard.type("물");
  await page.waitForTimeout(600);
  const top = await page.getByRole("listbox").evaluate((node) => node.getBoundingClientRect().top);
  if (!(top < 60)) report(`navigation: the list of places opens at ${top}px, where the bar at the top is not in its way`);
  for (const key of ["ArrowDown", "ArrowDown", "ArrowUp", "ArrowUp"]) {
    await page.keyboard.press(key);
    await page.waitForTimeout(150);
    const by = (await page.evaluate(() => scrollY)) - from;
    if (by) report(`navigation: ${key} in a list above its field moves the page by ${by}px`);
  }
  await page.close();
}

/** The distances that the docs give for a snackbar over a floating button: 8px or more between them, on any phone and with large letters. */
async function checkAboveButton() {
  const read = (name) => readFileSync(path.join(import.meta.dirname, "../../../../docs/content/components", `${name}.mdx`), "utf8");
  const places = [...read("floating-action-button").matchAll(/bottom: "(calc\([^"]+)"/g)].map(([, place]) => place);
  const [, overDock, offset] = /독 위에 둔 버튼이라면 ([\d.]+rem) \*\/\s*--above-button: ([\d.]+rem)/.exec(read("snackbar")) ?? [];
  if (places.length !== 2 || !overDock) return report("snackbar: the docs do not say where the button is and how far above it a snackbar has to be");
  for (const [button, away] of [[places[0], offset], [places[1], overDock]]) {
    const page = await open("snackbar", { show: "one", button, offset: away }, { width: 390, height: 700 });
    const screen = await page.context().newCDPSession(page);
    for (const bottom of [0, 34]) {
      await screen.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom } });
      for (const letters of [100, 200]) {
        const gap = await page.evaluate(async (letters) => {
          document.documentElement.style.fontSize = `${letters}%`;
          await new Promise((done) => setTimeout(done, 500));
          return document.querySelector("[class*=floating-action-button__root]").getBoundingClientRect().top - document.querySelector("[class*=snackbar__content]").getBoundingClientRect().bottom;
        }, letters);
        if (gap < 7.5) report(`snackbar: ${away} over a button at ${button} leaves ${gap}px between them, with ${bottom}px below and letters of ${letters}%`);
      }
    }
    await page.close();
  }
}

/** A box around a group, or a cell of a table, that would let the text beside it have all of the room. */
async function checkWhole() {
  const page = await open("button-group", {}, { width: 390, height: 800 });
  for (const each of await page.evaluate(() => [...document.querySelectorAll("[data-whole] .mulbit-button-group__text")].filter((label) => label.scrollHeight > label.clientHeight + 1).map((label) => label.textContent))) {
    report(`button-group: "${each}" is cut off beside a text that could be broken into lines`);
  }
  await page.close();
}

/**
 * A picker in a table keeps its width from 9 to 10 to 100, and so does one beside a long text from 9 to 10. Three share
 * a row evenly, and one that the page has made wider has its buttons at both ends.
 */
async function checkPickers() {
  const page = await open("quantity-picker", {}, { width: 390, height: 1000 });
  const widthOf = (input) => input.evaluate((node) => Math.round(node.closest("[class*=quantity-picker__root]").getBoundingClientRect().width));
  for (const [name, where, values] of [["장바구니 수량", "in a table", ["9", "10", "100"]], ["감귤 수량", "beside a long text", ["9", "10"]]]) {
    const widths = [];
    for (const value of values) {
      const input = page.getByRole("textbox", { name });
      await input.fill(value);
      await input.blur();
      widths.push(await widthOf(input));
    }
    if (new Set(widths).size > 1) report(`quantity-picker: ${where} it is ${widths.join(", ")}px wide with ${values.join(", ")} in it`);
  }
  for (const width of [375, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    const three = await Promise.all(["시간", "분", "초"].map((name) => widthOf(page.getByRole("textbox", { name, exact: true }))));
    const most = Math.floor((width - 16) / 3);
    if (Math.max(...three) - Math.min(...three) > 1 || three[0] > most + 1) report(`quantity-picker: on a screen of ${width}px three in a row are ${three.join(", ")}px wide, and ${most}px each would fit`);
  }
  await page.setViewportSize({ width: 390, height: 1000 });
  const free = await page.getByRole("textbox", { name: "넓은 수량" }).evaluate((node) => {
    const pane = node.closest("[class*=quantity-picker__root]");
    return pane.getBoundingClientRect().right - pane.querySelector("button:last-of-type").getBoundingClientRect().right;
  });
  if (free > 8) report(`quantity-picker: ${Math.round(free)}px of a wider one are empty behind its last button`);
  await page.close();
}

/** How bright a colour is, and then each pixel in a part of the page, from 0.05 to 1.05. */
async function brightnessOf(page, clip, colour) {
  const picture = `data:image/png;base64,${(await page.screenshot({ clip })).toString("base64")}`;
  return page.evaluate(async ([picture, colour]) => {
    const image = await createImageBitmap(await (await fetch(picture)).blob());
    const context = new OffscreenCanvas(image.width, image.height + 1).getContext("2d");
    context.fillStyle = colour;
    context.fillRect(0, 0, image.width, 1);
    context.drawImage(image, 0, 1);
    const { data } = context.getImageData(0, 0, image.width, image.height + 1);
    const at = (i) => 0.05 + [0.2126, 0.7152, 0.0722].reduce((sum, share, k) => sum + share * ((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))(data[i + k] / 255), 0);
    return [at(0), ...Array.from({ length: image.width * image.height }, (_, i) => at((image.width + i) * 4))];
  }, [picture, colour]);
}
const ratio = (one, other) => Math.max(one, other) / Math.min(one, other);

/** What is behind the mark of a bar is blurred. Without a shade of its own, or in glass, that would lie over the page by itself. */
async function checkLoneMarks() {
  for (const [scene, options, act] of [
    ["bottom-navigation-phone", {}, (page) => page.evaluate(() => scrollTo(0, 400))],
    ["bottom-navigation-phone", {}, (page) => page.getByRole("button", { name: "검색" }).first().click()],
    ["bottom-sheet", { open: "controls" }, () => {}],
  ]) {
    const page = await open(scene, options, { width: 390, height: 700 });
    await act(page);
    await page.waitForTimeout(900);
    const found = await page.evaluate(() => [...document.querySelectorAll("[class*=__indicator],[class*=__tabMark]")].flatMap((mark) => {
      const { backdropFilter, backgroundColor } = getComputedStyle(mark);
      if (backdropFilter === "none") return [];
      if (/, 0\)$/.test(backgroundColor)) return [`${mark.className} blurs the page without a shade of its own`];
      return mark.parentElement.closest(".mulbit-glass,.mulbit-on-glass") ? [`${mark.className} blurs the glass it lies in`] : [];
    }));
    for (const each of found) report(`${scene}: the mark ${each}`);
    await page.close();
  }
}

/** The mark of the chosen tab is a shade in the glass: it has no line, and what is behind it is blurred once more, so that stripes are gone there. */
async function checkMark(theme) {
  const page = await open("top-navigation-tabs", { theme, bg: "plain" });
  const mark = page.locator("[class*=__tabMark]").first();
  const { x, y, width, height } = await mark.boundingBox();
  await page.addStyleTag({ content: "[class*=__tabInner]{visibility:hidden}" });
  const line = await mark.evaluate((node) => [getComputedStyle(node).boxShadow, getComputedStyle(node).borderTopWidth, getComputedStyle(node).outlineStyle].join(" "));
  if (!/^(none|(rgba\(0, 0, 0, 0\)( 0px){4}(, )?)+) 0px none$/.test(line)) report(`top-navigation-tabs/${theme}: the mark has a line: ${line}`);
  await page.evaluate((colours) => {
    document.querySelector("header").parentElement.style.background = `repeating-linear-gradient(90deg, ${colours[0]} 0 6px, ${colours[1]} 0 12px)`;
  }, theme === "dark" ? ["#000", "#3c4450"] : ["#fff", "#b4bcc8"]);
  await page.waitForTimeout(1500);
  /** How much brighter the brightest spot of a piece of it is than the darkest. */
  const stripes = async (left) => {
    const [, ...spots] = await brightnessOf(page, { x: left, y: y + height / 2, width: 24, height: 1 }, "red");
    return Math.max(...spots) / Math.min(...spots);
  };
  const [on, beside] = [await stripes(x + width / 2 - 12), await stripes(x + width + 14)];
  if (!(on - 1 < (beside - 1) / 2)) report(`top-navigation-tabs/${theme}: stripes behind the mark have ${on.toFixed(2)}:1, and ${beside.toFixed(2)}:1 beside it`);
  await page.close();
}

/** A lamp in a picture of the night, right under the chosen item: how well its small label can be read there. */
async function checkLamp(tone, needed) {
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
  const [letters, ...ground] = await brightnessOf(page, box, ink);
  const least = Math.min(...ground.map((spot) => ratio(letters, spot)));
  if (!(least >= needed)) report(`bottom-navigation-phone: over a lamp the chosen label (${tone}) has only ${least.toFixed(2)}:1`);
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
  if (scenes.includes("behind")) {
    await checkBehind();
    for (const show of ["sticky", "fixed"]) await checkSticky(show);
    await checkShades();
    await checkComes();
    await checkPanel();
    await checkRule();
    await checkFilm();
    await checkThemeInView();
    for (const dots of [0, 1, 150]) await checkStirred(dots);
    for (const show of ["box", "cut"]) await checkBox(show);
  }
  if (scenes.includes("slider")) {
    await checkFingerOnSlider();
    await checkCloseThumbs();
    await checkEdges("slider", [".mulbit-slider__track", "::before"], [".mulbit-slider__range", "::before"], [".mulbit-slider__thumb", "::after"]);
  }
  if (scenes.includes("switch")) await checkEdges("switch", [".mulbit-switch__track", "::before"], [".mulbit-switch__thumb", "::after"]);
  if (scenes.includes("toolbar")) {
    await checkCrowdedToolbar();
    await checkOpenMenus();
  }
  if (scenes.includes("bottom-sheet")) await checkDragsInSheet();
  if (scenes.includes("bottom-navigation-phone")) await checkLoneMarks();
  if (scenes.includes("calendar")) {
    await checkCalendar();
    await checkChosenDay();
  }
  if (scenes.includes("sidebar")) await checkSidebar();
  if (scenes.includes("bottom-navigation-phone")) await Promise.all([checkDock(), checkDockMenu(), checkLamp("brand", 2.7), checkLamp("neutral", 3.5)]);
  if (scenes.includes("navigation")) await checkTopBar();
  if (scenes.includes("snackbar")) await checkAboveButton();
  if (scenes.includes("button-group")) await checkWhole();
  if (scenes.includes("quantity-picker")) {
    await checkPickers();
    await checkFingerOnPicker();
  }
  if (scenes.includes("menu")) await checkMenuPress();
  if (scenes.includes("dialog")) await checkOneLayer();
  if (scenes.includes("top-navigation-tabs")) await Promise.all([checkMark("light"), checkMark("dark")]);
  if (scenes.includes("adaptive")) await Promise.all([checkAdaptation("on"), checkAdaptation("off")]);
} finally {
  await browser.close();
  await server.close();
}
console.log(problems.size ? `${scenes.length} scenes, ${problems.size} problems` : `${scenes.length} scenes, fine`);
process.exit(problems.size ? 1 : 0);
