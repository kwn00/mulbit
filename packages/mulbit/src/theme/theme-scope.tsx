"use client";

import { useRender } from "@base-ui/react/use-render";
import { createContext, forwardRef, useContext } from "react";
import type { RenderProps } from "../utils/types.ts";
import { THEME_ATTRIBUTE } from "./script.ts";

type Theme = "light" | "dark";

const ThemeContext = createContext<Theme | undefined>(undefined);

export interface ThemeScopeProps extends RenderProps<"div"> {
  /** Left out, it is that of the page or of the scope around this one. */
  theme?: Theme | undefined;
}

/**
 * Makes a part of the page light or dark, whatever the page is. Menus, dialogs and tooltips that are opened
 * in it follow, although they are drawn at the end of the document. The attribute `data-mulbit-theme` alone
 * does not reach them.
 */
export const ThemeScope = forwardRef<HTMLDivElement, ThemeScopeProps>(function ThemeScope({ theme, render, ...props }, ref) {
  const outer = useContext(ThemeContext);
  const element = useRender({ defaultTagName: "div", render, ref, props: { ...props, [THEME_ATTRIBUTE]: theme } });
  return <ThemeContext.Provider value={theme ?? outer}>{element}</ThemeContext.Provider>;
});

/** For what is drawn elsewhere in the document: spread over its `Portal`, it keeps the theme of the scope it comes from. */
export function useScopedTheme(): { [THEME_ATTRIBUTE]: Theme | undefined } {
  return { [THEME_ATTRIBUTE]: useContext(ThemeContext) };
}
