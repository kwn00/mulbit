import type { FocusEvent } from "react";

/**
 * `onBlur` of a popup in which the focus goes from row to row. React tells the form that the popup belongs to of that as
 * well, and one that saves on blur would be locked in the middle of a press on a row.
 */
export function keepBlur(event: FocusEvent<HTMLElement>): void {
  if (event.currentTarget.contains(event.relatedTarget)) event.stopPropagation();
}
