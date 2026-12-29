"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useAttached } from "./refs.ts";

/** Something that a press beside it closes, and in which lists, calendars and popovers can open. */
export interface Layer {
  /** The one that it has been opened in itself. */
  readonly around: Layer | undefined;
}
const LayerContext = createContext<Layer | undefined>(undefined);
export const LayerProvider = LayerContext.Provider;

/** All popups that are there, also those on their way out, and what each has been opened in. */
const popups = new Map<Element, Layer>();
/** What had an open one in it when a pointer came down last. */
let busy = new Set<Layer>();
const look = () => void (busy = new Set([...popups].flatMap(([popup, layer]) => (popup.hasAttribute("data-open") ? layer : []))));

/**
 * One press closes one layer. Base UI tells all of them of a press beside them, the list and the dialog it is in, and with
 * the dialog goes what has been written there. By the time that it tells the dialog the list may be closed already, so
 * what is open is noted before anybody else hears of the press.
 *
 * `layer` is for a `LayerProvider` around all that is in it. `isKept` tells of a change whether it is to be turned down.
 */
export function useLayer(): { layer: Layer; isKept: (open: boolean, details: { reason: string; cancel(): void }) => boolean } {
  const around = useContext(LayerContext);
  const [layer] = useState<Layer>(() => ({ around }));
  return {
    layer,
    isKept(open, details) {
      if (open || details.reason !== "outside-press" || !busy.delete(layer)) return false;
      details.cancel();
      return true;
    },
  };
}

/** A ref for a popup that may have been opened in such a layer. `isLayer` is for one that is a layer itself. A dialog in a dialog needs none. */
export function useInLayer(isLayer = false): (node: Element | null) => void {
  const layer = useContext(LayerContext);
  const under = isLayer ? layer?.around : layer;
  return useAttached<Element>(
    useCallback(
      (popup) => {
        if (!under) return;
        // Added once, however often it is called.
        popup.ownerDocument.defaultView?.addEventListener("pointerdown", look, { capture: true, passive: true });
        popups.set(popup, under);
        return () => void popups.delete(popup);
      },
      [under],
    ),
  );
}
