import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

export const PREFIX = "mulbit";

/**
 * A collection is a set of tokens that change together, and its modes are what they change with.
 * The first mode is the one every token must have; the others fall back to it.
 */
export const COLLECTIONS = {
  global: ["default"],
  color: ["light", "dark"],
  motion: ["default", "reduced", "spring"],
} as const;
export type Collection = keyof typeof COLLECTIONS;

export interface Token {
  /** `color.fg.neutral` */
  id: string;
  /** `--mulbit-color-fg-neutral` */
  variable: string;
  collection: Collection;
  file: string;
  description?: string;
  /** As written: a value, or `$other.token`. */
  values: Record<string, string>;
  /** With every reference followed to its end. */
  resolved: Record<string, string>;
}

export interface TokenFile {
  id: string;
  name: string;
  description: string;
  collection: Collection;
  tokens: Token[];
}

export const variableOf = (id: string) => `--${PREFIX}-${id.replaceAll(".", "-")}`;
const REFERENCE = /\$([a-z][\w-]*(?:\.[\w-]+)+)/g;

export function readTokens(folder: string): TokenFile[] {
  const files = readdirSync(folder).filter((name) => name.endsWith(".yaml")).sort();
  const all = new Map<string, Token>();
  const out: TokenFile[] = files.map((name) => {
    const document = parse(readFileSync(path.join(folder, name), "utf8"));
    const fail = (message: string): never => {
      throw new Error(`tokens/${name}: ${message}`);
    };
    if (document?.kind !== "Tokens") fail("kind must be Tokens");
    const collection = document.collection as Collection;
    const modes = COLLECTIONS[collection] ?? fail(`unknown collection "${document.collection}"`);
    const tokens = Object.entries(document.tokens as Record<string, Record<string, unknown>>).map(([id, entry]) => {
      if (!/^[a-z][a-z0-9-]*(\.[a-z0-9][a-z0-9_-]*)+$/.test(id)) fail(`"${id}" is not a token id`);
      if (all.has(id)) fail(`"${id}" is defined twice`);
      const { description, ...given } = entry;
      for (const mode of Object.keys(given)) {
        if (!(modes as readonly string[]).includes(mode)) fail(`"${id}" has an unknown mode "${mode}"`);
      }
      if (given[modes[0]] === undefined) fail(`"${id}" has no value for "${modes[0]}"`);
      const token: Token = {
        id,
        variable: variableOf(id),
        collection,
        file: document.metadata.id,
        ...(description ? { description: String(description) } : {}),
        values: Object.fromEntries(Object.entries(given).map(([mode, value]) => [mode, String(value)])),
        resolved: {},
      };
      all.set(id, token);
      return token;
    });
    return { ...document.metadata, collection, tokens };
  });

  const resolve = (value: string, mode: string, from: string[]): string =>
    value.replace(REFERENCE, (_, id: string) => {
      const target = all.get(id);
      if (!target) throw new Error(`"${from[0]}" points to "${id}", which does not exist`);
      if (from.includes(id)) throw new Error(`"${from.join(" → ")} → ${id}" goes in a circle`);
      const next = target.values[mode] ?? target.values[COLLECTIONS[target.collection][0]]!;
      return resolve(next, mode, [...from, id]);
    });
  for (const token of all.values()) {
    for (const mode of COLLECTIONS[token.collection]) {
      const value = token.values[mode] ?? token.values[COLLECTIONS[token.collection][0]]!;
      token.resolved[mode] = resolve(value, mode, [token.id]);
    }
  }
  return out;
}

/** What a token's variable is set to: references stay references, so that changing one changes all that use it. */
const css = (value: string) => value.replace(REFERENCE, (_, id: string) => `var(${variableOf(id)})`);

export function tokensToCss(files: TokenFile[]): string {
  const lines = (collection: Collection, mode: string) =>
    files
      .filter((file) => file.collection === collection)
      .flatMap((file) => file.tokens)
      .filter((token) => token.values[mode] !== undefined)
      .map((token) => `${token.variable}:${css(token.values[mode]!)}`)
      .join(";");
  const theme = `[data-${PREFIX}-theme=`;
  const light = `color-scheme:light;${lines("color", "light")}`;
  const dark = `color-scheme:dark;${lines("color", "dark")}`;
  return [
    `:root{${lines("global", "default")};${lines("motion", "default")}}`,
    // `linear()` is newer than the rest. A browser that does not know it would drop the whole transition.
    `@supports (transition-timing-function:linear(0,1)){:root{${lines("motion", "spring")}}}`,
    `@media (prefers-reduced-motion:reduce){:root{${lines("motion", "reduced")}}}`,
    // A theme can be set on any element, so a part of a page can be dark on a light one.
    `:root,${theme}light]{${light}}`,
    `@media (prefers-color-scheme:dark){:root:where(:not(${theme}light])){${dark}}}`,
    `${theme}dark]{${dark}}`,
  ].join("\n");
}

type Tree = { [key: string]: Tree | string };

/** `vars.color.fg.neutral` → `var(--mulbit-color-fg-neutral)`, with the resolved values as docs. */
export function tokensToModule(files: TokenFile[]): string {
  const camel = (key: string) => key.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
  const out: string[] = ["// Generated by scripts/build.ts from tokens/*.yaml. Do not edit.", "", "export const vars = {"];
  const tree: Tree = {};
  const docs = new Map<string, Token>();
  for (const token of files.flatMap((file) => file.tokens)) {
    const parts = token.id.split(".").map(camel);
    let at = tree;
    for (const part of parts.slice(0, -1)) at = (at[part] ??= {}) as Tree;
    if (typeof at !== "object" || at[parts.at(-1)!] !== undefined) throw new Error(`"${token.id}" is both a token and a group`);
    at[parts.at(-1)!] = `var(${token.variable})`;
    docs.set(parts.join("."), token);
  }
  const name = (key: string) => (/^[a-zA-Z_$][\w$]*$/.test(key) ? key : JSON.stringify(key));
  const write = (node: Tree, path_: string[], indent: string) => {
    for (const [key, entry] of Object.entries(node)) {
      if (typeof entry === "string") {
        const token = docs.get([...path_, key].join("."))!;
        const values = [...new Set(COLLECTIONS[token.collection].map((mode) => token.resolved[mode]!))].filter((v) => v.length < 80);
        const text = [token.description, values.length ? `\`${values.join("` / `")}\`` : ""].filter(Boolean).join(" ");
        if (text) out.push(`${indent}/** ${text} */`);
        out.push(`${indent}${name(key)}: ${JSON.stringify(entry)},`);
      } else {
        out.push(`${indent}${name(key)}: {`);
        write(entry, [...path_, key], `${indent}  `);
        out.push(`${indent}},`);
      }
    }
  };
  write(tree, [], "  ");
  out.push("} as const;", "", "export type Vars = typeof vars;", "");
  return out.join("\n");
}

/** A Tailwind CSS 4 theme that names our variables, so that `bg-bg-neutral-weak` or `rounded-r4` work. */
export function tokensToTailwind(files: TokenFile[]): string {
  const NAMESPACES: Array<[RegExp, (rest: string) => string]> = [
    [/^color\.(?!palette)(.+)$/, (rest) => `--color-${rest}`],
    [/^color\.palette\.(.+)$/, (rest) => `--color-palette-${rest}`],
    [/^radius\.(.+)$/, (rest) => `--radius-${rest}`],
    [/^dimension\.(x\d.*)$/, (rest) => `--spacing-${rest}`],
    [/^font-family\.(.+)$/, (rest) => `--font-${rest}`],
    [/^font-size\.(.+)$/, (rest) => `--text-${rest}`],
    [/^font-weight\.(.+)$/, (rest) => `--font-weight-${rest}`],
    [/^easing\.(.+)$/, (rest) => `--ease-${rest}`],
    [/^shadow\.(.+)$/, (rest) => `--shadow-${rest}`],
  ];
  const lines: string[] = [];
  for (const token of files.flatMap((file) => file.tokens)) {
    for (const [pattern, to] of NAMESPACES) {
      const match = pattern.exec(token.id);
      if (!match) continue;
      const rest = match[1]!.replaceAll(".", "-");
      lines.push(`  ${to(rest)}: var(${token.variable});`);
      if (token.id.startsWith("font-size.")) lines.push(`  --text-${rest}--line-height: var(${variableOf(`line-height.${rest}`)});`);
      break;
    }
  }
  // Tailwind sets the page's font itself, from this one.
  return `/* Generated by scripts/build.ts from tokens/*.yaml. Do not edit. */\n@theme inline {\n  --default-font-family: var(${variableOf("font-family.sans")});\n${lines.join("\n")}\n}\n`;
}
