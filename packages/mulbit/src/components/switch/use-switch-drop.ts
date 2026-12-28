"use client";

import { type RefCallback, useCallback, useRef } from "react";
import { attachDropLens, type DropBody, paintDrop } from "../../utils/drop-body.ts";
import { attachGrip, layoutOf, whenAgreed } from "../../utils/grip.ts";
import { createDrop } from "../../utils/liquid-drop.ts";

/** How much smaller the track is seen in the lens, on each side. */
const SUNK = [3, 3.4] as const;

const isOff = (control: Element) => control.matches("[data-disabled],[data-readonly]");

/**
 * Makes the thumb of a switch a drop. It lifts when the switch is pressed, on its label too, swims across
 * when the switch is turned, and can be dragged. `data-toward` on the control is `on` or `off` while a drag
 * would leave it on the other side than it is.
 */
export function useSwitchDrop(): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  return useCallback((control: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    const track = control?.children[0] as HTMLElement | undefined;
    const thumb = control?.children[1] as HTMLElement | undefined;
    const lens = thumb?.children[0] as HTMLElement | undefined;
    if (!control || !track || !thumb || !lens) return;
    const body: DropBody = { host: control, rest: [0, 0], lens: [0, 0] };
    let inset = 0;
    const measure = () => {
      body.rest = [thumb.offsetWidth, thumb.offsetHeight];
      body.lens = [lens.offsetWidth, lens.offsetHeight];
      body.track = { width: track.offsetWidth, height: track.offsetHeight, sunk: SUNK };
      inset = (track.offsetHeight - thumb.offsetHeight) / 2;
    };
    const drop = createDrop({ stretch: 0.14, pace: 700, paint: (frame) => paintDrop(body, frame) });
    const isOn = () => control.hasAttribute("data-checked");
    const flipped = () => getComputedStyle(control).direction === "rtl";
    /** The middle of the thumb at one end or the other, from the left of the track. */
    const end = (right: boolean) => (right ? body.track!.width - inset - body.rest[0] / 2 : inset + body.rest[0] / 2);
    let on = isOn();
    const place = () => end(on !== flipped());

    measure();
    drop.place(place(), false);
    const [ready, unlens] = attachDropLens(body, lens, "prism", () => [{ node: track }]);
    const changes = new MutationObserver(() => {
      if (!drop.held) {
        measure();
        // It may have had no place so far, on a page that was not shown.
        drop.place(place(), false);
      }
      on = isOn();
      if (!body.rest[0]) return;
      ready();
      drop.place(place(), true);
    });
    changes.observe(control, { attributes: true, attributeFilter: ["data-checked"] });

    const row = control.closest("label");
    let toward: boolean | undefined;
    let unit = 1;
    let waiting: (() => void) | undefined;
    const settle = () => {
      waiting?.();
      waiting = undefined;
      control.removeAttribute("data-toward");
      drop.letGo();
    };
    const undo = [
      attachGrip(row ?? control, {
        down(event) {
          const target = event.target as Element;
          if (isOff(control) || (row && !control.contains(target) && target.closest("a,button,input,select,textarea"))) return false;
          settle();
          measure();
          ({ unit } = layoutOf(control));
          drop.place(place(), false);
          if (body.rest[0]) drop.hold();
          return control.contains(target) || "press";
        },
        drag(event, from) {
          const [left, right] = [end(false), end(true)];
          const x = place() + (event.clientX - from) / unit;
          const seen = Math.min(right, Math.max(left, x));
          drop.follow(seen);
          drop.push(x - seen);
          toward = seen > (left + right) / 2 !== flipped();
          if (toward === on) control.removeAttribute("data-toward");
          else control.setAttribute("data-toward", toward ? "on" : "off");
        },
        up(dragged, kept) {
          const wish = dragged && kept ? toward : undefined;
          toward = undefined;
          if (wish !== undefined && wish !== isOn()) {
            drop.follow(end(wish !== flipped()));
            drop.push(0);
            control.click();
          }
          // Whoever listens may leave it as it is, or take a moment to turn it.
          waiting = whenAgreed(() => wish === undefined || wish === isOn(), settle);
        },
      }),
      unlens,
    ];
    off.current = () => {
      changes.disconnect();
      undo.forEach((each) => each());
      waiting?.();
      drop.stop();
    };
  }, []);
}
