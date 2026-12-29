import { parentOf } from "../utils/children.ts";

/** Whether an element is so near that it may be seen soon, on the screen or in a box that scrolls. */
export interface Sight {
  readonly target: Element;
  readonly isIntersecting: boolean;
}

/** Chrome before 120 and others look ahead at the edges of the screen only, and not at those of a box. */
const seesIntoBoxes = () => "scrollMargin" in IntersectionObserver.prototype;

const scrolls = (node: Element): boolean => {
  const { overflowX, overflowY } = getComputedStyle(node);
  // What `<body>` says about that is mostly meant for the window.
  if (node === document.body && getComputedStyle(document.documentElement).overflowX === "visible") return false;
  return /auto|scroll/.test(overflowX + overflowY) || (/hidden/.test(overflowX + overflowY) && (node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight));
};
/** Whether it lies in something that cuts it off and does not scroll. No margin reaches beyond the edge of that. */
function isCutOff(box: Element): boolean {
  for (let node: Element | undefined = box; node && node !== document.documentElement; node = parentOf(node)) {
    const { overflowX, overflowY, contain, clipPath, contentVisibility } = getComputedStyle(node);
    if (/clip/.test(overflowX + overflowY) || /paint|strict|content/.test(contain) || (clipPath || "none") !== "none" || (contentVisibility || "visible") !== "visible") return true;
  }
  return false;
}
/** The box an element scrolls in, if the window is not told what comes there. `known` has the answers for others, by what they are in. */
function boxAround(node: Element, known: Map<Element, Element | undefined>): Element | undefined {
  const parent = parentOf(node);
  if (!parent || parent === document.documentElement) return undefined;
  if (!known.has(parent)) known.set(parent, !scrolls(parent) ? boxAround(parent, known) : !seesIntoBoxes() || isCutOff(parent) ? parent : undefined);
  return known.get(parent);
}

interface Place {
  /** Somebody wants to be told. If not, it is there only as the box of another one. */
  asked: boolean;
  /** Near the edges of the window, as soon as that is known. */
  seen: boolean | undefined;
  /** What it scrolls in, if the window does not tell, and whether it is near the edges of that. */
  box: Element | undefined;
  inBox: boolean;
  told: boolean | undefined;
}

/** Tells what is less than so many px from being seen, and when it no longer is. */
export function seeAhead(call: (news: Sight[]) => void, px: number): Pick<IntersectionObserver, "observe" | "unobserve"> {
  const rootMargin = `${px}px`;
  const places = new Map<Element, Place>();
  /** One more observer for each of these boxes, which are observed themselves as well. */
  const boxes = new Map<Element, { observer: IntersectionObserver; inside: Set<Element> }>();
  const isNear = (node: Element): boolean => {
    const { seen, box, inBox } = places.get(node)!;
    return seen || (inBox && isNear(box!));
  };
  const collect = (nodes: Iterable<Element>, news: Sight[]) => {
    for (const target of nodes) {
      const place = places.get(target);
      if (place?.seen === undefined) continue;
      const isIntersecting = isNear(target);
      if (isIntersecting === place.told) continue;
      place.told = isIntersecting;
      news.push({ target, isIntersecting });
      collect(boxes.get(target)?.inside ?? [], news);
    }
    return news;
  };
  const tell = (records: readonly IntersectionObserverEntry[]) => {
    const news = collect(records.map(({ target }) => target), []);
    if (news.length) call(news);
  };
  const add = (node: Element, asked: boolean) => {
    const place = places.get(node);
    if (place) place.asked ||= asked;
    else places.set(node, { asked, seen: undefined, box: undefined, inBox: false, told: undefined });
    fromWindow.observe(node);
  };
  const drop = (node: Element) => {
    if (boxes.has(node) || places.get(node)!.asked) return;
    putInto(node, undefined);
    places.delete(node);
    fromWindow.unobserve(node);
  };
  const putInto = (node: Element, box: Element | undefined) => {
    const place = places.get(node)!;
    const last = place.box;
    if (last === box) return;
    place.box = box;
    place.inBox = false;
    if (last) {
      const { observer, inside } = boxes.get(last)!;
      observer.unobserve(node);
      inside.delete(node);
      if (!inside.size) {
        boxes.delete(last);
        drop(last);
      }
    }
    if (!box) return;
    if (!boxes.has(box)) {
      const observer = new IntersectionObserver(
        (records) => {
          for (const { target, isIntersecting } of records) {
            const place = places.get(target);
            if (place?.box === box) place.inBox = isIntersecting;
          }
          tell(records);
        },
        { root: box, rootMargin },
      );
      boxes.set(box, { observer, inside: new Set() });
      add(box, false);
    }
    const { observer, inside } = boxes.get(box)!;
    inside.add(node);
    observer.observe(node);
  };
  const fromWindow = new IntersectionObserver(
    (records) => {
      const known = new Map<Element, Element | undefined>();
      for (const { target, isIntersecting } of records) {
        const place = places.get(target);
        if (!place) continue;
        place.seen = isIntersecting;
        if (!isIntersecting) putInto(target, boxAround(target, known));
      }
      tell(records);
    },
    { rootMargin, scrollMargin: rootMargin } as IntersectionObserverInit,
  );
  return {
    observe: (node) => add(node, true),
    unobserve(node) {
      const place = places.get(node);
      if (!place) return;
      place.asked = false;
      place.told = undefined;
      fromWindow.unobserve(node);
      drop(node);
      // The box of others is observed on.
      if (places.has(node)) fromWindow.observe(node);
    },
  };
}
