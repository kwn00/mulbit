"use client";

import { type RefCallback, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { attachDropLens, type DropBody, paintDrop } from "../../utils/drop-body.ts";
import type { Part } from "../../glass/own.ts";
import { createDrop, type Drop } from "../../utils/liquid-drop.ts";

const useIsoLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

const ask = () => {};

/** With steps as large as this the thumb glides from one to the next. With smaller ones a drag feels continuous. */
const COARSE = 1 / 24;
/** A change of more than this many px at once is a jump, which the thumb swims. */
const JUMP = 12;

export const isFinger = ({ pointerType }: { pointerType: string }) => pointerType === "touch" || pointerType === "pen";
/** Whether a press is that of a finger beside the thumbs, which does nothing. */
export const isBeside = (event: { pointerType: string; target: EventTarget | null }) => isFinger(event) && !(event.target as Element).closest("[data-drop]");
/** Whether a press on a thumb takes hold of it. What a finger can take it by is larger than it is, and a mouse has to be on it. */
export function grabs({ pointerType, clientX: x, clientY: y }: { pointerType: string; clientX: number; clientY: number }, thumb: Element): boolean {
  const { left, right, top, bottom } = thumb.getBoundingClientRect();
  return pointerType !== "mouse" || (x >= left && x <= right && y >= top && y <= bottom);
}

type Press = Pick<PointerEvent, "pointerId" | "pointerType" | "isPrimary">;
/** What whoever knows more of the finger than the slider does tells the drops, and asks them. */
export type Told = Pick<Drops, "letGo" | "coast" | "isOther">;

interface Look {
  /** The value of each thumb, from 0 to 1. */
  values: readonly number[];
  /** One step, and how close two thumbs may be, as shares of the same. */
  step: number;
  apart: number;
}

export interface Drops {
  /** How many thumbs there are. */
  count: number;
  /** Tells the thumbs where their values are now. */
  place(look: Look): void;
  /** The finger has let go, or has turned out to scroll the page. */
  letGo(): void;
  /** Lets go of a thumb that swims on by so many px, as far as it can. Says where the finger would be if it had taken it there. */
  coast(by: number): number | undefined;
  /** Whether a press is that of another finger, while one has hold of a thumb already. */
  isOther(event: Press): boolean;
  end(): void;
}

function attachDrops(control: HTMLElement, first: Look): Drops {
  const thumbs = Array.from(control.querySelectorAll<HTMLElement>("[data-drop]"));
  const track = thumbs[0]!.parentElement!;
  let { values, step, apart } = first;
  let flipped = false;
  let width = 0;
  /** From the start of the line to the left of the track, and back. */
  const sideOf = (share: number) => (flipped ? 1 - share : share);
  const placeOf = (value: number) => sideOf(value) * width;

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
  /** Which thumb a press takes: the one `on` which it is, or else the nearest. */
  const nearest = (on: number, event: PointerEvent) => {
    // Of two at the very end the slider takes the one that can still go somewhere.
    while (on > 0 && values[on - 1] === 1) on--;
    if (on >= 0) return on;
    const x = event.clientX - track.getBoundingClientRect().left;
    const far = values.map((value) => Math.abs(placeOf(value) - x));
    // Of two in the same place the later one, as the slider does.
    return far.lastIndexOf(Math.min(...far));
  };
  const page = control.ownerDocument;
  let held:
    | {
        index: number;
        pointer: number;
        by: string;
        /** Where the middle of the thumb would be if it went along anywhere, and how far that is from the pointer. */
        x: number;
        shift: number;
        /** The ends of the track. */
        left: number;
        right: number;
        /** From how many px on a change is a jump. */
        jump: number;
      }
    | undefined;
  // With the first finger on the screen no other can be there: the page has not been told that the last one was lifted.
  const isOther = ({ pointerId, pointerType, isPrimary }: Press) => held !== undefined && pointerId !== held.pointer && !(isPrimary && pointerType === held.by);
  const onDown = (event: PointerEvent) => {
    if (event.button !== 0 || isBeside(event) || isOther(event) || control.hasAttribute("data-disabled")) return;
    letGo();
    measure();
    const on = thumbs.findIndex((thumb) => thumb.contains(event.target as Node) && grabs(event, thumb));
    const index = nearest(on, event);
    const { left, right } = track.getBoundingClientRect();
    // Something around it may be zoomed or scaled.
    const x = on < 0 ? event.clientX : left + sideOf(values[index]!) * (right - left);
    // A finger has gone a few px before it is known to slide. The thumb swims these.
    held = { index, pointer: event.pointerId, by: event.pointerType, x, shift: event.clientX - x, left, right, jump: isFinger(event) ? 0 : JUMP };
    parts[index]!.ready();
    parts[index]!.drop.hold();
    page.addEventListener("pointermove", onMove);
    page.addEventListener("pointerup", onUp);
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== held?.pointer) return;
    const x = (held.x = event.clientX - held.shift);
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
  // A browser only asks whether to scroll with a finger that has come down where somebody listens to it from the start.
  for (const thumb of thumbs) thumb.addEventListener("touchmove", ask, { passive: false });
  // The slider says itself when it is let go, but not when it is disabled meanwhile.
  const holding = new MutationObserver(() => {
    if (!control.hasAttribute("data-dragging") || control.hasAttribute("data-disabled")) letGo();
  });
  holding.observe(control, { attributes: true, attributeFilter: ["data-dragging", "data-disabled"] });

  return {
    count: parts.length,
    letGo,
    isOther,
    coast(by) {
      if (!held || !width) return;
      const { index, x, shift, left, right } = held;
      const wide = right - left;
      // From the step it is on, and not from where the finger is between two. The page may not have drawn it there yet.
      const from = Math.round(Math.max(0, Math.min(1, sideOf((x - left) / wide))) / step) * step;
      const low = Math.min(from, index ? values[index - 1]! + apart : 0);
      const high = Math.max(from, index + 1 < values.length ? values[index + 1]! - apart : 1);
      const to = Math.max(low, Math.min(high, from + (flipped ? -by : by) / wide));
      parts[index]!.drop.letGo(true);
      return left + sideOf(to) * wide + shift;
    },
    place(next) {
      ({ step, apart } = next);
      if (next.values.every((value, index) => value === values[index])) return;
      if (!held) measure();
      ({ values } = next);
      if (!width) return;
      values.forEach((value, index) => {
        const { drop, ready } = parts[index]!;
        const x = placeOf(value);
        ready();
        drop.place(x, !drop.held || step >= COARSE || Math.abs(x - drop.home) > held!.jump);
      });
      // From there on it stays under the finger.
      if (held) held.jump ||= Infinity;
    },
    end() {
      letGo();
      holding.disconnect();
      control.removeEventListener("pointerdown", onDown);
      control.removeEventListener("focusin", onFocus);
      for (const thumb of thumbs) thumb.removeEventListener("touchmove", ask);
      for (const { drop, unlens } of parts) {
        unlens();
        drop.stop();
      }
    },
  };
}

/**
 * Makes each thumb of a slider a drop. Base UI holds it and knows its value: this draws how it gets there.
 * The thumbs have `data-drop` and their lens as the first child. Gives back the ref of what is pressed, and the drops
 * for whoever knows more of the finger than the slider does.
 */
export function useSliderDrops(look: Look): readonly [ref: RefCallback<HTMLElement>, drops: Told] {
  const latest = useRef(look);
  const drops = useRef<Drops>(undefined);
  const node = useRef<HTMLElement>(null);
  const attach = useCallback((control: HTMLElement | null) => {
    node.current = control;
    drops.current?.end();
    drops.current = control ? attachDrops(control, latest.current) : undefined;
  }, []);
  useIsoLayoutEffect(() => {
    latest.current = look;
    // A single value that has become a range has another thumb.
    if (drops.current && drops.current.count !== look.values.length) attach(node.current);
    drops.current?.place(look);
  });
  return [attach, useMemo(() => ({ letGo: () => drops.current?.letGo(), coast: (by) => drops.current?.coast(by), isOther: (press) => !!drops.current?.isOther(press) }), [])];
}
