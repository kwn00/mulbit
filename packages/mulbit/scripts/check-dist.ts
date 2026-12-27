/** What a bundler or a server would trip over, found before anybody else does. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import postcss, { type AtRule, type Rule } from "postcss";

const root = path.join(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const all = readdirSync(dist, { recursive: true, encoding: "utf8" });
const files = all.filter((name) => name.endsWith(".js"));
const problems: string[] = [];
/** Our own hooks count as much as those of React: a server component cannot call either. */
const HOOK = /\b(?:use[A-Z]\w*|createContext)\(/;

for (const name of files) {
  const text = readFileSync(path.join(dist, name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  if (/(?:from |import\()"\.[^"]*\.tsx?"/.test(text)) problems.push(`${name} imports a TypeScript file`);
  if (HOOK.test(text) && !/^["']use client["'];/.test(text)) problems.push(`${name} uses hooks without "use client"`);
  if (path.basename(name) === "index.js" && /^["']use client/.test(text)) problems.push(`${name} is a barrel and must stay usable on the server`);
  if (/from "\.\.?\/.*recipes\/utils|recipe\/define/.test(text)) problems.push(`${name} brings styles along`);
}
for (const name of all.filter((each) => each.endsWith(".d.ts"))) {
  // All the props of an element, one by one, are those of our version of React and not of the reader's.
  const written = readFileSync(path.join(dist, name), "utf8").split('import("react")').length - 1;
  if (written > 50) problems.push(`${name} has the types of React written out: give what it exports a type of its own`);
}
const css = readFileSync(path.join(root, "css/styles.css"), "utf8");
for (const [name] of css.matchAll(/@keyframes [\w-]+/g)) if (!name.startsWith("@keyframes mulbit-")) problems.push(`${name} has no prefix`);
const defined = new Set([...css.matchAll(/(--mulbit-[\w-]+)\s*:/g)].map((match) => match[1]!));
const used = new Set([...css.matchAll(/var\((--mulbit-[\w-]+)\s*(,)?/g)].filter((match) => !match[2]).map((match) => match[1]!));
const inline = files.map((name) => readFileSync(path.join(dist, name), "utf8")).join("\n");
/** Set from a script, whole or as `--mulbit-mark-${side}`. */
const scripted = (name: string) => inline.includes(name) || inline.includes(`${name.replace(/[^-]+$/, "")}\${`);
for (const name of used) if (!defined.has(name) && !scripted(name)) problems.push(`${name} is used and never set`);

/** What older browsers do not know has to be asked for: with a variable in it, it falls away only after what stood there before. */
const ASKED = { "color-mix(": /color-mix/, "rgb(from": /rgb\(from/, " linear(": /linear\(/ };
postcss.parse(css).walkDecls((decl) => {
  const where = `${decl.prop} of ${(decl.parent as Rule).selector}`;
  const questions: string[] = [];
  for (let around = decl.parent; around; around = around.parent as typeof around) {
    if (around.type === "atrule" && (around as AtRule).name === "supports") questions.push((around as AtRule).params);
  }
  for (const [name, question] of Object.entries(ASKED)) {
    if (` ${decl.value}`.includes(name) && !questions.some((each) => question.test(each))) problems.push(`${where} has ${name.trim()}…) outside of @supports`);
  }
  if (decl.prop === "-webkit-mask" && /\b(?:exclude|intersect|subtract)\b/.test(decl.value)) {
    problems.push(`${where} is not understood with the prefix: write maskImage and maskComposite apart`);
  }
});

if (problems.length) {
  console.error(problems.map((problem) => `- ${problem}`).join("\n"));
  process.exit(1);
}
console.log(`dist: ${files.length} files, fine`);
