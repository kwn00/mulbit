"use client";

import type { ReactNode, RefCallback } from "react";
import { ambience } from "../generated/recipes/ambience.ts";
import { cx } from "../utils/class-name.ts";
import { useGlass, type UseGlassOptions } from "./use-glass.ts";

export interface AmbientGlass {
  /** Goes on the element that holds the pane. It has the corners of the pane, and no filter and no opacity. */
  className: string;
  /** The light and the pane. They come before everything else in that element. */
  layers: ReactNode;
}

/**
 * A large pane that takes in the light of what is beside it: `useGlass` as two layers under the content.
 * In a component, because the pane has a ref of its own: `const { className, layers } = useAmbientGlass({ … })`.
 */
export function useAmbientGlass({ shape = "none", ...options }: Omit<UseGlassOptions, "interactive"> = {}): AmbientGlass {
  const pane: { className: string; ref: RefCallback<HTMLElement> } = useGlass(options);
  const classes = ambience({ shape });
  return {
    className: cx("mulbit-on-glass", classes.host),
    layers: (
      <>
        <span className={classes.light} aria-hidden />
        <span ref={pane.ref} className={cx(pane.className, classes.pane)} data-mulbit-layer="" aria-hidden />
      </>
    ),
  };
}
