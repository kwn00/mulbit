/** A page, or the pages left out before (`start-ellipsis`) or after (`end-ellipsis`) the ones around the current. */
export type PaginationItem = number | "start-ellipsis" | "end-ellipsis";

const run = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, at) => from + at);
/** A whole number, and not below `least`. */
export const whole = (value: number, least: number) => (Number.isFinite(value) ? Math.max(least, Math.floor(value)) : least);

/**
 * What a row of page numbers shows: the first, the last, and `siblings` pages on either side of the
 * current one. It has the same number of places on every page, so nothing moves under the pointer, and an
 * ellipsis never stands for a single page.
 */
export function getPaginationItems(page: number, count: number, siblings = 1): PaginationItem[] {
  const last = whole(count, 0);
  const beside = whole(siblings, 0);
  const current = Math.min(whole(page, 1), Math.max(1, last));
  // The current, its siblings, the first and the last, and the two places between those.
  const places = beside * 2 + 5;
  if (last <= places) return run(1, last);
  const block = places - 2;
  if (current <= block - beside) return [...run(1, block), "end-ellipsis", last];
  if (current > last - block + beside) return [1, "start-ellipsis", ...run(last - block + 1, last)];
  return [1, "start-ellipsis", ...run(current - beside, current + beside), "end-ellipsis", last];
}
