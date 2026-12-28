import { useSyncExternalStore } from "react";
import { useColorMode } from "@mulbit/react";

export const BACKDROPS = [
  { id: "dawn", name: "새벽", dark: false },
  { id: "mist", name: "안개", dark: false },
  { id: "leaf", name: "잎", dark: false },
  { id: "reef", name: "물빛", dark: false },
  { id: "patchwork", name: "조각보", dark: false },
  { id: "dusk", name: "노을", dark: true },
  { id: "reef-night", name: "밤바다", dark: true },
  { id: "page", name: "배경 없음", dark: false },
] as const;
export type Backdrop = (typeof BACKDROPS)[number]["id"];

/** One value that every example on the site shares and that is remembered. */
function shared<T extends string>(key: string, first: T) {
  let value = first;
  try {
    value = (localStorage.getItem(key) as T | null) ?? first;
  } catch {
    // Not remembered, then.
  }
  const listeners = new Set<() => void>();
  const set = (next: T) => {
    value = next;
    try {
      localStorage.setItem(key, next);
    } catch {
      // As above.
    }
    listeners.forEach((listener) => listener());
  };
  return () =>
    [
      useSyncExternalStore(
        (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        () => value,
      ),
      set,
    ] as const;
}

/** `auto` leaves the choice to each example. */
export const useBackdrop = shared<Backdrop | "auto">("mulbit-docs-backdrop", "auto");
export const usePackageManager = shared<"npm" | "pnpm" | "yarn" | "bun">("mulbit-docs-pm", "npm");
export const useTheme = () => useColorMode();
