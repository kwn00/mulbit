"use client";

import { type RefCallback, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { attachDropLens, type DropBody, paintDrop } from "../../utils/drop-body.ts";
import type { Part } from "../../glass/own.ts";
import { createDrop, type Drop } from "../../utils/liquid-drop.ts";

const useIsoLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

/** A change of more than this many px at once is a jump, which the thumb swims. */
const JUMP = 12;

interface Drops {
  /** How many thumbs there are. */
  count: number;
  /** Tells the thumbs where their values are now, from 0 to 1. */
  place(values: readonly number[]): void;
  /** The finger has let go, or has turned out to scroll the page. */
  letGo(): void;
  end(): void;
}

function attachDrops(control: HTMLElement, first: readonly number[], stepped: () => boolean): Drops {
  const thumbs = Array.from(control.querySelectorAll<HTMLElement>("[data-drop]"));
  const track = thumbs[0]!.parentElement!;
  let values = first;
  let flipped = false;
  let width = 0;
  const placeOf = (value: number) => (flipped ? 1 - value : value) * width;

  /** The rail and what is coloured of it are drawn by a `::before`, which reaches out over the ends and goes along with the thumbs. */
  const range = track.querySelector<HTMLElement>("[data-slider-range]");
  const beyond = (node: HTMLElement, what: "rail" | "range", index: number, reach: () => readonly [start: number, end: number]): Part => ({
    node,
    // Each thumb has its own: both may be on their way at once.
    before: [`--mulbit-slider-${what}-${index}`, `--mulbit-slider-room-${index}`, `--mulbit-slider-change-${index}`],
    box() {
      const { left, top, width: wide, height } = node.getBoundingClientRect();
      const unit = track.getBoundingClientRect().width / track.offsetWidth || 1;
      const [start, end] = reach().map((px) => px * unit) as [number, number];
      return { left: left - (flipped ? end : start), top, width: wide + start + end, height };
    },
  });
  const lagOf = (end: "start" | "end") => parseFloat(control.style.getPropertyValue(`--mulbit-slider-lag-${end}`)) || 0;
  const half = () => thumbs[0]!.offsetWidth / 2;
  const underLens = (index: number) => [
    beyond(track, "rail", index, () => [half(), half()]),
    ...(range ? [beyond(range, "range", index, () => [thumbs.length > 1 ? -lagOf("start") : half(), lagOf("end")])] : []),
  ];

  const parts = thumbs.map((host, index) => {
    const lens = host.children[0] as HTMLElement;
    const body: DropBody = { host, rest: [0, 0], lens: [0, 0] };
    const lag = `--mulbit-slider-lag-${index === thumbs.length - 1 ? "end" : "start"}`;
    const drop: Drop = createDrop({
      stretch: 0.14,
      pace: 900,
      paint(frame) {
        if (frame) control.style.setProperty(lag, `${(flipped ? -frame.offset : frame.offset).toFixed(2)}px`);
        else control.style.removeProperty(lag);
        paintDrop(body, frame);
      },
    });
    const look = () => {
      body.rest = [host.offsetWidth, host.offsetHeight];
      body.lens = [lens.offsetWidth, lens.offsetHeight];
    };
    const [ready, unlens] = attachDropLens(body, lens, "plain", () => underLens(index));
    return { drop, look, ready, unlens };
  });
  /** The slider may have been shown, or have got another width, since the last time. Its thumbs did not swim there. */
  const measure = () => {
    width = track.offsetWidth;
    flipped = getComputedStyle(control).direction === "rtl";
    parts.forEach(({ look, drop }, index) => {
      look();
      drop.place(placeOf(values[index]!), false);
    });
  };
  measure();

  const indexOf = (target: EventTarget | null) => thumbs.findIndex((thumb) => thumb.contains(target as Node));
  /** Whose thumb a press takes: the one it is on, or else the nearest. */
  const nearest = (event: PointerEvent) => {
    let on = indexOf(event.target);
    // Of two at the very end the slider takes the one that can still go somewhere.
    while (on > 0 && values[on - 1] === 1) on--;
    if (on >= 0) return on;
    const x = event.clientX - track.getBoundingClientRect().left;
    const far = values.map((value) => Math.abs(placeOf(value) - x));
    // Of two in the same place the later one, as the slider does.
    return far.lastIndexOf(Math.min(...far));
  };
  const page = control.ownerDocument;
  let held: { index: number; pointer: number; shift: number; left: number; right: number } | undefined;
  const onDown = (event: PointerEvent) => {
    if (event.button !== 0 || control.hasAttribute("data-disabled")) return;
    letGo();
    measure();
    const index = nearest(event);
    const { left, right } = track.getBoundingClientRect();
    const grabbed = thumbs[index]!.contains(event.target as Node);
    held = { index, pointer: event.pointerId, left, right, shift: grabbed ? event.clientX - left - placeOf(values[index]!) : 0 };
    parts[index]!.ready();
    parts[index]!.drop.hold();
    page.addEventListener("pointermove", onMove);
    page.addEventListener("pointerup", onUp);
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== held?.pointer) return;
    const x = event.clientX - held.shift;
    parts[held.index]!.drop.push(x < held.left ? x - held.left : x > held.right ? x - held.right : 0);
  };
  const onUp = (event: PointerEvent) => event.pointerId === held?.pointer && letGo();
  // Where thumbs change places as they meet, the finger goes on with the other one. The slider tells by the focus.
  const onFocus = (event: FocusEvent) => {
    const index = indexOf(event.target);
    if (!held || index < 0 || index === held.index) return;
    parts[held.index]!.drop.letGo();
    held.index = index;
    parts[index]!.ready();
    parts[index]!.drop.hold();
  };
  const letGo = () => {
    if (!held) return;
    parts[held.index]!.drop.letGo();
    held = undefined;
    page.removeEventListener("pointermove", onMove);
    page.removeEventListener("pointerup", onUp);
  };
  control.addEventListener("pointerdown", onDown);
  control.addEventListener("focusin", onFocus);
  // The slider says itself when it is let go, but not when it is disabled meanwhile.
  const holding = new MutationObserver(() => {
    if (!control.hasAttribute("data-dragging") || control.hasAttribute("data-disabled")) letGo();
  });
  holding.observe(control, { attributes: true, attributeFilter: ["data-dragging", "data-disabled"] });

  return {
    count: parts.length,
    letGo,
    place(next) {
      if (next.every((value, index) => value === values[index])) return;
      if (!held) measure();
      values = next;
      if (!width) return;
      next.forEach((value, index) => {
        const { drop, ready } = parts[index]!;
        const x = placeOf(value);
        ready();
        drop.place(x, !drop.held || stepped() || Math.abs(x - drop.home) > JUMP);
      });
    },
    end() {
      letGo();
      holding.disconnect();
      control.removeEventListener("pointerdown", onDown);
      control.removeEventListener("focusin", onFocus);
      for (const { drop, unlens } of parts) {
        unlens();
        drop.stop();
      }
    },
  };
}

/**
 * Makes each thumb of a slider a drop. Base UI holds it and knows its value: this draws how it gets there.
 * The thumbs have `data-drop` and their lens as the first child. `values` go from 0 to 1. Gives back the ref of what
 * is pressed, and what to call when the finger has let go without a word of the slider.
 */
export function useSliderDrops(values: readonly number[], stepped: boolean): readonly [ref: RefCallback<HTMLElement>, letGo: () => void] {
  const latest = useRef({ values, stepped });
  const drops = useRef<Drops>(undefined);
  const node = useRef<HTMLElement>(null);
  const attach = useCallback((control: HTMLElement | null) => {
    node.current = control;
    drops.current?.end();
    drops.current = control ? attachDrops(control, latest.current.values, () => latest.current.stepped) : undefined;
  }, []);
  useIsoLayoutEffect(() => {
    latest.current = { values, stepped };
    // A single value that has become a range has another thumb.
    if (drops.current && drops.current.count !== values.length) attach(node.current);
    drops.current?.place(values);
  });
  return [attach, useCallback(() => drops.current?.letGo(), [])];
}
