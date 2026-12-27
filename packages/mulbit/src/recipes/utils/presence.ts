import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";

export interface PresenceOptions {
  /** Where it comes from. Movement is left out when the reader asked for less motion. */
  from: { scale?: string; transform?: string };
  enter?: string;
  exit?: string;
  easing?: string;
}

/**
 * How something that floats comes and goes, on Base UI's `data-starting-style` and `data-ending-style`.
 * Put it on the popup itself, which is also the element with the glass: an ancestor that fades cuts the
 * glass off from the page. Transitions and not keyframes, so that closing halfway through turns round.
 */
export function presence({ from, enter = vars.duration.enter, exit = vars.duration.exit, easing = vars.easing.enter }: PresenceOptions): StyleObject {
  const moved = Object.keys(from);
  const list = (time: string, ease: string) =>
    ["opacity", ...moved].map((name) => `${name} ${time} ${ease}`).join(", ");
  const still = Object.fromEntries(moved.map((name) => [name, "none"]));
  return {
    opacity: 1,
    transition: list(enter, easing),
    _starting: { opacity: 0, ...from },
    _ending: { opacity: 0, ...from, transition: list(exit, vars.easing.exit) },
    "&[data-instant]": { transitionDuration: "0ms" },
    _reducedMotion: { _starting: still, _ending: still },
  };
}

/** The dimmed page behind a dialog or a sheet. */
export function backdrop(): StyleObject {
  return {
    position: "fixed",
    inset: 0,
    minHeight: "100dvh",
    background: vars.color.bg.overlay,
    opacity: 1,
    transition: `opacity ${vars.duration.enter} ${vars.easing.enter}`,
    _starting: { opacity: 0 },
    _ending: { opacity: 0, transition: `opacity ${vars.duration.exit} ${vars.easing.exit}` },
  };
}
