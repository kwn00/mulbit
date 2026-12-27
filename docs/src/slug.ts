/**
 * The id of a heading. Only ASCII letters, digits and hyphens survive in every place a link is copied to,
 * so a Korean heading gets the English words in it, or else a number.
 */
export function slugify(text: string, seen: Set<string>): string {
  const words = text.toLowerCase().match(/[a-z0-9]+/g);
  const base = words && words.join("").length > 1 ? words.join("-") : "s";
  let id = base === "s" ? "s-1" : base;
  for (let n = 2; seen.has(id); n++) id = `${base}-${n}`;
  seen.add(id);
  return id;
}
