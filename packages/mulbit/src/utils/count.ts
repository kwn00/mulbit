let segmenter: Intl.Segmenter | undefined;

/** Characters as a reader counts them: "👨‍👩‍👧" is one, and so is "각" however it is composed. */
export function countCharacters(text: string): number {
  if (!text) return 0;
  if (typeof Intl === "undefined" || !("Segmenter" in Intl)) return Array.from(text).length;
  segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
  let count = 0;
  for (const _ of segmenter.segment(text)) count++;
  return count;
}
