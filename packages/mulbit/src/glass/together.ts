/**
 * One observer for all panes. Each says what it has to change after it has looked, and nothing is changed before
 * all of them have: looking and changing by turns would work out the styles of the page anew for each pane.
 */

/** Looks at an element, and returns how to change it, if it has to be. */
export type Look<News> = (news: News) => (() => void) | void;

export function changeAfter(changes: ReadonlyArray<(() => void) | void>): void {
  for (const change of changes) change?.();
}

interface Watcher<News> {
  observe(node: Element, look: Look<News>): () => void;
}

/** Shares what `create` makes, which is not before something is observed. */
export function together<News extends { readonly target: Element }>(
  create: (call: (news: News[]) => void) => { observe(node: Element): void; unobserve(node: Element): void },
): Watcher<News> {
  const looks = new Map<Element, Set<Look<News>>>();
  let observer: ReturnType<typeof create> | undefined;
  return {
    observe(node, look) {
      observer ??= create((news) => {
        // Only the last news of each element counts.
        const latest = new Map(news.map((each) => [each.target, each]));
        changeAfter([...latest].flatMap(([target, each]) => [...(looks.get(target) ?? [])].map((one) => one(each))));
      });
      const others = looks.get(node);
      if (others) {
        others.add(look);
        // Asked for again, it tells the newcomer too.
        observer.unobserve(node);
      } else looks.set(node, new Set([look]));
      observer.observe(node);
      return () => {
        const left = looks.get(node);
        if (!left?.delete(look) || left.size) return;
        looks.delete(node);
        observer?.unobserve(node);
      };
    },
  };
}

export const sizes = together<ResizeObserverEntry>((call) => {
  const observer = new ResizeObserver(call);
  return { observe: (node) => observer.observe(node, { box: "border-box" }), unobserve: (node) => observer.unobserve(node) };
});

/** Tells what is less than this many px from being seen, on the screen or in a box that scrolls. */
export const seeAhead = (call: IntersectionObserverCallback, px: number): IntersectionObserver =>
  new IntersectionObserver(call, { rootMargin: `${px}px`, scrollMargin: `${px}px` } as IntersectionObserverInit);
/** Chrome before 120 and others knew only of the edges of the screen. In a box they tell of a pane once it can be seen. */
export const seesIntoBoxes = (): boolean => "scrollMargin" in IntersectionObserver.prototype;

/** What is less than this many px from the screen. */
const NEAR = 160;
export const sights = together<IntersectionObserverEntry>((call) => seeAhead(call, NEAR));

/** The same for once, right now: less than `most` px from the screen. What cuts the element off on the way does not count. */
export function isNear(node: Element, most = NEAR): boolean {
  const { left, top, right, bottom } = node.getBoundingClientRect();
  return right >= -most && bottom >= -most && left <= innerWidth + most && top <= innerHeight + most;
}
