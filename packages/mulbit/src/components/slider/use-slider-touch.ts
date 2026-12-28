"use client";

import type { Slider } from "@base-ui/react/slider";
import { type RefCallback, useCallback, useInsertionEffect, useRef } from "react";
import { detailsOf } from "../../utils/event-details.ts";

type Change = NonNullable<Slider.Root.Props["onValueChange"]>;
type Commit = NonNullable<Slider.Root.Props["onValueCommitted"]>;
type Value = Parameters<Change>[0];

/** From how many px to the side on a finger slides, and from how many up or down on it never will. */
const ASIDE = 6;
const AWAY = 10;

interface Touch {
  readonly pointer: number;
  /** Where it came down. For a pen that has gone up or down since then, where that was last seen. */
  x: number;
  y: number;
  /** It is a pen that has gone up or down, and it is not known yet whether it scrolls. */
  strayed?: boolean;
  /** The value when it came down. */
  readonly before: Value;
  /** What it is about, once that is known. */
  does?: "slide" | "scroll";
  /** What the slider makes of the press alone. */
  press?: Parameters<Change> | undefined;
  /** The page has heard of a value. */
  told: boolean;
}

interface SliderTouch {
  value: Value;
  change: Change;
  commit: Commit | undefined;
  /** The finger scrolls the page: it has let go of the thumb. */
  letGo(): void;
}

/**
 * A finger that comes down on a slider may only want to scroll the page. Base UI takes the value at once, and goes on
 * after the browser has taken the finger away. Here nothing is told until it is known: a finger that goes to the
 * side slides, one that is lifted where it came down has tapped, and of any other the page hears nothing.
 * A pen scrolls on some devices, and on others it is a mouse. Only the browser knows, and it takes away the one that
 * scrolls. So one that has gone up or down is not given up for that: it slides once it goes to the side from there.
 * A mouse and the keyboard are not held up. `ref` is for the part that is pressed.
 */
export function useSliderTouch(given: SliderTouch): { ref: RefCallback<HTMLElement>; onValueChange: Change; onValueCommitted: Commit } {
  const latest = useRef(given);
  useInsertionEffect(() => void (latest.current = given));
  const touch = useRef<Touch>(undefined);
  const off = useRef<() => void>(undefined);
  /** The touch that this is about. What was the last one is still there when a key is pressed. */
  const touchOf = ({ reason }: { reason: string }) => (reason === "track-press" || reason === "drag" ? touch.current : undefined);
  const tell = (now: Touch, change: Parameters<Change>) => {
    latest.current.change(...change);
    now.told ||= !change[1].isCanceled;
  };

  const ref = useCallback((control: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    if (!control) return;
    const page = control.ownerDocument;
    const forget = () => {
      page.removeEventListener("pointermove", onMove, true);
      page.removeEventListener("pointercancel", onCancel, true);
      page.removeEventListener("pointerup", onUp, true);
    };
    const scrolls = (now: Touch) => {
      now.does = "scroll";
      latest.current.letGo();
    };
    const onDown = (event: PointerEvent) => {
      forget();
      touch.current = undefined;
      if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
      touch.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, before: latest.current.value, told: false };
      // Before the slider itself, which listens to the page as well.
      page.addEventListener("pointermove", onMove, true);
      page.addEventListener("pointercancel", onCancel, true);
      page.addEventListener("pointerup", onUp, true);
    };
    const onMove = (event: PointerEvent) => {
      const now = touch.current;
      if (event.pointerId !== now?.pointer || now.does) return;
      const { clientX: x, clientY: y, pointerType } = event;
      const [aside, away] = [Math.abs(x - now.x), Math.abs(y - now.y)];
      // What scrolls has been taken away before it is this far, or goes on straight.
      if (aside >= ASIDE && aside > (now.strayed ? away / 2 : away)) now.does = "slide";
      else if (away < AWAY) return;
      else if (pointerType !== "pen") scrolls(now);
      // No tap any more. The browser takes it away right after this move, or it does not scroll.
      else Object.assign(now, { x, y, strayed: true, press: undefined });
    };
    const onCancel = (event: PointerEvent) => {
      const now = touch.current;
      if (event.pointerId !== now?.pointer) return;
      forget();
      scrolls(now);
      // It had begun to slide.
      if (now.told) latest.current.change(now.before, detailsOf(event));
    };
    // Of any finger: the slider ends with the first that is lifted.
    const onUp = () => {
      const now = touch.current;
      forget();
      if (!now || now.does || control.hasAttribute("data-disabled")) return;
      now.does = "slide";
      if (now.press) tell(now, now.press);
    };
    control.addEventListener("pointerdown", onDown);
    off.current = () => {
      forget();
      control.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return {
    ref,
    onValueChange(next, details) {
      const now = touchOf(details);
      if (!now) latest.current.change(next, details);
      else if (now.does === "slide") tell(now, [next, details]);
      // It takes the press for done, and commits it when the finger is lifted.
      else if (!now.does && details.reason === "track-press") now.press = [next, details];
      else details.cancel();
    },
    onValueCommitted(value, details) {
      const now = touchOf(details);
      if (!now || (now.does === "slide" && now.told)) latest.current.commit?.(value, details);
    },
  };
}
