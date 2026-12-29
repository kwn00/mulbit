"use client";

import type { NumberField } from "@base-ui/react/number-field";
import { type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, useEffect, useInsertionEffect, useMemo, useRef } from "react";
import { isFinger } from "../../utils/finger.ts";

type Commit = NonNullable<NumberField.Root.Props["onValueCommitted"]>;
type Handled<Event> = Event & { preventBaseUIHandler(): void };

/** How long a finger rests on a button before the number goes on by itself, and then the time from step to step, in ms. */
const REST = 400;
const EVERY = 60;
/** How far it may stray meanwhile, in px. */
const AWAY = 8;
/** How long after a release its click can come, in ms. */
const CLICK = 500;

interface Press {
  pointer: number;
  /** The number has gone on by itself, and the click at the end is no step of its own. */
  held: boolean;
  /** What is to be told once it has come to rest. */
  last: Parameters<Commit> | undefined;
  /** Until when a click is the end of this. */
  until: number;
  end(): void;
}

/**
 * What a finger or a pen does to the two buttons. Base UI takes the first step 50ms after it has come down, when it may as
 * well be about to scroll the page. Here a tap is a step once the browser says that it was one, by a click. Only a finger
 * that rests goes on from number to number, and all of that is told as one change at the end. A mouse and the keyboard
 * are left to Base UI.
 */
export function useFingerSteps(onValueCommitted: Commit | undefined) {
  const latest = useRef(onValueCommitted);
  useInsertionEffect(() => void (latest.current = onValueCommitted));
  const press = useRef<Press>(undefined);
  /** A click of our own is on its way to the button, and whether it has changed anything. */
  const sent = useRef<"none" | "sent" | "changed">("none");
  useEffect(() => () => press.current?.end(), []);

  return useMemo(() => {
    const step = (button: HTMLElement) => {
      sent.current = "sent";
      // Without a pointer, so that it is not taken for the end of a press.
      button.click();
      const changed = (sent.current as string) === "changed";
      sent.current = "none";
      return changed;
    };
    const start = (event: ReactPointerEvent<HTMLElement>) => {
      const { currentTarget: button, pointerId: pointer, clientX, clientY } = event;
      const page = button.ownerDocument.defaultView!;
      const during = new AbortController();
      let timer = 0;
      const rest = () => {
        page.clearTimeout(timer);
        const { last } = now;
        now.last = undefined;
        if (last) latest.current?.(...last);
      };
      const now: Press = {
        pointer,
        held: false,
        last: undefined,
        until: Infinity,
        end() {
          page.clearTimeout(timer);
          during.abort();
        },
      };
      const go = () => {
        now.held = true;
        // At the last number there is, or where the page has turned it down.
        if (step(button)) timer = page.setTimeout(go, EVERY);
        else rest();
      };
      timer = page.setTimeout(go, REST);
      const options = { capture: true, signal: during.signal };
      const hear = (type: "pointermove" | "pointerup" | "pointercancel", call: (event: PointerEvent) => void) =>
        page.addEventListener(type, (event) => event.pointerId === pointer && call(event), options);
      hear("pointermove", (event) => Math.hypot(event.clientX - clientX, event.clientY - clientY) > AWAY && rest());
      hear("pointerup", (event) => {
        now.until = event.timeStamp + CLICK;
        rest();
        now.end();
      });
      // The page scrolls.
      hear("pointercancel", () => {
        press.current = undefined;
        rest();
        now.end();
      });
      // The menu that a long press opens on some phones.
      page.addEventListener("contextmenu", (event) => event.preventDefault(), options);
      press.current = now;
    };
    return {
      button: {
        onPointerDown(event: Handled<ReactPointerEvent<HTMLElement>>) {
          if (!isFinger(event)) return void (press.current = undefined);
          event.preventBaseUIHandler();
          // A second finger does nothing.
          if (press.current?.until === Infinity || event.button || event.currentTarget.getAttribute("aria-disabled") === "true") return;
          start(event);
        },
        onClick(event: Handled<ReactMouseEvent<HTMLElement>>) {
          const now = press.current;
          if (sent.current !== "none" || !now) return;
          press.current = undefined;
          if (event.timeStamp > now.until) return;
          event.preventBaseUIHandler();
          if (!now.held) step(event.currentTarget);
        },
      },
      /** Whether the click is one of ours, which nobody else on the page is to hear of. */
      isOurs: () => sent.current !== "none",
      changed: () => sent.current === "sent" && void (sent.current = "changed"),
      commit: ((...given) => {
        if (press.current?.held && press.current.until === Infinity) press.current.last = given;
        else latest.current?.(...given);
      }) as Commit,
    };
  }, []);
}
