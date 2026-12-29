"use client";

import { type RefCallback, useCallback } from "react";
import { attachDropLens, type Axis, type DropBody, LIFTED, paintDrop } from "./drop-body.ts";
import { attachGrip, layoutOf, whenAgreed } from "./grip.ts";
import { createDrop, type DropFrame } from "./liquid-drop.ts";
import { useAttached } from "./refs.ts";

const CHOICE = ["data-checked", "data-active", "aria-current", "aria-selected"];
/** On a row that is drawn in to one of its items. */
const DRAWN_IN = "data-small";
/** How much smaller the row is seen in the lens, on each side, when it is drawn anew in there. */
const SUNK = [3.4, 2.8] as const;

/** On the lens that lies over the row (`heldLens` in the recipe). It is written in the markup, as the row is ready before what comes after it. */
export const LENS = "data-drop-lens";
/** On the element around a row and its lens, when the lens is not in the row itself. */
export const ROOM = "data-drop-room";
/** On the element that draws the row anew in the lens (`sunkenTrack` in the recipe). */
export const TRACK = "data-drop-track";

export interface TravellingMarkOptions {
  /** Finds the chosen one, or the part of it that the mark lies on. */
  chosen: string;
  /** Finds all of them. The mark can then be picked up and put down on another one, which is clicked. */
  items?: string | undefined;
  /** The way they follow on each other. In a column only the chosen one can be picked up: a finger on any other scrolls. @default "x" */
  axis?: Axis | undefined;
  /** Scrolls the container sideways to keep the chosen one in view. */
  reveal?: boolean | undefined;
  /**
   * Whether there is no row to be seen under the way of the mark. It is where it belongs at once then. Asked when another
   * one is chosen, and when `data-small` comes or goes. It has to stay the same function.
   */
  gone?: ((container: HTMLElement) => boolean) | undefined;
}

interface Place {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Where a part lies, from the padding edge of the container. The container may be scaled just now, so no bounding boxes. */
function placeOf(part: HTMLElement, container: HTMLElement): Place {
  let x = 0;
  let y = 0;
  for (let node: HTMLElement | null = part; node && node !== container; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y, width: part.offsetWidth, height: part.offsetHeight };
}

/**
 * Keeps the place of the chosen one of a row on the container, as `--mulbit-mark-x`, `-y`, `-width` and
 * `-height`, for a mark that travels between them (`travellingDrop` and `heldLens` in the recipe). How it
 * travels comes from `paintDrop`: it lifts into a lens on the way and settles where it arrives.
 *
 * `data-mark` on the container says what the mark does: `still`, or the side it is moving to, `left` or
 * `right`, `up` or `down`. It travels when another one is chosen and never when only the layout changed.
 * `data-held` is there while the mark is held down, and `data-under` is on the item that is under the lens.
 */
export function useTravellingMark({ chosen, items, axis = "x", reveal = false, gone }: TravellingMarkOptions): RefCallback<HTMLElement> {
  const attach = useCallback(
    (container: HTMLElement) => {
      if (typeof ResizeObserver === "undefined") return;
      const host = container.closest<HTMLElement>(`[${ROOM}]`) ?? container;
      const lens = host.querySelector<HTMLElement>(`[${LENS}]`);
      const column = axis === "y";
      const length = column ? "height" : "width";
      const body: DropBody = { axis, host, rest: [0, 0], lens: [0, 0] };
      const set = (name: string, value: number) => host.style.setProperty(`--mulbit-mark-${name}`, `${value}px`);
      let at: Place | undefined;
      let measured: HTMLElement | null = null;
      /** The items one can choose and their middles along the way, as they were when the mark was last taken up. */
      let row: Array<readonly [item: HTMLElement, middle: number]> = [];

      /**
       * Whether there is more of the row than room. By the items and not by `scrollWidth`: the mark reaches out over
       * the last one while it is lifted, and that is no more to scroll to.
       */
      const scrolls = () => {
        if (container.scrollWidth <= container.clientWidth + 1 || getComputedStyle(container).overflowX === "visible") return false;
        const places = Array.from(items ? container.querySelectorAll<HTMLElement>(items) : [], (item) => placeOf(item, container));
        if (!places.length) return true;
        return Math.max(...places.map(({ x, width }) => x + width)) - Math.min(...places.map(({ x }) => x)) > container.clientWidth + 1;
      };
      const middle = (place: Place) => place[axis] + place[length] / 2;
      const all = () =>
        items
          ? Array.from(container.querySelectorAll<HTMLElement>(items)).filter(
              // Nor one in a group that is folded away.
              (item) => !item.matches(":disabled,[data-disabled],[aria-disabled=true]") && (!column || item.offsetWidth > 0),
            )
          : [];
      const under = (item?: HTMLElement) => {
        for (const [each] of row) if (each.hasAttribute("data-under") !== (each === item)) each.toggleAttribute("data-under", each === item);
      };
      const look = () => {
        // One that has been disabled is no longer in it, and would keep the look for good.
        under();
        row = all().map((item) => [item, middle(placeOf(item, container))]);
        // The lens may be larger, or not there at all because the reader wants no glass.
        body.lens = lens ? [lens.offsetWidth, lens.offsetHeight] : [0, 0];
        // A row that has turned into glass has none any more.
        const track = container.querySelector<HTMLElement>(`:scope > [${TRACK}]`);
        body.track = track ? { width: track.offsetWidth, height: track.offsetHeight, sunk: SUNK } : undefined;
        if (host !== container) set("scroll", container.scrollLeft);
      };
      const isChosen = (item: HTMLElement) => item.matches(chosen) || item.contains(measured);
      const nearest = (x: number) => {
        let best: HTMLElement | undefined;
        let least = Infinity;
        for (const [item, place] of row) if (Math.abs(place - x) < least) [best, least] = [item, Math.abs(place - x)];
        return best;
      };
      /** A row that scrolls cuts off what is beyond its ends, but not the lens above it: that stops there. */
      const inSight = (frame: DropFrame): DropFrame => {
        if (host === container || !scrolls()) return frame;
        const half = Math.min(body.rest[0], container.clientWidth) / 2;
        const from = container.scrollLeft + half;
        const x = Math.min(Math.max(frame.x, from), from + container.clientWidth - half * 2);
        return x === frame.x ? frame : { ...frame, x, offset: frame.offset + x - frame.x };
      };
      const drop = createDrop({
        stretch: 0.2,
        pace: 260,
        paint(given) {
          const frame = given && inSight(given);
          paintDrop(body, frame);
          under(frame ? nearest(frame.x) : undefined);
          if (!frame && container.hasAttribute("data-mark")) container.setAttribute("data-mark", "still");
        },
      });
      /** What the lens passes over. */
      const underLens = () => {
        const track = container.querySelector<HTMLElement>(`:scope > [${TRACK}]`);
        const labels = Array.from(container.querySelectorAll<HTMLElement>(items ?? chosen), (node) => ({ node }));
        return track ? [{ node: track }, ...labels] : labels;
      };
      const [ready, unlens] = lens ? attachDropLens(body, lens, "wide", underLens) : [() => {}, () => {}];

      /** How wide the row was when it was measured last, and whether all of the chosen one could be seen then. */
      let room = 0;
      let seen = true;
      const isSeen = ({ x, width }: Place) => x >= container.scrollLeft - 1 && x + width <= container.scrollLeft + container.clientWidth + 1;
      const show = ({ x, width }: Place, smooth: boolean) =>
        container.scrollTo({
          left: x - (container.clientWidth - width) / 2,
          behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
        });

      const measure = (travel: boolean) => {
        const target = container.querySelector<HTMLElement>(chosen);
        // It may be a part of an item, and grow when the item does not.
        if (target !== measured && target) sizes.observe(target);
        measured = target;
        if (!target?.offsetWidth) {
          at = undefined;
          drop.stop();
          container.removeAttribute("data-mark");
          return;
        }
        const place = placeOf(target, container);
        const hidden = !!gone?.(container);
        const glide = travel && !hidden && at !== undefined && at[axis] !== place[axis];
        if (!container.hasAttribute("data-mark")) container.setAttribute("data-mark", "still");
        for (const name of ["x", "y", "width", "height"] as const) set(name, place[name]);
        body.rest = [place.width, place.height];
        if (glide) {
          container.setAttribute("data-mark", place[axis] < at![axis] ? (column ? "up" : "left") : column ? "down" : "right");
          ready();
          if (!drop.held) look();
          drop.place(middle(place), true, at![length] / place[length]);
        } else {
          // It may be on its way as the row goes.
          if (hidden) drop.stop();
          drop.place(middle(place), false);
        }
        // Also when the row has become too narrow for it, but not when the reader has scrolled away from it.
        if (reveal && (travel || at === undefined || (seen && container.clientWidth !== room && !isSeen(place)))) show(place, travel);
        at = place;
        room = container.clientWidth;
        seen = isSeen(place);
      };

      const sizes = new ResizeObserver(() => measure(false));
      const watch = () => {
        sizes.observe(container);
        // Not the mark and the lens, whose size comes from here.
        for (const child of container.children) if (!child.hasAttribute("aria-hidden")) sizes.observe(child);
      };
      const choices = new MutationObserver((records) => {
        if (records.some((record) => record.type === "childList")) watch();
        measure(records.some((record) => record.type === "attributes" && CHOICE.includes(record.attributeName!)));
      });
      choices.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: [...CHOICE, DRAWN_IN] });
      // A page that turns round moves the chosen one without changing a size.
      choices.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
      watch();
      measure(false);

      const scrolled = () => {
        if (host.hasAttribute(LIFTED)) set("scroll", container.scrollLeft);
        if (at) seen = isSeen(at);
      };
      if (host !== container) container.addEventListener("scroll", scrolled, { passive: true });
      // Whoever goes through the row with the keyboard has to see where they are.
      const focused = (event: FocusEvent) => {
        const item = items && (event.target as Element).closest<HTMLElement>(items);
        if (item && scrolls() && item.matches(":focus-visible") && !isSeen(placeOf(item, container))) show(placeOf(item, container), true);
      };
      if (reveal) container.addEventListener("focusin", focused);

      /** How far the finger is from the middle of the mark, where the container starts on the screen, and how large its px are there. */
      let shift = 0;
      let start = 0;
      let unit = 1;
      const along = column ? "clientY" : "clientX";
      const placeIn = (event: PointerEvent) => (event[along] - start) / unit + (column ? container.scrollTop : 0);
      let landing: HTMLElement | undefined;
      let waiting: (() => void) | undefined;
      const settle = () => {
        waiting?.();
        waiting = undefined;
        drop.letGo();
      };
      const ungrip = items
        ? attachGrip(container, {
            down(event) {
              const target = (event.target as Element).closest<HTMLElement>(items);
              // A row that scrolls has to be able to. There a press only chooses.
              if (!target) return false;
              // A mouse that pulls there would drag the link along, with its address on the pointer.
              const idle = event.pointerType === "mouse" && !column ? "press" : false;
              if (column ? !isChosen(target) : scrolls()) return idle;
              settle();
              look();
              if (!row.some(([item]) => item === target)) return false;
              const place = layoutOf(container);
              unit = place.unit;
              start = (column ? place.top : place.left) + (column ? container.clientTop : container.clientLeft) * unit;
              shift = 0;
              if (isChosen(target)) {
                container.setAttribute("data-held", "");
                if (!at) return "press";
                shift = placeIn(event) - middle(at);
                drop.hold();
              }
              return at !== undefined || idle;
            },
            drag(event) {
              // The row has been drawn in meanwhile.
              if (gone?.(container)) return void (landing = undefined);
              if (!drop.held) {
                container.setAttribute("data-held", "");
                drop.hold();
              }
              // In a column that scrolls it stays with what can be seen.
              const seenFrom = column ? container.scrollTop : -Infinity;
              const seenTo = column ? seenFrom + container.clientHeight : Infinity;
              const inSight = row.map(([, x]) => x).filter((x) => x >= seenFrom && x <= seenTo);
              const ends = inSight.length ? inSight : [drop.home];
              const x = placeIn(event) - shift;
              const seen = Math.min(Math.max(...ends), Math.max(Math.min(...ends), x));
              drop.follow(seen);
              drop.push(x - seen);
              landing = nearest(seen);
            },
            up(dragged, kept) {
              container.removeAttribute("data-held");
              const wish = dragged && kept ? landing : undefined;
              landing = undefined;
              if (wish && !isChosen(wish)) {
                drop.follow(row.find(([item]) => item === wish)![1]);
                drop.push(0);
                wish.click();
              }
              // Whoever listens may leave it where it is, or take a moment, as a router does.
              waiting = whenAgreed(() => !wish || isChosen(wish), () => {
                // The press gave the focus to the one it began on. The arrow keys go on from where the mark is. Not
                // sooner: a tab is chosen by the focus too, and whoever listens would hear of it twice.
                if (wish && isChosen(wish) && container.contains(container.ownerDocument.activeElement)) {
                  wish.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
                }
                settle();
              });
            },
          }, along)
        : undefined;

      return () => {
        ungrip?.();
        waiting?.();
        unlens();
        sizes.disconnect();
        choices.disconnect();
        container.removeEventListener("scroll", scrolled);
        container.removeEventListener("focusin", focused);
        container.removeAttribute("data-held");
        drop.stop();
        container.removeAttribute("data-mark");
      };
    },
    [chosen, items, axis, reveal, gone],
  );
  return useAttached(attach);
}
