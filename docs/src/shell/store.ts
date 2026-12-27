import { useSyncExternalStore } from "react";

type Panel = "search" | "menu" | null;
let panel: Panel = null;
const listeners = new Set<() => void>();
const set = (next: Panel) => {
  panel = next;
  listeners.forEach((listener) => listener());
};

/** Which panel over the page is open. There is one at a time. */
export const ui = { open: (next: Exclude<Panel, null>) => set(next), close: () => set(null) };
export const usePanel = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => panel,
  );
