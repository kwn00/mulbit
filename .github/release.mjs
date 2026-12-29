// What the release workflow does before somebody is asked to approve.
//   plan          says whether the version in the repo still has to go to npm
//   pack FOLDER   puts the package there, and what the changelog says about this version
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const home = fileURLToPath(new URL("../packages/mulbit", import.meta.url));
const read = (name) => readFileSync(join(home, name), "utf8");
const { name, version } = JSON.parse(read("package.json"));
const notes = () => read("CHANGELOG.md").split(/^(?=## )/m).find((part) => part.startsWith(`## ${version}\n`))?.split("\n").slice(1).join("\n").trim();

/** Without a reviewer the job that publishes would not wait for anybody: GitHub makes an environment that is not there, with no rules. */
async function isGuarded() {
  const { GITHUB_API_URL = "https://api.github.com", GITHUB_REPOSITORY, GH_TOKEN } = process.env;
  const answer = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/environments/npm`, { headers: { authorization: `Bearer ${GH_TOKEN}` } });
  if (answer.status === 404) return false;
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status} when asked for the environment npm`);
  return (await answer.json()).protection_rules.some(({ type }) => type === "required_reviewers");
}

const [task, folder] = process.argv.slice(2);
if (task === "pack") {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "notes.md"), `${notes()}\n`);
  execFileSync("pnpm", ["pack", "--pack-destination", resolve(folder)], { cwd: home, stdio: "inherit" });
  const packed = execFileSync("tar", ["-tzf", join(folder, `mulbit-react-${version}.tgz`)], { encoding: "utf8" }).split("\n");
  // What git does not hold is easily forgotten.
  for (const file of ["dist/index.js", "css/styles.min.css", "llms/index.md", "skills/mulbit/SKILL.md"]) {
    if (!packed.includes(`package/${file}`)) throw new Error(`${file} is not in the package`);
  }
} else {
  const answer = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2f")}`);
  if (!answer.ok) throw new Error(`npm answered ${answer.status} when asked for ${name}`);
  const publish = !(version in (await answer.json()).versions);
  const guarded = await isGuarded();
  console.error(`${name}@${version} ${publish ? "is not on npm yet" : "is on npm already"}. ${guarded ? "Somebody has to approve a release." : "Nobody is asked to approve a release."}`);
  if (publish && !guarded) throw new Error("Add a required reviewer to the environment npm first (Settings, Environments)");
  if (publish && !notes()) throw new Error(`packages/mulbit/CHANGELOG.md says nothing about ${version}`);
  console.log(`version=${version}\npublish=${publish}`);
}
