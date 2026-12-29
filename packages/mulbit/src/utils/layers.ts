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

/** The dialog, sheet or popover that something lies in. */
export const useLayerAround = (): Layer | undefined => useContext(LayerContext);

/** All popups that are there, also those on their way out, and what each has been opened in. */
const popups = new Map<Element, Layer>();
/** Those that a press beside them has not closed. The page means them to stay, and the next press is for what they are in. */
const firm = new WeakSet<Element>();
const isOpen = (popup: Element) => popup.hasAttribute("data-open");

/** What had an open one in it when a pointer came down last. */
let busy = new Set<Layer>();
/** What has stayed open for that. */
const kept = new Set<Layer>();
const listeners = {
  pointerdown() {
    kept.clear();
    busy = new Set([...popups].flatMap(([popup, layer]) => (isOpen(popup) && !firm.has(popup) ? layer : [])));
  },
  // The end of a press. A click that has none before it, as from a script, closes what it is beside. So does Tab.
  click: () => void setTimeout(() => {
    for (const [popup, layer] of popups) if (kept.has(layer) && isOpen(popup)) firm.add(popup);
    busy.clear();
  }),
  keydown: () => busy.clear(),
};

/**
 * One press closes one layer. Base UI tells all of them of a press beside them, the list and the dialog it is in, and with
 * the dialog goes what has been written there. By the time that it tells the dialog the list may be closed already, so
 * what is open is noted before anybody else hears of the press. It may also tell twice of one press, when the pointer
 * comes down and once more with the mouse event after that, or tell that the focus has gone elsewhere with it.
 *
 * `layer` is for a `LayerProvider` around all that is in it. `isKept` tells of a change whether it is to be turned down.
 */
export function useLayer(): { layer: Layer; isKept: (open: boolean, details: { reason: string; cancel(): void }) => boolean } {
  const around = useContext(LayerContext);
  const [layer] = useState<Layer>(() => ({ around }));
  return {
    layer,
    isKept(open, details) {
      if (open || !/^(?:outside-press|focus-out)$/.test(details.reason) || !busy.has(layer)) return false;
      kept.add(layer);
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
        const page = popup.ownerDocument.defaultView;
        // Added once, however often it is called.
        for (const [type, call] of Object.entries(listeners)) page?.addEventListener(type, call, { capture: true, passive: true });
        popups.set(popup, under);
        return () => void popups.delete(popup);
      },
      [under],
    ),
  );
}
