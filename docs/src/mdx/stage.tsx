import type { ReactNode } from "react";
import { ThemeScope } from "@mulbit/react";
import { BACKDROPS, type Backdrop, useBackdrop } from "../settings.ts";

export interface StageProps {
  /** What lies behind, until the reader picks something else. */
  bg?: Backdrop | undefined;
  /** The least height in px. @default 300 */
  height?: number | undefined;
  align?: "center" | "start" | "stretch" | undefined;
  /** Space round the example in px, for the shadows and for a thumb that is held, which grows out of its row. @default 40 */
  padding?: number | undefined;
  children?: ReactNode;
}

/** Glass on a white page cannot be seen, so every example lies on something. */
export function Stage({ bg = "dawn", height = 300, align = "center", padding = 40, children }: StageProps) {
  const [picked] = useBackdrop();
  const id = picked === "auto" ? bg : picked;
  const backdrop = BACKDROPS.find((each) => each.id === id)!;
  return (
    <ThemeScope
      className="stage"
      data-align={align}
      // On a dark picture the glass is dark, whatever the page is, and so is what opens over it. On the page's own
      // colour it follows the page.
      theme={id === "page" ? undefined : backdrop.dark ? "dark" : "light"}
      // On the element itself: from a stylesheet the address would be looked for beside the stylesheet.
      style={{ minHeight: height, padding, backgroundImage: id === "page" ? "none" : `url("./bg/${id}.webp")` }}
    >
      {children}
    </ThemeScope>
  );
}

export function Backdrops({ fallback }: { fallback: Backdrop }) {
  const [picked, pick] = useBackdrop();
  const current = picked === "auto" ? fallback : picked;
  return (
    <div className="backdrops" role="radiogroup" aria-label="배경">
      {BACKDROPS.map((each) => (
        <label key={each.id} title={each.name}>
          <input type="radio" className="sr" checked={each.id === current} onChange={() => pick(each.id)} aria-label={each.name} />
          <span style={{ backgroundImage: each.id === "page" ? undefined : `url("./bg/${each.id}.webp")` }} />
        </label>
      ))}
    </div>
  );
}
