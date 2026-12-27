"use client";

import { useSyncExternalStore } from "react";
import { type ColorMode, DEFAULT_STORAGE_KEY, THEME_ATTRIBUTE, type ThemeScriptOptions } from "./script.ts";
import { type Choice, useStored } from "./use-stored.ts";

const DARK = "(prefers-color-scheme: dark)";

const COLOR_MODE: Choice<ColorMode> = {
  parse: (text) => (text === "system" || text === "light" || text === "dark" ? text : undefined),
  apply(mode) {
    const root = document.documentElement;
    if (mode === "system") root.removeAttribute(THEME_ATTRIBUTE);
    else root.setAttribute(THEME_ATTRIBUTE, mode);
  },
};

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
  const [mode, setMode] = useStored(COLOR_MODE, storageKey, defaultMode);
  const dark = useSyncExternalStore(
    followSystem,
    () => window.matchMedia(DARK).matches,
    () => false,
  );
  return { mode, theme: mode === "system" ? (dark ? "dark" : "light") : mode, setMode };
}
