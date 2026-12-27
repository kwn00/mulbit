"use client";

import { type RefCallback, useCallback, useRef } from "react";

/**
 * For the popup of a dialog or a menu. When it closes, Base UI gives the focus back to what opened it. If
 * that is gone by then or cannot be used any more, as with "delete" on a row of a list, the focus would fall
 * to the top of the page. This puts it on the closest element that was around it and can have it, or else on
 * the page's `<main>`. `off` is for when the reader's code says where it goes.
 */
export function useReturnFocus(off: boolean): RefCallback<HTMLElement> {
  const opened = useRef<{ popup: HTMLElement; path: HTMLElement[] }>(undefined);
  return useCallback(
    (popup: HTMLElement | null) => {
      if (popup) {
        const page = popup.ownerDocument;
        const from = page.activeElement;
        // The ref can come again while it is open, with the focus inside.
        if (popup.contains(from)) return;
        const path: HTMLElement[] = [];
        for (let node = from; node && node !== page.body; node = node.parentElement) path.push(node as HTMLElement);
        opened.current = { popup, path };
        return;
      }
      const { popup: gone, path = [] } = opened.current ?? {};
      if (!gone || !path[0] || off) return;
      const page = gone.ownerDocument;
      const [opener, ...around] = path;
      const lost = () => page.activeElement === page.body || !page.activeElement;
      // Base UI moves the focus in a microtask of its own. This comes after it.
      queueMicrotask(() =>
        queueMicrotask(() => {
          if (gone.isConnected || !lost() || (opener.isConnected && !opener.matches(":disabled"))) return;
          for (const element of around) {
            element.focus({ preventScroll: true });
            if (!lost()) return;
          }
          const main = page.querySelector<HTMLElement>("main,[role=main]");
          if (!main) return;
          if (!main.hasAttribute("tabindex")) {
            main.tabIndex = -1;
            main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
          }
          main.focus({ preventScroll: true });
        }),
      );
    },
    [off],
  );
}
