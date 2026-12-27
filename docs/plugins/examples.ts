import { readFileSync } from "node:fs";
import { createHighlighter, type Highlighter } from "shiki";
import type { Plugin } from "vite";

const themes = { light: "github-light-default", dark: "github-dark-default" } as const;
let highlighter: Promise<Highlighter> | undefined;

/** `import code from "./switch.tsx?code"` gives the text of the file and the same text with colours. */
export function exampleCode(): Plugin {
  return {
    name: "example-code",
    enforce: "pre",
    async load(id) {
      if (!id.endsWith("?code")) return null;
      const file = id.slice(0, -5);
      this.addWatchFile(file);
      const text = readFileSync(file, "utf8").trim();
      highlighter ??= createHighlighter({ themes: Object.values(themes), langs: ["tsx"] });
      const html = (await highlighter).codeToHtml(text, { lang: "tsx", themes, defaultColor: false });
      return `export default ${JSON.stringify({ text, html })}`;
    },
  };
}
