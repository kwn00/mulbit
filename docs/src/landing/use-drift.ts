import { type RefObject, useEffect } from "react";

export interface Drift {
  /** Which way it goes. */
  along: "x" | "y";
  /** Where it begins, in px, also for those for whom it stands still. @default 0 */
  from?: number;
  /** Where it turns round, in px. It never goes further than there is something to show. */
  reach: number;
  /** For one way, in ms. */
  takes: number;
  /** At each end, in ms. */
  rests: number;
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/**
 * Scrolls something there and back by itself, so that one sees what the glass over it does. It ends for good as soon
 * as somebody lays a hand on what is around it, and never begins for those who want less motion.
 */
export function useDrift(scroller: RefObject<HTMLElement | null>, { along, from = 0, reach, takes, rests }: Drift) {
  useEffect(() => {
    const node = scroller.current;
    const area = node?.closest<HTMLElement>(".piece") ?? node;
    const side = along === "x" ? "scrollLeft" : "scrollTop";
    if (node && from) node[side] = from;
    if (!node || !area || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = 0;
    let clock = 0;
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      // Time in which nothing was drawn is left out, or it would jump.
      clock += Math.min(50, now - (last || now));
      last = now;
      const at = clock % (2 * (takes + rests));
      const back = at >= takes + rests;
      const part = Math.max(0, (back ? at - takes - rests : at) - rests) / takes;
      const share = ease(Math.min(1, part));
      const most = Math.min(reach, along === "x" ? node.scrollWidth - node.clientWidth : node.scrollHeight - node.clientHeight);
      node[side] = from + (most - from) * (back ? 1 - share : share);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };
    // A strip that snaps would hold every step fast.
    node.style.scrollSnapType = "none";
    const sight = new IntersectionObserver(([record]) => {
      if (!record!.isIntersecting) stop();
      else if (!frame) frame = requestAnimationFrame(step);
    });
    sight.observe(area);
    const hands = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    const taken = () => {
      stop();
      sight.disconnect();
      node.style.scrollSnapType = "";
      hands.forEach((hand) => area.removeEventListener(hand, taken));
    };
    hands.forEach((hand) => area.addEventListener(hand, taken, { passive: true }));
    return taken;
  }, [scroller, along, from, reach, takes, rests]);
}
