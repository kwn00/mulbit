/** What is wrong with the pages that neither the compiler nor the build can tell. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "./generate.ts";

const docs = path.join(import.meta.dirname, "..");
const pages = JSON.parse(readFileSync(path.join(docs, ".generated/manifest.json"), "utf8")) as Page[];
const bySlug = new Map(pages.map((page) => [page.slug, page]));
const problems: string[] = [];
const used = new Set<string>();

/** The sections of a component page, in this order. Those in brackets may be missing. */
const SECTIONS = ["Usage", "Examples", "[Guidelines]", "Props", "Accessibility", "[Specification]"];

for (const page of pages) {
  const source = readFileSync(path.join(docs, "content", page.file), "utf8");
  const say = (text: string) => problems.push(`${page.file}: ${text}`);
  for (const [, slug, id] of source.matchAll(/(?:\]\(|href="|href=\{?")#([a-z0-9-]+?)(?:--([a-z0-9-]+))?[")]/g)) {
    const target = bySlug.get(slug!);
    if (!target && slug !== "home") say(`links to #${slug}, which is no page`);
    else if (id && !target!.headings.some((each) => each.id === id)) say(`links to #${slug}--${id}, which is no heading`);
  }
  for (const [, name] of source.matchAll(/(?:<Example\s+name|doExample|dontExample)="([^"]+)"/g)) used.add(name!);
  if (/\bSEED\b|당근|karrot|daangn/i.test(source)) say("names another design system");
  if (page.section !== "components" || page.slug === "components") continue;
  used.add(`${page.slug}/thumbnail`);
  for (const name of ["preview", "thumbnail"]) if (!existsSync(path.join(docs, "examples", page.slug, `${name}.tsx`))) say(`has no ${name} example`);
  if (!page.keywords.some((word) => /[가-힣]/.test(word))) say("has no Korean keyword to be found by");
  if (!source.includes("<Props of=")) say("shows no props");
  if (!source.includes("<UseWhen")) say("does not say when to use it");
  const found = page.headings.filter((each) => each.depth === 2).map((each) => each.text);
  const known = SECTIONS.map((name) => name.replace(/[[\]]/g, ""));
  const wrong = found.filter((name) => !known.includes(name) && !/ vs\.? /.test(name));
  if (wrong.length) say(`has sections of its own: ${wrong.join(", ")}`);
  for (const name of SECTIONS) if (!name.startsWith("[") && !found.includes(name)) say(`has no section "${name}"`);
  const order = found.filter((name) => known.includes(name));
  if (order.join() !== [...order].sort((a, b) => known.indexOf(a) - known.indexOf(b)).join()) say("has its sections in another order than the other pages");
}

for (const file of readdirSync(path.join(docs, "examples"), { recursive: true, encoding: "utf8" })) {
  if (!file.endsWith(".tsx")) continue;
  const name = file.slice(0, -4).replaceAll("\\", "/");
  if (!used.has(name)) problems.push(`examples/${file} is shown nowhere`);
  const text = readFileSync(path.join(docs, "examples", file), "utf8");
  if (/from "\.\.?\//.test(text)) problems.push(`examples/${file} imports another file, which its reader does not see`);
}
for (const file of readdirSync(path.join(docs, "public/llms"))) {
  const text = readFileSync(path.join(docs, "public/llms", file), "utf8").replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  const tag = /<\/?[A-Z]\w+/.exec(text);
  if (tag) problems.push(`llms/${file} still has ${tag[0]} in it`);
}

// The skill sends its reader to pages and components by name.
const skill = readFileSync(path.join(docs, "../skills/mulbit/SKILL.md"), "utf8");
const exported = new Set(readFileSync(path.join(docs, "public/llms-full.txt"), "utf8").match(/\b[A-Z][A-Za-z]+(?:\.[A-Z][A-Za-z]+)?/g));
for (const [, slug] of skill.matchAll(/`(?:node_modules\/mulbit\/llms\/)?([a-z-]+)\.md`/g)) if (slug !== "index" && !bySlug.has(slug!)) problems.push(`SKILL.md names ${slug}.md, which is no page`);
for (const [, name] of skill.matchAll(/`<?([A-Z][A-Za-z]+(?:\.[A-Z][A-Za-z]+)?)\b/g)) if (!exported.has(name!)) problems.push(`SKILL.md names ${name}, which is not in the docs`);
if (skill.length > 20_000) problems.push("SKILL.md is long: it is read whole each time. What is only needed at times belongs in the docs");

console.log(problems.length ? problems.map((problem) => `- ${problem}`).join("\n") : `${pages.length} pages, ${used.size} examples, fine`);
if (problems.length && !process.argv.includes("--lenient")) process.exit(1);
