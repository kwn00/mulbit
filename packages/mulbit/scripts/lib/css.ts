import { conditions } from "../../src/recipe/conditions.ts";
import type { StyleObject, StyleValue } from "../../src/recipe/define.ts";

const UNITLESS = new Set([
  "animationIterationCount", "aspectRatio", "flex", "flexGrow", "flexShrink", "fontWeight", "gridArea", "gridColumn",
  "gridColumnEnd", "gridColumnStart", "gridRow", "gridRowEnd", "gridRowStart", "lineClamp", "WebkitLineClamp",
  "lineHeight", "opacity", "order", "orphans", "scale", "tabSize", "widows", "zIndex", "zoom", "strokeDashoffset",
  "strokeOpacity", "fillOpacity",
]);

const property = (key: string) =>
  key.startsWith("--") ? key : key.replace(/^ms(?=[A-Z])/, "-ms").replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const value = (key: string, raw: StyleValue) =>
  typeof raw === "number" && raw !== 0 && !key.startsWith("--") && !UNITLESS.has(key) ? `${raw}px` : String(raw);

interface Rule {
  /** At-rules around it, from the outside in. */
  around: string[];
  selector: string;
  lines: string[];
}

function resolve(parent: string, nested: string): string {
  // `&` stands for the element. A list inside a list has to be multiplied out.
  return split(nested)
    .flatMap((part) => split(parent).map((from) => (part.includes("&") ? part.replaceAll("&", from) : `${from} ${part}`)))
    .join(",");
}

/**
 * `.mulbit-glass &` is said of what lies on glass. Where the pane is a layer of its own, what lies on it is beside it
 * and not in it, and wears `mulbit-on-glass`.
 */
const onGlass = (selector: string) => selector.replaceAll(".mulbit-glass &", ":is(.mulbit-glass,.mulbit-on-glass) &");

/** Splits at the commas that are not inside brackets. */
function split(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && depth === 0) {
      parts.push(list.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(list.slice(start).trim());
  return parts;
}

function walk(style: StyleObject, selector: string, around: string[], out: Rule[]): void {
  const lines: string[] = [];
  const nested: Array<() => void> = [];
  for (const [key, entry] of Object.entries(style)) {
    if (entry === undefined) continue;
    if (typeof entry !== "object") {
      // An empty custom property is a value of its own, so it is written with nothing after the colon.
      lines.push(`${property(key)}:${key.startsWith("--") && entry === "" ? " " : value(key, entry)}`);
      continue;
    }
    const steps: readonly string[] = key.startsWith("_") ? (conditions as Record<string, readonly string[]>)[key]! : [key];
    if (!steps) throw new Error(`Unknown condition "${key}" at ${selector}`);
    if (!/^[_@]|&/.test(key)) throw new Error(`"${key}" at ${selector}: a nested key is a condition, an at-rule or a selector with & in it`);
    nested.push(() => {
      let to = selector;
      const at = [...around];
      for (const step of steps) {
        if (step.startsWith("@")) at.push(step);
        else to = resolve(to, onGlass(step));
      }
      walk(entry, to, at, out);
    });
  }
  // What an element is comes before what its states are, whatever order the recipe has them in.
  if (lines.length) out.push({ around, selector, lines });
  for (const step of nested) step();
}

export function serialize(style: StyleObject, selector: string): string {
  const rules: Rule[] = [];
  walk(style, selector, [], rules);
  return rules
    .map(({ around, selector: to, lines }) => {
      const body = `${to}{${lines.join(";")}}`;
      return around.reduceRight((inner, at) => `${at}{${inner}}`, body);
    })
    .join("\n");
}

export function serializeKeyframes(name: string, frames: Record<string, StyleObject>): string {
  const body = Object.entries(frames)
    .map(([at, style]) => {
      const lines = Object.entries(style).map(([key, entry]) => `${property(key)}:${value(key, entry as StyleValue)}`);
      return `${at}{${lines.join(";")}}`;
    })
    .join("");
  return `@keyframes ${name}{${body}}`;
}
