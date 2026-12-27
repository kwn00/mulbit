import { usePackageManager } from "../settings.ts";
import { CopyButton } from "./copy.tsx";

const MANAGERS = { npm: "npm install", pnpm: "pnpm add", yarn: "yarn add", bun: "bun add" } as const;
export function Install({ packages = "mulbit" }: { packages?: string }) {
  const [manager, setManager] = usePackageManager();
  const line = `${MANAGERS[manager]} ${packages}`;
  return (
    <div className="code install">
      <div role="radiogroup" aria-label="패키지 매니저">
        {(Object.keys(MANAGERS) as Array<keyof typeof MANAGERS>).map((each) => (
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
