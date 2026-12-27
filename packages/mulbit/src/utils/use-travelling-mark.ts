"use client";

import { type RefCallback, useCallback, useRef } from "react";

/** Longer than any travel of the mark takes, in ms. */
const SETTLED = 900;
/** How far a pointer moves before a press is a drag, in px. */
const SLOP = 4;

const CHOICE = ["data-checked", "data-active", "aria-current", "aria-selected"];

export interface TravellingMarkOptions {
  /** Finds the chosen one, or the part of it that the mark lies on. */
  chosen: string;
  /** Finds all of them. The mark can then be picked up and put down on another one, which is clicked. */
  items?: string | undefined;
  /** Scrolls the container sideways to keep the chosen one in view. */
  reveal?: boolean | undefined;
}

/** Where a part lies, from the padding edge of the container. The container may be scaled just now, so no bounding boxes. */
function placeOf(part: HTMLElement, container: HTMLElement) {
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
 * `-height`, for a mark that travels between them (`travellingDrop` in the recipe).
 *
 * `data-mark` on the container says what the mark does: `still`, or the side it is moving to, `left` or
 * `right`. It travels when another one is chosen and never when only the layout changed.
 * `data-held` is there while the mark is held down, and `data-under` is on the item it is dragged over.
 */
export function useTravellingMark({ chosen, items, reveal = false }: TravellingMarkOptions): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  return useCallback(
    (container: HTMLElement | null) => {
      off.current?.();
      off.current = undefined;
      if (!container || typeof ResizeObserver === "undefined") return;
      const undo: Array<() => void> = [];
      const listen = <K extends keyof HTMLElementEventMap>(
        node: HTMLElement | Document,
        name: K,
        on: (event: HTMLElementEventMap[K]) => void,
      ) => {
        node.addEventListener(name, on as EventListener);
        undo.push(() => node.removeEventListener(name, on as EventListener));
      };
      const set = (name: string, value: number) => container.style.setProperty(`--mulbit-mark-${name}`, `${value}px`);
      let at: number | undefined;
      let measured: HTMLElement | null = null;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let held: { pointer: number; x: number; from: number; dragging: boolean; min: number; max: number } | undefined;

      const measure = (travel: boolean) => {
        if (held?.dragging) return;
        const target = container.querySelector<HTMLElement>(chosen);
        // It may be a part of an item, and grow when the item does not.
        if (target !== measured && target) sizes.observe(target);
        measured = target;
        if (!target?.offsetWidth) {
          at = undefined;
          clearTimeout(timer);
          container.removeAttribute("data-mark");
          return;
        }
        const place = placeOf(target, container);
        for (const name of ["x", "y", "width", "height"] as const) set(name, place[name]);
        if (travel && at !== undefined && at !== place.x) {
          container.setAttribute("data-mark", place.x < at ? "left" : "right");
          clearTimeout(timer);
          timer = setTimeout(() => container.setAttribute("data-mark", "still"), SETTLED);
        } else if (!container.hasAttribute("data-mark")) {
          container.setAttribute("data-mark", "still");
        }
        if (reveal && (travel || at === undefined)) {
          container.scrollTo({
            left: place.x - (container.clientWidth - place.width) / 2,
            behavior: travel && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
          });
        }
        at = place.x;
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

      if (items) {
        const all = () =>
          Array.from(container.querySelectorAll<HTMLElement>(items)).filter(
            (item) => !item.matches(":disabled,[data-disabled],[aria-disabled=true]"),
          );
        const nearest = () => {
          const width = container.querySelector<HTMLElement>(chosen)?.offsetWidth ?? 0;
          let best: HTMLElement | undefined;
          let least = Infinity;
          for (const item of all()) {
            const place = placeOf(item, container);
            const distance = Math.abs(place.x + place.width / 2 - (at ?? 0) - width / 2);
            if (distance < least) [best, least] = [item, distance];
          }
          return best;
        };
        const under = (item?: HTMLElement) => {
          for (const each of all()) each.toggleAttribute("data-under", each === item);
        };
        const letGo = (choose: boolean) => {
          if (!held) return;
          const { dragging } = held;
          held = undefined;
          container.removeAttribute("data-held");
          if (!dragging) return;
          under();
          if (choose) {
            nearest()?.click();
            // The click that the browser makes of this press belongs to nobody.
            const swallow = (event: Event) => event.stopPropagation();
            container.addEventListener("click", swallow, { capture: true, once: true });
            setTimeout(() => container.removeEventListener("click", swallow, true));
          }
          // Back to its place, unless the click has already sent it to another one.
          requestAnimationFrame(() => measure(true));
        };
        listen(container, "pointerdown", (event) => {
          const target = (event.target as Element).closest<HTMLElement>(items);
          if (event.button !== 0 || !event.isPrimary || !target?.matches(chosen) || !all().includes(target)) return;
          const places = all().map((item) => placeOf(item, container).x);
          at = placeOf(target, container).x;
          held = { pointer: event.pointerId, x: event.clientX, from: at, dragging: false, min: Math.min(...places), max: Math.max(...places) };
          container.setAttribute("data-held", "");
        });
        // The pointer may leave the row while it holds the mark.
        const page = container.ownerDocument;
        listen(page, "pointermove", (event) => {
          if (event.pointerId !== held?.pointer) return;
          if (!event.buttons) return letGo(false);
          const moved = event.clientX - held.x;
          if (!held.dragging) {
            if (Math.abs(moved) < SLOP) return;
            held.dragging = true;
            clearTimeout(timer);
            container.setAttribute("data-mark", "still");
          }
          at = Math.min(held.max, Math.max(held.min, held.from + moved));
          set("x", at);
          under(nearest());
        });
        // Another finger may come and go meanwhile.
        listen(page, "pointerup", (event) => event.pointerId === held?.pointer && letGo(true));
        listen(page, "pointercancel", (event) => event.pointerId === held?.pointer && letGo(false));
        // The browser would drag a link along by itself.
        listen(container, "dragstart", (event) => event.preventDefault());
      }

      off.current = () => {
        clearTimeout(timer);
        sizes.disconnect();
        choices.disconnect();
        for (const each of undo) each();
        container.removeAttribute("data-mark");
        container.removeAttribute("data-held");
      };
    },
    [chosen, items, reveal],
  );
}
