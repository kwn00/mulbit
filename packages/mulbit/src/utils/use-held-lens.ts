"use client";

import { useCallback, useRef } from "react";
import { attachLens } from "../glass/attach.ts";
import { type GlassPane, useGlass } from "../glass/use-glass.ts";

/**
 * A narrower rim than other glass has: what is written in the middle of the mark has to stay whole.
 * No dispersion either, as that comes with a blur.
 */
const RIM = { bezel: 8, depth: 4 };

/** The lens that lies over a mark while it is held (`heldLens` in the recipe). */
export function useHeldLens(): GlassPane {
  const { className } = useGlass({ material: "clear", elevation: "flat", refraction: false });
  const off = useRef<() => void>(undefined);
  const ref = useCallback((node: HTMLElement | null) => {
    off.current?.();
    off.current = node ? attachLens(node, RIM) : undefined;
  }, []);
  return { className, ref };
}
