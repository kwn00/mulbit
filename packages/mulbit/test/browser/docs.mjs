/**
 * Checks every page of the built docs on a phone:  node test/browser/docs.mjs [slug,…] [--shard 1/3]
 *   - it runs without an error, and fits the screen
 *   - axe finds nothing serious
 *   - no small muted words lie on `thin` or `regular` glass, which our own guidelines tell others not to do
 * `pnpm docs:build` comes first. The pages of the components are drawn as they are scrolled to.
 */
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const axe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const docs = path.join(import.meta.dirname, "../../../../docs");
const args = process.argv.slice(2);
const only = args[0] && !args[0].startsWith("--") ? args[0].split(",") : undefined;
const [shard, shards] = (args.includes("--shard") ? args[args.indexOf("--shard") + 1] : "1/1").split("/").map(Number);
const slugs = JSON.parse(readFileSync(path.join(docs, ".generated/manifest.json"), "utf8"))
  .map((page) => page.slug)
  .filter((slug) => !only || only.includes(slug))
  .filter((_, i) => i % shards === shard - 1);

const TYPES = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", woff2: "font/woff2", webp: "image/webp" };
const dist = path.join(docs, "dist");
const server = createServer(({ url }, response) => {
  const file = path.join(dist, path.normalize(decodeURIComponent(url.split("?")[0])).replace(/[\\/]$/, "/index.html"));
  if (!file.startsWith(dist) || !existsSync(file) || !statSync(file).isFile()) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": TYPES[path.extname(file).slice(1)] ?? "text/plain" });
  createReadStream(file).pipe(response);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const problems = [];
const report = (slug, text) => {
  problems.push(slug);
  console.log(`- ${slug}: ${text}`);
};

/** Runs in the page. */
const small = () => {
  const found = new Set();
  const probe = document.createElement("i");
  for (const pane of document.querySelectorAll('#content [class*="mulbit-glass--material_"]')) {
    const [, material] = /mulbit-glass--material_([a-z]+)/.exec(pane.className);
    if (material !== "thin" && material !== "regular") continue;
    pane.append(probe);
    probe.style.color = "var(--mulbit-color-fg-on-glass-muted)";
    const muted = getComputedStyle(probe).color;
    probe.remove();
    const words = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
    while (words.nextNode()) {
      const node = words.currentNode.parentElement;
      if (!words.currentNode.data.trim() || node.closest(".mulbit-glass") !== pane || !node.getClientRects().length) continue;
      const { color, fontSize, fontWeight, clipPath } = getComputedStyle(node);
      const size = parseFloat(fontSize);
      // From here on 3:1 is enough. What is only read aloud has no colour.
      if (color !== muted || size >= 24 || (size >= 18.66 && fontWeight >= 700) || clipPath !== "none") continue;
      found.add(`${size}px "${words.currentNode.data.trim().slice(0, 24)}" on ${material}`);
    }
  }
  return [...found];
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
let at = "";
page.on("pageerror", (error) => report(at, error.message.split("\n")[0]));
page.on("console", (message) => {
  if (message.type() === "error" && !/Failed to load resource/.test(message.text())) report(at, message.text().slice(0, 300));
});
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.evaluate(axe);
for (at of slugs) {
  await page.evaluate((slug) => void (location.hash = slug), at);
  await page.waitForFunction((slug) => document.querySelector("h1") && location.hash === `#${slug}`, at);
  await page.waitForTimeout(300);
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      scrollTo(0, y);
      await new Promise((done) => setTimeout(done, 30));
    }
  });
  // Every example is a script of its own. On a busy machine some of them came after we had looked.
  await page.evaluate(
    () =>
      new Promise((done) => {
        let quiet = setTimeout(done, 400);
        const changes = new MutationObserver((records) => {
          if (!records.some(({ addedNodes }) => addedNodes.length)) return;
          clearTimeout(quiet);
          quiet = setTimeout(done, 400);
        });
        changes.observe(document.querySelector("#content"), { childList: true, subtree: true });
        // Some go on for ever.
        setTimeout(done, 4000);
      }),
  );
  const [wide, words, violations] = [
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    await page.evaluate(small),
    // Axe cannot tell a contrast on glass: the colours that lie on it are measured by the unit tests.
    (await page.evaluate(() => axe.run(document, { resultTypes: ["violations"], rules: { "color-contrast": { enabled: false }, /* It does not find the 1 of a button in its name, "5월 1일". */ "label-content-name-mismatch": { enabled: false } } }))).violations,
  ];
  if (wide > 0) report(at, `is ${wide}px wider than a phone`);
  for (const each of words) report(at, `small muted words: ${each}`);
  for (const { id, impact, nodes } of violations) if (impact === "serious" || impact === "critical") report(at, `${id}: ${nodes.map((node) => node.target.join(" ")).join(", ").slice(0, 200)}`);
}
await browser.close();
server.close();
console.log(problems.length ? `${problems.length} problems` : `${slugs.length} pages, fine`);
process.exit(problems.length ? 1 : 0);
