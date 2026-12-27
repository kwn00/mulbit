export type ColorMode = "system" | "light" | "dark";

export const THEME_ATTRIBUTE = "data-mulbit-theme";
export const DEFAULT_STORAGE_KEY = "mulbit-color-mode";

export interface ThemeScriptOptions {
  /** What applies until the reader has chosen. @default "system" */
  defaultMode?: ColorMode;
  /** Where the choice is kept in `localStorage`. */
  storageKey?: string;
}

/**
 * JavaScript for the `<head>` that applies the reader's choice before the first paint, so that a dark
 * page does not flash white. Only needed with a switch for the colours: the reader's system is followed
 * by the stylesheet alone.
 */
export function getThemeScript({ defaultMode = "system", storageKey = DEFAULT_STORAGE_KEY }: ThemeScriptOptions = {}): string {
  const text = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c");
  return `(function(){var m;try{m=localStorage.getItem(${text(storageKey)})}catch(e){}if(m!=="light"&&m!=="dark"&&m!=="system")m=${text(defaultMode)};if(m!=="system")document.documentElement.setAttribute(${text(THEME_ATTRIBUTE)},m)})()`;
}
