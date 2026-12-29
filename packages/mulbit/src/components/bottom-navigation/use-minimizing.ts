"use client";

import { type RefObject, useEffect, useRef } from "react";
import { useScroller } from "../scroll-edge/use-scroller.ts";
import { scrollerOf } from "../scroll-edge/watch-scroll.ts";

/** How far one scrolls down before the bar makes room, and back up before it returns, in px. */
const DOWN = 40;
const UP = 16;

/**
 * Tells when a page is read on and the bar can make room (`true`), and when it is wanted again (`false`): on
 * the way back up and at the top. It tells the same thing once only.
 */
export function useMinimizing(
  on: boolean,
  bar: RefObject<HTMLElement | null>,
  scroller: RefObject<Element | null> | undefined,
  minimized: boolean,
  tell: (minimized: boolean, event: Event) => void,
): void {
  const found = useScroller(on ? scroller : undefined);
  const latest = useRef({ minimized, tell });
  useEffect(() => void (latest.current = { minimized, tell }));
  useEffect(() => {
    if (!on || !bar.current) return;
    const around = scroller?.current ?? scrollerOf(bar.current);
    const box = around ?? document.scrollingElement ?? document.documentElement;
    const target: EventTarget = around ?? document;
    // Past either end the page only gives way like rubber, and comes back by itself.
    const where = () => Math.min(Math.max(0, box.scrollTop), Math.max(0, box.scrollHeight - box.clientHeight));
    let last = where();
    /** Where it was turned round the last time. */
    let turn = last;
    let was = latest.current.minimized;
    const scrolled = (event: Event) => {
      const at = where();
      if (at === last) return;
      const { minimized: now, tell: say } = latest.current;
      // Brought back by a press, it stays for as long as at the top of the page.
      if (at > last !== last > turn || (was && !now)) turn = last;
      was = now;
      last = at;
      if (now ? at === 0 || turn - at > UP : at - turn > DOWN) {
        // Somebody is going through the items with the keyboard.
        if (!now && bar.current?.querySelector(":focus-visible")) return;
        was = !now;
        say(was, event);
      }
    };
    target.addEventListener("scroll", scrolled, { passive: true });
    return () => target.removeEventListener("scroll", scrolled);
  }, [on, bar, scroller, found]);
}
