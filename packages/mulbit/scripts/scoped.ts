/**
 * Makes `@mulbit/react` of `mulbit`: node scripts/scoped.ts <mulbit-1.2.3.tgz> <folder>
 *
 * Both are the same package. It starts from the packed file, so that the code is the same byte for byte. Only the
 * name in `package.json` and in the docs is another one, as those tell the reader what to install and to import.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const FROM = "mulbit";
const TO = "@mulbit/react";
const [file, out] = process.argv.slice(2);
if (!file || !out) throw new Error("Usage: node scripts/scoped.ts <mulbit-1.2.3.tgz> <folder>");

/** The name of the package, and not that of the skill, the repository or a class. */
export const rename = (text: string): string =>
  text
    .replaceAll(`node_modules/${FROM}/`, `node_modules/${TO}/`)
    .replaceAll(`npm install ${FROM}`, `npm install ${TO}`)
    // `import "mulbit/styles.css"`, and in the text `mulbit/vars` or `mulbit`.
    .replace(/(["'`])mulbit(?=\/|\1)/g, `$1${TO}`)
    // What follows a word in Korean depends on how it ends.
    .replace(/`@mulbit\/react`(이라는|이|을|은|과)(?![가-힣])/g, (_, after: string) => `\`${TO}\`${{ 이라는: "라는", 이: "가", 을: "를", 은: "는", 과: "와" }[after]}`);

const work = mkdtempSync(path.join(tmpdir(), "mulbit-"));
try {
  execFileSync("tar", ["xzf", path.resolve(file), "-C", work]);
  const root = path.join(work, "package");
  for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
    if (!name.endsWith(".md") || name === "CHANGELOG.md") continue;
    const text = readFileSync(path.join(root, name), "utf8");
    writeFileSync(path.join(root, name), rename(text));
  }
  const readme = path.join(root, "README.md");
  const [title, ...rest] = readFileSync(readme, "utf8").split("\n");
  writeFileSync(readme, [title, "", `> [\`${FROM}\`](https://www.npmjs.com/package/${FROM})과 이름만 다른 같은 패키지입니다. 둘 중 하나만 설치하세요.`, ...rest].join("\n"));
  const manifest = path.join(root, "package.json");
  const json = JSON.parse(readFileSync(manifest, "utf8")) as { name: string };
  if (json.name !== FROM) throw new Error(`${file} is ${json.name} and not ${FROM}`);
  writeFileSync(manifest, `${JSON.stringify({ ...json, name: TO }, null, 2)}\n`);
  mkdirSync(out, { recursive: true });
  // It is built already, and nothing of what builds it is in there.
  const made = execFileSync("npm", ["pack", root, "--ignore-scripts", "--silent", "--pack-destination", path.resolve(out)], { encoding: "utf8" });
  console.log(path.join(out, made.trim()));
} finally {
  rmSync(work, { recursive: true, force: true });
}
