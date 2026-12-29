"use client";

import { type ReactNode, useEffect } from "react";
import { warnOnce } from "./warn.ts";

/**
 * Tells the developer if something comes up that has no name. It goes into the portal, where it is only while that is
 * open: what is closed may not know yet what it will be about, and the warning is given once.
 */
export function Named({ part, by }: { part: string; by: ReactNode }): null {
  useEffect(() => {
    if (!by) warnOnce(`${part}: give \`${part}.Content\` a \`title\` or an \`aria-label\`.`);
  }, []);
  return null;
}
