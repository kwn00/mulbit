"use client";

import type { Slider } from "@base-ui/react/slider";
import { type RefCallback, useCallback, useInsertionEffect, useRef } from "react";
import { detailsOf } from "../../utils/event-details.ts";
import { calm } from "../../utils/liquid-drop.ts";
import { isFinger } from "../../utils/finger.ts";
import { isBeside, type Told } from "./use-slider-drops.ts";

type Change = NonNullable<Slider.Root.Props["onValueChange"]>;
type Commit = NonNullable<Slider.Root.Props["onValueCommitted"]>;
type Value = Parameters<Change>[0];

/** From how many px to the side on a finger slides, and from how many up or down on it never will. */
const ASIDE = 6;
const AWAY = 10;
/** A finger that has rested on the thumb for so many ms holds it, and does not scroll the page any more. */
const REST = 150;
/** Let go, the thumb goes on for as far as the finger would have in so many s. Below so many px/s it stays. */
const COAST = 0.1;
const SLOW = 60;

interface Touch {
  readonly pointer: number;
  /** Where it came down, and when. */
  readonly x: number;
  readonly y: number;
  readonly time: number;
  /** The value when it came down. */
  readonly before: Value;
  /** Where it has been in the last moment. */
  readonly path: { readonly x: number; readonly time: number }[];
  held?: boolean;
  /** What it is about, once that is known. */
  does?: "slide" | "scroll";
  /** The page has heard of a value. */
  told?: boolean;
}

interface SliderTouch {
  value: Value;
  change: Change;
  commit: Commit | undefined;
  drops: Told;
}

/**
 * How fast a finger that is lifted goes to the side, in px/s: the slower of what it has done just now and a little
 * longer. One that has stopped has no speed, nor has one that only gives a start as it is lifted.
 */
function speedOf({ path }: Touch, time: number): number {
  const over = (ms: number) => {
    const from = path.findLast((each) => each.time <= time - ms) ?? path[0]!;
    return ((path.at(-1)!.x - from.x) / Math.max(1, time - from.time)) * 1000;
  };
  const [now, before] = [over(40), over(100)];
  return now * before > 0 ? Math.sign(now) * Math.min(Math.abs(now), Math.abs(before)) : 0;
}

/**
 * What a finger or a pen does to a slider. It has to take hold of a thumb: beside one it does nothing, and the page
 * scrolls. From a thumb it slides to the side, and scrolls up and down until it has rested. Base UI moves the value from
 * the first px on, and goes on after the browser has taken the finger away. Here nothing is told until it slides.
 * A mouse and the keyboard are not held up. While a finger has hold of a thumb the slider does not hear of any other,
 * as it only knows one at a time. `ref` is for the part that is pressed.
 */
export function useSliderTouch(given: SliderTouch): { ref: RefCallback<HTMLElement>; onValueChange: Change; onValueCommitted: Commit } {
  const latest = useRef(given);
  useInsertionEffect(() => void (latest.current = given));
  const touch = useRef<Touch>(undefined);
  const off = useRef<() => void>(undefined);
  /** The touch that this is about. What was the last one is still there when a key is pressed. */
  const touchOf = ({ reason }: { reason: string }) => (reason === "track-press" || reason === "drag" ? touch.current : undefined);

  const ref = useCallback((control: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    if (!control) return;
    const page = control.ownerDocument;
    let during: AbortController | undefined;
    const forget = () => during?.abort();
    let other = false;
    /** The finger is told of by touches as well. A pen may not be, and then the slider looks for nothing among them. */
    let touches = false;
    let finger = false;
    const onDown = (event: PointerEvent) => {
      finger = isFinger(event);
      // A mouse drags from anywhere, and a sheet around it stays where it is. A finger beside the thumbs pulls the sheet.
      control.toggleAttribute("data-base-ui-swipe-ignore", !finger);
      other = latest.current.drops.isOther(event);
      if (isBeside(event) || other) return;
      forget();
      touch.current = undefined;
      if (!finger || control.hasAttribute("data-disabled")) return;
      const { pointerId: pointer, clientX: x, clientY: y, timeStamp: time } = event;
      touch.current = { pointer, x, y, time, before: latest.current.value, path: [{ x, time }] };
      during = new AbortController();
      touches = false;
      // Before the slider itself, which listens to the page as well.
      const first = { capture: true, signal: during.signal };
      page.addEventListener("pointermove", onMove, first);
      page.addEventListener("pointercancel", onCancel, first);
      page.addEventListener("pointerup", onUp, first);
      // And before a sheet around it.
      page.defaultView!.addEventListener("touchmove", onTouchMove, { ...first, passive: false });
      // The slider listens for the end from this press on, and would take that of any finger for it. So this comes first.
      page.addEventListener("pointerup", hide, { signal: during.signal });
    };
    // Safari would mark the text that a mouse comes by on its way. The slider gives the focus to a thumb itself. What the
    // browser makes of a tap is left alone: beside the thumbs it puts the keyboard of a phone away.
    const onMouseDown = (event: MouseEvent) => finger || control.hasAttribute("data-disabled") || event.preventDefault();
    // It looks among these for its own finger, and waits for that. Nobody else on the page is to find them there.
    const hide = (event: PointerEvent) => touches && event.pointerId !== touch.current?.pointer && Object.assign(event, { changedTouches: [] });
    const show = (event: PointerEvent) => delete (event as { changedTouches?: unknown }).changedTouches;
    const onTouchStart = (event: TouchEvent) => {
      // The slider would go by the last finger that it has heard of here.
      if (other) event.stopPropagation();
      else if (during) {
        touches = true;
        page.addEventListener("pointerup", show, { signal: during.signal });
      }
    };
    const onMove = (event: PointerEvent) => {
      const now = touch.current;
      if (event.pointerId !== now?.pointer) return;
      const { clientX: x, clientY: y, timeStamp: time } = event;
      now.path.push({ x, time });
      while (now.path[1]!.time <= time - 100) now.path.shift();
      if (now.does) return;
      const [aside, away] = [Math.abs(x - now.x), Math.abs(y - now.y)];
      // It has not gone anywhere until now.
      now.held ||= time - now.time >= REST;
      if (aside >= ASIDE && (now.held || aside > away)) now.does = "slide";
      else if (away >= AWAY && !now.held) scrolls(now);
    };
    // Comes after the move of the pointer. Whoever scrolls or moves by it does not hear of it.
    const onTouchMove = (event: TouchEvent) => {
      const now = touch.current;
      if (!control.contains(event.target as Node) || !(now?.held || now?.does === "slide")) return;
      if (event.cancelable) event.preventDefault();
      event.stopPropagation();
    };
    const scrolls = (now: Touch) => {
      now.does = "scroll";
      latest.current.drops.letGo();
    };
    const onCancel = (event: PointerEvent) => {
      const now = touch.current;
      if (event.pointerId !== now?.pointer) return;
      forget();
      scrolls(now);
      if (!now.told) return;
      now.told = false;
      latest.current.change(now.before, detailsOf(event));
    };
    const onUp = (event: PointerEvent) => {
      const now = touch.current;
      const { timeStamp, pointerId, pointerType, clientY } = event;
      if (pointerId !== now?.pointer) return;
      forget();
      if (now.does !== "slide" || calm()) return;
      const speed = speedOf(now, timeStamp);
      const clientX = Math.abs(speed) < SLOW ? undefined : latest.current.drops.coast(speed * COAST);
      // For the slider the finger goes there before it is lifted. It knows the steps, tells the page, and commits that.
      if (clientX !== undefined) page.dispatchEvent(new PointerEvent("pointermove", { pointerId, pointerType, buttons: 1, clientX, clientY }));
    };
    control.addEventListener("pointerdown", onDown);
    control.addEventListener("mousedown", onMouseDown);
    control.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    off.current = () => {
      forget();
      control.removeEventListener("pointerdown", onDown);
      control.removeEventListener("mousedown", onMouseDown);
      control.removeEventListener("touchstart", onTouchStart, true);
    };
  }, []);

  return {
    ref,
    onValueChange(next, details) {
      const now = touchOf(details);
      // Nor does it slide by another finger on the page.
      if (now && (now.does !== "slide" || (details.event as PointerEvent).pointerId !== now.pointer)) return details.cancel();
      // Nor by a finger that touches the screen while a mouse holds the thumb.
      if (details.reason === "drag" && latest.current.drops.isOther(details.event as PointerEvent)) return details.cancel();
      latest.current.change(next, details);
      if (now) now.told ||= !details.isCanceled;
    },
    onValueCommitted(value, details) {
      const now = touchOf(details);
      if (!now || now.told) latest.current.commit?.(value, details);
    },
  };
}
