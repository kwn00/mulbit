"use client";

import type { Toggle } from "@base-ui/react/toggle";
import { useState } from "react";

type State = Pick<Toggle.Props<string>, "pressed" | "defaultPressed" | "onPressedChange">;

/** Whether a toggle is on, for what cannot be left to CSS: which glass it is made of. */
export function usePressed({ pressed, defaultPressed = false, onPressedChange }: State) {
  const [own, setOwn] = useState(defaultPressed);
  return {
    pressed: pressed ?? own,
    onPressedChange: (next: boolean, details: Toggle.ChangeEventDetails) => {
      onPressedChange?.(next, details);
      if (!details.isCanceled) setOwn(next);
    },
  };
}
