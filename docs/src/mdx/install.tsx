import { usePackageManager } from "../settings.ts";
import { CopyButton } from "./copy.tsx";

type Manager = "npm" | "pnpm" | "yarn" | "bun";
const INSTALL: Record<Manager, string> = { npm: "npm install", pnpm: "pnpm add", yarn: "yarn add", bun: "bun add" };
const RUN: Record<Manager, string> = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" };

/** One line for the terminal, in the words of the package manager that the reader has chosen. */
function Line({ words, rest }: { words: Record<Manager, string>; rest: string }) {
  const [manager, setManager] = usePackageManager();
  const line = `${words[manager]} ${rest}`;
  return (
    <div className="code install">
      <div role="radiogroup" aria-label="패키지 매니저">
        {(Object.keys(words) as Manager[]).map((each) => (
          <button key={each} type="button" role="radio" aria-checked={each === manager} onClick={() => setManager(each)}>
            {each}
          </button>
        ))}
      </div>
      <pre>
        <code>{line}</code>
      </pre>
      <CopyButton text={() => line} />
    </div>
  );
}

export const Install = ({ packages = "@mulbit/react" }: { packages?: string }) => <Line words={INSTALL} rest={packages} />;
/** Runs a package without installing it. */
export const Run = ({ line }: { line: string }) => <Line words={RUN} rest={line} />;
