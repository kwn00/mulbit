"use client";

import { type ComponentPropsWithoutRef, forwardRef, isValidElement, type ReactNode, useState } from "react";
import { notificationBadge } from "../../generated/recipes/notification-badge.ts";
import { visuallyHidden } from "../../generated/recipes/visually-hidden.ts";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";

export interface NotificationBadgeProps extends ComponentPropsWithoutRef<"span"> {
  /** How many are new. Left out it is a dot, and at 0 there is no badge. */
  count?: number | undefined;
  /** More than this are shown as `99+`. @default 99 */
  max?: number | undefined;
  /** Set it to `false` once the news has been seen. @default true */
  show?: boolean | undefined;
  /**
   * What a screen reader says, such as `새 알림 3개`. A button with an `aria-label` says it there, as nobody
   * who goes from button to button hears the badge. What that `aria-label` says already is not said again.
   * @default the count, or `unread` of the labels for a dot
   */
  label?: string | undefined;
}

/** Whether the element in it has an `aria-label` with these words, or with this number, in it. */
function saysAlready(children: ReactNode, words: string, count: number | undefined): boolean {
  const name = isValidElement<{ "aria-label"?: string }>(children) ? children.props["aria-label"] : undefined;
  if (!name) return false;
  return count === undefined ? name.includes(words) : !!name.match(/\d+/g)?.includes(String(count));
}

/** Tells that there is news, on the corner of the icon, avatar or button in it. Without one it stands in the line. */
export const NotificationBadge = forwardRef<HTMLSpanElement, NotificationBadgeProps>(function NotificationBadge(
  { count, max = 99, show = true, label, className, children, ...props },
  ref,
) {
  const labels = useLabels();
  const dot = count === undefined;
  const shown = show && (dot || count > 0);
  const text = dot ? "" : count > max ? `${max}+` : String(count);
  // While it shrinks away it still says what it said, and not "0".
  const [last, setLast] = useState({ dot, text });
  if (shown && (last.dot !== dot || last.text !== text)) setLast({ dot, text });
  const drawn = shown ? { dot, text } : last;
  const target = children !== undefined && children !== null && children !== false;
  // On its own it leaves no gap behind when it goes.
  if (!shown && !target) return null;
  const words = label ?? (dot ? labels.unread : text);
  const classes = notificationBadge({ kind: drawn.dot ? "dot" : "count", attached: target });
  return (
    <span {...props} ref={ref} className={cx(classes.root, className)} data-shown={shown ? "" : undefined}>
      {target && <span className={classes.target}>{children}</span>}
      <span className={classes.badge} aria-hidden>
        {/* "99+" stays so in a text that runs from right to left. */}
        <bdi dir="ltr">{drawn.text}</bdi>
      </span>
      {shown && words && !saysAlready(children, words, label === undefined ? count : undefined) && (
        <span className={visuallyHidden()}>{words}</span>
      )}
    </span>
  );
});
