export type ColorMode = "system" | "light" | "dark";

export const THEME_ATTRIBUTE = "data-mulbit-theme";
export const DEFAULT_STORAGE_KEY = "mulbit-color-mode";

export interface ThemeScriptOptions {
  /** What applies until the reader has chosen. @default "system" */
  defaultMode?: ColorMode | undefined;
  /** Where the choice is kept in `localStorage`. */
  storageKey?: string | undefined;
}

export const DEFAULT_TINTING = 0.5;
export const DEFAULT_TINTING_KEY = "mulbit-glass-tinting";

export interface GlassTintingOptions {
  /** What applies until the reader has chosen: 0 is the clearest glass, 1 is as good as solid. @default 0.5 */
  defaultTinting?: number | undefined;
  /** Where the choice is kept in `localStorage`. */
  storageKey?: string | undefined;
}

const text = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c");

/** JavaScript for the `<head>` that applies the reader's choice of `useGlassTinting` before the first paint. */
export function getGlassTintingScript({ defaultTinting = DEFAULT_TINTING, storageKey = DEFAULT_TINTING_KEY }: GlassTintingOptions = {}): string {
  return `(function(){var t;try{t=localStorage.getItem(${text(storageKey)})}catch(e){}t=t&&!isNaN(t)?Math.min(1,Math.max(0,+t)):${Number(defaultTinting)};if(t!==${DEFAULT_TINTING})document.documentElement.style.setProperty("--mulbit-glass-tinting",t)})()`;
}

/**
 * JavaScript for the `<head>` that applies the reader's choice before the first paint, so that a dark
 * page does not flash white. Only needed with a switch for the colours: the reader's system is followed
 * by the stylesheet alone.
 */
export function getThemeScript({ defaultMode = "system", storageKey = DEFAULT_STORAGE_KEY }: ThemeScriptOptions = {}): string {
  return `(function(){var m;try{m=localStorage.getItem(${text(storageKey)})}catch(e){}if(m!=="light"&&m!=="dark"&&m!=="system")m=${text(defaultMode)};if(m!=="system")document.documentElement.setAttribute(${text(THEME_ATTRIBUTE)},m)})()`;
}
