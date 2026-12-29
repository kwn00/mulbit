/**
 * Prepares what the pages need, before Vite runs:
 *   .generated/manifest.json   pages with titles, descriptions, headings and words to search for
 *   .generated/props.json      props of every component, read from the types of the package
 *   public/llms*.txt, public/llms/*.md, and the same pages in the package (packages/mulbit/llms)
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { NAV, ORDER } from "../src/nav.ts";
import { slugify } from "../src/slug.ts";
import { type Prop, readProps } from "./props.ts";

const docs = path.join(import.meta.dirname, "..");
const pkg = path.join(docs, "../packages/mulbit");
const read = (...parts: string[]) => readFileSync(path.join(...parts), "utf8");
const problems: string[] = [];
const untranslated: string[] = [];

export interface Page {
  slug: string;
  file: string;
  section: string;
  group?: string;
  title: string;
  description: string;
  keywords: string[];
  headings: Array<{ depth: number; text: string; id: string }>;
  text: string;
}

const files = new Map<string, string>();
for (const folder of readdirSync(path.join(docs, "content"))) {
  if (folder === "props") continue;
  for (const name of readdirSync(path.join(docs, "content", folder))) {
    if (!name.endsWith(".mdx")) continue;
    const slug = name.slice(0, -4);
    if (files.has(slug)) problems.push(`Two pages are called "${slug}"`);
    files.set(slug, `${folder}/${name}`);
  }
}

const recipes = JSON.parse(read(pkg, "css/recipes.json")) as Array<{ name: string; slots?: string[]; variants?: Record<string, object>; defaultVariants?: Record<string, unknown> }>;
const props = readProps(pkg, recipes.flatMap((recipe) => Object.values(recipe.variants ?? {}).map((values) => Object.keys(values))));

/**
 * What a prop is for is written in English beside it, for everybody's editor, and in Korean here:
 * `content/props/<page>.yaml` by type and prop, `content/props/_common.yaml` by the name alone.
 */
const translations = path.join(docs, "content/props");
const common = parse(read(translations, "_common.yaml")) as Record<string, string>;
/** Defaults that are written as a sentence, by the English one. */
const defaults = (parse(read(translations, "_defaults.yaml")) ?? {}) as Record<string, string>;
const korean: Record<string, Record<string, string>> = {};
for (const name of readdirSync(translations)) if (!name.startsWith("_") && name.endsWith(".yaml")) Object.assign(korean, parse(read(translations, name)));
for (const [type, list] of Object.entries(props)) {
  for (const prop of list) {
    const own = korean[type]?.[prop.name];
    const text = own ?? common[prop.name];
    if (own && prop.base) prop.main = true;
    if (prop.default && defaults[prop.default]) prop.default = defaults[prop.default]!;
    // Code has no spaces between lower-case words. What has is a sentence.
    else if (prop.default && !prop.base && /[a-z] [a-z]/.test(prop.default)) untranslated.push(`${type}.${prop.name} (default: ${prop.default})`);
    if (text) prop.description = text;
    else if (prop.base) prop.description ||= "";
    else if (prop.description) untranslated.push(`${type}.${prop.name}`);
  }
}
for (const [type, entries] of Object.entries(korean))
  for (const name of Object.keys(entries)) if (!props[type]?.some((prop) => prop.name === name)) problems.push(`content/props: there is no ${type}.${name}`);
const tokens = JSON.parse(read(pkg, "css/tokens.json")) as Array<{ tokens: Array<{ id: string; variable: string; description?: string; resolved: Record<string, string> }> }>;

const cell = (text: string) => text.replaceAll("|", "\\|").replace(/\s*\n\s*/g, " ");

function propsTable(name: string, at: string): string {
  const list: Prop[] | undefined = props[name];
  if (!list) {
    problems.push(`${at}: there is no "${name}" to show the props of`);
    return "";
  }
  if (!list.length) return "고유한 prop이 없습니다.";
  return [
    "| Prop | Type | Default | Description |",
    "| --- | --- | --- | --- |",
    ...list.map((prop) => `| \`${prop.name}\`${prop.required ? " (required)" : ""} | \`${cell(prop.type)}\` | ${prop.default ? `\`${cell(prop.default)}\`` : ""} | ${cell(prop.description ?? "")} |`),
  ].join("\n");
}

function tokenTable(prefix: string, except: string, at: string): string {
  const list = tokens.flatMap((file) => file.tokens).filter((token) => token.id.startsWith(prefix) && !(except && token.id.startsWith(except)));
  if (!list.length) problems.push(`${at}: no token starts with "${prefix}"`);
  return ["| Token | CSS variable | Value | Description |", "| --- | --- | --- | --- |", ...list.map((token) => `| \`${token.id}\` | \`${token.variable}\` | ${[...new Set(Object.values(token.resolved))].map((value) => `\`${cell(value)}\``).join(" / ")} | ${cell(token.description ?? "")} |`)].join("\n");
}

function recipeTable(name: string, at: string): string {
  const recipe = recipes.find((each) => each.name === name);
  if (!recipe) {
    problems.push(`${at}: there is no recipe "${name}"`);
    return "";
  }
  const rows = Object.entries(recipe.variants ?? {}).map(([axis, values]) => `| \`${axis}\` | ${Object.keys(values).map((value) => `\`${value}\``).join(", ")} | ${axis in (recipe.defaultVariants ?? {}) ? `\`${String(recipe.defaultVariants![axis])}\`` : ""} |`);
  return [`Class names: ${(recipe.slots ?? [""]).map((slot) => `\`mulbit-${name}${slot ? `__${slot}` : ""}\``).join(", ")}`, "", ...(rows.length ? ["| Variant | Values | Default |", "| --- | --- | --- |", ...rows] : [])].join("\n");
}

const example = (name: string, at: string) => {
  const file = path.join(docs, "examples", `${name}.tsx`);
  if (!existsSync(file)) {
    problems.push(`${at}: there is no example "${name}"`);
    return "";
  }
  return `\`\`\`tsx\n${readFileSync(file, "utf8").trim()}\n\`\`\``;
};

/** The page as Markdown: what stands for something is replaced by it. */
function toMarkdown(source: string, at: string): string {
  const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? "";
  const strings = (tag: string, name: string) => {
    const list = new RegExp(`\\b${name}=\\{\\[([\\s\\S]*?)\\]\\}`).exec(tag)?.[1] ?? "";
    return [...list.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((match) => `- ${match[1]!.replaceAll('\\"', '"')}`).join("\n");
  };
  // Code is put aside first, or its tags would be taken for ours.
  const kept: string[] = [];
  const keep = (text: string) => `\u0000${kept.push(text) - 1}\u0000`;
  const text = source
    .replace(/```[\s\S]*?```/g, keep)
    .replace(/`[^`\n]+`/g, keep)
    .replace(/^import .*$/gm, "")
    .replace(/<Example\b[^>]*\/>/g, (tag) => keep(example(attribute(tag, "name"), at)))
    .replace(/<Props\b[^>]*\/>/g, (tag) => keep(propsTable(attribute(tag, "of"), at)))
    .replace(/<Tokens\b[^>]*\/>/g, (tag) => keep(tokenTable(attribute(tag, "prefix"), attribute(tag, "except"), at)))
    .replace(/<Spec\b[^>]*\/>/g, (tag) => keep(recipeTable(attribute(tag, "recipe"), at)))
    .replace(/<UseWhen\b[\s\S]*?\/>/g, (tag) => `**이럴 때 쓰세요**\n\n${strings(tag, "use")}\n\n**이럴 때는 쓰지 마세요**\n\n${strings(tag, "avoid")}`)
    .replace(/<DoDont\b[\s\S]*?\/>/g, (tag) => {
      for (const name of ["doExample", "dontExample"]) if (attribute(tag, name)) example(attribute(tag, name), at);
      return [`- 이렇게 하세요: ${attribute(tag, "do")}`, `- 이렇게 하지 마세요: ${attribute(tag, "dont")}`].join("\n");
    })
    .replace(/<Install\b[^>]*\/>/g, () => keep("```sh\nnpm install @mulbit/react\n```"))
    .replace(/<Run line="([^"]*)"\s*\/>/g, (_, line: string) => keep(`\`\`\`sh\nnpx ${line}\n\`\`\``))
    .replace(/<Yes \/>/g, "지원")
    .replace(/<Note\b([^>]*)>([\s\S]*?)<\/Note>/g, (_, head: string, body: string) => {
      const title = attribute(head, "title");
      return `> ${title ? `**${title}** ` : ""}${body.trim().replace(/\n\s*/g, "\n> ")}`;
    })
    .replace(/<Card\b([^>]*)>([\s\S]*?)<\/Card>/g, (_, head: string, body: string) => `- [${attribute(head, "title")}](${attribute(head, "href")}): ${body.trim()}`)
    .replace(/<\/?[A-Za-z][\w.]*\b[^>]*>/g, "")
    // Links between pages become links between files.
    .replace(/\]\(#([a-z0-9-]+?)(?:--[a-z0-9-]+)?\)/g, "](./$1.md)")
    .replace(/^[ \t]+(?=\S)/gm, (space) => (space.length > 3 ? "" : space))
    .replace(/\n{3,}/g, "\n\n");
  // What was put aside may hold something put aside before it.
  const restore = (part: string): string => part.replace(/\u0000(\d+)\u0000/g, (_, i: string) => restore(kept[Number(i)]!));
  return restore(text).trim();
}

const pages: Page[] = [];
const markdown = new Map<string, string>();
for (const { slug, section, group } of ORDER) {
  const file = files.get(slug);
  if (!file) {
    problems.push(`"${slug}" is in the navigation, but there is no page`);
    continue;
  }
  const source = read(docs, "content", file);
  const match = /^---\n([\s\S]*?)\n---\n/.exec(source);
  const front = match ? parse(match[1]!) : {};
  if (!front.title || !front.description) problems.push(`${file}: needs a title and a description`);
  const body = source.slice(match?.[0].length ?? 0);
  const prose = body.replace(/```[\s\S]*?```/g, "");
  const seen = new Set<string>();
  const headings = [...prose.matchAll(/^(#{2,3}) (.+)$/gm)].map(([, marks, text]) => {
    const plain = text!.replace(/[`*]/g, "").trim();
    return { depth: marks!.length, text: plain, id: slugify(plain, seen) };
  });
  pages.push({
    slug,
    file,
    section: section.id,
    ...(group.title ? { group: group.title } : {}),
    title: front.title,
    description: front.description,
    keywords: front.keywords ?? [],
    headings,
    text: prose.replace(/<[^>]+>/g, " ").replace(/[#*`|>-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 1600),
  });
  markdown.set(slug, `# ${front.title}\n\n${front.description}\n\n${toMarkdown(body, file)}\n`);
}
for (const slug of files.keys()) if (!ORDER.some((each) => each.slug === slug)) problems.push(`"${slug}" is a page, but not in the navigation`);

const documented = new Set([...pages.flatMap((page) => [...read(docs, "content", page.file).matchAll(/<Props of="(\w+)"/g)].map((match) => match[1]!))]);
for (const name of untranslated) if (documented.has(name.split(".")[0]!)) problems.push(`content/props: ${name} is not in Korean`);

const put = (file: string, text: string) => {
  mkdirSync(path.dirname(file), { recursive: true });
  if (existsSync(file) && readFileSync(file, "utf8") === text) return;
  // Moved into its place, so that nobody reads half a file.
  writeFileSync(`${file}.${process.pid}`, text);
  renameSync(`${file}.${process.pid}`, file);
};
put(path.join(docs, ".generated/manifest.json"), JSON.stringify(pages));
put(path.join(docs, ".generated/props.json"), JSON.stringify(props));

const { version, homepage } = JSON.parse(read(pkg, "package.json")) as Record<string, string>;
const about = "Mulbit(물빛)은 React용 리퀴드 글래스 디자인시스템입니다. 디자인 토큰, 뒤 배경을 실제로 굴절시키는 유리 재질, 접근성을 갖춘 컴포넌트를 npm 패키지 `@mulbit/react` 하나로 제공합니다.";
const index = [
  "# Mulbit",
  "",
  `> ${about}`,
  "",
  `Version ${version}. Install with \`npm install @mulbit/react\`, import \`@mulbit/react/styles.css\` once, then \`import { ActionButton } from "@mulbit/react"\`.`,
  "Every page below also ships inside the package, in `node_modules/@mulbit/react/llms/`.",
  ...NAV.flatMap((section) => ["", `## ${section.title}`, "", ...pages.filter((page) => page.section === section.id).map((page) => `- [${page.title}](llms/${page.slug}.md): ${page.description}`)]),
  "",
].join("\n");
put(path.join(docs, "public/llms.txt"), index);
put(path.join(docs, "public/llms-full.txt"), [index, ...markdown.values()].join("\n---\n\n"));
for (const folder of [path.join(docs, "public/llms"), path.join(pkg, "llms")]) {
  // These two lie beside that folder on the site, and are not in the package.
  for (const [slug, text] of markdown) put(path.join(folder, `${slug}.md`), text.replaceAll("](./llms", folder.startsWith(docs) ? "](../llms" : `](${homepage}/llms`));
  for (const name of readdirSync(folder)) if (name.endsWith(".md") && name !== "index.md" && !markdown.has(name.slice(0, -3))) rmSync(path.join(folder, name));
}
put(path.join(pkg, "llms/index.md"), index.replaceAll("(llms/", "("));

console.log(`${pages.length} pages, ${Object.keys(props).length} props tables`);
if (problems.length) {
  console.error(problems.map((problem) => `- ${problem}`).join("\n"));
  if (!process.argv.includes("--lenient")) process.exitCode = 1;
}
