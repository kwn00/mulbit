"use client";

import { type RefCallback, useCallback, useRef } from "react";
import { attachDropLens, type DropBody, LIFTED, paintDrop } from "./drop-body.ts";
import { attachGrip, layoutOf, whenAgreed } from "./grip.ts";
import { createDrop } from "./liquid-drop.ts";

const CHOICE = ["data-checked", "data-active", "aria-current", "aria-selected"];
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
  /** Scrolls the container sideways to keep the chosen one in view. */
  reveal?: boolean | undefined;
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
 * `right`. It travels when another one is chosen and never when only the layout changed.
 * `data-held` is there while the mark is held down, and `data-under` is on the item that is under the lens.
 */
export function useTravellingMark({ chosen, items, reveal = false }: TravellingMarkOptions): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  return useCallback(
    (container: HTMLElement | null) => {
      off.current?.();
      off.current = undefined;
      if (!container || typeof ResizeObserver === "undefined") return;
      const host = container.closest<HTMLElement>(`[${ROOM}]`) ?? container;
      const lens = host.querySelector<HTMLElement>(`[${LENS}]`);
      const body: DropBody = { host, rest: [0, 0], lens: [0, 0] };
      const set = (name: string, value: number) => host.style.setProperty(`--mulbit-mark-${name}`, `${value}px`);
      let at: Place | undefined;
      let measured: HTMLElement | null = null;
      /** The items one can choose and their middles, as they were when the mark was last taken up. */
      let row: Array<readonly [item: HTMLElement, x: number]> = [];

      const middle = ({ x, width }: Place) => x + width / 2;
      const all = () =>
        items
          ? Array.from(container.querySelectorAll<HTMLElement>(items)).filter(
              (item) => !item.matches(":disabled,[data-disabled],[aria-disabled=true]"),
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
      const drop = createDrop({
        stretch: 0.2,
        pace: 260,
        paint(frame) {
          paintDrop(body, frame);
          under(frame ? nearest(frame.x) : undefined);
          if (!frame && container.hasAttribute("data-mark")) container.setAttribute("data-mark", "still");
        },
      });
      const [ready, unlens] = lens ? attachDropLens(host, lens, "wide") : [() => {}, () => {}];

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
        const glide = travel && at !== undefined && at.x !== place.x;
        if (!container.hasAttribute("data-mark")) container.setAttribute("data-mark", "still");
        for (const name of ["x", "y", "width", "height"] as const) set(name, place[name]);
        body.rest = [place.width, place.height];
        if (glide) {
          container.setAttribute("data-mark", place.x < at!.x ? "left" : "right");
          ready();
          if (!drop.held) look();
          drop.place(middle(place), true, at!.width / place.width);
        } else drop.place(middle(place), false);
        if (reveal && (travel || at === undefined)) {
          container.scrollTo({
            left: place.x - (container.clientWidth - place.width) / 2,
            behavior: travel && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
          });
        }
        at = place;
      };

      const sizes = new ResizeObserver(() => measure(false));
      const watch = () => {
        sizes.observe(container);
        // Not the mark and the lens, whose size comes from here.
        for (const child of container.children) if (!child.hasAttribute("aria-hidden")) sizes.observe(child);
      };
      const choices = new MutationObserver((records) => {
        if (records.some((record) => record.type === "childList")) watch();
        measure(records.some((record) => record.type === "attributes" && record.attributeName !== "dir"));
      });
      choices.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: CHOICE });
      // A page that turns round moves the chosen one without changing a size.
      choices.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
      watch();
      measure(false);

      const scrolled = () => host.hasAttribute(LIFTED) && set("scroll", container.scrollLeft);
      if (host !== container) container.addEventListener("scroll", scrolled, { passive: true });

      // The lens reaches out over the last one. That is no more to scroll to.
      const scrolls = () => container.scrollWidth > container.clientWidth + 1 && getComputedStyle(container).overflowX !== "visible";
      /** How far the finger is from the middle of the mark, where the container starts on the screen, and how large its px are there. */
      let shift = 0;
      let left = 0;
      let unit = 1;
      const xOf = (event: PointerEvent) => (event.clientX - left) / unit;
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
              if (!target || scrolls()) return false;
              settle();
              look();
              if (!row.some(([item]) => item === target)) return false;
              ({ left, unit } = layoutOf(container));
              left += container.clientLeft * unit;
              shift = 0;
              if (isChosen(target)) {
                container.setAttribute("data-held", "");
                if (!at) return "press";
                shift = xOf(event) - middle(at);
                drop.hold();
              }
              return at !== undefined;
            },
            drag(event) {
              if (!drop.held) {
                container.setAttribute("data-held", "");
                drop.hold();
              }
              const ends = row.map(([, x]) => x);
              const x = xOf(event) - shift;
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
          })
        : undefined;

      off.current = () => {
        ungrip?.();
        waiting?.();
        unlens();
        sizes.disconnect();
        choices.disconnect();
        container.removeEventListener("scroll", scrolled);
        container.removeAttribute("data-held");
        drop.stop();
        container.removeAttribute("data-mark");
      };
    },
    [chosen, items, reveal],
  );
}
