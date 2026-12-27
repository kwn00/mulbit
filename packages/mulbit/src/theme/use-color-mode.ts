"use client";

import { useCallback, useSyncExternalStore } from "react";
import { type ColorMode, DEFAULT_STORAGE_KEY, THEME_ATTRIBUTE, type ThemeScriptOptions } from "./script.ts";

const DARK = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();
/** What could not be stored. The choice then lasts as long as the page. */
const kept = new Map<string, ColorMode>();

const isMode = (value: unknown): value is ColorMode => value === "system" || value === "light" || value === "dark";

function read(key: string, fallback: ColorMode): ColorMode {
  const mode = kept.get(key);
  if (mode) return mode;
  try {
    const value = localStorage.getItem(key);
    if (isMode(value)) return value;
  } catch {
    // Storage is switched off.
  }
  return fallback;
}

function apply(mode: ColorMode): void {
  const root = document.documentElement;
  if (mode === "system") root.removeAttribute(THEME_ATTRIBUTE);
  else root.setAttribute(THEME_ATTRIBUTE, mode);
}

function followSystem(listener: () => void): () => void {
  const system = window.matchMedia(DARK);
  system.addEventListener("change", listener);
  return () => system.removeEventListener("change", listener);
}

export interface UseColorMode {
  /** What the reader chose. */
  mode: ColorMode;
  /** What is on the screen. `"light"` on the server. */
  theme: "light" | "dark";
  setMode: (mode: ColorMode) => void;
}

/** The reader's choice between light, dark and their system's setting. Use it with `getThemeScript`. */
export function useColorMode({ defaultMode = "system", storageKey = DEFAULT_STORAGE_KEY }: ThemeScriptOptions = {}): UseColorMode {
  const follow = useCallback(
    (listener: () => void) => {
      // Another tab has chosen. Without a key, everything stored was deleted.
      const stored = ({ key }: StorageEvent) => {
        if (key !== null && key !== storageKey) return;
        kept.delete(storageKey);
        apply(read(storageKey, defaultMode));
        listener();
      };
      listeners.add(listener);
      window.addEventListener("storage", stored);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", stored);
      };
    },
    [storageKey, defaultMode],
  );
  const mode = useSyncExternalStore(
    follow,
    () => read(storageKey, defaultMode),
    () => defaultMode,
  );
  const dark = useSyncExternalStore(
    followSystem,
    () => window.matchMedia(DARK).matches,
    () => false,
  );
  const setMode = useCallback(
    (next: ColorMode) => {
      try {
        localStorage.setItem(storageKey, next);
        kept.delete(storageKey);
      } catch {
        kept.set(storageKey, next);
      }
      apply(next);
      listeners.forEach((listener) => listener());
    },
    [storageKey],
  );
  return { mode, theme: mode === "system" ? (dark ? "dark" : "light") : mode, setMode };
}
