"use client";

import { type RefCallback, useCallback } from "react";
import { later } from "../glass/later.ts";
import { useAttached } from "./refs.ts";

/** Nobody needs it where scroll bars lie over the page, as on a phone and on most Macs. */
const withVeil = /* @__PURE__ */ later(() => import("./veil.ts"));
/** No scroll bar is as wide as this, in px. */
const WIDE = 40;

/** A ref for the veil behind a dialog. It lets the strip beside it that belongs to the scroll bar of the page turn dark too. */
export function useVeil(): RefCallback<HTMLElement> {
  return useAttached(
    useCallback((veil: HTMLElement) => {
      const strip = window.innerWidth - veil.offsetWidth;
      return strip > 0 && strip < WIDE ? withVeil(({ attachVeil }) => attachVeil(veil)) : undefined;
    }, []),
  );
}
