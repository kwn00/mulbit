/** Something that has a script of its own. */
export interface Later<Part> {
  /**
   * Calls `begin` as soon as the script is there: at once, or when it has been loaded. Then it is told that it is
   * `late`, and what it is for has been seen without it. Returns a function that ends what `begin` returns, or the
   * waiting for it.
   */
  (begin: (part: Part, late: boolean) => () => void): () => void;
  /** Fetches the script. It is called by itself, but may be called ahead of time. */
  load(): Promise<void>;
}

/** Shares a script that is loaded when somebody first asks for it. */
export function later<Part>(fetch: () => Promise<Part>): Later<Part> {
  let part: Part | undefined;
  let loading: Promise<void> | undefined;
  /** If it cannot be loaded they wait on, for the next one that asks. */
  const waiting = new Set<() => void>();
  const load = () =>
    (loading ??= fetch().then(
      (loaded) => {
        part = loaded;
        // Each on its own, so that one that fails does not hold up the others.
        waiting.forEach((start) => queueMicrotask(start));
        waiting.clear();
      },
      // Nothing is broken without it: glass is then as it is on the server.
      () => void (loading = undefined),
    ));
  const ask: Later<Part> = (begin) => {
    if (part) return begin(part, false);
    let end: (() => void) | undefined;
    let over = false;
    const start = () => {
      if (!over) end = begin(part!, true);
    };
    waiting.add(start);
    void load();
    return () => {
      over = true;
      waiting.delete(start);
      end?.();
    };
  };
  ask.load = load;
  return ask;
}

/** What takes the place of a lens in WebKit (`own.ts`). Nobody else ever loads it. */
export const withOwnLens = /* @__PURE__ */ later(() => import("./own.ts"));

/**
 * What glass does besides being there (`life.ts`). What it looks like is in the first script of a page, so it is
 * the same before and after.
 */
export const withLife = /* @__PURE__ */ later(() => import("./life.ts"));
