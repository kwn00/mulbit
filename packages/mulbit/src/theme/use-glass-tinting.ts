"use client";

import { useCallback } from "react";
import { refreshLenses } from "../glass/attach.ts";
import { TINTING } from "../glass/tones.ts";
import { DEFAULT_TINTING, DEFAULT_TINTING_KEY, type GlassTintingOptions } from "./script.ts";
import { type Choice, useStored } from "./use-stored.ts";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const GLASS_TINTING: Choice<number> = {
  parse: (text) => (text.trim() === "" || Number.isNaN(Number(text)) ? undefined : clamp(Number(text))),
  apply(tinting) {
    const { style } = document.documentElement;
    if (tinting === DEFAULT_TINTING) style.removeProperty(TINTING);
    else style.setProperty(TINTING, String(tinting));
    refreshLenses();
  },
};

export interface UseGlassTinting {
  /** From 0, the clearest, to 1, as good as solid. 0.5 is glass as it is. */
  tinting: number;
  setTinting: (tinting: number) => void;
}

/**
 * How see-through the reader wants glass to be, for a slider in the settings. It is remembered. Use it with
 * `getGlassTintingScript`. Below 0.5 the colours behind the glass come through as they are, whether what is
 * written on it can be read there or not: that is for the reader to choose, and not for a page.
 *
 * The same can be set on any element, with `--mulbit-glass-tinting`, or with `data-mulbit-glass="clear"` for 0
 * and `"tinted"` for 1. Call `refreshLenses` after changing it on an element other than `<html>`.
 */
export function useGlassTinting({ defaultTinting = DEFAULT_TINTING, storageKey = DEFAULT_TINTING_KEY }: GlassTintingOptions = {}): UseGlassTinting {
  const [tinting, choose] = useStored(GLASS_TINTING, storageKey, defaultTinting);
  return { tinting, setTinting: useCallback((next: number) => choose(clamp(next)), [choose]) };
}
